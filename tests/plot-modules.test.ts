import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {course,journalTasks} from '../src/game/entry';
import {createInitialState,getPlotHardwareCost,computeDerivedStats} from '../src/game/types';
import {modules,plotUpgradeReady,subsidyPulse} from '../src/game/render/plotModules';
import {fareText} from '../src/game/closeout';

test('Las 16 piezas de parcela y PR están dentro del PNG y no comparten píxeles',()=>{
  const png=readFileSync('public/art/reboot/plot-modules.png');
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  const cells=Object.values(modules);
  assert.equal(cells.length,16);
  for(const [i,[x,y,w,h]] of cells.entries()){
    assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height);
    for(const [a,b,c,d] of cells.slice(0,i))assert(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
  }
});

test('El ! de una parcela solo se muestra si hay una compra posible ahora',()=>{
  const s={...createInitialState(),course:course(),money:1e6};
  const p=s.plots.plot_1;
  p.built=true;p.hardwareLevel=1;
  assert(!plotUpgradeReady(s,p));
  s.course.level=2;
  s.money=getPlotHardwareCost(p)-.01;
  assert(!plotUpgradeReady(s,p));
  s.money=getPlotHardwareCost(p);
  assert(plotUpgradeReady(s,p));
  p.built=false;
  assert(!plotUpgradeReady(s,p));
  p.built=true;
  s.course.level=10;s.money=1e6;
  Object.assign(p,{hardwareLevel:8,coolingLevel:6,tankLevel:6});
  assert(!plotUpgradeReady(s,p));
  p.coolingLevel--;
  assert(plotUpgradeReady(s,p));
  s.course.dry=true;
  assert(!plotUpgradeReady(s,p));
});

test('El halo de subsidio exige ingresos, no se dispara por otra campaña ni persiste sin río',()=>{
  const s={...createInitialState(),course:course(),corporateCooldowns:{subsidy:0,campaign:300}};
  s.upgrades.subsidy=1;
  assert(!subsidyPulse(s,1));
  s.corporateCooldowns.subsidy=299;
  assert(!subsidyPulse(s,0));
  assert(subsidyPulse(s,1));
  s.course.dry=true;
  assert(!subsidyPulse(s,1));
  assert.equal(computeDerivedStats(s).netOpinionPerSec,0);
});

test('El diario y Lucas expresan el déficit en la misma moneda y sin redondear a dólares enteros',()=>{
  const s={...createInitialState(),course:{...course(),dry:true},money:50000.25};
  for(const lang of ['es','en'] as const){
    const cost=fareText(49999.75,lang);
    assert.equal(cost,lang==='es'?'$49.999,75':'$49,999.75');
    assert(journalTasks(s,0,lang)[1].text.includes(cost));
  }
});
