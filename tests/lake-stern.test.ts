import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buy,confirmSale,embark,LAKE,PRIME_TICKS,sale,setValve,UNIT,validLake} from '../src/game/lake/economy';
import {bench,hasBench,SternHoist} from '../src/game/lake/stern';
import {stations} from '../src/game/lake/fleetMotion';

function start(){
  const s=embark(42);
  s.manual=s.cash=120_000*UNIT;
  s.lastClick=0;
  for(let i=0;i<3;i++)assert.ok(confirmSale(s,sale(s,'workshop',i)!));
  return s;
}
const parked={installed:true,lift:0,offset:0};

test('Popa: solo el primer brazo pagado despliega el banco. Una partida v1 lo recupera en reposo',()=>{
  const s=start(),hoist=new SternHoist();
  const offer=sale(s,'workshop',3)!;
  assert.equal(hasBench(s),false);
  assert.equal(hoist.update(s,0,false).installed,false);
  assert.ok(confirmSale(s,offer));
  assert.ok(hasBench(s));
  assert.equal(sale(s,'workshop',3),undefined);
  assert.ok(hoist.update(s,0,false).offset>0);
  const saved=JSON.stringify(s);
  assert.ok(validLake(JSON.parse(saved)));
  assert.deepEqual(new SternHoist().update(JSON.parse(saved),0,false),parked);
  for(let i=0;i<22;i++)hoist.update(s,.02,false);
  const high=hoist.update(s,.46,false);
  assert.equal(high.offset,0);
  assert.ok(high.lift>100);
  assert.deepEqual(hoist.update(s,1,false),parked);
  assert.equal(JSON.stringify(s),saved);
});

test('Un lote, un izado a 30 y 60 FPS; una oferta obsoleta, una válvula o el sifón no lo repiten',()=>{
  for(const fps of [30,60]){
    const s=start(),hoist=new SternHoist();
    assert.ok(buy(s,3,1));
    assert.deepEqual(hoist.update(s,0,false),parked);
    const order=sale(s,'station',0,10)!;
    assert.ok(confirmSale(s,order));
    let peaks=0,atTop=false;
    for(let i=0;i<3*fps;i++){
      const pose=hoist.update(s,1/fps,false);
      assert.equal(pose.offset,0);
      if(pose.lift>120&&!atTop)peaks++;
      atTop=pose.lift>120;
    }
    assert.equal(peaks,1);
    assert.equal(confirmSale(s,order),false);
    assert.ok(setValve(s,0,'flow'));
    s.tick=PRIME_TICKS;
    assert.deepEqual(hoist.update(s,.1,false),parked);
  }
});

test('El izado termina antes del siguiente. En seco o con movimiento reducido no hay trabajo pendiente',()=>{
  const s=start(),hoist=new SternHoist();
  assert.ok(buy(s,3,1));
  hoist.update(s,0,false);
  assert.ok(buy(s,0,1));
  const lift=hoist.update(s,.33,false);
  assert.ok(buy(s,0,1));
  assert.deepEqual(hoist.update(s,0,false),lift);
  for(let i=0;i<13;i++)hoist.update(s,.1,false);
  assert.ok(hoist.update(s,0,false).lift>100);
  assert.deepEqual(hoist.update(s,.1,true),parked);
  assert.deepEqual(hoist.update(s,.1,false),parked);
  assert.ok(buy(s,0,1));
  assert.ok(hoist.update(s,.2,false).lift>0);
  s.manual=LAKE;
  assert.deepEqual(hoist.update(s,.1,false),parked);
});

test('El sprite RGBA de popa encaja en la borda sin invadir ninguno de los once blancos',()=>{
  const png=readFileSync('src/game/lake/art/stern.png');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[1560,1008,6]);
  assert.ok(bench.y+bench.h>=293);
  for(const {x,y,w,h} of stations){
    assert.ok(bench.x+bench.w<=x-w/2||bench.y+bench.h<=y-h/2||bench.x>=x+w/2||bench.y>=y+h/2);
  }
});
