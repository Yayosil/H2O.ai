/** Candidate: keep original art; sample only actual fractional raster draws.
 * Procedural pixels, fonts, cache generation and the strict mode retain their original path.
 */
import type { ScaleMode } from '../types';

/** Approved default; explicit visual=nitido restores the previous raster profile. */
export function resolveVisualPolish(search: string): boolean {
  return new URLSearchParams(search).get('visual') !== 'nitido';
}
export const visualPolish = import.meta.env?.MODE==='demo'||typeof window !== 'undefined' && resolveVisualPolish(window.location.search);

export function resolveRasterViewport(cssW: number, cssH: number, dpr: number, targetHeight: number,
  recommended: boolean, mode: ScaleMode, enabled = true) {
  const aspect = cssW / cssH, landscape = cssW >= cssH;
  const height = mode === 'wide_view'
    ? landscape ? 440 : Math.max(360, Math.round(330 / aspect))
    : landscape ? 320 : Math.max(320, Math.round(280 / aspect));
  const width = Math.max(landscape ? 320 : 1, Math.round(height * aspect));
  const requestedH = landscape ? targetHeight : Math.round(targetHeight / aspect);
  const smooth = enabled && mode !== 'pixel_crisp';
  const legacyScale = mode === 'pixel_crisp' ? Math.max(1, Math.round(requestedH / height)) :
    Math.max(1,Math.ceil((recommended?Math.max(requestedH,Math.round(cssH*dpr)):requestedH)/height));
  // Auto matches monitor pixels; explicit presets keep their selected vertical resolution.
  const backingH = smooth
    ? Math.max(240, recommended ? Math.round(cssH * dpr) : requestedH)
    : Math.max(240, height * legacyScale);
  const scale = backingH / height;
  const backingW = smooth ? Math.max(320, Math.round(cssW / cssH * backingH))
    : Math.max(320, Math.round(width * scale));
  return {viewW: smooth ? backingW / scale : width, viewH: height, backingW, backingH, scale, smooth};
}

type RasterArgs = [number, number] | [number, number, number, number] |
  [number, number, number, number, number, number, number, number];
type RasterContext = CanvasRenderingContext2D;
const smoothContexts = new WeakSet<RasterContext>();
const isolated = new WeakMap<CanvasImageSource, Map<string, HTMLCanvasElement>>();
const nearInt = (v:number) => v >= 1 && Math.abs(v - Math.round(v)) < 1e-6;
export function samplingQuality(sx: number, sy: number): ImageSmoothingQuality | null {
  if (nearInt(sx) && nearInt(sy)) return null;
  return Math.min(sx, sy) < .75 ? 'medium' : 'low';
}
export function setRasterSampling(ctx: RasterContext, enabled: boolean) {
  if (enabled) smoothContexts.add(ctx); else smoothContexts.delete(ctx);
}
export function isRasterSampling(ctx: RasterContext) { return smoothContexts.has(ctx); }
export function snapArtCoordinate(ctx: RasterContext, value: number, axis: 'x'|'y') {
  if (!isRasterSampling(ctx)) return Math.round(value);
  const t=ctx.getTransform(), factor=axis==='x'?t.a:t.d, offset=axis==='x'?t.e:t.f;
  return factor ? (Math.round(value*factor+offset)-offset)/factor : value;
}
function originalDraw(ctx: RasterContext, image: CanvasImageSource, args: RasterArgs) {
  if(args.length===2)ctx.drawImage(image,...args);
  else if(args.length===4)ctx.drawImage(image,...args);
  else ctx.drawImage(image,...args);
}
export function drawRaster(ctx: RasterContext, image: CanvasImageSource, ...args: RasterArgs): void {
  if (!isRasterSampling(ctx)) {originalDraw(ctx,image,args);return;}
  const src=image as HTMLImageElement;
  const sw=args.length===8?args[2]:src.naturalWidth||src.width;
  const sh=args.length===8?args[3]:src.naturalHeight||src.height;
  const dw=args.length===8?args[6]:args.length===4?args[2]:sw;
  const dh=args.length===8?args[7]:args.length===4?args[3]:sh;
  const t=ctx.getTransform();
  const quality=samplingQuality(Math.abs(dw*Math.hypot(t.a,t.b)/sw),Math.abs(dh*Math.hypot(t.c,t.d)/sh));
  const prev=ctx.imageSmoothingEnabled, prevQuality=ctx.imageSmoothingQuality;
  try {
    if(prev!==!!quality)ctx.imageSmoothingEnabled=!!quality;
    if(quality&&prevQuality!==quality)ctx.imageSmoothingQuality=quality;
    originalDraw(ctx,image,args);
  }finally{
    if(ctx.imageSmoothingEnabled!==prev)ctx.imageSmoothingEnabled=prev;
    if(ctx.imageSmoothingQuality!==prevQuality)ctx.imageSmoothingQuality=prevQuality;
  }
}
/** Separate tightly packed cells only where the audit found no safe gutter. */
export function drawIsolatedRaster(ctx: RasterContext, image: CanvasImageSource,
  sx: number,sy: number,sw: number,sh: number,dx: number,dy: number,dw: number,dh: number) {
  if(!isRasterSampling(ctx)){ctx.drawImage(image,sx,sy,sw,sh,dx,dy,dw,dh);return;}
  let cells=isolated.get(image);
  if(!cells){cells=new Map();isolated.set(image,cells);}
  const key=[sx,sy,sw,sh].join(':');
  let cell=cells.get(key);
  if(!cell){
    const c=document.createElement('canvas');c.width=sw;c.height=sh;
    const cc=c.getContext('2d');
    if(!cc){ctx.drawImage(image,sx,sy,sw,sh,dx,dy,dw,dh);return;}
    cc.imageSmoothingEnabled=false;cc.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
    cells.set(key,c);cell=c;
  }
  drawRaster(ctx,cell,dx,dy,dw,dh);
}
