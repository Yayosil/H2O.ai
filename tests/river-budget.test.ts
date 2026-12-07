import test from 'node:test';
import assert from 'node:assert/strict';
import {availableRiverWater,takeRiverWater,riverAfterStep} from '../src/game/riverBudget';
import {createInitialState,computeDerivedStats,PRESTIGE_LITERS_GOAL,RAIN_RECHARGE_PCT_PER_SEC} from '../src/game/types';
import {getHaulerVisual} from '../src/game/haulerVisual';
import type {HaulerEntity} from '../src/game/types';
test('Una recogida manual, varios trabajadores y bombas comparten el mismo último litro',()=>{
 let remaining=availableRiverWater(.002,PRESTIGE_LITERS_GOAL);
 const allocations=[.4,.4,.5,20].map(requested=>{
  const taken=takeRiverWater(remaining,requested);remaining-=taken;return taken;
 });
 assert.ok(Math.abs(allocations.reduce((a,b)=>a+b,0)-1)<1e-9);
 assert.equal(remaining,0);assert.equal(allocations[3],0);
 assert.equal(riverAfterStep(remaining,0,PRESTIGE_LITERS_GOAL),0);
});
test('Las bombas no producen agua en sequía y se reanudan después de la lluvia',()=>{
 const state=createInitialState();state.upgrades.pipe=15;state.upgrades.turbine=10;state.riverWaterPct=0;
 assert.equal(computeDerivedStats(state).litersPerSec,0);
 const dt=1/60;
 for(let i=0;i<600;i++){
  const available=availableRiverWater(state.riverWaterPct,PRESTIGE_LITERS_GOAL);
  const flow=takeRiverWater(available,computeDerivedStats(state).litersPerSec*dt);
  assert.ok(flow<=available);
  state.riverWaterPct=riverAfterStep(available-flow,RAIN_RECHARGE_PCT_PER_SEC*dt,PRESTIGE_LITERS_GOAL);
  assert.ok(state.riverWaterPct>0&&state.riverWaterPct<=100);
 }
 assert.ok(computeDerivedStats(state).litersPerSec>0);
});
test('Sin lluvia, no aparece agua de la nada; la recarga respeta el máximo',()=>{
 assert.equal(takeRiverWater(0,1000),0);
 assert.equal(riverAfterStep(0,0,PRESTIGE_LITERS_GOAL),0);
 assert.equal(riverAfterStep(PRESTIGE_LITERS_GOAL,10,PRESTIGE_LITERS_GOAL),100);
});
test('Todos los transportistas esperan sin pose de recogida en río agotado',()=>{
 const h={phase:'scooping',animTime:0,carriedLiters:0,x:206,y:274,facing:'left'} as HaulerEntity;
 for(let level=1;level<=6;level++)assert.equal(getHaulerVisual(h,level,false).frame,0);
});
