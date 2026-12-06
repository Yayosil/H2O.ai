import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveVisualPolish,resolveRasterViewport,samplingQuality,setRasterSampling,drawRaster,snapArtCoordinate} from '../src/game/render/rasterSampling';

test('Native 1080p, exact transform and unchanged logical field of view',()=>{
 const r=resolveRasterViewport(1920,1080,1,1080,true,'auto');
 assert.deepEqual([r.backingW,r.backingH,r.scale,r.viewH,r.smooth],[1920,1080,3.375,320,true]);
 assert.ok(Math.abs(r.viewW*r.scale-r.backingW)<1e-6);
 const browser=resolveRasterViewport(1910,1069,1,1080,true,'auto');
 assert.deepEqual([browser.backingW,browser.backingH],[1910,1069]);
 const wide=resolveRasterViewport(1920,1080,1,1080,true,'wide_view');
 assert.equal(wide.viewH,440);
 assert.equal(wide.backingH,1080);
});
test('Presets, high DPI and original strict/disabled modes are retained',()=>{
 assert.equal(resolveRasterViewport(1920,1080,1,720,false,'auto').backingH,720);
 assert.equal(resolveRasterViewport(1536,864,1.25,1080,true,'auto').backingW,1920);
 assert.deepEqual(Object.values(resolveRasterViewport(1920,1080,1,1080,true,'pixel_crisp')).slice(2),[1707,960,3,false]);
 const old=resolveRasterViewport(1920,1080,1,1080,true,'auto',false);
 assert.deepEqual([old.backingW,old.backingH,old.scale,old.smooth],[2276,1280,4,false]);
});
test('Sampling is exact at integer factors and moderate for fractional resampling',()=>{
 assert.equal(samplingQuality(2,2),null);
 assert.equal(samplingQuality(1.125,1.125),'low');
 assert.equal(samplingQuality(.5,1),'medium');
});
test('Sampling scopes flags and preserves raw draw args, including mirror',()=>{
 const calls:unknown[][]=[];
 const ctx={imageSmoothingEnabled:false,imageSmoothingQuality:'low',
  getTransform(){return {a:-3.375,b:0,c:0,d:3.375,e:0,f:0}},
  drawImage(this:CanvasRenderingContext2D,...args:unknown[]){calls.push([this.imageSmoothingEnabled,this.imageSmoothingQuality,...args])}
 } as unknown as CanvasRenderingContext2D;
 const img={naturalWidth:180,naturalHeight:150} as HTMLImageElement;
 setRasterSampling(ctx,true);drawRaster(ctx,img,0,0,60,50);
 assert.deepEqual(calls[0],[true,'low',img,0,0,60,50]);
 assert.equal(ctx.imageSmoothingEnabled,false);
 setRasterSampling(ctx,false);drawRaster(ctx,img,0,0,60,50);
 assert.equal(calls[1][0],false);
});
test('Physical snap stays on backing-pixel grid without coarse world jumps',()=>{
 const ctx={getTransform(){return {a:3.375,d:3.375,e:-120,f:-40}}} as unknown as CanvasRenderingContext2D;
 setRasterSampling(ctx,true);
 const p=snapArtCoordinate(ctx,20.37,'x');
 assert.ok(Math.abs((p*3.375-120)-Math.round(p*3.375-120))<1e-6);
 assert.ok(Math.abs(p-20.37)<.15);
});

test('Legacy profile reproduces backing size of the accepted PC measurement',()=>{
 const r=resolveRasterViewport(1910,1069,1,1080,true,'auto',false);
 assert.deepEqual([r.backingW,r.backingH,r.scale],[2288,1280,4]);
});

test('Approved profile defaults to smooth, with explicit legacy fallback',()=>{
 assert.equal(resolveVisualPolish(''),true);
 assert.equal(resolveVisualPolish('?visual=suave'),true);
 assert.equal(resolveVisualPolish('?visual=nitido'),false);
});
