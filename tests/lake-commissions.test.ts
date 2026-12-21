import test from 'node:test';
import assert from 'node:assert/strict';
import {assignment,buy,commissions,completed,confirmSale,contributions,earnings,eligibleValve,
  embark,extracted,fleet,HZ,LAKE,Lake,marks,PRIME_TICKS,production,pump,quote,remaining,sale,
  setValve,sign,siphon,step,strokeBonus,UNIT,validLake,valvePreview} from '../src/game/lake/economy';
import {openPilot} from '../src/game/lake/session';

function funded(amount=marks[0]){
  const s=embark(42);
  s.manual=s.cash=amount;
  s.lastClick=0;
  return s;
}
// Jump through otherwise uneventful extraction without crossing a payout.
function to(s:Lake,amount:number){
  const delta=amount-extracted(s);
  assert(delta>=0);
  s.automatic+=delta;
  s.cash+=delta;
  assert(validLake(s));
}
test('Las válvulas piden la segunda toma y cinco unidades del propio puesto',()=>{
  const s=funded(marks[0]-1);
  for(let i=0;i<5;i++)assert(buy(s,0,1));
  assert(!setValve(s,0,'flow'));
  assert(!valvePreview(s,0));
  to(s,marks[0]);
  assert(eligibleValve(s,0));
  const before=structuredClone(s);
  for(const i of [-1,0.5,1,fleet.length])assert(!setValve(s,i,'stroke'));
  assert.deepEqual(before,s);
  const spec=valvePreview(s,0)!;
  assert.deepEqual(spec,{active:null,flow:322,stroke:161});
  assert(setValve(s,0,'flow'));
  assert(!setValve(s,0,'flow'));
  assert.equal(production(s),production(before)+spec.flow);
  assert.equal(strokeBonus(s),0);
  assert(setValve(s,0,'stroke'));
  assert.equal(production(s),production(before));
  assert.equal(strokeBonus(s),spec.stroke);
  assert.equal(s.cash,before.cash);
  assert(validLake(s));
});
test('Cada puesto conserva su sinergia y aporta en una sola modalidad; el sifón queda fuera',()=>{
  const s=funded(120_000_000_000*UNIT);
  s.tick=PRIME_TICKS;
  for(let i=0;i<fleet.length;i++)assert(buy(s,i,10));
  const base=structuredClone(s);
  const read=contributions(base);
  let automatic=0,manual=0;
  for(let i=0;i<fleet.length;i++){
    const spec=valvePreview(s,i)!;
    assert(setValve(s,i,i%2?'flow':'stroke'));
    if(i%2)automatic+=spec.flow;else manual+=spec.stroke;
    assert.equal(contributions(s).sources[i]-read.sources[i],i%2?spec.flow:0);
    assert.equal(read.total+automatic,production(s));
    assert.equal(strokeBonus(s),manual);
    assert.equal(contributions(s).sources.reduce((a,b)=>a+b)+siphon(s),production(s));
    assert.equal(siphon(s),read.siphon);
  }
  assert(validLake(s));
  const exact=production(s),cash=s.cash;
  for(let n=0;n<HZ;n++)step(s);
  assert(s.cash-cash>=exact&&s.cash-cash<=exact+1); // the siphon ramps independently
  to(s,LAKE);
  assert.equal(strokeBonus(s),0);
  assert.equal(production(s),0);
  assert(!setValve(s,1,'stroke'));
});
test('La prima por clic queda fuera de presión y críticos, sin aumentar el caudal en reposo',()=>{
  const s=funded(marks[1]);
  assert(buy(s,0,10));
  const plain=structuredClone(s);
  assert(setValve(s,0,'stroke'));
  const extra=strokeBonus(s);
  let critical=false;
  for(let n=0;n<250;n++){
    const normal=pump(plain);
    critical||=normal>6*UNIT;
    assert.equal(pump(s),normal+extra);
    assert.equal(step(s),step(plain));
  }
  assert(critical&&s.frenzyEnd>0);
  assert.equal(s.automatic,plain.automatic);
  assert(validLake(s));
});
test('Las ofertas incluyen cambios marginales en ambas unidades y descartan precios desactualizados',()=>{
  const s=funded(marks[2]);
  assert(buy(s,0,10)&&buy(s,1,10));
  const previous=sale(s,'station',1,10)!;
  assert(setValve(s,0,'stroke')&&setValve(s,1,'flow'));
  assert(!confirmSale(s,previous));
  const next=quote(s,1,10)!;
  const ml=production(s),stroke=strokeBonus(s);
  assert(next.gain>0&&next.strokeGain>0);
  assert(buy(s,1,10));
  assert.equal(production(s)-ml,next.gain);
  assert.equal(strokeBonus(s)-stroke,next.strokeGain);
  assert(validLake(s));
});
test('La firma no cobra el pasado. Una única prima incluso al reabrir en el mismo mililitro',()=>{
  const s=funded(marks[1]-1);
  assert(!assignment(s)&&!sign(s,0));
  to(s,marks[1]);
  const start=s.cash;
  assert(!sign(s,1)&&sign(s,0)&&!sign(s,0));
  assert.equal(s.cash,start);
  assert.equal(assignment(s)?.progress,0);
  pump(s);
  assert.equal(assignment(s)?.progress,UNIT);
  to(s,start+commissions[0].goal-1);
  assert.equal(earnings(s),0);
  let data=JSON.stringify({version:1,lake:s});
  const slot=()=>({getItem:()=>data,setItem:(_:string,v:string)=>{data=v}});
  const a=openPilot(slot,3),before=a.lake.cash;
  assert.equal(pump(a.lake),UNIT);
  assert.equal(a.lake.cash-before,UNIT+commissions[0].reward);
  assert.equal(completed(a.lake),1);
  assert(!assignment(a.lake)&&a.save());
  const b=openPilot(slot,5);
  assert.deepEqual(a.lake,b.lake);
  assert(!sign(b.lake,0));
  pump(b.lake);
  assert.equal(b.lake.cash,a.lake.cash+UNIT);
  assert(b.save());
});
test('Los tres encargos son consecutivos y la última prima cabe en el cierre automático exacto',()=>{
  const s=funded(marks[1]);
  s.tick=PRIME_TICKS;
  let paid=0;
  for(const [i,job] of commissions.entries()){
    if(i>0){
      to(s,job.from-1);
      assert(!sign(s,i));
      to(s,i===2?LAKE-job.goal:job.from);
    }
    assert(sign(s,i));
    assert(!sign(s,i+1));
    to(s,extracted(s)+job.goal-1);
    assert.equal(assignment(s)?.progress,job.goal-1);
    const before=s.cash;
    const water=step(s);
    assert(water>0);
    paid+=job.reward;
    assert.equal(s.cash,before+water+job.reward);
    assert.equal(earnings(s),paid);
    assert(validLake(s));
  }
  assert.equal(remaining(s),0);
  assert(!sign(s,2)&&!assignment(s));
  assert.equal(s.cash,LAKE+paid);
  assert.equal(pump(s)+step(s),0);
  assert(validLake(s));
});
test('No cabe una firma inviable, duplicada o solapada ni dinero por un contrato pendiente',()=>{
  const late=funded(LAKE-commissions[0].goal+1);
  assert(!assignment(late)&&!sign(late,0));
  const s=funded(marks[6]);
  for(const signatures of [[0],[-1],[marks[1]+.5],[extracted(s)+1],[marks[4],marks[4]],null,{},[1,2,3,4]]){
    assert(!validLake({...s,signatures}));
  }
  for(const valves of [[],null,['flow'],fleet.map(()=>'unknown'),fleet.map(()=>'stroke')]){
    assert(!validLake({...s,valves}));
  }
  assert(sign(s,0));
  assert(validLake(s));
  assert(!validLake({...s,cash:s.cash+commissions[0].reward}));
  assert(!validLake({...s,signatures:[NaN]}));
});

test('El guion espera a que aparezca el sobre y permite repasar sin adelantar los otros encargos',async()=>{
  const {availableLessons}=await import('../src/game/lake/lessons');
  const s=funded(marks[0]-1);
  assert(buy(s,0,10));
  assert(!availableLessons(s).includes('valve'));
  to(s,marks[0]);
  assert(availableLessons(s).includes('valve'));
  assert(!availableLessons(s).includes('postcard'));
  to(s,marks[1]);
  assert(availableLessons(s).includes('postcard'));
  assert(!availableLessons(s).includes('retouch'));
  assert(sign(s,0));
  to(s,marks[1]+commissions[0].goal-1);
  pump(s);
  to(s,marks[4]);
  const list=availableLessons(s);
  assert(list.includes('postcard')&&list.includes('retouch')&&!list.includes('archive'));
  assert.equal(new Set(list).size,list.length);
});
