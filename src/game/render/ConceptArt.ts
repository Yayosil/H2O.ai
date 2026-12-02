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
