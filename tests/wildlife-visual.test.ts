import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {landAlive,petEligible,petPose,landFrame,PET_SPEECH,PET_DURATION} from '../src/game/wildlifeVisual.ts';
test('Los animales conservan umbrales ambientales y los tímidos no aceptan caricias',()=>{
 assert.equal(landAlive('rabbit',.44,0),false);
 assert.equal(landAlive('rabbit',.45,0),true);
 assert.equal(landAlive('deer',.64,0),false);
 assert.equal(landAlive('deer',1,85),false);
 assert.equal(petEligible('rabbit',0,1,0,12),true);
 assert.equal(petEligible('rabbit',1,1,0,12),false);
 assert.equal(petEligible('deer',1,1,0,20),true);
 assert.equal(petEligible('deer',0,1,0,20),false);
 assert.equal(petEligible('rabbit',0,1,0,20),false);
});
test('Caricia baja y media, lateral y posterior, con retorno a reposo',()=>{
 assert.equal(petPose('rabbit',.9,10,0).row,0);
 assert.equal(petPose('rabbit',.9,0,-10).row,1);
 assert.equal(petPose('deer',.9,-10,0).row,2);
 assert.equal(petPose('deer',.9,0,-10).row,3);
 assert.equal(petPose('deer',.9,-10,0).mirror,true);
 assert.deepEqual([0,.3,1,PET_DURATION-.1].map(t=>petPose('rabbit',t,10,0).col),[0,1,2,3]);
 assert.equal(landFrame('rabbit',0,false,true),5);
 assert.equal(landFrame('deer',0,true,false),4);
 assert.equal(PET_SPEECH,'Te liberaré de esta pesadilla de agua');
});
test('Cuatro nuevos atlas RGBA con 76 poses y dimensiones uniformes',()=>{
 for(const [name,w,h] of [['hero-pet',720,600],['wildlife-land',720,480],['wildlife-water',720,480],['wildlife-insects',480,360]] as const){
  const png=readFileSync('public/art/reboot/'+name+'.png');
  assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);assert.equal(png[25],6);
 }
});
