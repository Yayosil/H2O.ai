import assert from 'node:assert/strict';
import test from 'node:test';
import {statSync} from 'node:fs';
import {createInitialState} from '../src/game/types.ts';
import {changeOnda,restoreOnda,tracks} from '../src/game/onda.ts';

test('Onda 99 costs 1999 once and never equips itself',()=>{
  const poor={...createInitialState(),money:1998};
  assert.equal(changeOnda(poor,'buy'),poor);
  assert.equal(changeOnda(poor,'equip'),poor);
  const bought=changeOnda({...poor,money:1999},'buy');
  assert.equal(bought.money,0);
  assert.equal(bought.onda?.equipped,false);
  const rich={...bought,money:3000};
  assert.equal(changeOnda(rich,'buy'),rich);
});
test('Onda 99 wraps in either direction, remembers selection and respects pause',()=>{
  const equipped=changeOnda(changeOnda({...createInitialState(),money:5000},'buy'),'equip');
  const prev=changeOnda(changeOnda(equipped,'pause'),'prev');
  assert.deepEqual(prev.onda,{equipped:true,index:6,paused:true});
  assert.equal(changeOnda(prev,'next').onda?.index,0);
  const off=changeOnda(prev,'equip');
  assert.equal(changeOnda(off,'next'),off);
  assert.deepEqual(changeOnda(off,'equip').onda,{equipped:true,index:6,paused:false});
});
test('Older saves, invalid indexes and soundtrack assets',()=>{
  assert.equal(restoreOnda(),undefined);
  assert.equal(restoreOnda({index:-1,equipped:true,paused:false})?.index,0);
  assert.equal(new Set(tracks).size,7);
  for(const id of tracks)assert.ok(statSync('public/music/'+id+'.mp3').size>0);
});
