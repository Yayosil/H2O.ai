import {berths,crewPose} from '../src/game/lake/crew';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assignment,buy,catchDrop,commissions,completed,contributions,dropReady,
  DROP_DURATION,DROP_PERCENT,DROP_WAIT,DROP_WINDOW,embark,extracted,fleet,flow,HZ,LAKE,Lake,marks,
  production,pump,purging,purgeRate,quote,remaining,setValve,sign,siphon,step,UNIT,validLake} from '../src/game/lake/economy';
import {openPilot,PilotClock} from '../src/game/lake/session';
import {FleetMeter} from '../src/game/lake/fleetMotion';

function advance(s:Lake,ticks:number){
  for(let i=0;i<ticks;i++)step(s);
}
function ready(volume=marks[0]){
  const s=embark(39);
  s.manual=s.cash=volume;
  s.lastClick=0;
  assert(buy(s,0,10));
  step(s);
  advance(s,DROP_WAIT-1);
  assert(!dropReady(s));
  step(s);
  assert(dropReady(s));
  assert(validLake(s));
  return s;
}
test('La toma 1 y el sifón sin puestos no abren la válvula. Ignorar no cuesta nada',()=>{
  const s=embark();
  pump(s);s.cash=s.manual=100*UNIT;
  assert(buy(s,0,1));
  advance(s,DROP_WAIT+DROP_WINDOW);
  assert(!s.drop);
  const solo=embark();
  pump(solo);solo.cash=solo.manual=marks[0];
  advance(solo,DROP_WAIT+DROP_WINDOW);
  assert(!solo.drop);
  const a=ready(),due=a.drop!.due;
  const start=a.cash;
  const seed=a.seed;
  const control=structuredClone(a);
  advance(a,DROP_WINDOW-1);
  assert(dropReady(a));
  step(a);
  assert(!dropReady(a));
  assert(!catchDrop(a,due));
  assert.equal(a.cash-start,a.automatic-control.automatic);
  assert.equal(seed,a.seed);
  const gap=a.drop!.due-due;
  assert(gap>=90*HZ&&gap<=130*HZ);
  advance(a,gap-DROP_WINDOW);
  assert(dropReady(a));
  assert(!catchDrop(a,due));
  assert(catchDrop(a,a.drop!.due));
  assert(!dropReady(a));
});
test('Solo un cobro por intervalo: 240 pasos exactos, con atribución íntegra a la flota',()=>{
  const a=ready();
  const plain=structuredClone(a),due=a.drop!.due;
  const gain=Math.round(flow(a.count)*DROP_PERCENT/100);
  const money=a.cash,manual=a.manual;
  assert(catchDrop(a,due));
  assert(!catchDrop(a,due));
  assert.equal(a.cash,money);
  assert.equal(a.manual,manual);
  assert.equal(a.seed,plain.seed);
  assert.equal(purgeRate(a),gain);
  assert.equal(DROP_DURATION,12*HZ);
  for(let i=0;i<DROP_DURATION;i++){
    assert(purging(a));
    assert.equal(production(a)-production(plain),gain);
    step(a);step(plain);
    assert.equal(contributions(a,a.tick-1).total-production(plain),gain);
  }
  assert(!purging(a));
  assert(!dropReady(a)&&!catchDrop(a,due));
  assert.equal(production(a),production(plain));
  assert.equal(a.cash-plain.cash,12*gain);
  assert.equal(extracted(a)-extracted(plain),12*gain);
  assert.equal(step(a),step(plain));
  assert(validLake(a));
});
test('No se multiplican el sifón, el impulso, los críticos ni las otras válvulas. Oferta permanente estable',()=>{
  const a=ready(100_000_000_000*UNIT);
  for(let i=0;i<fleet.length;i++){
    if(i)assert(buy(a,i,10));
    assert(setValve(a,i,i%2?'stroke':'flow'));
  }
  const b=structuredClone(a);
  assert(catchDrop(a,a.drop!.due));
  for(let i=0;i<fleet.length;i++)assert.deepEqual(quote(a,i,1),quote(b,i,1));
  const meter=new FleetMeter(a);
  for(let n=0;n<DROP_DURATION+2;n++){
    const read=contributions(a);
    assert.equal(read.total,production(a));
    assert.equal(read.sources.reduce((x,y)=>x+y)+read.siphon,read.total);
    assert.equal(read.total-production(b),purgeRate(a));
    assert.equal(siphon(a),siphon(b));
    assert.equal(pump(a),pump(b));
    if(n===90)assert(buy(a,1,1)&&buy(b,1,1));
    meter.sample(a,step(a));
    step(b);
  }
  assert(a.frenzyEnd>a.tick);
  assert(a.automatic>b.automatic);
  assert.equal(a.manual,b.manual);
  assert(validLake(a));
});
test('Al reabrir no renace la gota, no se amplía el plazo ni se reinicia el efecto',()=>{
  const a=ready();
  advance(a,DROP_WINDOW-1);
  let data=JSON.stringify({version:1,lake:a});
  const store=()=>({getItem:()=>data,setItem:(_:string,v:string)=>{data=v}});
  const slot=openPilot(store,13);
  assert(dropReady(slot.lake));
  const due=slot.lake.drop!.due;
  assert(catchDrop(slot.lake,due));
  advance(slot.lake,HZ*5);
  assert(slot.save());
  const resumed=openPilot(store,42);
  assert.deepEqual(resumed.lake,slot.lake);
  assert(!catchDrop(resumed.lake,due));
  advance(resumed.lake,HZ*7);
  assert(!purging(resumed.lake));
  assert(resumed.save());
  const restored=openPilot(store,42);
  assert(!restored.locked&&!dropReady(restored.lake));
  assert.equal(purgeRate(restored.lake),0);
  for(const drop of [null,[],{due:-1},{due:1.2},{due:9999999},{due,hit:due+DROP_WINDOW},{due,hit:due-1}]){
    assert(!validLake({...a,drop}));
  }
});
test('El mismo estado con 30/60 FPS y la palanca mantenida antes y después de recoger',()=>{
  const play=(fps:number)=>{
    const s=ready();
    const start=s.tick;
    const clock=new PilotClock(s,()=>{});
    clock.press('space');
    for(let i=0;i<15*fps;i++){
      if(i===fps*2)assert(catchDrop(s,s.drop!.due));
      clock.advance(1000/fps);
    }
    assert.equal(s.tick,start+15*HZ);
    assert(!purging(s)&&s.drop!.due>s.tick);
    return s;
  };
  assert.deepEqual(play(30),play(60));
});
test('En el último mL la prima de Turismo se liquida, el efecto se detiene y la caja cuadra',()=>{
  const a=ready(LAKE-commissions[0].goal-1000*UNIT);
  assert(sign(a,0));
  const delta=LAKE-extracted(a)-1;
  // Close the order on the final millilitre, not on the setup jump.
  a.signatures=[LAKE-commissions[0].goal];
  a.automatic+=delta;a.cash+=delta;
  assert(assignment(a)?.signed);
  assert(catchDrop(a,a.drop!.due));
  const before=a.cash;
  assert.equal(step(a),1);
  assert.equal(completed(a),1);
  assert.equal(a.cash-before,1+commissions[0].reward);
  assert.equal(remaining(a),0);
  assert(!dropReady(a)&&!purging(a));
  assert.equal(production(a),0);
  assert(validLake(a));
  const dry=structuredClone(a);
  step(a);pump(a);
  assert.deepEqual(a,dry);
});

test('Una ranura v1 sin temporizador retoma el caudal y concede los 35 s completos de aviso',()=>{
  const s=ready();
  delete s.drop;
  const slot=JSON.stringify({version:1,lake:s,read:['crew','upgrade']});
  const p=openPilot(()=>({getItem:()=>slot,setItem:()=>assert.fail('No escribir al leer')}),456);
  assert(!p.locked);
  assert.deepEqual(p.lake,s);
  const b=p.lake;
  const cash=b.cash,rate=production(b);
  const paid=step(b);
  assert(b.drop);
  assert.equal(b.drop.due-b.tick,35*HZ);
  assert.equal(production(b),rate);
  assert.equal(b.cash,cash+paid);
  const broken={...b,drop:{due:b.tick-1,hit:b.tick+1}};
  const bad=openPilot(()=>({getItem:()=>JSON.stringify({version:1,lake:broken}),
    setItem:()=>assert.fail('No sobrescribir un estado corrupto')}),456);
  assert(bad.locked&&!bad.save());
});

test('La tripulación distingue aviso, purga, diálogo y lecho seco sin mover los pies',()=>{
  const s=ready();
  const pose=(speaker:'lucas'|'solis'|null=null)=>crewPose(s,0,speaker,false,false,true);
  assert.deepEqual(pose(),{lucas:2,solis:0});
  advance(s,2*HZ);
  assert.deepEqual(pose(),{lucas:0,solis:0});
  assert(catchDrop(s,s.drop!.due));
  assert.deepEqual(pose('solis'),{lucas:1,solis:2});
  assert.deepEqual(pose('lucas'),{lucas:2,solis:0});
  assert(berths.lucas.x-58>1107&&berths.lucas.y+8<523);
  assert(berths.solis.x-58>berths.lucas.x+42&&berths.solis.y+8<497);
  s.automatic=LAKE-s.manual;
  assert.deepEqual(pose('solis'),{lucas:0,solis:0});
});
