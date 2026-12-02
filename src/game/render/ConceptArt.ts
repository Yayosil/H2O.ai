/**
 * Image-backed scene artwork. World coordinates and collision footprints
 * remain independent of sprite dimensions. Legacy drawing is the fallback
 * while an image is loading or when artwork is unavailable.
 */
export type VillageBuilding = 'smith' | 'bakery' | 'carmen' | 'tavern' | 'fruit' | 'farm';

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
