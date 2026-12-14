import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../src/game/entry';
import {visitProgress,exchange,remark,visitors} from '../src/game/visits';
test('Visitas por cada décimo sin repeticiones por lluvia ni al cargar partidas antiguas',()=>{
 let c=visitProgress(course(),100,90);
 assert.equal(c.due,1);
 c=visitProgress({...c,visited:1},90,98);
 assert.equal(visitProgress(c,98,90).due,1);
 assert.equal(visitProgress(c,90,59).due,4);
 assert.equal(visitProgress(course(),37,36).visited,6);
 assert.equal(visitProgress(c,59,0).due,10);
 assert.equal(visitors.length,10);
 for(const lang of ['es','en'] as const){
  for(let i=0;i<10;i++)assert.equal(exchange(lang,i).length,2);
  for(const id of ['boots','gloves','aura','fastnav','axe','scythe','pickaxe','onda','harvest'])assert(remark(lang,id,2));
 }
});
