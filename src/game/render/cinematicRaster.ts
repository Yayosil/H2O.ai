import { isRasterSampling, setRasterSampling } from './rasterSampling';

/** Preserve the logical stage and match the actual display, including Windows scaling.
 * Cap both axes together; never allocate a full desktop-sized buffer for a small window. */
export function cinemaSize(width: number, height: number, dpr: number) {
  const scale = Math.min(dpr, 3840 / width, 2160 / height);
  return { width: Math.max(320, Math.round(width * scale)), height: Math.max(180, Math.round(height * scale)) };
}

type Context = CanvasRenderingContext2D;
type Cells = WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>;
const scenes = new WeakMap<Context, Cells>();

export function fitCinema(canvas: HTMLCanvasElement | null, enabled: boolean) {
  const ctx = enabled && canvas?.getContext('2d');
  if (!ctx || !canvas) return () => {};
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const size = cinemaSize(box.width, box.height, window.devicePixelRatio || 1);
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;
  };
  resize();
  setRasterSampling(ctx, true);
  scenes.set(ctx, new WeakMap());
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', resize);
    setRasterSampling(ctx, false);
    scenes.delete(ctx);
  };
}

// Keep the centre, four edges and palette of every source pixel. A corner may
// continue a matching diagonal, never a lone highlight or a horizontal stroke.
export function polishCorners(src: ImageData, out: ImageData) {
  const { width: w, height: h, data } = src;
  const pixels = new Uint32Array(data.buffer, data.byteOffset, w * h);
  const result = new Uint32Array(out.data.buffer, out.data.byteOffset, w * h * 9);
  const row = w * 3;
  const alike = (i: number, j: number) => {
    if (pixels[i] === pixels[j]) return true;
    const a = i * 4, b = j * 4;
    return data[a+3] === 255 && data[b+3] === 255 &&
      Math.abs(data[a]-data[b]) <= 24 && Math.abs(data[a+1]-data[b+1]) <= 24 &&
      Math.abs(data[a+2]-data[b+2]) <= 24;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y*w+x, o = y*3*row+x*3, p = pixels[i];
    const u = i-w, d = i+w, l = i-1, r = i+1;
    // Never infer a neighbour beyond a crop, even at the edge of a full atlas.
    const diagonal = x>0 && y>0 && x+1<w && y+1<h && !alike(u,d) && !alike(l,r);
    result[o+1] = result[o+row] = result[o+row+1] = result[o+row+2] = result[o+2*row+1] = p;
    result[o]         = diagonal && alike(l,u) ? pixels[l] : p;
    result[o+2]       = diagonal && alike(r,u) ? pixels[r] : p;
    result[o+2*row]   = diagonal && alike(l,d) ? pixels[l] : p;
    result[o+2*row+2] = diagonal && alike(r,d) ? pixels[r] : p;
  }
}

/** Work once per cell, never on the live stage or across atlas seams. */
function polishCell(image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const cell = document.createElement('canvas');
  cell.width = w;
  cell.height = h;
  const c = cell.getContext('2d', {willReadFrequently:true});
  if (!c) return;
  c.drawImage(image, x,y,w,h, 0,0,w,h);
  const src = c.getImageData(0,0,w,h);
  cell.width = w*3;
  cell.height = h*3;
  const out = c.createImageData(cell.width,cell.height);
  polishCorners(src,out);
  c.putImageData(out,0,0);
  return cell;
}

export function drawComicCell(ctx: Context, image: HTMLImageElement,
  sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number) {
  const scene = scenes.get(ctx);
  if (scene) {
    let frames = scene.get(image);
    if (!frames) { frames = new Map(); scene.set(image,frames); }
    const key = [sx,sy,sw,sh].join(':');
    let cell = frames.get(key);
    if (!cell) {
      cell = polishCell(image,sx,sy,sw,sh);
      if (cell) frames.set(key,cell);
    }
    if (cell) {
      const previous = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cell,x,y,w,h);
      ctx.imageSmoothingEnabled = previous;
      return;
    }
  }
  ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h);
}

export function drawComicImage(ctx: Context, image: HTMLImageElement, x: number, y: number,
  w = image.naturalWidth, h = image.naturalHeight) {
  if (!isRasterSampling(ctx)) return ctx.drawImage(image,x,y,w,h);
  drawComicCell(ctx,image,0,0,image.naturalWidth,image.naturalHeight,x,y,w,h);
}
