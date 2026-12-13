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
 const s={...createInitialState(),course:{...course(),dry:true},money:210000,riverWaterPct:.05};
 s.weather.kind='rain';assert(flight(s).course?.finished);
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
