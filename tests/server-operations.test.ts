import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,computeDerivedStats,SERVER_PLOTS} from '../src/game/types';
import {newServerMonitor,updateServerMonitor,serverCondition,serverSignal,ambientProfile,serverFootprint,localProductionBoost} from '../src/game/serverOperations';

test('Every hardware tier uses the complete legally occupied plot',()=>{
 for(const cfg of SERVER_PLOTS) assert.deepEqual(serverFootprint(cfg),{x:cfg.x,y:cfg.y,w:60,h:50});
});
test('Per-server notices are transition-only, hysteretic, rate limited and track multiple attacks',()=>{
 const state=createInitialState(), p=state.plots.plot_1,q=state.plots.plot_2;
 Object.assign(p,{built:true,water:34,heat:20});Object.assign(q,{built:true,water:100,heat:10});
 let r=updateServerMonitor(newServerMonitor(),state.plots,new Set(),0);
 assert.equal(r.monitor.latest?.condition,'low-water');assert.equal(r.sound,false);
 p.water=36;r=updateServerMonitor(r.monitor,state.plots,new Set(),1000);
 assert.equal(r.monitor.conditions.plot_1,'low-water');assert.equal(r.monitor.latest?.until,6500);
 p.water=46;r=updateServerMonitor(r.monitor,state.plots,new Set(),2000);
 assert.equal(r.monitor.latest?.recovered,true);
 p.heat=96;r=updateServerMonitor(r.monitor,state.plots,new Set(),3000);
 assert.equal(r.sound,true);assert.equal(r.monitor.latest?.condition,'critical');
 r=updateServerMonitor(r.monitor,state.plots,new Set(['plot_1','plot_2']),4000);
 assert.equal(r.monitor.conditions.plot_2,'attack');assert.equal(r.sound,false);
 r=updateServerMonitor(r.monitor,state.plots,new Set(['plot_1','plot_2']),20000);
 assert.equal(r.sound,false);assert.equal(r.monitor.latest,null);
});
test('Power and steam reflect actual reservoir and temperature; ambient follows the zone',()=>{
 const p=createInitialState().plots.plot_1;Object.assign(p,{built:true,water:0,heat:90});
 assert.equal(serverSignal(p,4,1).powered,false);assert.equal(serverSignal(p,4,1).steam,true);
 assert.equal(serverCondition(p),'dry');
 assert.equal(ambientProfile('server',false,90,p).kind,'industrial');
 assert.equal(ambientProfile('pump',false,90).kind,'river');
 assert.ok(ambientProfile('pump',false,10).volume<ambientProfile('pump',false,90).volume);
 assert.equal(ambientProfile('none',true,90).kind,'rain');
});
test('A hot server does not reduce healthy production; social and environmental costs remain',()=>{
 const s=createInitialState(),p=s.plots.plot_1,q=s.plots.plot_2;
 Object.assign(p,{built:true,water:100,heat:100});Object.assign(q,{built:true,water:100,heat:20});
 s.overheated=true;s.heat=100;s.riverWaterPct=100;
 const a=computeDerivedStats(s);
 assert.equal(a.effectiveMoneyPerSec,a.plotStats.plot_1.moneyPerSec+a.plotStats.plot_2.moneyPerSec);
 p.heat=20;s.heat=20;s.overheated=false;
 const b=computeDerivedStats(s);
 assert.equal(a.plotStats.plot_2.moneyPerSec,b.plotStats.plot_2.moneyPerSec);
 assert.ok(b.effectiveMoneyPerSec>a.effectiveMoneyPerSec);assert.ok(b.netOpinionPerSec>a.netOpinionPerSec);
 s.riverWaterPct=10;const c=computeDerivedStats(s);
 assert.ok(c.envPenaltyPct>b.envPenaltyPct);assert.ok(c.netOpinionPerSec<b.netOpinionPerSec);
 p.water=0;assert.equal(computeDerivedStats(s).plotStats.plot_1.moneyPerSec,0);
});

test('Manual action boosts only the inspected production',()=>{assert.equal(localProductionBoost(10,2,1.5),11);assert.equal(localProductionBoost(10,0,1.8),10);});
