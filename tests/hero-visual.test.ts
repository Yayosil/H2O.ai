import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { directionFromDelta,getHeroPose,updateDestination } from '../src/game/heroVisual.ts';
test('Dirección real y persistencia de reposo',()=>{
  assert.equal(directionFromDelta(0,-5,'right'),'back');
  assert.equal(directionFromDelta(0,5,'right'),'front');
  assert.equal(directionFromDelta(-5,1,'front'),'left');
  assert.equal(directionFromDelta(0,0,'back'),'back');
  assert.equal(getHeroPose('back',true,.3).row,2);
  assert.equal(getHeroPose('left',false,0).mirror,true);
});
test('Golpes por herramienta y recogida/entrega por evento real',()=>{
  assert.equal(getHeroPose('back',false,0,1,0,false,{kind:'rock',level:1,life:.18}).row,1);
  assert.equal(getHeroPose('right',false,0,1,0,false,{kind:'tree',level:3,life:.18}).atlas,'hero-advanced');
  assert.equal(getHeroPose('front',false,0,2,0,true).kind,'water');
  assert.equal(getHeroPose('front',false,0,2,0,true).empty,true);
  assert.equal(getHeroPose('front',false,0,2,0,true,undefined,'pour').col,3);
  assert.equal(getHeroPose('back',false,0,4,1,true).row,2);
  assert.equal(getHeroPose('right',false,0,5,1,true).col,0);
});
test('Destino nuevo, persistente y desvanecido',()=>{
  const d=updateDestination(null,5,9,1)!;
  assert.equal(updateDestination(d,5,9,2),d);
  assert.equal(updateDestination(d,6,9,2)?.started,2);
  const e=updateDestination(d,null,null,3)!;
  assert.equal(e.ended,3);
  assert.equal(updateDestination(e,null,null,3.3),null);
});
test('Los ocho atlas tienen celdas y dimensiones esperadas',()=>{
  for(const name of ['motion','advanced','tools-front','tools-back','tools-side','water-front','water-back','water-side','carry-bucket','carry-double','carry-cart']){
    const png=readFileSync('public/art/reboot/hero-'+name+'.png');
    assert.equal(png.readUInt32BE(16),720);
    assert.equal(png.readUInt32BE(20),name==='advanced'?300:450);
  }
});

test('Contenedores mantienen atlas y anclaje entre vacío, parcial y lleno en todas las direcciones',()=>{
  for(const [level,atlas] of [[2,'hero-carry-bucket'],[3,'hero-carry-double'],[4,'hero-carry-cart'],[5,'hero-carry-cart']] as const)
    for(const dir of ['front','back','left','right'] as const)
      for(const fill of [0,.03,.5,1]){
        const a=getHeroPose(dir,true,.23,level,fill,true);
        assert.equal(a.atlas,atlas);assert.equal(a.empty,fill===0);assert.equal(a.fill,fill);
        assert.equal(a.mirror,dir==='left');
      }
});

test('La cubeta lateral recorre las cuatro poses sin sustituir el agarre al vaciarse',()=>{
 for(const direction of ['left','right'] as const){
  for(const fill of [0,.45,1]){
   const frames=[0,1,2,3].map(n=>getHeroPose(direction,true,n/8,2,fill,true));
   assert.deepEqual(frames.map(p=>p.col),[1,2,3,0]);
   assert(frames.every(p=>p.row===1&&p.atlas==='hero-carry-bucket'&&p.mirror===(direction==='left')&&p.fill===fill));
  }
 }
});

import {crossesFootfall,gaitFrame} from '../src/game/render/gait';
test('Ocho fases continuas al cambiar de sentido, nivel y carga',()=>{
 for(const direction of ['front','back','left','right'] as const){
  for(const level of [1,2,3,4,5]){
   for(const fill of [0,.4,1]){
    const poses=Array.from({length:8},(_,i)=>getHeroPose(direction,true,i/16,level,fill,true));
    assert.deepEqual(poses.map(p=>p.phase),[0,1,2,3,4,5,6,7]);
    assert(poses.every(p=>p.col>=0&&p.col<4&&p.mirror===(direction==='left')));
    assert.deepEqual(getHeroPose(direction,true,.5,level,fill,true),poses[0]);
    assert.equal(getHeroPose(direction,false,.3,level,fill,true).phase,undefined);
   }
  }
 }
});
test('Los dos apoyos de cada ciclo disparan los mismos pasos a 30 y 60 FPS',()=>{
 for(const fps of [30,60]){
  let steps=0;
  for(let i=1;i<=fps;i++){
   if(crossesFootfall((i-1)/fps,i/fps)){
    steps++;assert([0,4].includes(gaitFrame(i/fps).phase));
   }
  }
  assert.equal(steps,4);
 }
 assert(!crossesFootfall(.35,.35));
});
test('Golpe, recogida y descarga interrumpen la marcha sin heredar el vaivén',()=>{
 for(const action of ['scoop','pour'] as const){
  const p=getHeroPose('left',true,.3,4,.5,true,undefined,action,.125);
  assert.equal(p.actionTime,.5);assert.equal(p.phase,undefined);
  assert.equal(p.col,action==='pour'?3:0);
 }
 for(const kind of ['tall_grass','rock','tree'] as const){
  const poses=[0,.09,.19,.31].map(life=>getHeroPose('front',true,.3,2,0,true,{kind,life,level:1}));
  assert.deepEqual(poses.map(p=>p.col),[0,1,2,3]);assert(poses.every(p=>p.phase===undefined));
 }
});
