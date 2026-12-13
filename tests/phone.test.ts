import test from 'node:test';
import assert from 'node:assert/strict';
import {course} from '../src/game/entry';
import {createInitialState} from '../src/game/types';
import {queueCalls,topics,isSolis} from '../src/game/phone';
import {en} from '../src/game/locales/en';
import {es} from '../src/game/locales/es';
const at=(level:number)=>({...createInitialState(),course:{...course(),level}});
test('Lucas llama una vez por ascenso, seguido de Solís cuando corresponde',()=>{
 for(let i=2;i<=10;i++){
   const s=at(i),q=queueCalls(at(i-1),s)!;
   assert.equal(q.phone![0],topics[i-2]);
   assert(!isSolis(q.phone![0]));
   assert.equal(queueCalls(s,s),s.course);
 }
 assert.deepEqual(queueCalls(at(4),at(5))?.phone,['haulers','tears']);
 assert.deepEqual(queueCalls(at(1),at(2))?.phone,['code','campaign']);
});
test('Solís respeta los prerrequisitos de macetas, subsidios y campaña',()=>{
 const s=at(5),p=at(5);p.upgrades.tears=1;
 assert.deepEqual(queueCalls(s,p)?.phone,['pots']);
 p.upgrades.greenwash=1;
 const n=at(7);n.upgrades={...p.upgrades};
 assert.deepEqual(queueCalls(p,n)?.phone,['rain','heat','subsidy']);
 assert.deepEqual(queueCalls({...s,corporateCooldowns:{campaign:.1}},s)?.phone,['ready']);
 assert.equal(queueCalls({...s,course:undefined},{...s,course:undefined}),undefined);
});
test('Todas las llamadas tienen texto en ambos idiomas y sobreviven al guardado',()=>{
 for(const id of topics){assert(en[`phone.${id}`]);assert(es[`phone.${id}`])}
 const c=queueCalls(at(1),at(2));assert.deepEqual(JSON.parse(JSON.stringify(c)).phone,['code','campaign']);
});
import {corporateTick} from '../src/game/progressionBalance';
test('Un primer fotograma anterior al reloj de montaje no crea falsas campañas',()=>{
 const s=at(1);
 assert.deepEqual(corporateTick(s,-.01),{});
 assert.equal(queueCalls(s,{...s,corporateCooldowns:corporateTick(s,0)}),s.course);
});
