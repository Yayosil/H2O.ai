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
test('Avisos únicos de Lucas: calor, plan al 20%, sin avisos de compra antes de hablar con Lucas',()=>{
 let s=at(1);
 const tick=()=>{s.course=queueCalls(s,s)!;const calls=s.course.phone;s.course.phone=[];return calls};
 s.heat=74.9;assert.equal(tick(),undefined);s.heat=75;assert.deepEqual(tick(),['meltdown']);assert.deepEqual(tick(),[]);
 s.course.level=10;s.money=100000;s.riverWaterPct=20.1;assert.deepEqual(tick(),[]);
 s.riverWaterPct=20;assert.deepEqual(tick(),['escape']);s.riverWaterPct=24;tick();s.riverWaterPct=19;assert.deepEqual(tick(),[]);
 s.course.dry=true;s.money=99999;assert.deepEqual(tick(),[]);s.money=100000;assert.deepEqual(tick(),[]);
 s=JSON.parse(JSON.stringify(s));assert.deepEqual(tick(),[]);
 for(const catalog of [es,en])assert(!/helic/i.test(catalog['phone.final']));
});

import {callLines,closeLines} from '../src/game/storyCalls';
import {completeSale,closeRiver,acceptSale} from '../src/game/closeout';
import {pathToLucas} from '../src/game/worldCollision';
test('Solís por opinión negativa y Lucas por diez servidores al máximo, una vez',()=>{
 const s=at(10);
 s.publicOpinion=0;assert.equal(queueCalls(s,s),s.course);
 s.publicOpinion=-.01;s.course=queueCalls(s,s)!;
 assert.deepEqual(s.course.phone,['opinion']);s.course.phone=[];
 for(const p of Object.values(s.plots))Object.assign(p,{built:true,hardwareLevel:8,coolingLevel:6,tankLevel:6});
 s.plots.plot_10.tankLevel=5;assert.equal(queueCalls(s,s),s.course);
 s.plots.plot_10.tankLevel=6;s.course=queueCalls(s,s)!;
 assert.deepEqual(s.course.phone,['power']);
 s.course.phone=[];assert.equal(queueCalls(s,s),s.course);
});
test('Una conversación saliente distinta por activación, nunca por cada tick',()=>{
 const s=at(10);
 for(const id of ['campaign','tears','greenwash','subsidy'] as const){
   const next={...s,corporateCooldowns:{[id]:300}};
   next.course=queueCalls(s,next)!;
   const topic=next.course.phone![0];
   assert(topic.startsWith('out'));
   assert.deepEqual(callLines(topic,next).map(p=>p[0]),['hero','solis','hero']);
   assert.equal(queueCalls(next,next),next.course);
 }
});
test('Cierre seco o lluvioso, diálogo y venta localizados, sin marcador de coste suelto',()=>{
 const s=at(10);s.course.dry=true;s.money=50000;
 for(const rain of [true,false]){
   const dry=closeRiver(s,rain);
   assert.equal(callLines('empty',dry)[0][2],rain?'phone.lastRain':'phone.empty');
   dry.course!.phone=[];
   for(const lang of ['es','en'] as const){
     const after=completeSale(acceptSale(dry));
     for(const state of [dry,after]){
       const text=closeLines(state,lang).lines.map(l=>l.text).join(' ');
       assert.match(text,lang==='es'?/50\.000/:/50,000/);
       assert(!text.includes('{'));
     }
   }
 }
});
test('El recorrido a Lucas rodea las dos filas del campus completo',()=>{
 const s=at(10);
 for(const p of Object.values(s.plots))p.built=true;
 const target={x:304,y:180};
 for(const start of [{x:252,y:62},{x:728,y:344},{x:586,y:344},{x:206,y:274}]){
   const route=pathToLucas(start,target,s);
   assert(route.length>0);
   const end=route.at(-1)!;assert(Math.hypot(end.x-target.x,end.y-target.y)<=25);
 }
});
