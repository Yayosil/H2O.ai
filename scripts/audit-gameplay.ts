// Run with node --import tsx scripts/audit-gameplay.ts. Does not load or change a save.
import assert from 'node:assert/strict';
import {SERVER_PLOTS, createInitialState, getPlotNatureRemaining, getObstacleToolId,
  computeDerivedStats, getHaulerSpecs, getPlotHardwareCost, getPlotCoolingCost,
  getPlotTankCost, UPGRADES, getUpgradeCost} from '../src/game/types';
import {course, goals, limits, workerShare, RIVER, sites} from '../src/game/entry';
import {courseRainLitres,courseWeatherDuration} from '../src/game/progressionBalance';

const fmt=(n:number)=>n.toFixed(2);
console.log('nivel | destinos | ΔL | demanda L/s | apoyo L/s | manual L/s | min teóricos | coste acumulado máximo');
for(let level=1;level<=10;level++){
  const s=createInitialState(), cap=limits(level);
  s.course={...course(),level};
  let cost=0;
  for(const d of UPGRADES){
    const max=Math.min(cap.global[d.id],d.maxLevel);
    for(let i=d.id==='scythe'?1:s.upgrades[d.id];i<max;i++)cost+=getUpgradeCost(d,i);
  }
  const plots=SERVER_PLOTS.slice(0,cap.lots);
  for(const cfg of plots){
    for(const obs of getPlotNatureRemaining(cfg.id,s))assert.ok(cap.global[getObstacleToolId(obs.kind)]>0);
    cost+=cfg.buildCost;
    const p=s.plots[cfg.id];
    Object.assign(p,{built:true,water:65,heat:30});
    while(p.hardwareLevel<cap.hardware){cost+=getPlotHardwareCost(p);p.hardwareLevel++}
    while(p.tankLevel<cap.tank){cost+=getPlotTankCost(p);p.tankLevel++}
    while(p.coolingLevel<cap.cooling){cost+=getPlotCoolingCost(p);p.coolingLevel++}
  }
  const stats=computeDerivedStats(s);
  let drain=0, labor=0;
  for(const cfg of plots){
    const z=stats.plotStats[cfg.id];
    const demand=z.drainPerSec*z.tankCapacityLiters/100;
    drain+=demand;
    if(cap.tank){
      const h=getHaulerSpecs(cap.tank,true);
      const lane=(cfg.index%3-1)*4;
      const distance=Math.abs(cfg.stationX-206-lane)+Math.abs(cfg.stationY-274);
      labor+=Math.min(demand*workerShare(level,cap.tank),h.carryLiters/(.45+2*distance/h.speed));
    }
  }
  const delta=(goals[level-1]??RIVER)-(goals[level-2]??0);
  console.log([level,sites[level-1]??'-',delta,...[drain,labor,drain-labor,delta/drain/60].map(fmt),cost].join(' | '));
}
for(const n of [1,10])console.log('Desde despejado, nivel',n, 'espera (s):',
  courseWeatherDuration(n,'clear')+courseWeatherDuration(n,'cloudy'),
  'lluvia bruta (L):',courseRainLitres(n)*courseWeatherDuration(n,'rain'));
