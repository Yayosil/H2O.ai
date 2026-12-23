import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {confirmSale,embark,LAKE,production,sale,UNIT,validLake} from '../src/game/lake/economy';
import {FactoryMotion,hasFactory,plant} from '../src/game/lake/factory';
import {drawdown} from '../src/game/lake/hydraulics';
import {stations} from '../src/game/lake/fleetMotion';
import {availableTopics,script} from '../src/game/lake/lessons';
import {openPilot} from '../src/game/lake/session';
import {swell} from '../src/game/lake/tide';

function ready(){
  const s=embark(42);
  s.manual=s.cash=2_000_000_000*UNIT;s.lastClick=0;
  for(let i=0;i<8;i++)assert(confirmSale(s,sale(s,'workshop',i)!));
  return s;
}

test('Ni el dique ni la oferta montan la fábrica: solo se paga el primer reactor',()=>{
  const s=ready(),job=new FactoryMotion();
  const extra=50_000_000_000*UNIT;
  s.manual+=extra;s.cash+=extra;
  const offer=sale(s,'workshop',8)!;
  assert(availableTopics(s).includes('reactor'));
  assert(!availableTopics(s,true).includes('factory'));
  assert.equal(job.update(s,.1,false),null);
  const before=s.cash,rate=production(s);
  assert(confirmSale(s,offer));assert(!confirmSale(s,offer));
  assert.equal(s.cash,before-offer.price);assert.equal(production(s),rate+offer.gain);
  assert(hasFactory(s)&&validLake(s));
  const topics=availableTopics(s);
  assert(topics.includes('factory')&&topics.indexOf('factory')<topics.indexOf('vortex'));
  const state=JSON.stringify(s);
  const start=job.update(s,.1,false,false)!;
  assert.deepEqual(job.update(s,.1,false,false),start);
  const lifting=job.update(s,.35,false)!;
  assert(lifting.bottom<start.bottom&&!lifting.running);
  assert.deepEqual(job.update(s,0,false),lifting);
  assert.equal(JSON.stringify(s),state);
  const restored=new FactoryMotion().update(JSON.parse(state),0,false)!;
  assert.equal(restored.bottom,plant.y+plant.h);assert(restored.running);
  assert(confirmSale(s,sale(s,'station',8)!));
  assert(job.update(s,.1,false)!.bottom<lifting.bottom);
  const done=job.update(s,2,false)!;
  assert.equal(done.bottom,restored.bottom);assert(done.running);
  assert(confirmSale(s,sale(s,'station',8)!));
  assert.equal(job.update(s,.1,false)!.bottom,done.bottom);
});

test('El montaje y los rotores siguen el mismo tiempo a 30 y 60 FPS',()=>{
  const traces=[30,60].map(fps=>{
    const s=ready(),job=new FactoryMotion();
    job.update(s,0,false);
    assert(confirmSale(s,sale(s,'workshop',8)!));
    const frames=[];
    for(let i=1;i<=fps*3;i++){
      const pose=job.update(s,1/fps,false)!;
      if(!pose.running)assert.equal(pose.phase,0);
      if(pose.running)assert.equal(pose.extension,1);
      if(i%(fps/30)===0)frames.push(pose);
    }
    assert(frames.some(p=>p.extension>0&&p.extension<1));
    assert(!frames[45].running&&frames[46].running&&frames[47].phase>0);
    return frames;
  });
  traces[0].forEach((a,i)=>{
    const b=traces[1][i];
    assert.equal(a.running,b.running);
    assert(Math.abs(a.bottom-b.bottom)<1e-8&&Math.abs(a.phase-b.phase)<1e-8);
  });
});

test('La fábrica sin montaje aún refrigera con movimiento reducido; en seco se apaga',()=>{
  for(const reduced of [false,true])for(const elapsed of [.45,2.4]){
    const s=ready(),job=new FactoryMotion();
    job.update(s,0,false);
    assert(confirmSale(s,sale(s,'workshop',8)!));
    const pose=job.update(s,elapsed,false)!;
    if(!reduced){s.automatic=LAKE-s.manual;s.cash+=s.automatic}
    const secured=job.update(s,.1,reduced)!;
    assert.equal(secured.extension,1);
    assert.equal(secured.running,reduced);
    if(reduced){
      assert.notEqual(secured.phase,pose.phase);
      assert.deepEqual(job.update(s,0,true),secured);
      assert.notEqual(job.update(s,1,true)!.phase,secured.phase);
    }else{
      assert.equal(secured.phase,pose.phase);
      assert.deepEqual(job.update(s,1,false),secured);
      assert.deepEqual(availableTopics(s),[]);
    }
    assert(validLake(s));
  }
});

test('La ranura v1 conserva los temas pendientes y no anuncia obras anteriores a este guion',()=>{
  const old=ready();assert(confirmSale(old,sale(old,'workshop',8)!));
  let data=JSON.stringify({version:1,lake:old,script:2,read:['reactor']});
  const storage=()=>({getItem:()=>data,setItem:(_:string,value:string)=>{data=value}});
  const prior=openPilot(storage,1);
  assert.deepEqual(prior.lake,old);
  assert(prior.read.has('factory')&&availableTopics(prior.lake,true).includes('factory'));
  assert(!prior.read.has('remote'));
  data=JSON.stringify({version:1,lake:ready(),script:2,read:['reactor']});
  const current=openPilot(storage,2);
  assert(confirmSale(current.lake,sale(current.lake,'workshop',8)!));
  assert(current.save());
  const pending=openPilot(storage,3);
  assert(!pending.read.has('factory'));
  assert(availableTopics(pending.lake).includes('factory'));
  pending.read.add('factory');assert(pending.save());
  assert(openPilot(storage,4).read.has('factory'));
  assert.deepEqual(script.factory.map(([speaker])=>speaker),['lucas','boss','lucas','boss','lucas','boss']);
});

test('El atlas mantiene el techo en pantalla y no invade el vuelo del dron ni los puestos',()=>{
  const art=readFileSync(new URL('../src/game/lake/art/factory.png',import.meta.url));
  assert.deepEqual([art.readUInt32BE(16),art.readUInt32BE(20),art[25]],[1536,1024,6]);
  const drone=stations[5];
  assert(plant.x>drone.x+33+drone.w/2);
  for(const i of [4,7])assert(plant.y+plant.h<stations[i].y-stations[i].h/2);
  const s=ready();
  s.manual=160_000_000*UNIT; // lower bound on extraction for the reactor alone
  const d=drawdown(s);
  for(let i=0;i<3600;i++){
    const {y,roll}=swell(d,i/60);
    for(const x of [plant.x,plant.x+plant.w]){
      const top=521+(x-832)*Math.sin(roll)+(plant.y-521)*Math.cos(roll);
      assert(23+d*9+y+.86*top>0);
    }
  }
});
