import { drawRaster, isRasterSampling } from './rasterSampling';
/**
 * H2O.AI — terreno de producción, paquete 1.
 * Atlas PNG 192×32, seis celdas de 32×32 extraídas de la propuesta aprobada.
 * Orden: césped, estrés, sequía, tierra, adoquín, adoquín seco.
 * Solo superficie visual: los obstáculos, estaciones y colisiones siguen en types.ts.
 * Mantener coordenadas de mundo y no regenerar texturas cada fotograma.
 */
type Rect = readonly [number,number,number,number];
const STONE_PATHS: readonly Rect[] = [
  [192,152,28,204],[192,152,606,24],[192,332,606,24],
  [500,152,24,204],[774,152,24,204],
  [668,353,40,70],[444,420,474,88],
];
const DIRT_PATHS: readonly Rect[] = [[176,98,44,56],[240,12,26,142]];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function hash(x:number,y:number,salt=0):number {
  let h=Math.imul(x+salt*71,73856093)^Math.imul(y+salt*31,19349663);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return (h^(h>>>16))>>>0;
}
function noise(x:number,y:number):number {
  return hash(x,y)%3-1;
}

// Mosaico de producción: combinar pequeñas muestras del PNG con un
// solape de 8 píxeles. Se prepara una sola vez. Los bordes se envuelven
// en un atlas mayor y no se repite un espejo de 64 px por todo el mapa.
// El adoquín conserva su orientación; el césped permite giros/reflejos.
function quiltTile(data:Uint8ClampedArray,index:number):ImageData {
  const size=192,stride=24,n=size/stride,patch=32;
  const weights=new Float32Array(size*size);
  const rgb=new Float32Array(size*size*3);
  const fade=(v:number)=>Math.min(1,(v+1)/8,(patch-v)/8);
  for(let gy=0;gy<n;gy++)for(let gx=0;gx<n;gx++){
    const seed=hash(gx,gy,index+7);
    const fx=index<4&&(seed&1)!==0,fy=index<3&&(seed&2)!==0;
    // Diferentes cortes del mismo arte; no reorientar las piedras.
    const shiftX=(seed>>>5)%32,shiftY=(seed>>>10)%32;
    const tone=((seed>>>19)%9-4)*.55;
    for(let y=0;y<patch;y++)for(let x=0;x<patch;x++){
      const xx=(gx*stride+x-4+size)%size,yy=(gy*stride+y-4+size)%size;
      const dst=yy*size+xx;
      const sx=((fx?31-x:x)+shiftX)%32,sy=((fy?31-y:y)+shiftY)%32;
      const source=(sy*192+index*32+sx)*4;
      const weight=fade(x)*fade(y);
      weights[dst]+=weight;
      for(let c=0;c<3;c++)rgb[dst*3+c]+=(data[source+c]+tone)*weight;
    }
  }
  const out=new ImageData(size,size);
  for(let i=0;i<weights.length;i++){
    const w=weights[i]||1;
    for(let c=0;c<3;c++)out.data[i*4+c]=rgb[i*3+c]/w;
    out.data[i*4+3]=255;
  }
  return out;
}
// Las uniones se rellenan juntas: ninguna junta artificial en cruces y T.
function roughPath(rects:readonly Rect[],margin=0):Path2D {
  const path=new Path2D();
  for(const [x0,y0,w0,h0] of rects){
    const x=x0-margin,y=y0-margin,w=w0+margin*2,h=h0+margin*2;
    if(x0===176&&y0===98){
      path.moveTo(x,y);path.lineTo(x+w,y);path.lineTo(x+w,y+h+6);
      path.lineTo(192,166);path.bezierCurveTo(189,153,177,153,x,137);
      path.closePath();continue;
    }
    if(x0===192&&y0===152){
      path.moveTo(x,y+14);path.quadraticCurveTo(x,y,x+14,y);
      path.lineTo(x+w,y);path.lineTo(x+w,y+h);path.lineTo(x,y+h);
      path.closePath();continue;
    }
    path.moveTo(x,y);
    for(let p=6;p<w;p+=6)path.lineTo(x+p,y+noise(x0+p,y0));
    path.lineTo(x+w,y);
    for(let p=6;p<h;p+=6)path.lineTo(x+w+noise(x0+w0,y0+p),y+p);
    path.lineTo(x+w,y+h);
    for(let p=w-6;p>0;p-=6)path.lineTo(x+p,y+h+noise(x0+p,y0+h0));
    path.lineTo(x,y+h);
    for(let p=h-6;p>0;p-=6)path.lineTo(x+noise(x0,y0+p),y+p);
    path.closePath();
  }
  return path;
}

/** Approved smaller cobblestones; retain an explicit comparison option. */
export function resolvePolishedBank(search:string):boolean {
  return new URLSearchParams(search).get('ribera') !== 'clasica';
}

export class TerrainArt {
  readonly polishedBank = import.meta.env?.MODE==='demo'||typeof window === 'undefined' ||
    resolvePolishedBank(window.location.search);

  private atlas?:HTMLImageElement;
  private tiles?:HTMLCanvasElement[];
  private patterns=new WeakMap<CanvasRenderingContext2D,CanvasPattern[]>();
  private roads?:{stone:Path2D;dirt:Path2D;stoneEdge:Path2D;dirtEdge:Path2D};
  private rain=0;
  private lastTime:number|null=null;

  private pilotMaterials = new Map<string, HTMLImageElement>();

  private groundLayers?: HTMLCanvasElement[];

  private groundMaterial(material: string): HTMLImageElement | undefined {
    let image = this.pilotMaterials.get(material);
    if (!image) {
      image = new Image();
      image.src = import.meta.env.BASE_URL + 'art/reboot/ribera-' + material + '.webp';
      this.pilotMaterials.set(material, image);
    }
    return image.complete && image.naturalWidth ? image : undefined;
  }

  // The opaque interior of the pilot already has the correct world scale.
  // Reflect it at adjoining edges and bake the road junctions only once.
  private prepareGround(w: number, h: number): HTMLCanvasElement[] | undefined {
    if (this.groundLayers) return this.groundLayers;
    const grass = this.groundMaterial('pradera');
    const dry = this.groundMaterial(this.polishedBank ? 'secano-b' : 'secano');
    const stone = this.groundMaterial(this.polishedBank ? 'empedrado-b' : 'empedrado');
    const dirt = this.groundMaterial('sendero');
    const roads = this.roads;
    if (!grass || !dry || !stone || !dirt || !roads) return;
    const layers: HTMLCanvasElement[] = [];
    for (const meadow of [dry, grass]) {
      const layer = document.createElement('canvas');
      layer.width = w * 2;
      layer.height = h * 2;
      const c = layer.getContext('2d', { alpha: false });
      if (!c) return;
      c.scale(2, 2);
      const stamp = (image: HTMLImageElement) => {
        const width = 512, height = 168;
        for (let y = 0; y < h; y += height) for (let x = 0; x < w; x += width) {
          const flipX = (x / width) % 2, flipY = (y / height) % 2;
          c.save();
          c.translate(x + width * flipX, y + height * flipY);
          c.scale(flipX ? -1 : 1, flipY ? -1 : 1);
          c.drawImage(image, 0, 0, width * 2, height * 2, 0, 0, width, height);
          c.restore();
        }
      };
      stamp(meadow);
      for (const [mask, edge, material] of [
        [roads.dirt, roads.dirtEdge, dirt], [roads.stone, roads.stoneEdge, stone]
      ] as const) {
        c.fillStyle = 'rgba(83,64,39,.27)';
        c.fill(edge);
        c.save(); c.clip(mask); stamp(material);
        if (meadow === dry) {
          c.fillStyle = 'rgba(151,117,76,.24)';
          c.fill(mask);
        }
        c.restore();
      }
      // Concentric courses of dressed stone mark the fountain square.
      c.save();
      c.clip(roads.stone);
      c.translate(660, 454);
      c.scale(1, .55);
      for (let ring = 0; ring < 2; ring++) {
        const count = 34 + ring * 8, radius = 29 + ring * 4;
        for (let i = 0; i < count; i++) {
          const angle = (i + ring * .5) * Math.PI * 2 / count;
          c.strokeStyle = ['#9c8971', '#ad9879', '#887963', '#b39e82'][hash(i, ring) % 4];
          c.lineWidth = 3;
          c.beginPath();
          c.arc(0, 0, radius, angle, angle + Math.PI * 1.85 / count);
          c.stroke();
        }
      }
      c.restore();
      for(let k=0;k<38;k++){
        const x=186+hash(k,7)%34,y=143+hash(k,2)%13;
        c.fillStyle=['#806042','#b6926a','#937e69','#746151'][k%4];
        c.beginPath();c.ellipse(x,y,1+k%3,.8+k%2,0,0,Math.PI*2);c.fill();
      }
      layers.push(layer);
    }
    this.groundLayers = layers;
    return layers;
  }

  private prepare(ctx:CanvasRenderingContext2D):CanvasPattern[]|undefined {
    if(!this.atlas){
      this.atlas=new Image();
      this.atlas.src=import.meta.env.BASE_URL+'art/reboot/terrain-production.png';
    }
    const atlas=this.atlas;
    if(!atlas.complete||atlas.naturalWidth!==192||atlas.naturalHeight!==32)return undefined;
    if(!this.tiles){
      const tiles:HTMLCanvasElement[]=[];
      const source=document.createElement('canvas');
      source.width=192;source.height=32;
      const sc=source.getContext('2d');
      if(!sc)return undefined;
      sc.drawImage(atlas,0,0);
      const data=sc.getImageData(0,0,192,32).data;
      for(let i=0;i<6;i++){
        const canvas=document.createElement('canvas');
        canvas.width=192;canvas.height=192;
        const c=canvas.getContext('2d');
        if(!c)return undefined;
        c.putImageData(quiltTile(data,i),0,0);
        tiles.push(canvas);
      }
      this.tiles=tiles;
    }
    let patterns=this.patterns.get(ctx);
    if(!patterns){
      const created:CanvasPattern[]=[];
      for(const tile of this.tiles){
        const pattern=ctx.createPattern(tile,'repeat');
        if(!pattern)return undefined;
        created.push(pattern);
      }
      patterns=created;this.patterns.set(ctx,patterns);
    }
    return patterns;
  }

  private paint(ctx:CanvasRenderingContext2D,p:CanvasPattern,rect:Rect,alpha=1):void{
    if(alpha<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=p;ctx.fillRect(...rect);ctx.restore();
  }

  /** True solo cuando el atlas completo está listo. Si falta, usar arte previo. */
  landscape(ctx:CanvasRenderingContext2D,w:number,h:number,health:number,time:number,raining:boolean):boolean{
    const water = clamp(health);
    if(!this.roads)this.roads={
      stone:roughPath(STONE_PATHS),dirt:roughPath(DIRT_PATHS),
      stoneEdge:roughPath(STONE_PATHS,2),dirtEdge:roughPath(DIRT_PATHS,2),
    };
    const roads=this.roads;
    const dt=this.lastTime===null?0:Math.max(0,Math.min(.1,time-this.lastTime));
    this.lastTime=time;
    this.rain+=(Number(raining)-this.rain)*(1-Math.exp(-1.2*dt));
    ctx.save();ctx.imageSmoothingEnabled=false;
    const layers = this.prepareGround(w, h);
    if (!layers) { ctx.restore(); return false; }
    if (water < 1) drawRaster(ctx, layers[0], 0, 0, w, h);
    if (water > 0) {
      ctx.globalAlpha *= water;
      drawRaster(ctx, layers[1], 0, 0, w, h);
    }
    ctx.restore();
    if(this.rain>.01){
      ctx.save(); ctx.clip(roads.stone);
      ctx.fillStyle='rgba(24,49,68,'+(.29*this.rain)+')';ctx.fillRect(0,0,w,h);
      // Charcos anclados a las avenidas y plaza; ondas con fases independientes.
      for(let i=0;i<38;i++){
        const r=STONE_PATHS[i%STONE_PATHS.length];
        const x=r[0]+5+(i*67%Math.max(1,r[2]-10));
        const y=r[1]+5+(i*43%Math.max(1,r[3]-10));
        const rx=3+i%5,ry=1.3+i%3*.45;
        ctx.fillStyle='rgba(47,104,128,'+(.42*this.rain)+')';
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
        const phase=(time*(.55+i%4*.13)+i*.371)%1;
        ctx.strokeStyle='rgba(185,237,246,'+(.6*this.rain*Math.sin(phase*Math.PI))+')';
        ctx.lineWidth=.65;ctx.beginPath();
        ctx.ellipse(x,y,.5+phase*(rx-.5),.4+phase*(ry-.4),0,.1,Math.PI*1.8);ctx.stroke();
      }
      ctx.restore();
    }
    return true;
  }

  // La huella del lote la recorta el renderer. Lote natural = no llamar.
  plot(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,built:boolean,health:number):boolean{
    const p=this.prepare(ctx);if(!p)return false;
    const bounds:Rect=[x,y,w,h];
    ctx.save();ctx.imageSmoothingEnabled=isRasterSampling(ctx);
    if(isRasterSampling(ctx))ctx.imageSmoothingQuality="low";
    this.paint(ctx,p[built?4:3],bounds);
    if(built)this.paint(ctx,p[5],bounds,1-clamp(health));
    else{
      ctx.fillStyle='rgba(92,61,30,.22)';ctx.fillRect(x,y,w,h);
    }
    ctx.restore();return true;
  }
}
