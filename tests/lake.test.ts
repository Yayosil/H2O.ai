import test from 'node:test';
import assert from 'node:assert/strict';
import {embark,flow,depth,extracted,intake,remaining,quote,nextUpgrade,buy,pump,step,
  unlocked,marks,LAKE,UNIT,HZ,fleet,MAX_TICKS,PRIME_TICKS,siphon,production} from '../src/game/lake/economy';

test('Lago · el primer contrato cuesta doce impulsos antes del sifón y trabaja sin pulsar',()=>{
  for(const seed of [0,1,35,9827]){
    const s=embark(seed);
    assert(!unlocked(s,1));
    for(let n=0;n<12;n++){
      assert(!buy(s,0,1));
      assert.equal(pump(s),UNIT);
      step(s);
    }
    assert.equal(s.cash,12*UNIT);
    assert(buy(s,0,1));
    assert.equal(s.cash,0);
    for(let i=0;i<HZ;i++)step(s);
    assert.equal(s.automatic,555);
    assert.equal(s.cash,s.automatic);
    assert.equal(s.manual,12*UNIT);
  }
});

test('Lago · la siguiente familia se revela por volumen, no por caja',()=>{
  const s=embark();
  s.manual=fleet[1].price*UNIT/2-1;
  assert(!quote(s,1,1));
  s.manual++;
  assert(unlocked(s,1));
  assert(!buy(s,1,1));
  for(const i of [-1,0.5,NaN,fleet.length])assert(!quote(s,i,1));
});

test('Lago · cada lote fijo equivale a compras individuales y no se fracciona sin permiso',()=>{
  for(const lot of [1,10,25,100] as const){
    const s=embark();
    s.manual=s.cash=100_000_000*UNIT;
    const q=quote(s,0,lot)!;
    assert(q.affordable);
    const short={...s,cash:q.price-1};
    const before=structuredClone(short);
    assert(!buy(short,0,lot));
    assert.deepEqual(short,before);
    const unit=structuredClone(s);
    for(let i=0;i<lot;i++)assert(buy(unit,0,1));
    assert(buy(s,0,lot));
    assert.deepEqual(s,unit);
    assert.equal(q.gain,flow(s.count));
  }
});

test('Lago · MÁX incluye el último dólar disponible, sin crear deuda o repetir una oferta',()=>{
  const s=embark();
  s.cash=s.manual=1000*UNIT;
  const price=quote(s,0,10)!.price;
  s.cash=s.manual=price;
  const first=quote(s,0,'max')!;
  assert.equal(first.units,10);
  assert.equal(first.price,price);
  assert(buy(s,0,'max'));
  assert.equal(s.cash,0);
  assert(!buy(s,0,'max'));
  assert(!buy(s,0,1));
});

test('Lago · el quinto ayudante mejora al conjunto y su vecino inmediato le da sinergia',()=>{
  const s=embark();
  s.manual=s.cash=1000*UNIT;
  for(let i=0;i<4;i++)buy(s,0,1);
  const prior=flow(s.count);
  assert.equal(prior,2220);
  assert(buy(s,0,1));
  const boosted=flow(s.count);
  assert.equal(boosted,4024);
  const q=quote(s,1,1)!;
  assert(q.gain>Math.round(fleet[1].rate*UNIT*1.85));
  assert(buy(s,1,1));
  assert.equal(flow(s.count),boosted+q.gain);
});

test('Lago · ninguna de las diez tomas reinicia la contabilidad',()=>{
  const s=embark();
  for(const [i,end] of marks.entries()){
    s.manual=end-1;s.cash=s.manual;
    assert.equal(depth(s),i);
    assert.equal(intake(s)?.water,1);
    assert.equal(intake(s)?.capacity,end-(marks[i-1]??0));
    const before=extracted(s);
    assert.equal(pump(s),Math.min(LAKE-before,UNIT));
    assert.equal(depth(s),i+1);
    assert.equal(s.cash,extracted(s));
    assert.equal(remaining(s)+extracted(s),LAKE);
  }
  assert.equal(intake(s),null);
});

test('Lago · pulsación y motor comparten el último mililitro, incluso con caja insuficiente',()=>{
  for(const manual of [true,false]){
    const s=embark();
    s.count[0]=1;s.automatic=LAKE-1;s.cash=0;
    assert.equal(manual?pump(s):step(s),1);
    assert.equal(s.cash,1);
    const done=structuredClone(s);
    assert.equal(step(s),0);
    assert.equal(pump(s),0);
    assert(!buy(s,0,1));
    assert.deepEqual(s,done);
  }
});

test('Lago · conservación del resto fraccional, presión y críticos tras serializar',()=>{
  const s=embark(42);
  s.count[0]=5;s.count[1]=1;
  const rate=flow(s.count);
  for(let i=0;i<2*HZ;i++)step(s);
  assert.equal(s.automatic,rate*2);
  for(let i=0;i<100;i++){pump(s);step(s)}
  assert(s.frenzyEnd>s.tick);
  const restored=JSON.parse(JSON.stringify(s));
  for(const run of [s,restored]){
    for(let i=0;i<14*HZ;i++){
      if(i%4===0)pump(run);
      step(run);
    }
    assert(run.frenzyEnd<run.tick);
    assert(run.pressure>0);
    for(let i=0;i<15*HZ;i++)step(run);
    assert.equal(run.pressure,0);
    assert.equal(run.cash,extracted(run));
  }
  assert.deepEqual(s,restored);
});

test('Lago · misma secuencia temporal de entradas a 30 y 60 fotogramas',()=>{
  function play(fps:number){
    const s=embark(75);
    for(let frame=1;frame<=fps*120;frame++){
      // Render deadlines only dispatch fixed simulation steps.
      const deadline=Math.floor(frame*HZ/fps);
      while(s.tick<deadline){
        if(s.tick%5===0)pump(s);
        if(s.tick%HZ===0)buy(s,0,'max');
        step(s);
      }
    }
    return s;
  }
  const at30=play(30);
  assert(at30.automatic>0);
  assert.deepEqual(at30,play(60));
});

test('Lago · un único impulso sin compras acaba antes de 80 minutos sin regalar el cierre',()=>{
  const s=embark();
  for(let n=0;n<1000;n++)step(s);
  assert.deepEqual(s,embark());
  pump(s);
  while(s.tick<PRIME_TICKS-1)step(s);
  assert.equal(siphon(s),0);
  assert.equal(s.automatic,0);
  step(s);
  assert(siphon(s)>0);
  while(remaining(s)>0&&s.tick<MAX_TICKS){
    const amount=step(s);
    assert(amount>0);
    if(remaining(s))assert(amount<=Math.ceil(production(s)/HZ));
  }
  assert.equal(remaining(s),0);
  assert(s.tick>79*60*HZ&&s.tick<=80*60*HZ);
  assert.equal(s.manual,UNIT);
  assert.equal(s.cash,LAKE);
  assert.equal(s.automatic,LAKE-UNIT);
  assert.equal(production(s),0);
});

test('Lago · el sifón no abarata, sustituye ni anula un lote del jugador',()=>{
  const s=embark();
  s.manual=s.cash=3000*UNIT;
  const price=quote(s,0,10)!;
  s.tick=70*60*HZ;
  const before=production(s);
  assert.deepEqual(quote(s,0,10),price);
  assert(buy(s,0,10));
  assert.equal(production(s),before+price.gain);
});

test('Lago · la previsión de mejora incluye los precios redondeados de todo el tramo',()=>{
  const s=embark();
  s.manual=s.cash=100*UNIT;
  assert(buy(s,0,1));
  const plan=nextUpgrade(s,0)!;
  assert.equal(plan.goal,5);
  assert.equal(plan.units,4);
  const before=production(s),cash=s.cash;
  for(let i=0;i<plan.units;i++)assert(buy(s,0,1));
  assert.equal(s.cash,cash-plan.price);
  assert.equal(production(s),before+plan.gain);
  assert.equal(nextUpgrade(s,0)?.goal,10);
  assert(!nextUpgrade(s,1+fleet.length));
});
