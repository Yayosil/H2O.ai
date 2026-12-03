/**
 * Image-backed scene artwork. World coordinates and collision footprints
 * remain independent of sprite dimensions. Legacy drawing is the fallback
 * while an image is loading or when artwork is unavailable.
 */
export type VillageBuilding = 'smith' | 'bakery' | 'carmen' | 'tavern' | 'fruit' | 'farm';


const RIVER_TOP = 46;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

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

export class ConceptArt {
  private images = new Map<string, HTMLImageElement>();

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
    ctx.drawImage(image, Math.round(centerX - w / 2), Math.round(baseY - h), w, h);
    ctx.restore();
    return true;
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
    if (blend < 1) ctx.drawImage(lower, 0, 0, width, height);
    if (blend > 0) {
      ctx.globalAlpha *= blend;
      ctx.drawImage(upper, 0, 0, width, height);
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
      ctx.drawImage(image, -tile / 2, -tile / 2, tile, tile);
      ctx.restore();
    }
  }

  river(ctx: CanvasRenderingContext2D, bottom: number, riverPct: number, time: number): boolean {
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
        ctx.drawImage(rockDry, x - size / 2, y - size / 2, size, size * .85);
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
      for (let band = 0; band < 5; band++) {
        ctx.save();
        riverPath(ctx, bottom, health, 3 + band * 3);
        ctx.clip();
        ctx.globalAlpha *= clamp01((health - .13) * 1.9) * .25;
        this.riverTexture(ctx, deep, bottom, 224, flow);
        ctx.restore();
      }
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
      ctx.drawImage(bankDry, 0, 0, w, h);
      if (green > 0) {
        ctx.globalAlpha *= green;
        ctx.drawImage(bank, 0, 0, w, h);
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
          ctx.drawImage(rockDry, rx - size / 2, ry, size, size * .9);
          ctx.save();
          ctx.globalAlpha *= green;
          ctx.drawImage(rock, rx - size / 2, ry, size, size * .9);
          ctx.restore();
        }
        y += h - (7 + (i + side) % 5);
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

  // A textured outlet lies over the very bottom of the cliff and joins the
  // existing river at its exact live cross-section. No opaque rectangle or
  // independently scaled pool can interrupt the stream.
  private fallsOutlet(ctx: CanvasRenderingContext2D, shallow: HTMLImageElement, health: number, time: number): void {
    const start = 67, end = 86;
    const edge = (y: number, side: 'left' | 'right') => {
      const b = riverBounds(y, health);
      const t = clamp01((y-start)/(end-start));
      const center = 102 + ((b.left+b.right)/2 - 102) * t;
      const half = (b.right-b.left)/2 * (.40 + .60*t);
      return Math.round(center + (side === 'left' ? -half : half));
    };
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(edge(start,'left'),start);
    for(let y=start+1;y<=end;y++) ctx.lineTo(edge(y,'left'),y);
    for(let y=end;y>=start;y--) ctx.lineTo(edge(y,'right'),y);
    ctx.closePath();
    ctx.clip();
    this.riverTexture(ctx, shallow, end, 192, Math.floor(time*(3+8*health)));
    ctx.restore();

    // Ripples move downstream, expanding only within the actual wet channel.
    ctx.save();
    riverPath(ctx, 115, health);
    ctx.clip();
    for(let i=0;i<9;i++){
      const p=(time*(.48+.30*health)+i/9)%1;
      const y=72+p*37;
      const b=riverBounds(y,health);
      const radius=Math.min((b.right-b.left)*.41, (2+p*15)*Math.sqrt(health));
      const cx=(b.left+b.right)/2;
      if(radius<.6) continue;
      ctx.strokeStyle='rgba(207,252,247,'+(.58*Math.sqrt(health)*Math.sin(p*Math.PI))+')';
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.ellipse(cx, y, radius, Math.max(.6,radius*.19), 0, .08, Math.PI-.08);
      ctx.stroke();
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
      ctx.drawImage(dry, x, 0, w, h);
      ctx.restore();
      return true;
    }
    if (!this.prepareFalls(lush) || !this.fallsLayers) {
      ctx.drawImage(dry, x, 0, w, h);
      ctx.globalAlpha *= health;
      ctx.drawImage(lush, x, 0, w, h);
      ctx.restore();
      return true;
    }
    const { land, water, moving, shaped, rows } = this.fallsLayers;
    const mc = moving.getContext('2d');
    const sw = moving.width, sh = moving.height;
    const green = clamp01((health - .12) / .83);
    // At full health there is no dry art behind the original silhouette.
    // Below full health the dry cliff fills the newly exposed rock.
    if (health < .995) ctx.drawImage(dry, x, 0, w, h);
    ctx.save();
    ctx.globalAlpha *= green;
    ctx.drawImage(land, x, 0, w, h);
    ctx.restore();

    if (mc) {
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
      if(shallow) this.fallsOutlet(ctx,shallow,health,time);
      const full=health>=.995;
      if(full){
        ctx.drawImage(moving,x,0,w,h);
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
          ctx.drawImage(shaped,x,0,w,h);
        }
      }
      // Impact droplets follow small ballistic arcs; the number and spread
      // are controlled by the same river health. No splash survives drought.
      const impactY=61;
      const count=Math.ceil(30*Math.sqrt(health));
      for(let i=0;i<count;i++){
        const p=(time*(1.45+(i%4)*.15)+i*.193)%1;
        const side=i%2===0?-1:1;
        const travel=(3+i%13)*Math.sqrt(health);
        const px=102+side*(2+p*travel);
        const py=impactY-Math.sin(p*Math.PI)*(2+i%6)*Math.sqrt(health)+p*2;
        const alpha=Math.sin(p*Math.PI)*.88;
        ctx.fillStyle='rgba(218,253,255,'+alpha+')';
        ctx.fillRect(Math.round(px),Math.round(py),health>.45&&i%4===0?2:1,1);
      }
    }
    ctx.restore();
    return true;
  }

  grass(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, riverPct: number, time: number): boolean {
    const name = riverPct > 0.35 ? 'grass-lush' : 'grass-dry';
    if (!this.get(name)) return false;
    // Every original obstacle is still identifiable, without a rectangular backing.
    const columns = Math.max(1, Math.ceil(w / 20));
    const rows = Math.max(1, Math.ceil(h / 19));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        let seed = Math.imul(x * 31 + i + 1, 73856093) ^ Math.imul(y * 29 + j + 1, 19349663);
        seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0;
        if (i + j > 0 && seed % 4 === 0) continue;
        const cw = w / columns;
        const ch = h / rows;
        const gx = x + (i + 0.22 + (seed % 61) / 100) * cw;
        const gy = y + (j + 0.35 + ((seed >>> 8) % 61) / 100) * ch;
        const sway = Math.sin(time * 2 + seed % 31) * 0.45;
        const size = Math.min(cw + 1, 6 + seed % 8);
        const flower = riverPct > 0.60 && seed % 13 === 0;
        const sprite = flower && this.get('flower-lush') ? 'flower-lush' : name;
        const image = this.get(sprite);
        if (!image) continue;
        const scale = Math.min(size / image.naturalWidth, Math.min(ch, 10) / image.naturalHeight);
        const dw = Math.max(1, Math.round(image.naturalWidth * scale));
        const dh = Math.max(1, Math.round(image.naturalHeight * scale));
        const pixelScale = Math.max(1, Math.abs(ctx.getTransform().a));
        const drawX = Math.round((gx + sway - dw / 2) * pixelScale) / pixelScale;
        ctx.drawImage(image, drawX, Math.round(gy - dh), dw, dh);
      }
    }
    ctx.restore();
    return true;
  }

  hero(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 'left' | 'right', walking: boolean, walkTime: number, working: boolean): boolean {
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
    ctx.drawImage(image, snap(-width / 2), -height, width, height);
    ctx.restore();
    return true;
  }

  villager(ctx: CanvasRenderingContext2D, id: string, x: number, y: number): boolean {
    if (!['carmen', 'bruno', 'rosa', 'sofia', 'mateo'].includes(id)) return false;
    return this.draw(ctx, 'npc-' + id, x, y + 1, 23, 25);
  }

  fountain(ctx: CanvasRenderingContext2D, riverPct: number, time: number): boolean {
    const variants = ['fountain-lush', 'fountain-low', 'fountain-dry'];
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
    return this.draw(ctx, riverPct >= 0.45 ? 'rock-lush' : 'rock-dry', x + w / 2, y + h, w, h + 4);
  }

  building(ctx: CanvasRenderingContext2D, name: VillageBuilding, x: number, y: number, w: number, h: number, riverPct: number): boolean {
    const threshold = name === 'smith' ? 0.25 : name === 'fruit' ? 0.30 : 0.35;
    const variant = riverPct < threshold ? 'dry' : 'lush';
    // Preload both environmental states so a transition does not flash.
    this.get(name + '-lush');
    this.get(name + '-dry');
    return this.draw(ctx, name + '-' + variant, x + w / 2, y + h, w + 4, Math.round(h * 1.65));
  }

  tree(ctx: CanvasRenderingContext2D, x: number, baseY: number, width: number, riverPct: number, pink = false): boolean {
    const name = riverPct <= 0.36 ? 'tree-dry' : pink ? 'tree-pink' : 'tree-lush';
    return this.draw(ctx, name, x, baseY, width, Math.round(width * 1.25));
  }
}
