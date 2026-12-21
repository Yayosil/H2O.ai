import { portraitCell, type Mood } from '../expressions';
import { applyMotion, pacoStride, pacoMotion } from './gait';
import { heroCell, drawCarriedWater } from './heroCell';
import { drawOnda } from '../ondaArt';
import { manualStrokeFrame } from '../extractionVisual';
import { goldenRim } from './plotModules';
import { drawRaster, drawIsolatedRaster, snapArtCoordinate } from './rasterSampling';
import { npcRect, crewMapHeight, residentScale, haulerScale, coolingScale, protesterScale } from '../npcScale';
import { getHeroPose, type HeroPose } from '../heroVisual';
import { getProtesterVisual } from '../protesterVisual';
import { crewAtlas, drawCrewPose } from './crewAtlas';
import { getVillagerVisual } from '../villagerVisual';
import { getHaulerJumpLift, getHaulerVisual, hasHaulerArt } from '../haulerVisual';
import type { CoolingPose } from '../coolingVisual';
import type { HaulerEntity, ProtesterEntity, PlotConfig } from '../types';

/**
 * Image-backed scene artwork. World coordinates and collision footprints
 * remain independent of sprite dimensions. Legacy drawing is the fallback
 * while an image is loading or when artwork is unavailable.
 */
export type VillageBuilding = 'smith' | 'bakery' | 'carmen' | 'tavern' | 'fruit' | 'farm';


const RIVER_TOP = 46;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v-a)/(b-a));
  return t*t*(3-2*t);
};
const phase01 = (v: number) => v-Math.floor(v);

// Continuous emission clock: impacts follow the same falling drops rather
// than an unrelated repeating ripple timer. No randomness per render.
function dripCycle(time: number, lane: number, health: number) {
  const period = (1.04+lane*.19) / (.55+health*2.2);
  const phase = phase01(time/period+lane*.371);
  const flight = .60;
  return { phase, flight, fall: clamp01(phase/flight), impact: clamp01((phase-flight)/(1-flight)) };
}

// The river remains inside the original non-walkable corridor. The same
// cross-section can be queried by wildlife, particles and the minimap.
export function riverBounds(y: number, health: number): { left: number; right: number } {
  const h = clamp01(health);
  const t = y - RIVER_TOP;
  const entrance = Math.min(1, Math.max(0, t / 65));
  const bedCenter = 102 + entrance * (4 * Math.sin(t * .037) + 3 * Math.sin(t * .071 + .8));
  const center = bedCenter; // Refill the same cross-section without sideways drift.
  const fullHalf = 52 + entrance * (4 * Math.sin(t * .052 + 1.7) + 2 * Math.cos(t * .091));
  const exponent = 1.02 + entrance * .30 * Math.sin(t * .041 + .6);
  const half = h <= .02 ? 0 : Math.max(.65, fullHalf * Math.pow((h-.02)/.98, exponent));
  return { left: Math.max(43, bedCenter - fullHalf, center - half), right: Math.min(161, bedCenter + fullHalf, center + half) };
}

function riverPath(ctx: CanvasRenderingContext2D, bottom: number, health: number, inset = 0): void {
  const edge = (y: number, side: 'left' | 'right') => {
    const b = riverBounds(y, health);
    const i = Math.min(inset, (b.right - b.left) * .45);
    return Math.round(side === 'left' ? b.left + i : b.right - i);
  };
  ctx.beginPath();
  ctx.moveTo(edge(RIVER_TOP, 'left'), RIVER_TOP);
  for (let y = RIVER_TOP + 4; y < bottom; y += 4) ctx.lineTo(edge(y, 'left'), y);
  ctx.lineTo(edge(bottom, 'left'), bottom);
  ctx.lineTo(edge(bottom, 'right'), bottom);
  for (let y = bottom - 4; y > RIVER_TOP; y -= 4) ctx.lineTo(edge(y, 'right'), y);
  ctx.lineTo(edge(RIVER_TOP, 'right'), RIVER_TOP);
  ctx.closePath();
}

// H2O.AI — REDISEÑO VISUAL. Leer docs/CONTINUIDAD.md antes de ampliar el terreno.
// El motor usa riverPct normalizado (0..1); la simulación usa porcentajes 0..100.
// Semillas en coordenadas de mundo: los detalles no cambian al mover la cámara.
function terrainSeed(x: number, y: number, salt = 0): number {
  const h = Math.imul(Math.round(x)+salt*31,73856093) ^ Math.imul(Math.round(y)+salt*17,19349663);
  return Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
}

export function serverSpriteName(hardwareLevel: number): string {
  if (hardwareLevel >= 6) return 'server-plant';
  if (hardwareLevel >= 3) return 'server-works';
  return 'server-starter';
}

type PacoPose = 'idle' | 'walk' | 'talk' | 'boat' | 'cast' | 'haul';
export class ConceptArt {
  private images = new Map<string, HTMLImageElement>();

  // Start loading while the title runs, not on the first hit, turn or delivery.
  // Missing atlases still use the existing fallback; nothing blocks play.
  warmActions(){
    this.get('plot-modules');
    this.get('paco-poses');
    this.get(crewAtlas);
    this.get('paco-expresiones');
    for(const name of ['motion','advanced','pet','tools-front','tools-side','tools-back',
        'water-front','water-side','water-back','carry-bucket','carry-double','carry-cart']){
      this.get('hero-'+name);
    }
  }

  private get(name: string): HTMLImageElement | undefined {
    let image = this.images.get(name);
    if (!image) {
      image = new Image();
      image.src = import.meta.env.BASE_URL + 'art/reboot/' + name + '.png';
      this.images.set(name, image);
    }
    return image.complete && image.naturalWidth > 0 ? image : undefined;
  }

  // The sprite can extend up above its original footprint, never below its base.
  private draw(ctx: CanvasRenderingContext2D, name: string, centerX: number, baseY: number, width: number, maxHeight: number): boolean {
    const image = this.get(name);
    if (!image) return false;
    const scale = Math.min(width / image.naturalWidth, maxHeight / image.naturalHeight);
    const w = Math.round(image.naturalWidth * scale);
    const h = Math.round(image.naturalHeight * scale);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    drawRaster(ctx, image, Math.round(centerX - w / 2), Math.round(baseY - h), w, h);
    ctx.restore();
    return true;
  }

  dock(ctx: CanvasRenderingContext2D): boolean {
    return this.draw(ctx, 'ribera-muelle', 168, 114, 43, 19);
  }

  fishShop(ctx: CanvasRenderingContext2D, health: number): boolean {
    return this.draw(ctx, health < .35 ? 'ribera-pescaderia-cerrada' : 'ribera-pescaderia',
      219, 101, 39, 42);
  }

  plotModules(){ return this.get('plot-modules'); }

  server(ctx: CanvasRenderingContext2D, level: number, x: number, baseY: number, width: number, height: number, boostTime?:number): boolean {
    const image=this.get(serverSpriteName(level));
    if(!image)return false;
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(boostTime!==undefined)goldenRim(ctx,image,x,baseY,width,height,boostTime);
    drawRaster(ctx, image,Math.round(x-width/2),Math.round(baseY-height),width,height);
    ctx.restore();return true;
  }

  landscape(ctx: CanvasRenderingContext2D, width: number, height: number, riverPct: number): boolean {
    const lush = this.get('landscape-lush');
    const dry = this.get('landscape-dry');
    const critical = this.get('landscape-critical');
    const water = Math.max(0, Math.min(1, riverPct));
    const lower = water >= 0.5 ? dry : critical;
    const upper = water >= 0.5 ? lush : dry;
    const blend = water >= 0.5 ? (water - 0.5) * 2 : water * 2;
    if (!lower || !upper) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Avoid a second full-screen draw at either endpoint.
    if (blend < 1) drawRaster(ctx, lower, 0, 0, width, height);
    if (blend > 0) {
      ctx.globalAlpha *= blend;
      drawRaster(ctx, upper, 0, 0, width, height);
    }
    ctx.restore();
    return true;
  }

  // World-anchored tiles; alternate orientation without random per-frame jumps.
  private riverTexture(ctx: CanvasRenderingContext2D, image: HTMLImageElement, bottom: number, tile: number, shift = 0): void {
    const row = Math.floor(shift / tile);
    const offset = shift - row * tile;
    for (let y = RIVER_TOP + offset - tile, i = -1 - row; y < bottom; y += tile, i++) {
      ctx.save();
      ctx.translate(102, Math.round(y) + tile / 2);
      ctx.scale(i % 2 === 0 ? 1 : -1, 1);
      drawRaster(ctx, image, -tile / 2, -tile / 2, tile, tile);
      ctx.restore();
    }
  }

  private riverSurface?: HTMLCanvasElement;
  private riverTick = -1;
  private riverHasWater = false;

  river(ctx: CanvasRenderingContext2D, bottom: number, riverPct: number, time: number): boolean {
    // Only the painted river runs at the water animation cadence. Wildlife,
    // boat, input, camera and particles continue to update each game frame.
    const surface = this.riverSurface ??= document.createElement('canvas');
    const left = 22, width = 168, scale = 2;
    const tick = Math.floor(time * 24);
    if (surface.width !== width * scale || surface.height !== bottom * scale) {
      surface.width = width * scale;
      surface.height = bottom * scale;
      this.riverTick = -1;
    }
    const hasWater = riverPct > .02;
    if (this.riverTick !== tick || hasWater !== this.riverHasWater) {
      const layer = surface.getContext('2d');
      if (!layer) return false;
      layer.setTransform(scale, 0, 0, scale, -left * scale, 0);
      layer.clearRect(left, 0, width, bottom);
      if (!this.paintRiver(layer, bottom, riverPct, time)) return false;
      this.riverTick = tick;
      this.riverHasWater = hasWater;
    }
    drawRaster(ctx, surface, left, 0, width, bottom);
    return true;
  }

  private paintRiver(ctx: CanvasRenderingContext2D, bottom: number, riverPct: number, time: number): boolean {
    const deep = this.get('river-deep');
    const shallow = this.get('river-shallow');
    const mud = this.get('river-mud');
    const bank = this.get('river-bank');
    const bankDry = this.get('river-bank-dry');
    const rock = this.get('rock-lush');
    const rockDry = this.get('rock-dry');
    if (!deep || !shallow || !mud || !bank || !bankDry) return false;
    const health = clamp01(riverPct);
    const top = RIVER_TOP, height = bottom - top;
    if (height <= 0) return true;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    riverPath(ctx, bottom, 1);
    ctx.clip();
    this.riverTexture(ctx, mud, bottom, 168);
    // Stable exposed riverbed stones, never regenerated between frames.
    if (rockDry) {
      for (let i = 0; i < 15; i++) {
        const y = top + 23 + i * 31;
        if (y > bottom - 6) break;
        const bounds = riverBounds(y, 1);
        const x = bounds.left + 12 + ((i * 37 + 19) % 71);
        const size = 5 + i % 5;
        drawRaster(ctx, rockDry, x - size / 2, y - size / 2, size, size * .85);
      }
    }
    if (health > .02) {
      const flow = Math.floor(time * (3 + 8 * health));
      // Moist shoreline: a small irregular, dark band between mud and water.
      ctx.save();
      riverPath(ctx, bottom, Math.min(1, health + .055));
      ctx.fillStyle = 'rgba(65,50,34,.30)';
      ctx.fill();
      ctx.restore();
      ctx.save();
      riverPath(ctx, bottom, health);
      ctx.clip();
      this.riverTexture(ctx, shallow, bottom, 192, flow);
      // Feather depth with nested bands instead of a hard rectangular stripe.
      const deepOpacity = clamp01((health - .13) * 1.9) * .25;
      if (deepOpacity > 0) {
        for (let band = 0; band < 5; band++) {
          ctx.save();
          riverPath(ctx, bottom, health, 3 + band * 3);
          ctx.clip();
          ctx.globalAlpha *= deepOpacity;
          this.riverTexture(ctx, deep, bottom, 224, flow);
          ctx.restore();
        }
      }
      // Ripples downstream of the falls. The active water path clips both banks.
      ctx.save();
      ctx.globalAlpha *= health * .42;
      for (let i = 0; i < 26; i++) {
        const phase = (time * .34 + i * .618) % 1;
        const y = 64 + (i < 13 ? i * 6 : 82 + (i - 13) * 29) + 4 * phase;
        const b = riverBounds(y, health);
        const x = b.left + (b.right - b.left) * (.17 + .66 * ((i * 37 % 79) / 79));
        ctx.strokeStyle = 'rgba(194,249,240,' + Math.sin(phase * Math.PI) + ')';
        ctx.lineWidth = .7;
        ctx.beginPath();
        ctx.ellipse(x, y, 2 + phase * 5, .7 + phase, 0, .1, Math.PI * .92);
        ctx.stroke();
      }
      ctx.restore();
      // Low-opacity second scale breaks the obvious repeated caustic pattern.
      ctx.save();
      ctx.globalAlpha *= .11 * health;
      this.riverTexture(ctx, shallow, bottom, 146, Math.floor(time * (2 + 4 * health)));
      ctx.restore();
      for (let i = 0; i < 32; i++) {
        const y = top + (i * 47 + time * (7 + 12 * health)) % height;
        const b = riverBounds(y, health);
        const span = b.right - b.left;
        if (span < 6) continue;
        const x = b.left + 2 + (span - 4) * ((i * 37 % 97) / 97);
        const alpha = .10 + .14 * (.5 + .5 * Math.sin(time * 2 + i));
        ctx.fillStyle = 'rgba(187,244,245,' + alpha + ')';
        ctx.fillRect(Math.round(x), Math.round(y), Math.min(4, span * .18), 1);
      }
      ctx.restore();
    }
    ctx.restore();

    // Bank silhouettes follow the bed rather than a fixed vertical rectangle.
    // Different spacing and asymmetric widths keep opposite shores distinct.
    const green = clamp01((health - .24) / .46);
    const drawBank = (x: number, y: number, w: number, h: number, mirror: boolean) => {
      ctx.save();
      ctx.translate(Math.round(x + (mirror ? w : 0)), Math.round(y));
      ctx.scale(mirror ? -1 : 1, 1);
      drawRaster(ctx, bankDry, 0, 0, w, h);
      if (green > 0) {
        ctx.globalAlpha *= green;
        drawRaster(ctx, bank, 0, 0, w, h);
      }
      ctx.restore();
    };
    for (const side of [0, 1]) {
      for (let y = top - 4, i = 0; y < bottom; i++) {
        const h = 37 + (i * 11 + side * 7) % 17;
        const w = 17 + (i * 5 + side * 3) % 9;
        const b = riverBounds(y + h * .5, 1);
        const x = side === 0 ? Math.max(38, b.left - 5) : Math.min(165 - w, b.right - w + 5);
        drawBank(x, y, w, h, side === 1);
        if (rock && rockDry && i % 3 === side) {
          const size = 7 + (i * 3 % 6);
          const rx = side === 0 ? x + w - 3 : x - 4;
          const ry = y + h - 8;
          drawRaster(ctx, rockDry, rx - size / 2, ry, size, size * .9);
          ctx.save();
          ctx.globalAlpha *= green;
          drawRaster(ctx, rock, rx - size / 2, ry, size, size * .9);
          ctx.restore();
        }
        y += h - (7 + (i + side) % 5);
      }
    }
    // Shore plants follow the full bed, including when the water recedes.
    const wetReeds = this.get('ribera-juncos');
    const dryReeds = this.get('ribera-juncos-secos');
    if (wetReeds && dryReeds) {
      for (const [y, side, width] of [[79, 1, 14], [93, 0, 18], [126, 1, 21], [133, 1, 13], [153, 0, 15], [177, 1, 19], [208, 0, 17], [246, 1, 20], [271, 1, 14], [304, 0, 21], [345, 0, 15], [381, 1, 20], [432, 0, 18], [474, 1, 14], [507, 1, 17]]) {
        const shore = riverBounds(y, 1);
        const x = side ? shore.right - 3 : shore.left - width + 4;
        const height = Math.round(width * .58);
        drawRaster(ctx, dryReeds, x, y - height, width, height);
        ctx.save();
        ctx.globalAlpha *= green;
        drawRaster(ctx, wetReeds, x, y - height, width, height);
        ctx.restore();
      }
    }
    ctx.restore();
    return true;
  }

  private fallsLayers?: {
    land: HTMLCanvasElement;
    water: HTMLCanvasElement;
    moving: HTMLCanvasElement;
    shaped: HTMLCanvasElement;
    rows: Array<{ left: number; right: number }>;
  };
  private fallsPreparationFailed = false;

  // Split the existing artwork once. The animated layer retains the actual
  // illustrated outline, including dark turquoise water and white foam.
  private prepareFalls(lush: HTMLImageElement): boolean {
    if (this.fallsLayers) return true;
    if (this.fallsPreparationFailed) return false;
    const make = () => {
      const c = document.createElement('canvas');
      c.width = lush.naturalWidth;
      c.height = lush.naturalHeight;
      return c;
    };
    const land = make(), water = make(), moving = make(), shaped = make();
    const lc = land.getContext('2d'), wc = water.getContext('2d');
    if (!lc || !wc) return false;
    try {
      lc.drawImage(lush, 0, 0);
      const sw = land.width, sh = land.height;
      const original = lc.getImageData(0, 0, sw, sh);
      const ld = lc.createImageData(sw, sh), wd = wc.createImageData(sw, sh);
      const mask = new Uint8Array(sw * sh);
      const data = original.data;
      for (let p = 0; p < mask.length; p++) {
        const k = p * 4, r = data[k], g = data[k+1], b = data[k+2];
        if (data[k+3] && g > 28 && g > r + 20 && b > r + 25 && b >= g * .90) mask[p] = 1;
      }
      // Keep the largest connected body of cyan water, rejecting unrelated
      // blue-grey shadows in foliage or rocks. This runs only once per load.
      const visited = new Uint8Array(mask.length);
      const queue = new Int32Array(mask.length);
      let largest = new Int32Array(0);
      for (let p = 0; p < mask.length; p++) {
        if (!mask[p] || visited[p]) continue;
        let head=0, tail=1;
        queue[0]=p; visited[p]=1;
        while(head<tail){
          const q=queue[head++], qx=q%sw;
          const push=(n:number)=>{
            if(n>=0 && n<mask.length && mask[n] && !visited[n]){
              visited[n]=1; queue[tail++]=n;
            }
          };
          if(qx>0) push(q-1);
          if(qx<sw-1) push(q+1);
          push(q-sw); push(q+sw);
        }
        if(tail>largest.length) largest=queue.slice(0,tail);
      }
      if(largest.length===0) { this.fallsPreparationFailed=true; return false; }
      mask.fill(0);
      for(const p of largest) mask[p]=1;
      const rows = Array.from({length: sh}, () => ({left: sw, right: -1}));
      for (let p = 0; p < mask.length; p++) {
        const k = p * 4, r = data[k], g = data[k+1], b = data[k+2];
        const x = p % sw, y = Math.floor(p / sw);
        let wet = mask[p] === 1;
        if (!wet && data[k+3] && ((r > 145 && g > 155 && b > 155 && b >= r - 7) ||
            (g > 28 && g > r+9 && b > r+12 && b >= g*.87))) {
          for (let dy = -3; dy <= 3 && !wet; dy++) for (let dx = -3; dx <= 3; dx++) {
            if (x+dx >= 0 && x+dx < sw && y+dy >= 0 && y+dy < sh && mask[(y+dy)*sw+x+dx]) wet = true;
          }
        }
        const dst = wet ? wd.data : ld.data;
        dst.set(data.subarray(k,k+4), k);
        if (wet) {
          rows[y].left = Math.min(rows[y].left, x);
          rows[y].right = Math.max(rows[y].right, x);
        }
      }
      lc.putImageData(ld, 0, 0);
      wc.putImageData(wd, 0, 0);
      this.fallsLayers = { land, water, moving, shaped, rows };
      return true;
    } catch {
      this.fallsPreparationFailed = true;
      return false;
    }
  }

  private outletCanvas?: HTMLCanvasElement;

  // The impact pool and channel overlap in world space; a feathered tail
  // removes the horizontal seam without painting over the side rocks.
  private fallsOutlet(ctx: CanvasRenderingContext2D, shallow: HTMLImageElement, health: number, time: number): void {
    const start=52+15*smoothstep(.25,.55,health), end=91;
    const c=this.outletCanvas??(this.outletCanvas=document.createElement('canvas'));
    if(c.width!==128||c.height!==48){c.width=128;c.height=48;}
    const oc=c.getContext('2d');
    if(!oc) return;
    oc.setTransform(1,0,0,1,0,0);
    oc.clearRect(0,0,128,48);
    oc.imageSmoothingEnabled=false;
    oc.save();
    oc.translate(-38,-start);
    const edge=(y:number,side:number)=>{
      const b=riverBounds(y,health);
      const t=smoothstep(start,end,y);
      const center=102+((b.left+b.right)/2-102)*t;
      const neck=(b.right-b.left)/2;
      const pool=Math.min(24,Math.max(1,24*health));
      const localHalf=pool*(1-t)+neck*t;
      return Math.round(center+side*localHalf);
    };
    oc.beginPath();
    oc.moveTo(edge(start,-1),start);
    for(let y=start+1;y<=end;y++)oc.lineTo(edge(y,-1),y);
    for(let y=end;y>=start;y--)oc.lineTo(edge(y,1),y);
    oc.closePath();
    oc.clip();
    this.riverTexture(oc,shallow,end,192,Math.floor(time*(3+8*health)));
    oc.restore();
    oc.globalCompositeOperation='destination-in';
    const fade=oc.createLinearGradient(0,0,0,end-start);
    fade.addColorStop(0,'rgba(0,0,0,0)');
    fade.addColorStop(.13,'rgba(0,0,0,1)');
    fade.addColorStop(.62,'rgba(0,0,0,1)');
    fade.addColorStop(1,'rgba(0,0,0,0)');
    oc.fillStyle=fade;oc.fillRect(0,0,128,48);
    oc.globalCompositeOperation='source-over';
    drawRaster(ctx, c,38,start);

    // Strong flows have irregular broken foam arcs, not synchronized rings.
    const strength=smoothstep(.18,.65,health);
    if(strength<=0)return;
    ctx.save();
    riverPath(ctx,119,health);ctx.clip();
    for(let i=0;i<11;i++){
      const p=phase01(time*(.42+(i%5)*.071)+i*.137);
      const y=76+p*(19+i%4*5);
      const b=riverBounds(y,health), span=b.right-b.left;
      const radius=Math.min(span*.25,(2+p*(7+i%4))*Math.sqrt(health));
      if(radius<.7)continue;
      const center=(b.left+b.right)/2+(span*.23)*Math.sin(i*2.399);
      ctx.strokeStyle='rgba(207,252,247,'+(.48*strength*Math.sin(p*Math.PI))+')';
      ctx.lineWidth=.65;
      ctx.beginPath();
      ctx.ellipse(center,y,radius,Math.max(.45,radius*(.15+(i%3)*.06)),.08*Math.sin(i),.3+i%3*.23,2.4+i%4*.16);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Low flow has its own physical jets: rock geometry is untouched, each
  // stream is continuous from the lip or breaks into falling droplets.
  private droughtJets(ctx: CanvasRenderingContext2D, health: number, time: number): void {
    const wet=smoothstep(.02,.065,health);
    if(wet<=0)return;
    const lipY=18, impactY=55;
    const split=smoothstep(.12,.24,health);
    const stream=smoothstep(.10,.24,health);
    const laneOffset=2+health*7;
    for(let lane=0;lane<2;lane++){
      const weight=wet*(lane===0?1:split);
      if(weight<=.001)continue;
      const x=102+(lane===0?-1:1)*laneOffset*split;
      const width=.7+health*6;
      const pulse=dripCycle(time,lane,health);
      const fallingY=lipY+(impactY-lipY)*pulse.fall*pulse.fall;
      // Small wet source, running over the lip onto the cliff face.
      ctx.save();ctx.globalAlpha*=weight;
      ctx.strokeStyle='#237b80';ctx.lineWidth=width+1;
      ctx.beginPath();ctx.moveTo(x+2,lipY-3);ctx.lineTo(x,lipY);ctx.lineTo(x-.6,lipY+5);ctx.stroke();
      ctx.strokeStyle='#83e4e3';ctx.lineWidth=Math.max(.65,width*.48);
      ctx.beginPath();ctx.moveTo(x+2,lipY-3);ctx.lineTo(x,lipY);ctx.lineTo(x-.6,lipY+4);ctx.stroke();
      // Stream thickness increases smoothly; shorter disconnected runs
      // at drought read as droplets rather than transparent full-height art.
      if(stream>0){
        ctx.save();ctx.globalAlpha*=stream;
        ctx.strokeStyle='#176a76';ctx.lineWidth=width+1.2;
        ctx.beginPath();ctx.moveTo(x,lipY);ctx.quadraticCurveTo(x-1,32,x+.4,impactY);ctx.stroke();
        ctx.strokeStyle='#45bfc5';ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(x,lipY);ctx.quadraticCurveTo(x-1,32,x+.4,impactY);ctx.stroke();
        for(let j=0;j<5;j++){
          const p=phase01(time*(1.5+j*.11)+j*.217+lane*.41);
          const py=lipY+p*(impactY-lipY);
          ctx.fillStyle='rgba(220,254,252,'+(.30+.48*Math.sin(p*Math.PI))+')';
          ctx.fillRect(Math.round(x-.4+Math.sin(p*5)*.55),Math.round(py),Math.max(1,Math.floor(width*.38)),2+j%3);
        }
        ctx.restore();
      }
      if(pulse.phase<pulse.flight&&stream<1){
        ctx.save();ctx.globalAlpha*=1-stream;
        ctx.fillStyle='#319da9';ctx.fillRect(Math.round(x),Math.round(fallingY),1,2);
        ctx.fillStyle='#c4f7f5';ctx.fillRect(Math.round(x),Math.round(fallingY+1),1,1);
        ctx.restore();
      }
      // Pool is anchored at the foot, connected to the outlet. Ripples
      // begin only when this lane's drop reaches that same impact point.
      ctx.fillStyle='rgba(15,85,86,.54)';
      ctx.beginPath();ctx.ellipse(x,impactY+1,1.3+health*10,.8+health*3,0,0,Math.PI*2);ctx.fill();
      if(pulse.phase>=pulse.flight){
        const p=pulse.impact;
        ctx.strokeStyle='rgba(181,247,242,'+((1-p)*.8)+')';
        ctx.lineWidth=.7;
        ctx.beginPath();ctx.ellipse(x,impactY+1,.7+p*(1.5+health*9),.4+p*(.65+health*2),0,.2,Math.PI*1.82);ctx.stroke();
        if(p<.40){
          for(let j=0;j<3;j++){
            const dx=(j-1)*p*8*health;
            const dy=Math.sin(p*Math.PI*2.5)*(1+j*.35);
            ctx.fillStyle='rgba(216,253,251,'+(.9*(1-p/.4))+')';
            ctx.fillRect(Math.round(x+dx),Math.round(impactY-dy),1,1);
          }
        }
      }
      ctx.restore();
    }
  }

  // The headwater enters from beyond the northern world boundary (y=0).
  // Keep the original cliff in place and join its painted source, not its face.
  private fallsHeadwater(ctx: CanvasRenderingContext2D, texture: HTMLImageElement, health: number, time: number): void {
    if (health <= .02) return;
    const amount = (health-.02)/.98;
    const sheet = smoothstep(.25,.43,health);
    const end = 16 + 2*(1-sheet);
    const half = Math.max(.6, 17*Math.pow(amount,.80));
    const center = 102 + 6*amount*sheet;
    const edge = (y:number,side:number) => {
      const p=y/end;
      const bend = .8*Math.sin(p*Math.PI);
      return center + bend + side*half*(1.12-.16*p);
    };
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.beginPath();
    ctx.moveTo(edge(0,-1),0);
    for(let y=1;y<end;y++)ctx.lineTo(edge(y,-1),y);
    ctx.lineTo(edge(end,-1),end);
    ctx.lineTo(edge(end,1),end);
    for(let y=Math.floor(end);y>=0;y--)ctx.lineTo(edge(y,1),y);
    ctx.closePath();
    ctx.clip();
    // Same downstream movement as the river, wrapped outside the viewport.
    ctx.fillStyle='#176c79';
    ctx.fillRect(78,0,54,20);
    const tile=80, shift=Math.floor(time*(3+8*health))%tile;
    for(let y=shift-tile;y<end;y+=tile)drawRaster(ctx, texture,62,y,tile,tile);
    for(let i=0;i<7;i++){
      const p=phase01(time*(.52+i*.027)+i*.173);
      const y=p*end, cx=center+half*.65*Math.sin(i*2.399);
      ctx.fillStyle='rgba(200,250,249,'+(.16+.24*Math.sin(p*Math.PI))+')';
      ctx.fillRect(Math.round(cx),Math.round(y),Math.max(1,Math.min(3,half*.3)),1);
    }
    ctx.restore();
  }

  waterfall(ctx: CanvasRenderingContext2D, riverPct: number, time: number): boolean {
    const dry = this.get('waterfall-dry');
    const lush = this.get('waterfall-lush');
    const shallow = this.get('river-shallow');
    if (!dry || !lush) return false;
    const health = clamp01(riverPct);
    const x = 39, w = 126, h = 79;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (health <= .02) {
      drawRaster(ctx, dry, x, 0, w, h);
      ctx.restore();
      return true;
    }
    if (!this.prepareFalls(lush) || !this.fallsLayers) {
      drawRaster(ctx, dry, x, 0, w, h);
      ctx.globalAlpha *= health;
      drawRaster(ctx, lush, x, 0, w, h);
      ctx.restore();
      return true;
    }
    const { land, water, moving, shaped, rows } = this.fallsLayers;
    const mc = moving.getContext('2d');
    const sw = moving.width, sh = moving.height;
    const green = clamp01((health - .12) / .83);
    // At full health there is no dry art behind the original silhouette.
    // Below full health the dry cliff fills the newly exposed rock.
    if (health < .995) drawRaster(ctx, dry, x, 0, w, h);
    ctx.save();
    ctx.globalAlpha *= green;
    drawRaster(ctx, land, x, 0, w, h);
    ctx.restore();

    // Under the animated water, but over the exposed ground, so the source
    // meets the map edge even when the dry sprite has a solid top plateau.
    if(shallow) this.fallsHeadwater(ctx,shallow,health,time);

    // Draw the connected pool once, under both types of falling water.
    if(shallow) this.fallsOutlet(ctx,shallow,health,time);
    const sheet=smoothstep(.25,.43,health);
    if(sheet<1){
      ctx.save();ctx.globalAlpha*=1-sheet;
      this.droughtJets(ctx,health,time);
      ctx.restore();
    }
    if (mc && sheet>0) {
      ctx.save();ctx.globalAlpha*=sheet;
      mc.imageSmoothingEnabled = false;
      mc.clearRect(0,0,sw,sh);
      mc.drawImage(water,0,0);
      mc.globalCompositeOperation='source-atop';

      // Scroll actual painted waterfall pixels down the face. The source
      // rectangle is the central turquoise sheet of the original 315x300 art.
      const sx=Math.round(sw*.34), sy=Math.round(sh*.29);
      const tw=Math.max(1,Math.round(sw*.18)), th=Math.max(1,Math.round(sh*.35));
      const fallTop=Math.round(sh*.20), fallBottom=Math.round(sh*.74);
      const strip=Math.max(1,Math.round(sw*.16));
      const fallHeight=fallBottom-fallTop;
      const tick=Math.floor(time*(75+65*health))%th;
      mc.save();
      mc.beginPath();
      mc.rect(0,fallTop,sw,fallHeight);
      mc.clip();
      mc.globalAlpha=.72;
      for(let col=Math.floor(sw*.25),i=0;col<sw*.76;col+=strip,i++){
        const phase=(tick+i*19)%th;
        for(let yy=fallTop+phase-th;yy<fallBottom;yy+=th){
          mc.drawImage(water,sx,sy,tw,th,col,yy,strip,th);
        }
      }
      mc.restore();

      // Animated source and impact pool use the existing water tiles. Fade
      // their edges into the painted fall to avoid a horizontal cut.
      if(shallow){
        mc.save();
        mc.globalAlpha=.32;
        const size=Math.round(sw*.7);
        const drift=Math.floor(time*(18+22*health))%size;
        for(const [top,bottom] of [[0,Math.round(sh*.22)],[Math.round(sh*.77),sh]]){
          mc.save();
          mc.beginPath();mc.rect(0,top,sw,bottom-top);mc.clip();
          for(let yy=top+drift-size;yy<bottom;yy+=size) {
            mc.drawImage(shallow,0,yy,size,size);
            mc.drawImage(shallow,size,yy,size,size);
          }
          mc.restore();
        }
        mc.restore();
      }
      // Bright streaks descend at different speeds without random flicker.
      for(let i=0;i<38;i++){
        const p=(time*(.65+(i%5)*.13)+i*.173)%1;
        const px=Math.round(sw*(.24+(.52*((i*37%101)/101)))+Math.sin(p*6+i)*1.5);
        const py=fallTop+Math.round(p*fallHeight);
        mc.fillStyle='rgba(215,253,255,'+(.15+.38*Math.sin(p*Math.PI))+')';
        mc.fillRect(px,py,1+i%3,4+i%9);
      }
      mc.globalCompositeOperation='source-over';

      // The outlet is behind the painted impact foam. At low health the
      // animated sheet is physically narrow and opaque, not a transparent
      // image of the entire original cascade.
      const full=health>=.995;
      if(full){
        drawRaster(ctx, moving,x,0,w,h);
      }else{
        // Compose at native resolution and downsample once. Integer strips
        // avoid the subpixel gaps that can break a tiny waterfall into bands.
        const sc=shaped.getContext('2d');
        if(sc){
          sc.imageSmoothingEnabled=false;
          sc.clearRect(0,0,sw,sh);
          const rowStep=3;
          for(let yy=0;yy<sh;yy+=rowStep){
            const count=Math.min(rowStep,sh-yy);
            let left=sw,right=-1;
            for(let j=yy;j<yy+count;j++){
              left=Math.min(left,rows[j].left);right=Math.max(right,rows[j].right);
            }
            if(right<left) continue;
            const ny=(yy+count*.5)/sh;
            const pool=clamp01((ny-.68)/.22);
            const scale=Math.max(.025, Math.pow(health,.95-pool*.10));
            const sourceWidth=right-left+1;
            const width=Math.max(2,Math.round(sourceWidth*scale));
            const originalCenter=left+sourceWidth/2;
            const targetCenter=sw/2+(originalCenter-sw/2)*scale;
            sc.drawImage(moving,left,yy,sourceWidth,count,Math.round(targetCenter-width/2),yy,width,count);
          }
          drawRaster(ctx, shaped,x,0,w,h);
        }
      }
      // Impact droplets follow small ballistic arcs; the number and spread
      // are controlled by the same river health. No splash survives drought.
      const impactY=61;
      const count=34;
      for(let i=0;i<count;i++){
        const strength=smoothstep(i/40-.12,i/40+.04,health);
        if(strength<=0)continue;
        const p=phase01(time*(1.05+(i%7)*.137)+i*.193);
        const side=i%2===0?-1:1;
        const travel=(2+i%17)*Math.sqrt(health);
        const px=102+side*(1+p*travel)+(i%5-2)*.65;
        const py=impactY-4*p*(1-p)*(2+i%7)*Math.sqrt(health)+p*2;
        const alpha=Math.sin(p*Math.PI)*.82*strength;
        ctx.fillStyle='rgba(218,253,255,'+alpha+')';
        ctx.fillRect(Math.round(px),Math.round(py),health>.45&&i%5===0?2:1,1);
      }
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  // TERRENO / VEGETACIÓN: no cambiar los IDs ni rectángulos de WORLD_OBSTACLES.
  // La hierba alta sigue siendo interactiva. Todo el detalle se recorta
  // al rectángulo original y desaparece con el machete junto con el obstáculo.
  // Los tallos se doblan por franjas; la raíz nunca se traslada.
  private rootedSprite(ctx: CanvasRenderingContext2D, image: HTMLImageElement,
    x: number, baseY: number, w: number, h: number, sway: number): void {
    const sw=image.naturalWidth, sh=image.naturalHeight;
    if(sw<1||sh<1||w<1||h<1)return;
    const left=Math.round(x-w/2), top=Math.round(baseY-h);
    const cuts=[0,.32,.64,1];
    for(let i=0;i<3;i++){
      const sy=Math.round(sh*cuts[i]), ey=Math.round(sh*cuts[i+1]);
      const dy=Math.round(h*cuts[i]), de=Math.round(h*cuts[i+1]);
      const offset=i===2?0:Math.round(sway*(i===0?1:.45));
      if(ey>sy&&de>dy)drawRaster(ctx, image,0,sy,sw,ey-sy,left+offset,top+dy,w,de-dy);
    }
  }

  grass(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
    riverPct: number, time: number, wind=1, rustle=0, bend=0): boolean {
    const lush=this.get('grass-lush'), dry=this.get('grass-dry');
    const bush=this.get('bush-lush'), bushDry=this.get('bush-dry');
    const flower=this.get('flower-lush'), flowerRed=this.get('flower-red');
    if(!lush||!dry)return false;
    const health=clamp01(riverPct), seed=terrainSeed(x,y);
    // Agrupaciones estables, con claros. Al menos un grupo visible por
    // obstáculo: nunca ocultar completamente una colisión con decoración.
    const cols = Math.max(1, Math.ceil(w / 28));
    const rows = Math.max(1, Math.ceil(h / 24));
    const cw=w/cols, ch=h/rows;
    const cluster=.5+.5*Math.sin(x*.043+Math.sin(y*.031)*1.7);
    const green=smoothstep(.18,.73,health);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();

    // Suelo húmedo / seco de poca opacidad: pequeñas manchas de tierra
    // discontinuas, no un nuevo fondo rectangular.
    if(w>=9&&h>=9){
      const px=x+2+seed%Math.max(1,Math.floor(w-5));
      const py=y+2+(seed>>>7)%Math.max(1,Math.floor(h-5));
      ctx.fillStyle='rgba(98,68,36,'+(.10+.14*(1-health))+')';
      ctx.fillRect(px-2,py,5,2);
      ctx.fillRect(px,py-1,4,4);
      const crack=smoothstep(.18,.80,1-health);
      if(crack>0){
        ctx.strokeStyle='rgba(64,43,30,'+(.42*crack)+')';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px-3,py+2);ctx.lineTo(px,py);ctx.lineTo(px+2,py+3);ctx.lineTo(px+5,py+2);
        ctx.moveTo(px+2,py+3);ctx.lineTo(px+1,py+6);ctx.stroke();
      }
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const v=terrainSeed(x+i*19,y+j*17,1);
      if(i+j>0&&(v%100)/100>.22+cluster*.48)continue;
      const gx=x+(i+.27+(v%43)/100)*cw;
      const gy=y+(j+.62+((v>>>8)%27)/100)*ch;
      const threshold=.25+((v>>>14)%34)/100;
      const foliage=smoothstep(threshold-.14,threshold+.14,health);
      const size=Math.max(4,Math.min(cw,5+(v%9)+cluster*3));
      const isBush = v % 4 === 0 && !!bush && !!bushDry && cw >= 10 && ch >= 10;
      const isFlower=!isBush&&v%7===0&&!!flower;
      const wetSprite=isBush?bush!:isFlower?(v%2===0&&flowerRed?flowerRed:flower!):lush;
      const drySprite=isBush?bushDry!:dry;
      const dh=Math.max(3,Math.min(ch-1,Math.round(size*(.65+((v>>>11)%25)/100))));
      const dw=Math.max(3,Math.round(size*(.85+((v>>>19)%25)/100)));
      const windWave=Math.sin(time*(1.5+wind*.7)+gx*.08+gy*.04);
      const local=Math.sin(time*3.1+v%31)*.33;
      // La presión del paso se conserva brevemente y luego vuelve a cero.
      const sway=(windWave+local)*(green*.95+.18)*wind+Math.sin(time*9+v%11)*rustle+bend*(.65+.35*foliage);
      ctx.fillStyle='rgba(21,38,24,'+(.14+.09*green)+')';
      ctx.fillRect(Math.round(gx-dw*.38),Math.round(gy-1),Math.max(2,Math.round(dw*.76)),2);
      if(foliage<1){
        ctx.save();ctx.globalAlpha*=1-foliage;
        this.rootedSprite(ctx,drySprite,gx,gy,dw,dh,sway*.28);ctx.restore();
      }
      if(foliage>0){
        ctx.save();ctx.globalAlpha*=foliage;
        this.rootedSprite(ctx,wetSprite,gx,gy,dw,dh,sway);ctx.restore();
      }
      // Pequeñas hojas / pétalos desprendidos durante el estrés hídrico,
      // anclados a la planta, sin partículas aleatorias por fotograma.
      const shedding=smoothstep(.12,.35,health)*(1-smoothstep(.55,.83,health));
      if(v%5===0&&shedding>.02){
        const p=phase01(time*.34+v%17/17);
        const lx=gx+p*(4+wind*2),ly=gy-dh*.75+p*dh*.80;
        ctx.fillStyle='rgba(208,169,65,'+(shedding*Math.sin(p*Math.PI)*.85)+')';
        ctx.fillRect(Math.round(lx),Math.round(ly),2,1);
      }
    }
    ctx.restore();return true;
  }

  wildlife(ctx:CanvasRenderingContext2D,atlas:string,row:number,col:number,x:number,y:number,scale:number,mirror=false):boolean {
    const image=this.get(atlas);
    if(!image||image.naturalWidth<(col+1)*120||image.naturalHeight<(row+1)*120)return false;
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,y,'y'));
    if(mirror)ctx.scale(-1,1);
    drawRaster(ctx, image,col*120,row*120,120,120,-60*scale,-117*scale,120*scale,120*scale);
    ctx.restore();return true;
  }

  heroPose(ctx:CanvasRenderingContext2D,x:number,y:number,pose:HeroPose,ondaTime?:number,u?:import("../types").GameState["upgrades"]):boolean {
    const image=this.get(pose.atlas);
    if(!image||image.naturalWidth!==720||image.naturalHeight<(pose.row+1)*150)return false;
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,y,'y'));
    if(pose.mirror)ctx.scale(-1,1);
    // Body, liquid, and Onda share one transform about the foot anchor.
    applyMotion(ctx,pose);
    const needsLegs=pose.atlas==='hero-carry-cart'||(pose.atlas==='hero-carry-bucket'&&pose.row===1)||
      (pose.phase!==undefined&&pose.atlas.startsWith('hero-water-'));
    const cell=heroCell(image,pose,u,needsLegs?this.get('hero-motion'):undefined);
    if(cell)drawRaster(ctx,cell,-30,-39,60,50);
    else drawRaster(ctx, image,pose.col*180,pose.row*150,180,150,-30,-39,60,50);
    drawCarriedWater(ctx,pose);
    if(ondaTime!==undefined){ctx.translate(-30,-39);ctx.scale(1/3,1/3);drawOnda(ctx,pose.atlas,pose.row*4+pose.col,pose.mirror,ondaTime)}
    ctx.restore();return true;
  }

  hero(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 'left' | 'right', walking: boolean, walkTime: number, working: boolean): boolean {
    if(this.heroPose(ctx,x,y,getHeroPose(facing,walking,walkTime)))return true;
    const frames = ['hero-idle', 'hero-walk1', 'hero-walk2', 'hero-walk3'];
    for (const name of frames) this.get(name);
    // A constant foot anchor and height keep separately cropped frames from
    // changing the character's scale or jumping between the art and fallback.
    const idle = this.get(frames[0]);
    if (!idle) return false;
    const phase = walkTime * 8;
    const frame = walking ? Math.floor(phase) % 4 : 0;
    const image = this.get(frames[frame]) ?? idle;
    const pixelScale = Math.max(1, Math.abs(ctx.getTransform().a));
    const snap = (value: number) => Math.round(value * pixelScale) / pixelScale;
    const height = 29;
    const width = height * image.naturalWidth / image.naturalHeight;
    const bob = walking ? Math.sin(phase * Math.PI / 2) ** 2 * 0.6 : 0;
    const lean = !walking && working ? Math.sin(walkTime * 4) * 0.25 : 0;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(snap(x), snap(y + 1 - bob));
    if (facing === 'left') ctx.scale(-1, 1);
    ctx.translate(lean, 0);
    drawRaster(ctx, image, snap(-width / 2), -height, width, height);
    ctx.restore();
    return true;
  }

  ruralPerson(ctx: CanvasRenderingContext2D, row: number, frame: number,
    x: number, feet: number, facing: 'left' | 'right', rain = false): boolean {
    const sheet = this.get(rain ? 'rural-rain' : 'rural-family');
    if (!sheet) return false;
    ctx.save();
    ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,feet,'y'));
    if (facing === 'left') ctx.scale(-1,1);
    drawIsolatedRaster(ctx,sheet,frame*120,row*120,120,120,-20,-112/3,40,40);
    ctx.restore();
    return true;
  }

  operatorPortraitBody(ctx: CanvasRenderingContext2D, x: number, feet: number): boolean {
    const hero = this.get('hero-motion');
    if (!hero) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(hero, 60, 27, 60, 90, x - 15, feet - 45, 30, 45);
    ctx.restore();
    return true;
  }

  // Retratos de diálogo aprobados; mantener el arte anterior como respaldo.
  dialoguePortrait(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, size: number, mood: Mood = 'neutral'): boolean {
    const cell = portraitCell(id, mood);
    if (cell) {
      const sheet = this.get(cell.name);
      if (sheet) {
        drawIsolatedRaster(ctx, sheet, cell.x, cell.y, cell.size, cell.size, x, y, size, size);
        return true;
      }
    }
    const expression = {neutral:0,happy:1,worried:2,shocked:2,skeptical:3}[mood];
    if (id === 'paco') {
      const faces = this.get('paco-expresiones');
      if (faces) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        drawIsolatedRaster(ctx, faces, expression * 64, 0, 64, 64, x, y, size, size);
        ctx.restore();
        return true;
      }
    }
    if(id==='hero'){
      const hero=this.get('hero-motion');
      if(hero){
        ctx.save();ctx.imageSmoothingEnabled=false;
        drawRaster(ctx, hero,65,27,50,50,x,y,size,size);
        ctx.restore();return true;
      }
    }
    if (['inspectora','lucas','bruno','carmen','mateo','rosa','sofia'].includes(id)) {
      const portrait = this.get('dialogue-' + id);
      if (portrait) {
        ctx.save();
        drawRaster(ctx, portrait, x, y, size, size);
        ctx.restore();
        return true;
      }
    }
    const custom=id==='paco'||id==='inspectora'||id==='lucas';
    const key=custom?'portrait-'+id:id==='hero'?'hero-idle':
      ['carmen','bruno','rosa','sofia','mateo'].includes(id)?'npc-'+id:'';
    if(!key)return false;
    const image=this.get(key);
    if(!image)return false;
    const sw=image.naturalWidth,sh=custom?image.naturalHeight:Math.max(1,Math.round(image.naturalHeight*.57));
    const scale=Math.min(size/sw,size/sh);
    const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
    ctx.save();ctx.imageSmoothingEnabled=false;
    drawRaster(ctx, image,0,0,sw,sh,Math.round(x+(size-w)/2),Math.round(y+(size-h)/2),w,h);
    ctx.restore();return true;
  }

  paco(ctx: CanvasRenderingContext2D, x: number, feetY: number, facing: 'left' | 'right', pose: PacoPose = 'idle', time = 0): boolean {
    const seated = pose === 'boat' || pose === 'cast' || pose === 'haul';
    const atlas = this.get('paco-poses');
    if (atlas) {
      const row = seated ? 2 : pose === 'walk' ? 0 : 1;
      let frame = Math.floor(time * 0.85) % 2;
      if (pose === 'talk') frame = [0, 2, 2, 0, 3, 3][Math.floor(time * 2) % 6];
      if (pose === 'cast') frame = time < 0.35 ? 1 : 2;
      if (pose === 'haul') frame = Math.floor(time * 2) % 2 ? 1 : 3;
      const size = seated ? 27 : 32;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(snapArtCoordinate(ctx,x,'x'), snapArtCoordinate(ctx,feetY,'y'));
      if (facing === 'left') ctx.scale(-1, 1);
      if(pose==='walk'){
        const {phase,lift,lean}=pacoMotion(time);
        ctx.transform(1,0,lean,1+lift/84,0,0);
        drawRaster(ctx,pacoStride(atlas,phase),-size/2,-92*size/96,size,size);
      }else{
        drawIsolatedRaster(ctx, atlas, frame * 96, row * 96, 96, 96, -size / 2, -92 * size / 96, size, size);
      }
      ctx.restore();
      return true;
    }
    const image = this.get('npc-paco');
    if (!image) return false;
    const h = seated ? 15 : 26;
    const visibleH = seated ? Math.round(image.height * .68) : image.height;
    const w = Math.round(h * image.width / visibleH);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(snapArtCoordinate(ctx,x,'x'), snapArtCoordinate(ctx,feetY,'y'));
    if (facing === 'left') ctx.scale(-1, 1);
    drawRaster(ctx, image, 0, 0, image.width, visibleH, -Math.floor(w / 2), -h, w, h);
    ctx.restore();
    return true;
  }

  kiosk(ctx: CanvasRenderingContext2D, health: number): boolean {
    if (this.draw(ctx, health < .35 ? 'villa-kiosk-dry' : 'villa-kiosk-lush', 785, 136, 59, 57)) return true;
    return this.draw(ctx, 'tools-kiosk', 785, 136, 58, 54);
  }

  garden(ctx: CanvasRenderingContext2D, health: number): boolean {
    const dry = this.get('villa-huerto-dry'), wet = this.get('villa-huerto-lush');
    if (!dry || !wet) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    drawRaster(ctx, dry, 802, 465, 108, 41);
    ctx.globalAlpha *= smoothstep(.28, .58, health);
    drawRaster(ctx, wet, 802, 465, 108, 41);
    ctx.restore();
    return true;
  }

  entrance(ctx:CanvasRenderingContext2D){
    return this.draw(ctx,'gear-gate',253,48,54,47);
  }

  manualPump(ctx: CanvasRenderingContext2D, health: number, level: number, stroke=0, duration=.45): boolean {
    const frame=manualStrokeFrame(stroke,duration);
    ctx.save();ctx.translate(196,269);ctx.scale(1,1-.07*Math.sin(frame*Math.PI/7));
    const ok=this.draw(ctx,'gear-pump',0,0,36,33);
    ctx.restore();return ok;
  }

  private rotor(ctx: CanvasRenderingContext2D, name: string, x: number, y: number,
    width: number, height: number, cxRatio: number, cyRatio: number, radiusRatio: number, angle: number): void {
    const img=this.get(name);
    if(!img||!angle)return;
    const factor=Math.min(width/img.naturalWidth,height/img.naturalHeight);
    const w=Math.round(img.naturalWidth*factor),h=Math.round(img.naturalHeight*factor);
    const left=Math.round(x-w/2),top=y-h;
    const cx=w*cxRatio,cy=h*cyRatio;
    ctx.save();ctx.translate(left+cx,top+cy);
    ctx.beginPath();ctx.arc(0,0,w*radiusRatio,0,Math.PI*2);ctx.clip();
    ctx.rotate(angle);drawRaster(ctx,img,-cx,-cy,w,h);
    ctx.restore();
  }

  corporateProp(ctx:CanvasRenderingContext2D, kind:'pot'|'tears-small'|'tears-large'|'vault'|'helipad'|'helicopter',x:number,y:number,width:number,height:number):boolean {
    return this.draw(ctx,'corporate-'+kind,x,y,width,height);
  }

  pumpStation(ctx: CanvasRenderingContext2D, health: number, angle=0, pressure=1): boolean {
    if(health>0 && this.draw(ctx,'extraction-automatic',204,264,36,32)){
      this.rotor(ctx,'extraction-automatic',204,264,36,32,.713,.49,.115,angle);
      if(angle && pressure>0){
        this.rotor(ctx,'extraction-automatic',204,264,36,32,.244,.133,.052,Math.sin(angle)*.12);
        ctx.fillStyle='rgba(143,235,255,0.7)';
        ctx.fillRect(189,245+Math.floor((angle*2)%4),1,1);
      }
      return true;
    }
    return this.draw(ctx,health<=0?'villa-pump-dry':'villa-pump-lush',204,264,36,32);
  }

  hauler(ctx: CanvasRenderingContext2D, h: HaulerEntity, level: number, riverWet = true): boolean {
    if (!hasHaulerArt(level)) return false;
    const columns = level === 2 || level === 3 || level === 6 ? 4 : 3;
    const cellWidth = level === 1 ? 96 : 120;
    const cellHeight = level === 1 ? 72 : 96;
    const sheet = this.get('hauler-lv' + level);
    if (!sheet || sheet.naturalWidth !== columns * cellWidth || sheet.naturalHeight !== cellHeight * 2) return false;
    const pose = getHaulerVisual(h, level, riverWet);
    const lift = getHaulerJumpLift(h, level, pose.frame);
    ctx.save();
    ctx.translate(snapArtCoordinate(ctx,pose.x,'x'), snapArtCoordinate(ctx,pose.y,'y'));
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, level === 1 ? 11 : 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    if (pose.facing === 'left') ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    drawRaster(ctx, sheet, (pose.frame % columns) * cellWidth, Math.floor(pose.frame / columns) * cellHeight,
      cellWidth, cellHeight, ...npcRect(cellWidth, cellHeight, haulerScale(level), cellHeight - 3, snapArtCoordinate(ctx,lift,'y')));
    ctx.restore();
    return true;
  }

  coolingWorker(ctx: CanvasRenderingContext2D, pose: CoolingPose, x: number, baseY: number): boolean {
    const sheet = this.get(pose.atlas);
    if (!sheet || sheet.naturalWidth !== 480 || sheet.naturalHeight !== 192) return false;
    ctx.save();
    ctx.translate(snapArtCoordinate(ctx,x,'x'), snapArtCoordinate(ctx,baseY,'y'));
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(-1, 1); // Face the rack to the left.
    ctx.imageSmoothingEnabled = false;
    drawRaster(ctx, sheet, pose.frame * 120, pose.row * 96, 120, 96, ...npcRect(120, 96, coolingScale(pose.atlas, pose.row)));
    ctx.restore();
    return true;
  }

  fieldSprite(ctx: CanvasRenderingContext2D, name: 'duck' | 'deer' | 'bluegill' | 'worker-fan',
    x: number, baseY: number, width: number, height: number, facingRight: boolean): boolean {
    ctx.save();
    ctx.translate(snapArtCoordinate(ctx,x,'x'), snapArtCoordinate(ctx,baseY,'y'));
    if (!facingRight) ctx.scale(-1, 1);
    const ready = this.draw(ctx, name, 0, 0, width, height);
    ctx.restore();
    return ready;
  }

  protester(ctx: CanvasRenderingContext2D, p: ProtesterEntity, time: number, builtPlots: readonly PlotConfig[], opinion=0): boolean {
    const pose = getProtesterVisual(p, time, builtPlots,opinion);
    let sheet=this.get(pose.atlas);
    const valid=sheet&&sheet.naturalWidth===pose.columns*120&&sheet.naturalHeight===(pose.atlas===pose.fallbackAtlas?120:480);
    if(!valid)sheet=this.get(pose.fallbackAtlas);
    if(!sheet)return false;
    const fallback=!valid;
    if(fallback&&(sheet.naturalWidth!==720||sheet.naturalHeight!==120))return false;
    const x = snapArtCoordinate(ctx,p.x,'x'), y = snapArtCoordinate(ctx,p.y+1,'y');
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    if (fallback?!pose.facingRight:pose.mirror) ctx.scale(-1, 1);
    if (p.hitFlash > 0) ctx.filter = 'brightness(2)';
    ctx.imageSmoothingEnabled = false;
    drawRaster(ctx, sheet, (fallback?pose.fallbackFrame:pose.frame)*120, fallback?0:pose.row*120, 120, 120, ...npcRect(120, 120, protesterScale(pose.rock && !fallback)));
    ctx.restore();
    // Lettering is drawn after reflection: short, legible and never mirrored.
    if (pose.sign && !fallback) {
      ctx.fillStyle = '#693e35';
      const ratio = protesterScale(false) * 3;
      ctx.font = `bold ${4 * ratio}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H2O', (pose.mirror ? -1 : 1) * pose.sign[0] * ratio, pose.sign[1] * ratio, 8 * ratio);
    }
    ctx.restore();
    return true;
  }

  villager(ctx: CanvasRenderingContext2D, id: string, x: number, y: number,
    time = 0, talking = false, playerX = x, riverPct = 1, raining = false): boolean {
    if (id === 'paco') return this.paco(ctx, x, y + 1, 'left');
    const pose = getVillagerVisual(id, time, talking, playerX, x, riverPct, raining);
    if (!pose) return false;
    const actor = id === 'lucas' ? 'lucas' : id === 'inspectora' ? 'solis' : null;
    const duo = actor && this.get(crewAtlas);
    const hd = duo?.naturalWidth === 1536 && duo.naturalHeight === 1024;
    const drought = !hd && pose.drought ? this.get('npc-drought') : undefined;
    const useDrought = !!(pose.drought && drought?.naturalWidth === 480 && drought.naturalHeight === 672);
    const sheet = hd ? duo : useDrought ? drought : this.get(pose.atlas);
    if (!sheet || (!hd && !useDrought && (sheet.naturalWidth !== 360 || sheet.naturalHeight !== 96))) {
      return this.draw(ctx, 'npc-' + id, x, y + 1, 25, 27);
    }
    ctx.save();
    ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,y+1,'y'));
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!pose.facingRight) ctx.scale(-1, 1);
    if (hd && actor) {
      // Keep the weather cadence without swapping outfits as the river falls.
      // Check the report first, then point at the critical water level.
      const dry = pose.drought?.frame;
      const frame = talking || dry === undefined ? pose.frame : dry === 3 ? 2 : Math.min(1, dry);
      drawCrewPose(ctx, sheet, actor, frame, crewMapHeight);
    } else {
      ctx.imageSmoothingEnabled = false;
      const scale = residentScale(useDrought) * (actor ? crewMapHeight / 27 : 1);
      drawRaster(ctx, sheet, (useDrought ? pose.drought!.frame : pose.frame) * 120,
        useDrought ? pose.drought!.row * 96 : 0, 120, 96, ...npcRect(120, 96, scale));
    }
    ctx.restore();
    return true;
  }

  fountain(ctx: CanvasRenderingContext2D, riverPct: number, time: number): boolean {
    const variants = ['villa-fountain-lush', 'villa-fountain-low', 'villa-fountain-dry'];
    for (const name of variants) this.get(name);
    const variant = riverPct >= 0.55 ? variants[0] : riverPct >= 0.28 ? variants[1] : variants[2];
    if (!this.draw(ctx, variant, 660, 462, 36, 38)) return false;
    if (riverPct >= 0.55) {
      const tick = Math.floor(time * 9);
      ctx.fillStyle = 'rgba(206, 249, 255, 0.85)';
      ctx.fillRect(654 + tick % 5, 451 + tick % 3, 2, 1);
      ctx.fillRect(664 - tick % 4, 449 + tick % 4, 1, 1);
    }
    return true;
  }

  rock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, riverPct: number): boolean {
    if(!this.get('rock-lush')||!this.get('rock-dry'))return false;
    const green=smoothstep(.24,.73,riverPct);
    ctx.save();ctx.fillStyle='rgba(24,31,25,.22)';
    ctx.fillRect(x+3,y+h-2,Math.max(1,w-5),4);
    if(green<1)this.draw(ctx,'rock-dry',x+w/2,y+h,w,h+4);
    if(green>0){
      ctx.globalAlpha*=green;
      this.draw(ctx,'rock-lush',x+w/2,y+h,w,h+4);
    }
    ctx.restore();return true;
  }

  building(ctx: CanvasRenderingContext2D, name: VillageBuilding, x: number, y: number, w: number, h: number, riverPct: number): boolean {
    const threshold = name === 'smith' ? 0.25 : name === 'fruit' ? 0.30 : 0.35;
    const variant = riverPct < threshold ? 'dry' : 'lush';
    if (name === 'smith') {
      // The approved warm workshop remains in operation during moderate drought.
      // Severe drought retains the existing cold furnace and its gameplay threshold.
      this.get('forge-approved-lush');
      this.get('forge-approved-dry');
      if (riverPct >= .25 && this.draw(ctx, riverPct < .55 ? 'forge-approved-dry' : 'forge-approved-lush',
        x + w / 2, y + h, w + 4, Math.round(h * 1.65))) return true;
    }
    // Preload both environmental states so a transition does not flash.
    return this.draw(ctx, 'villa-' + name + '-' + variant, x + w / 2, y + h, w + 4, Math.round(h * 1.65));
  }

  forgeAnvil(ctx: CanvasRenderingContext2D, x: number, y: number): boolean {
    return this.draw(ctx, 'forge-anvil', x, y, 13, 9);
  }

  // ÁRBOLES: el tronco queda fijo. Solo se desplaza la copa por bandas.
  // El umbral de pérdida de hojas varía con una semilla estable, no por frame.
  tree(ctx: CanvasRenderingContext2D, x: number, baseY: number, width: number,
    riverPct: number, pink=false, time=0, wind=1): boolean {
    // Load the complete family together to avoid changing one environmental state
    // before its companion is available. Preserve original sprites as fallback.
    const renewedGreen=this.get(pink?'tree-renewed-pink':'tree-renewed-lush');
    const renewedDry=this.get('tree-renewed-dry');
    const green=renewedGreen&&renewedDry?renewedGreen:this.get(pink?'tree-pink':'tree-lush');
    const dry=renewedGreen&&renewedDry?renewedDry:this.get('tree-dry');
    if(!green||!dry)return false;
    const seed=terrainSeed(x,baseY,4), health=clamp01(riverPct);
    const threshold=.28+(seed%23)/100;
    const foliage=smoothstep(threshold-.15,threshold+.18,health);
    width *= 1.12 + (seed % 17) / 100;
    const maxH=Math.round(width*1.25);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='rgba(18,30,23,.22)';
    ctx.beginPath();ctx.ellipse(x,baseY-1,width*.34,Math.max(2,width*.11),0,0,Math.PI*2);ctx.fill();
    const wave=Math.sin(time*(1.25+.4*wind)+x*.09+baseY*.05);
    const bend=(wave+.22*Math.sin(time*3.4+x*.17))*wind*(.3+foliage*1.35);
    const paint=(img:HTMLImageElement,alpha:number,sway:number)=>{
      if(alpha<=0)return;
      const scale=Math.min(width/img.naturalWidth,maxH/img.naturalHeight);
      ctx.save();ctx.globalAlpha*=alpha;
      this.rootedSprite(ctx,img,x,baseY,Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)),sway);
      ctx.restore();
    };
    paint(dry,1-foliage,bend*.15);
    paint(green,foliage,bend);
    const stress=smoothstep(.10,.30,health)*(1-smoothstep(.58,.9,health));
    for(let i=0;i<4;i++){
      const p=phase01(time*(.20+i*.031)+(seed%97)/97+i*.237);
      const lx=x+(i%2?1:-1)*width*.24+p*(6+wind*4)+Math.sin(p*8+i)*2;
      const ly=baseY-maxH*.76+p*maxH*.77;
      const alpha=stress*Math.sin(p*Math.PI)*.86;
      if(alpha<.02)continue;
      ctx.fillStyle=pink?'rgba(233,151,125,'+alpha+')':'rgba(202,158,55,'+alpha+')';
      ctx.fillRect(Math.round(lx),Math.round(ly),2,1);
    }
    ctx.restore();return true;
  }
}

