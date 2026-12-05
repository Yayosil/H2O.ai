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
  assert.equal(getHeroPose('front',false,0,2,0,true).kind,'motion');
  assert.equal(getHeroPose('front',false,0,2,0,true,undefined,'pour').col,3);
  assert.equal(getHeroPose('back',false,0,4,1,true).row,2);
  assert.equal(getHeroPose('right',false,0,5,1,true).col,3);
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
  for(const name of ['motion','advanced','tools-front','tools-back','tools-side','water-front','water-back','water-side']){
    const png=readFileSync('public/art/reboot/hero-'+name+'.png');
    assert.equal(png.readUInt32BE(16),720);
    assert.equal(png.readUInt32BE(20),name==='advanced'?300:450);
  }
});
