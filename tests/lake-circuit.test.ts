import test from 'node:test';
import assert from 'node:assert/strict';
import {earnings,buy,confirmSale,embark,fleet,HZ,LAKE,marks,PRIME_TICKS,production,sale,step,UNIT,validLake} from '../src/game/lake/economy';
import {lowerBank,BucketCycle,circuit,drawdown,pourAt,upperBank} from '../src/game/lake/hydraulics';
import {availableLessons,lessons} from '../src/game/lake/lessons';
import {openPilot} from '../src/game/lake/session';
import {FleetMeter} from '../src/game/lake/fleetMotion';

function funded(){
  const s=embark();
  s.manual=s.cash=10_000_000_000*UNIT;
  s.lastClick=0;
  return s;
}

test('Taller: una sola instalación por familia, nunca una ampliación o un lote',()=>{
  for(let i=0;i<fleet.length;i++){
    const s=funded();
    assert(!sale(s,'station',i));
    assert(!sale(s,'workshop',i,'max'));
    assert(!sale(s,'workshop',i,10));
    if(i)assert(buy(s,i-1,1));
    const baseline=production(s);
    const install=sale(s,'workshop',i)!;
    assert.equal(install.price,fleet[i].price*UNIT);
    assert(confirmSale(s,install));
    assert(!sale(s,'workshop',i));
    assert(!confirmSale(s,install));
    const restored=JSON.parse(JSON.stringify(s));
    assert(validLake(restored));
    assert(!sale(restored,'workshop',i));
    const upgrade=sale(restored,'station',i,1)!;
    assert(confirmSale(restored,upgrade));
    assert.equal(restored.count[i],2);
    assert.equal(production(restored),baseline+install.gain+upgrade.gain);
    assert(validLake(restored));
    assert(!confirmSale(restored,upgrade));
  }
});

test('El puesto no gasta el ingreso posterior al precio MÁX mostrado',()=>{
  const s=funded();
  s.manual=s.cash=100*UNIT;
  assert(buy(s,0,1));
  const shown=sale(s,'station',0,'max')!;
  s.automatic+=500*UNIT;s.cash+=500*UNIT;
  assert(sale(s,'station',0,'max')!.units>shown.units);
  const before=s.cash;
  assert(confirmSale(s,shown));
  assert.equal(s.cash,before-shown.price);
  assert.equal(s.count[0],1+shown.units);
  assert(validLake(s));
});

test('No hay ventas bloqueadas, sin saldo, tras el último litro ni desde el sifón',()=>{
  const s=embark();
  assert(!sale(s,'workshop',1));
  assert(!confirmSale(s,sale(s,'workshop',0)!));
  assert(!sale(s,'station',fleet.length));
  s.manual=s.cash=100*UNIT;
  const preview=sale(s,'workshop',0)!;
  s.manual=s.cash=LAKE;
  assert(!confirmSale(s,preview));
  assert(!sale(s,'workshop',0));
});

test('Circuito: incluso una instalación aislada llega al servidor sin sumar dos veces',()=>{
  const branches=[...upperBank,...lowerBank].sort((a,b)=>a-b);
  assert.deepEqual(branches,Array.from({length:fleet.length+1},(_,i)=>i));
  for(let i=0;i<=fleet.length;i++){
    const s=funded();
    if(i===fleet.length)s.tick=PRIME_TICKS;
    else assert(buy(s,i,1));
    const {rates,lower,upper,total}=circuit(s);
    assert(total>0);
    assert.equal(rates[i],total);
    assert.equal(lower+upper,production(s));
    assert(!lower||!upper);
    s.automatic=LAKE-s.manual;
    assert.equal(circuit(s).total,0);
  }
});

test('La bajada es continua, no retrocede al cruzar una toma y llega a seco solo en cero',()=>{
  const s=embark();
  assert.equal(drawdown(s),0);
  for(const [i,mark] of marks.entries()){
    s.manual=mark-1;
    assert(drawdown(s)<i+1&&drawdown(s)>i);
    s.manual++;
    assert.equal(drawdown(s),i+1);
  }
});

test('La cubeta no vuelca al contratar ni se rellena al cambiar de cantidad',()=>{
  const s=funded(),cycle=new BucketCycle();
  assert(!cycle.advance(s));
  assert(buy(s,0,1));
  let pours=0;
  for(let i=0;i<4*HZ;i++){
    if(i===9)assert(buy(s,0,10));
    step(s);
    const prior=cycle.phase;
    if(cycle.advance(s)){
      assert(prior<pourAt&&cycle.phase>=pourAt);
      assert(i>HZ/2);
      pours++;
    }
  }
  assert.equal(pours,3);
  s.automatic=LAKE-s.manual;
  const prior=cycle.phase;
  assert(!cycle.advance(s));
  assert.equal(cycle.phase,prior);
});

test('El taller y la guía avanzan juntos sin anticipar la siguiente familia',()=>{
  const s=embark();
  assert.deepEqual(availableLessons(s),['landing']);
  s.cash=s.manual=UNIT;
  assert.deepEqual(availableLessons(s),['landing','control']);
  s.manual=s.cash=12*UNIT;
  assert.deepEqual(availableLessons(s),['landing','control','crew']);
  assert(confirmSale(s,sale(s,'workshop',0)!));
  assert(availableLessons(s).includes('upgrade'));
  assert(!availableLessons(s).includes('skiff'));
  s.manual=95*UNIT/2;s.cash=s.manual-12*UNIT;
  assert(availableLessons(s).includes('skiff'));
  assert.equal(sale(s,'workshop',1)?.affordable,false);
  const rich=funded();
  for(const [i,def] of fleet.entries()){
    assert(availableLessons(rich).includes(def.id));
    assert.deepEqual(fleet.filter((_,j)=>sale(rich,'workshop',j)).map(x=>x.id),[def.id]);
    if(i+1<fleet.length)assert(!availableLessons(rich).includes(fleet[i+1].id));
    assert(confirmSale(rich,sale(rich,'workshop',i)!));
  }
  rich.tick=PRIME_TICKS;
  assert(!availableLessons(rich).includes('drop'));
  step(rich); // schedule the first relief window
  assert(availableLessons(rich).includes('drop'));
  assert(buy(rich,0,10));
  const spent=rich.manual+rich.automatic-rich.cash;
  rich.signatures=[marks[1],marks[4],marks[7]];
  rich.manual=LAKE-rich.automatic-1;
  rich.cash=rich.manual+rich.automatic+earnings(rich)-spent;
  assert(validLake(rich));
  assert.deepEqual(availableLessons(rich).sort(),Object.keys(lessons).sort());
  for(const topic of Object.values(lessons))for(const [,es,en] of topic)assert(es.trim()&&en.trim());
  rich.manual++;rich.cash++;
  assert.deepEqual(availableLessons(rich),[]);
});

test('Una partida sin tutorial conserva su caja y permite repasar sin repetir todas las altas',()=>{
  const original=funded();
  for(let i=0;i<fleet.length;i++)assert(buy(original,i,1));
  let data=JSON.stringify({version:1,lake:original});
  const store=()=>({getItem:()=>data,setItem:(_:string,value:string)=>{data=value}});
  const old=openPilot(store,1);
  assert(!old.locked);
  assert.deepEqual(old.lake,original);
  assert.deepEqual(availableLessons(old.lake).filter(id=>!old.read.has(id)),['control','upgrade','postcard']);
  old.read.add('control');
  assert(old.save());
  const again=openPilot(store,2);
  assert.deepEqual(again.lake,original);
  assert(again.read.has('control'));
  assert(!again.read.has('upgrade'));
  assert(availableLessons(again.lake).includes('vortex'));
});

test('Los litros de la balsa se anuncian en el vuelco y no alteran el pago del reloj',()=>{
  const s=funded();
  assert(buy(s,0,1));
  const meter=new FleetMeter(s);
  let balance=0,count=0;
  for(let tick=0;tick<5*HZ;tick++){
    const old=meter.bucket.phase,amount=step(s);
    const before={...s};
    meter.sample(s,amount);
    assert.deepEqual(s,before);
    balance+=amount;
    const receipt=meter.records[0];
    const delivered=old<pourAt&&meter.bucket.phase>=pourAt;
    assert.equal(receipt.tick===s.tick,delivered);
    if(delivered){
      assert.equal(receipt.litresML,balance);
      balance=0;count++;
    }
  }
  assert.equal(count,3);
});
