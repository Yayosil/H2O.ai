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

  // Mirrored texture borders keep scrolling water continuous. Clip in world
  // coordinates so the water's appearance never changes the collision map.
  private riverTexture(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number, shift = 0): void {
    const tile = 224;
    const offset = ((shift % tile) + tile) % tile;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (let ty = y + offset - tile; ty < y + h; ty += tile) {
      for (let tx = 102 - tile / 2; tx < x + w; tx += tile) {
        ctx.drawImage(image, tx, ty, tile, tile);
      }
    }
    ctx.restore();
  }

  river(ctx: CanvasRenderingContext2D, bottom: number, riverPct: number, time: number): boolean {
    const deep = this.get('river-deep');
    const shallow = this.get('river-shallow');
    const mud = this.get('river-mud');
    const bank = this.get('river-bank');
    const bankDry = this.get('river-bank-dry');
    if (!deep || !shallow || !mud || !bank || !bankDry) return false;
    const health = Math.max(0, Math.min(1, riverPct));
    const width = Math.max(health > 0.02 ? 6 : 0, Math.round(112 * health));
    const left = Math.round(102 - width / 2);
    const top = 46;
    const height = bottom - top;
    const scale = Math.max(1, Math.abs(ctx.getTransform().a));
    const snap = (n: number) => Math.round(n * scale) / scale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.beginPath();
    ctx.rect(42, top, 120, height);
    ctx.clip();
    this.riverTexture(ctx, mud, 42, top, 120, height);
    if (width > 4) {
      // The exposed mud grows outward continuously from the shrinking channel.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(left, top);
      const edge = Math.min(2.5, width * 0.12);
      for (let y = top + 8; y < bottom; y += 8) {
        ctx.lineTo(left + edge * (0.5 + 0.5 * Math.sin(y * 0.12)), y);
      }
      ctx.lineTo(left, bottom);
      ctx.lineTo(left + width, bottom);
      for (let y = bottom - 8; y > top; y -= 8) {
        ctx.lineTo(left + width - edge * (0.5 + 0.5 * Math.sin(y * 0.11 + 1.2)), y);
      }
      ctx.lineTo(left + width, top);
      ctx.closePath();
      ctx.clip();
      const flow = snap(time * (4 + 7 * health));
      this.riverTexture(ctx, shallow, left, top, width, height, flow);
      if (width > 20) {
        const inner = Math.min(14, width * 0.19);
        ctx.save();
        ctx.globalAlpha *= Math.min(1, health * 1.3);
        this.riverTexture(ctx, deep, left + inner, top, width - inner * 2, height, flow);
        ctx.restore();
      }
      // Gentle moving highlights rather than rapidly flashing white pixels.
      if (width >= 12) {
        for (let i = 0; i < 28; i++) {
          const y = top + (i * 61 + time * (12 + 8 * health)) % height;
          const x = left + 4 + (i * 19 % Math.max(1, width - 8));
          ctx.fillStyle = 'rgba(187,244,245,' + (0.12 + 0.17 * (0.5 + 0.5 * Math.sin(time * 2 + i))) + ')';
          ctx.fillRect(snap(x), snap(y), Math.min(5, width - 5), 0.7);
        }
      }
      ctx.restore();
    }
    // Decorative banks stay at the original full river boundary, including
    // during drought. They are never scaled with the shrinking water.
    const bankImage = health > 0.45 ? bank : bankDry;
    for (let y = top - 4, i = 0; y < bottom; y += 45, i++) {
      const h = 48 + (i % 3) * 3;
      const w = 23 + (i % 2) * 3;
      ctx.drawImage(bankImage, 42 - 3 + (i % 3), y, w, h);
      ctx.save();
      ctx.translate(162 + 3 - ((i + 1) % 3), y + (i % 2) * 4);
      ctx.scale(-1, 1);
      ctx.drawImage(bankImage, 0, 0, w, h);
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  waterfall(ctx: CanvasRenderingContext2D, riverPct: number, time: number): boolean {
    const lush = this.get('waterfall-lush');
    const dry = this.get('waterfall-dry');
    const shallow = this.get('river-shallow');
    const deep = this.get('river-deep');
    if (!lush || !dry || !shallow || !deep) return false;
    const health = Math.max(0, Math.min(1, riverPct));
    const cx = 102;
    const x = 39, w = 126, h = 79;
    const scale = Math.max(1, Math.abs(ctx.getTransform().a));
    const snap = (v: number) => Math.round(v * scale) / scale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(dry, x, 0, w, h);

    if (health > 0.02) {
      const riverWidth = Math.max(6, Math.round(112 * health));
      const fallWidth = Math.min(riverWidth, Math.max(5, 55 * health));
      const half = fallWidth / 2;
      const top = 19, bottom = 57;
      const flow = snap(time * (4 + 7 * health));

      // Restore wet greenery on the cliff sides, without painting a fixed
      // waterfall or a second static pool across the river.
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, 29, 65);
      ctx.rect(x + w - 29, 0, 29, 65);
      ctx.clip();
      ctx.globalAlpha *= Math.min(1, health * 1.25);
      ctx.drawImage(lush, x, 0, w, h);
      ctx.restore();

      // The impact pool widens into exactly the same channel and texture
      // phase as river(), covering the old illustration's bottom edge.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - half, 49);
      ctx.quadraticCurveTo(cx - half - 5, 62, cx - riverWidth / 2, 79);
      ctx.lineTo(cx - riverWidth / 2, 86);
      ctx.lineTo(cx + riverWidth / 2, 86);
      ctx.lineTo(cx + riverWidth / 2, 79);
      ctx.quadraticCurveTo(cx + half + 5, 62, cx + half, 49);
      ctx.closePath();
      ctx.clip();
      this.riverTexture(ctx, shallow, cx - riverWidth / 2, 46, riverWidth, 40, flow);
      if (riverWidth > 20) {
        const inner = Math.min(14, riverWidth * 0.19);
        ctx.save();
        ctx.globalAlpha *= Math.min(1, health * 1.3);
        this.riverTexture(ctx, deep, cx - riverWidth / 2 + inner, 46, riverWidth - inner * 2, 40, flow);
        ctx.restore();
      }
      ctx.restore();

      // Use the original illustrated water as a scrolling texture, isolated
      // from the rock and vegetation. Two mirrored strips form a continuous
      // falling curtain; geometry is anchored to the actual river center.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - half, top);
      ctx.quadraticCurveTo(cx - half * 0.88, 33, cx - half * 1.06, bottom);
      ctx.lineTo(cx + half * 1.06, bottom);
      ctx.quadraticCurveTo(cx + half * 0.88, 33, cx + half, top);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#167c9e';
      ctx.fillRect(cx - half * 1.1, top, fallWidth * 1.1, bottom - top);
      const sw = lush.naturalWidth * 0.34;
      const sh = lush.naturalHeight * 0.38;
      const sx = lush.naturalWidth * 0.32;
      const sy = lush.naturalHeight * 0.28;
      const stripH = 32;
      const phase = snap(time * (20 + 20 * health)) % (stripH * 2);
      for (let i = -1; i <= 1; i++) {
        const yy = top + phase - stripH * 2 + i * stripH * 2;
        ctx.drawImage(lush, sx, sy, sw, sh, cx - half * 1.1, yy, fallWidth * 1.1, stripH);
        ctx.save();
        ctx.translate(0, yy + stripH * 2);
        ctx.scale(1, -1);
        ctx.drawImage(lush, sx, sy, sw, sh, cx - half * 1.1, 0, fallWidth * 1.1, stripH);
        ctx.restore();
      }
      for (let i = 0; i < 14; i++) {
        const t = ((time * (24 + 18 * health) + i * 13) % (bottom - top)) / (bottom - top);
        const px = cx - half * 0.88 + (i * 17 % 97) / 97 * half * 1.76;
        ctx.fillStyle = 'rgba(205,250,255,' + (Math.sin(t * Math.PI) * 0.55) + ')';
        ctx.fillRect(snap(px), snap(top + t * (bottom - top)), 0.8, 4 + i % 4);
      }
      ctx.restore();

      // Soft, moving foam at the crest and impact, with ripples carried
      // downstream instead of a hard horizontal line.
      for (let i = 0; i < 26; i++) {
        const p = (time * 0.8 + i * 0.137) % 1;
        const spread = half + Math.min(half * 0.6, 6) * p;
        const px = cx + Math.sin(i * 2.399) * spread;
        const py = bottom - 3 + p * 12 + Math.cos(i * 1.7) * 2;
        ctx.globalAlpha = Math.sin(p * Math.PI) * Math.min(0.85, health * 2);
        ctx.fillStyle = i % 3 === 0 ? '#f0ffff' : '#a4e9ee';
        ctx.fillRect(snap(px), snap(py), 1 + i % 3, 1.2);
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const p = (time * 0.48 + i / 4) % 1;
        const radius = Math.max(1, Math.min(riverWidth / 2 - 0.5, half * (0.8 + p * 0.6)));
        ctx.strokeStyle = 'rgba(188,244,249,' + ((1 - p) * 0.42 * health) + ')';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(cx, bottom + 4 + p * 22, radius, 1.5 + p * 2.5, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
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
