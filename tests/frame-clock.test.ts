import assert from 'node:assert/strict';
import test from 'node:test';
import {FrameGate,normalizeFrameLimit,startFrameLoop} from '../src/game/frameClock';

test('30/60 limits across common monitor refresh rates without accumulating drift',()=>{
 for(const hz of [30,60,75,90,120,144,165,240]){
  for(const limit of [30,60] as const){
   const gate=new FrameGate();let count=0;
   for(let i=0;i<hz*60;i++)if(gate.ready(i*1000/hz,limit))count++;
   assert.ok(Math.abs(count-Math.min(hz,limit)*60)<=1,`${hz} Hz / ${limit} FPS: ${count}`);
  }
 }
});
test('live change, stall and invalid persisted values',()=>{
 const gate=new FrameGate();
 assert.equal(gate.ready(0,60),true);
 assert.equal(gate.ready(8,60),false);
 assert.equal(gate.ready(8,30),true);
 assert.equal(gate.ready(24,30),false);
 assert.equal(gate.ready(10008,30),true);
 assert.equal(gate.ready(10009,30),false);
 assert.equal(normalizeFrameLimit(30),30);
 for(const bad of [undefined,null,0,144,'30'])assert.equal(normalizeFrameLimit(bad),60);
});
test('cancel removes the next callback, and skipping frames still schedules',()=>{
 let next=0;const callbacks=new Map<number,FrameRequestCallback>();
 const old=globalThis.window;
 Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:{
  requestAnimationFrame(fn:FrameRequestCallback){callbacks.set(++next,fn);return next},
  cancelAnimationFrame(id:number){callbacks.delete(id)}
 }});
 try{
  let count=0;const stop=startFrameLoop(()=>count++,()=>30);
  for(const time of [0,8,16,33.4,41.7]){
   const [id,fn]=[...callbacks][0];callbacks.delete(id);fn(time);
  }
  assert.equal(count,2);stop();assert.equal(callbacks.size,0);
 }finally{if(old===undefined)delete (globalThis as any).window;else globalThis.window=old}
});
