import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {childhoodPose,incidentPose,robotDeathPose,renderComicPilot} from '../src/game/comicPilot.ts';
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

test('La patada coincide con el golpe, el robot vuela y desaparece al llegar al agua',()=>{
  const a=incidentPose(3.54),b=incidentPose(4.15),c=incidentPose(4.8),d=incidentPose(5.4);
  assert.equal(a.rabbit,0);assert.equal(b.rabbit,2);
  assert.equal(b.robot,1);assert.equal(b.robotX,188);
  assert.ok(c.robotX>b.robotX&&c.robotY<b.robotY);
  assert.equal(d.robotVisible,false);
  assert.equal(incidentPose(9).rabbitVisible,false);
});
test('El robot se avería tras salpicadura y explota cuando llega el estruendo',()=>{
  assert.equal(robotDeathPose(4.29).robot,0);
  assert.equal(robotDeathPose(4.3).splash,true);
  assert.equal(robotDeathPose(5.6).boom,true);
  assert.equal(robotDeathPose(6.3).boom,false);
  assert.equal(robotDeathPose(7).robot,3);
  assert.equal(robotDeathPose(10).smoke,false);
});
test('El atlas del incidente tiene doce celdas RGBA y los dos capítulos se componen por capas',()=>{
  const b=readFileSync('public/art/intro/incident-actors.png');
  assert.equal(b.readUInt32BE(16),400);assert.equal(b.readUInt32BE(20),300);assert.equal(b[25],6);
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const assets={background:img(320,180),actors:img(400,200),oath:img(320,180),incident:img(400,300)};
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},fillRect(){},save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(renderComicPilot(ctx,'rabbit_attack',4.15,assets),true);
  assert.equal(draws.length,4);
  assert.equal(renderComicPilot(ctx,'robot_death',5.6,assets),true);
  assert.equal(draws.length,7);
  assert.equal(renderComicPilot(ctx,'rabbit_attack',4.15,{...assets,incident:undefined}),false);
});
