import assert from 'node:assert/strict';
import test from 'node:test';
import {advance, course, flight, goals, limits, workerShare} from '../src/game/entry';
import {computeDerivedStats,createInitialState,getHaulerSpecs,UPGRADES,PLOT_IDS} from '../src/game/types';
import {corporateRemaining,corporateTick,retiredTurbineRefund,riverDepleted,courseWeatherDuration,courseRainLitres} from '../src/game/progressionBalance';
import {riverAfterStep,takeRiverWater} from '../src/game/riverBudget';

test('Las entregas de trabajadores avanzan nivel y destino, sin sumar la extracción dos veces',()=>{
 const c={...course(),level:6,delivered:goals[5]-4,served:PLOT_IDS.slice(0,4)};
 const collected={...c,workerExtracted:8,assigned:{plot_5:8}};
 assert.equal(collected.delivered,c.delivered);
 const delivered=advance(collected,'plot_5',4,true);
 assert.equal(delivered.level,7);
 assert.equal(delivered.workerDelivered,4);
 assert.equal(delivered.workerExtracted,8);
 const manual=advance(delivered,'plot_5',2);
 assert.equal(manual.workerDelivered,4);
});
test('Personal más productivo y demanda mayor desde nivel 6, con límites y capacidad antigua conservada',()=>{
 const s={...createInitialState(),course:course()};
 const p=s.plots.plot_1;Object.assign(p,{built:true,hardwareLevel:3,water:60,tankLevel:1});
 s.course.level=5;const five=computeDerivedStats(s).plotStats.plot_1.drainPerSec;
 s.course.level=6;assert(computeDerivedStats(s).plotStats.plot_1.drainPerSec>five);
 s.course.level=7;assert(workerShare(7,3)>workerShare(5,1));
 assert(getHaulerSpecs(3,true).carryLiters>getHaulerSpecs(3).carryLiters);
 assert(goals[8]-goals[7]<3700);assert(courseWeatherDuration(6,'clear')<600);assert(courseRainLitres(6)>.6);
});
test('El hito de agotamiento se detecta antes de la recarga de lluvia',()=>{
 const remaining=1-takeRiverWater(1,10);assert.equal(remaining,0);
 assert(riverAfterStep(remaining,0.05,24000)>0);
 assert(riverDepleted(remaining,.004));
 assert(!riverDepleted(remaining,.004,true));
 const s={...createInitialState(),course:{...course(),dry:true},money:100000,riverWaterPct:.05};
 s.weather.kind='rain';assert.equal(flight(s),s);s.course.closing='boarding';assert(flight(s).course?.finished);
});
test('Refrigeración de turbina retirada y reembolso del coste original',()=>{
 assert(!UPGRADES.some(u=>u.id==='turbine'));
 assert.equal(limits(9).global.turbine,0);
 assert.equal(retiredTurbineRefund(2),2915);
 const s=createInitialState();s.upgrades.pipe=1;
 const before=computeDerivedStats(s);s.upgrades.turbine=8;
 const after=computeDerivedStats(s);
 assert.equal(before.litersPerSec,after.litersPerSec);
 assert.equal(before.plotStats.plot_1.heatPerSec,after.plotStats.plot_1.heatPerSec);
});
test('Los cuatro enfriamientos corporativos sobreviven al guardado y avanzan con tiempo activo',()=>{
 const s={...createInitialState(),corporateCooldowns:{tears:300,campaign:300,subsidy:31}};
 const restored=JSON.parse(JSON.stringify(s));
 assert.equal(corporateRemaining(restored,'tears'),300);
 restored.corporateCooldowns=corporateTick(restored,31);
 assert.equal(corporateRemaining(restored,'subsidy'),0);
 assert.equal(corporateRemaining(restored,'campaign'),269);
 assert.deepEqual(corporateTick(restored,269),{});
});

import {resizeTanks,tankScale} from '../src/game/types';
test('S7–10 escalan todos los depósitos una sola vez sin crear agua al cargar',()=>{
 let s:ReturnType<typeof createInitialState>={...createInitialState(),course:{...course(),level:10}};
 for(const [i,id] of PLOT_IDS.entries()){
  s.plots[id].built=true;
  if(i===0)s.plots[id].water=50;
  s=resizeTanks(s);
  const z=computeDerivedStats(s).plotStats;
  assert.equal(z[id].tankCapacityLiters,26*tankScale(i+1));
  assert(Math.abs(s.plots.plot_1.water*z.plot_1.tankCapacityLiters/100-13)<1e-7);
  assert.equal(resizeTanks(s),s);
 }
 assert.equal(tankScale(6),1);assert.equal(tankScale(7),1.1);assert.equal(tankScale(10),2);
 assert(tankScale(8)>1.1&&tankScale(9)>tankScale(8)&&tankScale(9)<2);
});
test('PR consume 25% más sin apilar y el paro térmico no produce',()=>{
 const s={...createInitialState(),course:course()};
 Object.assign(s.plots.plot_1,{built:true,heat:70,water:90});
 const base=computeDerivedStats(s).plotStats.plot_1;assert(base.moneyPerSec>0);
 for(const id of ['tears','greenwash','subsidy','campaign']){
  const z=computeDerivedStats({...s,corporateCooldowns:{[id]:300}}).plotStats.plot_1;
  assert.equal(z.drainPerSec,base.drainPerSec*1.25);assert.equal(z.moneyPerSec,base.moneyPerSec);
 }
 const both={...s,corporateCooldowns:{tears:30,campaign:300}};
 assert.equal(computeDerivedStats(both).plotStats.plot_1.drainPerSec,base.drainPerSec*1.25);
 assert.equal(computeDerivedStats({...s,corporateCooldowns:corporateTick(both,300)}).plotStats.plot_1.drainPerSec,base.drainPerSec);
 s.plots.plot_1.heat=100;
 assert.equal(computeDerivedStats(s).plotStats.plot_1.moneyPerSec,0);
});
