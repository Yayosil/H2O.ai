import test from 'node:test';
import assert from 'node:assert/strict';
import {buy,embark,LAKE,marks,PRIME_TICKS,production,siphon,step,UNIT} from '../src/game/lake/economy';
import {money,receipt,volume,rate} from '../src/game/lake/numbers';
import {availableLessons,script} from '../src/game/lake/lessons';
import {bucketPose,visibleFlow} from '../src/game/lake/hydraulics';
import {FleetMeter,droneOffset} from '../src/game/lake/fleetMotion';

test('Caja, contratos y reserva no adelantan ni un crédito, ni el final de una toma',()=>{
  assert.equal(money(12*UNIT-1),'11');
  assert.equal(money(12*UNIT),'12');
  assert.equal(money(1_280_000_000*UNIT),'1\u202f280\u202f000\u202f000');
  assert.equal(volume(0,'left'),'0 L');
  assert.equal(volume(1,'left'),'1 mL');
  assert.equal(volume(1001,'left'),'2 L');
  assert.equal(volume(1999,'done'),'1 L');
  assert.equal(volume(LAKE,'done'),'320\u202f000\u202f000\u202f000 L');
});

test('Ninguna etiqueta ni diálogo muestra fracciones; los aportes pequeños no desaparecen',()=>{
  const lake=embark();
  lake.cash=lake.manual=12*UNIT;
  assert(buy(lake,0,1));
  assert.equal(rate(production(lake)),'555 mL/s');
  lake.tick=PRIME_TICKS;
  assert.equal(rate(siphon(lake)),'123 mL/s');
  assert.equal(receipt(100_000*UNIT),'100 kL');
  assert.equal(receipt(100_000_000*UNIT),'100 ML');
  for(const n of [1,998,999,1000,1499,1500,99999999,1e8,1e11-1,1e11,LAKE]){
    for(const value of [money(n),rate(n),volume(n),receipt(n)])assert.doesNotMatch(value,/[.,]/);
    assert.doesNotMatch(rate(n),/^0 /);
  }
  for(const lines of Object.values(script))for(const [,es,en] of lines){
    assert.doesNotMatch(es+en,/\d[.,]\d/);
  }
});

test('Balsa sola: captación, chorro, cobro visual y cierre en el mismo ciclo, sin pulsos extra',()=>{
  const s=embark();s.cash=s.manual=500*UNIT;
  assert(buy(s,0,1));
  const meter=new FleetMeter(s);
  const seen=new Set<number>();
  let open=false,pours=0;
  for(let i=0;i<180;i++){
    if(i===46)assert(buy(s,0,10));
    const paid=step(s);
    meter.sample(s,paid);
    const phase=meter.bucket.phase,pose=bucketPose(phase),flow=visibleFlow(s,phase,2);
    seen.add(pose.frame);
    const arrived=meter.records[0].tick===s.tick;
    assert.equal(flow.active,pose.discharge);
    assert.equal(flow.running(0),pose.discharge);
    assert.equal(arrived,pose.discharge&&!open);
    if(arrived){pours++;assert.equal(pose.frame,5)}
    if(flow.active)assert(pose.stream&&pose.dip===0);
    open=pose.discharge;
  }
  assert.equal(seen.size,8);
  assert(pours>=5);
});

test('Con el cubo vacío manda la otra toma o la palanca; en seco ninguna sigue trabajando',()=>{
  const s=embark();s.manual=s.cash=500*UNIT;
  assert(buy(s,0,1));
  assert(visibleFlow(s,.1,.5).active);
  assert(!visibleFlow(s,.1,.65).active);
  assert(buy(s,1,1));
  const flow=visibleFlow(s,.1,1);
  assert(flow.active&&flow.running(1)&&!flow.running(0));
  s.manual=LAKE;
  const end=visibleFlow(s,.65,0);
  assert(!end.active&&!end.running(0)&&!end.running(1));
  assert.equal(end.total,0);
  assert.deepEqual(bucketPose(.65,true),bucketPose(0));
  assert.deepEqual(droneOffset(11,true,true),{dx:0,dy:30});
  assert.deepEqual(droneOffset(12,true,false),{dx:0,dy:160});
});

test('Las vías se comentan en Estación, no en el dique ni al comprar una máquina',()=>{
  const s=embark();
  s.manual=marks[6]-1;
  assert(!availableLessons(s).includes('wheels'));
  s.manual++;
  assert(availableLessons(s).includes('wheels'));
  assert(!availableLessons(s).includes('trench'));
  assert(!availableLessons(s).includes('battery'));
  assert(!availableLessons(s).includes('factory'));
});
