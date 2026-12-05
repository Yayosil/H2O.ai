import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {childhoodPose,renderComicPilot} from '../src/game/comicPilot.ts';
test('Piloto: fondos de 320×180 y ocho poses independientes en RGBA',()=>{
  for(const [name,w,h] of [['childhood-bg',320,180],['oath-corrected',320,180],['childhood-actors',400,200]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
    if(name==='childhood-actors')assert.equal(b[25],6);
  }
  const frames=Array.from({length:64},(_,i)=>childhoodPose(i/10));
  assert.deepEqual([...new Set(frames.map(p=>p.kid))].sort(),[0,1,2,3]);
  assert.deepEqual([...new Set(frames.map(p=>p.robot))].sort(),[0,1,2,3]);
  assert.ok(frames.every(p=>p.robotX>=179&&p.robotX<=197));
});
test('Piloto cae al original si faltan recursos; dibuja las capas con anclaje estable',()=>{
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const a={background:img(320,180),actors:img(400,200),oath:img(320,180)};
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},fillRect(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(renderComicPilot(ctx,'childhood',1,a),true);
  assert.equal(draws.length,3);
  assert.equal(renderComicPilot(ctx,'oath',5,a),true);
  assert.equal(renderComicPilot(ctx,'plan',1,a),false);
  assert.equal(renderComicPilot(ctx,'childhood',1,{...a,actors:img(1,1)}),false);
});
