import assert from 'node:assert/strict';
import test from 'node:test';
import {advance, allowed, course,flight,goals,limits,objectives,readyForLucas,sites,workerShare} from '../src/game/entry.ts';
import {computeDerivedStats,createInitialState,getPlotNatureRemaining,PLOT_IDS} from '../src/game/types.ts';

test('El tutorial empieza sin equipo futuro y permite comprar en el orden de las tareas',()=>{
 const s={...createInitialState(),course:course()};
 assert.deepEqual(objectives(s,2),['Encuentra el río']);
 s.mission.step2River=true;assert.deepEqual(objectives(s,2),['Habla con Don Paco']);
 assert(!allowed(s,'boots'));assert(!allowed(s,'harvest'));
 s.mission.step3PacoTour=true;s.upgrades.scythe=1;
 assert.deepEqual(objectives(s,2),['Despeja las dos matas']);
 s.course=advance(s.course,'plot_1',6);
 assert(allowed(s,'harvest'));assert(allowed(s,'boots'));assert(!allowed(s,'pickaxe'));
 assert.equal(limits(4).global.pickaxe,1);assert.equal(limits(5).global.axe,1);
});
test('Cada nivel admite suficientes destinos para el siguiente; las entregas sobreviven a la recarga',()=>{
 let c=course();
 for(const value of [0,-1,NaN,Infinity])assert.equal(advance(c,'plot_1',value),c);
 for(let i=0;i<9;i++){
   assert(limits(i+1).lots>=sites[i]);
   c=advance(c,PLOT_IDS[sites[i]-1],goals[i]-c.delivered);
   assert.equal(c.level,i+2);
   c=JSON.parse(JSON.stringify(c));
 }
 assert.equal(advance(c,'plot_1',7).level,10);
 assert.equal(advance(course(),'plot_1',9000).level,2);
});
test('Red retirada y capacidad de apoyo acotada sin afectar las partidas anteriores',()=>{
 const s=createInitialState();s.upgrades.pipe=2;s.upgrades.aquifer=4;
 assert(computeDerivedStats(s).litersPerSec>0);
 s.course=course();
 for(let i=1;i<=10;i++){
   s.course.level=i;
   assert(!allowed(s,'pipe')&&!allowed(s,'aquifer'));
   assert.equal(computeDerivedStats(s).litersPerSec,0);
   assert(workerShare(i,6)<=.80);
 }
 assert.equal(workerShare(1,1),0);assert.equal(workerShare(3,1),0);assert.equal(workerShare(4,1),0);assert.equal(workerShare(5,1),.20);
 s.upgrades.gloves=5;s.upgrades.harvest=5;
 assert.equal(Math.round(computeDerivedStats(s).carryCapacity),252);
});
test('Los stickers no fabrican ingresos y no hay producción de un depósito seco',()=>{
 const s={...createInitialState(),course:course()};
 s.upgrades.greenwash=6;s.upgrades.subsidy=6;
 s.plots.plot_1.built=true;s.plots.plot_1.water=0;
 assert.equal(computeDerivedStats(s).effectiveMoneyPerSec,0);
 s.plots.plot_1.water=60;assert(computeDerivedStats(s).effectiveMoneyPerSec>0);
});
test('Salida requiere hito hídrico y fondos, se cobra una sola vez incluso si llueve',()=>{
 const s={...createInitialState(),course:course(),money:105000};
 assert.equal(flight(s),s);s.course.dry=true;s.money=99999;assert.equal(flight(s),s);
 s.course.closing="boarding";s.money=105000;const result=flight(s);assert(result.course?.finished);assert.equal(result.money,5000);
 assert.equal(flight(result),result);
});
test('Lucas solo acepta un lote habilitado, despejado y sin construir',()=>{
 const s={...createInitialState(),course:course()};
 assert.equal(readyForLucas(s),undefined);
 s.mission.step2River=true;s.mission.step3PacoTour=true;
 assert.equal(readyForLucas(s),undefined);
 s.removedObstacles=getPlotNatureRemaining('plot_1',s).map(o=>o.id);
 assert.equal(readyForLucas(s)?.buildCost,0);
 assert.match(objectives(s,0)[0],/Lucas.*S1/);
 s.plots.plot_1.built=true;
 s.removedObstacles.push(...getPlotNatureRemaining('plot_2',s).map(o=>o.id));
 assert.equal(readyForLucas(s),undefined);
 s.course.level=2;
 assert.equal(readyForLucas(s)?.buildCost,22);
 s.plots.plot_2.built=true;
 assert.equal(readyForLucas(s),undefined);
});
test('Alcance, guantes y calor de S1 en el tramo de la cubeta',()=>{
 const s={...createInitialState(),course:course()};
 s.plots.plot_1.built=true;s.plots.plot_1.water=100;s.plots.plot_1.heat=0;
 const initial=computeDerivedStats(s).plotStats.plot_1;
 s.course.level=3;s.upgrades.harvest=2;
 const before=computeDerivedStats(s);
 assert.equal(before.carryCapacity,14);
 assert.equal(limits(3).tank,0);assert.equal(limits(4).tank,0);assert.equal(limits(5).tank,1);
 s.upgrades.aura=1;s.upgrades.gloves=1;
 const after=computeDerivedStats(s);
 assert.equal(after.zoneRadiusMult,1.16);assert.equal(after.carryCapacity,15.4);
 assert.equal(after.manualPowerMult,1.25);
 assert.equal(Math.ceil(after.carryCapacity/after.pumpPerClick),3);
 assert.ok(after.plotStats.plot_1.heatPerSec>initial.heatPerSec*5);
 assert.ok(after.plotStats.plot_1.drainPerSec>initial.drainPerSec*2);
});
