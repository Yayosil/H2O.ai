import test from 'node:test';
import assert from 'node:assert/strict';
import {embark,HZ,LAKE,marks,pump,remaining,step,validLake} from '../src/game/lake/economy';
import {availableTopics,script,scriptVersion} from '../src/game/lake/lessons';
import {encounters,isEncounter,SchoolBell,shore} from '../src/game/lake/shore';
import {openPilot} from '../src/game/lake/session';

function at(d:number){
  const s=embark(73),i=Math.floor(d);
  s.lastClick=0;
  const start=marks[i-1];
  s.manual=s.cash=start+Math.round((marks[i]-start)*(d-i));
  assert(validLake(s));
  return s;
}

test('Los vecinos, la cruz y las vías se comentan al verse, incluso sin pagar ni una máquina',()=>{
  for(const [i,d] of [2,4,5.2,6.62,7,8].entries()){
    const id=encounters[i],s=at(d);
    const old={...s};
    assert.deepEqual(availableTopics(s).filter(isEncounter),[id]);
    assert.deepEqual(availableTopics(s,true).filter(isEncounter),encounters.slice(0,i+1));
    assert.deepEqual(s,old);
    s.cash--;s.manual--;
    assert(!availableTopics(s,true).includes(id));
    assert(!availableTopics(s).includes(id));
  }
  assert(!availableTopics(at(5)).includes('church'));
  assert(!availableTopics(at(6)).includes('bell'));
  assert(availableTopics(at(6)).includes('partner'));
  assert(availableTopics(at(9)).includes('battery'));
});

test('Seis escenas bilingües, una entrada de repaso por la tripulación y ninguna compra implícita',()=>{
  assert.equal(encounters.length,6);
  for(const id of encounters){
    assert.equal(script[id],shore[id]);
    assert(['lucas','solis'].includes(shore[id][0][0]));
    assert(shore[id].some(([voice])=>voice==='marina'||voice==='paco'));
    for(const [,es,en] of shore[id]){
      assert(es.trim()&&en.trim()&&es!==en);
    }
  }
  assert.deepEqual(shore.paco.map(([voice])=>voice),['lucas','paco','boss','paco']);
  assert.deepEqual(shore.bell.at(-1),['boss','No. A Marina.','No. To Marina.']);
});

test('No encadenar visitas pasadas: el guion anterior accede a la orilla actual y conserva su partida v1',()=>{
  const original=at(6.7);
  let raw=JSON.stringify({version:1,script:4,lake:original,read:['church','partner']});
  const store=()=>({getItem:()=>raw,setItem:(_:string,next:string)=>{raw=next}});
  const a=openPilot(store,2);
  assert.deepEqual(a.lake,original);
  assert(a.read.has('paco')&&a.read.has('shallows')&&a.read.has('church'));
  assert(!a.read.has('bell'));
  assert(a.save());assert.equal(JSON.parse(raw).script,scriptVersion);
  const b=openPilot(store,3);
  assert(!b.read.has('bell'));
  b.read.add('bell');assert(b.save());
  const c=openPilot(store,4);
  assert(c.read.has('bell'));
  assert.deepEqual(c.lake,original);
  assert.deepEqual(availableTopics(c.lake,true).filter(isEncounter),['shallows','paco','church','bell']);
  assert.deepEqual(availableTopics(at(9.9)).filter(isEncounter),[]);
  assert.deepEqual(availableTopics({...original,cash:LAKE,manual:LAKE},true),[]);
});

test('La campana golpea dos veces a 30/60 FPS; no repite el sonido al pausar ni oscila al terminar',()=>{
  for(const fps of [30,60]){
    const bell=new SchoolBell(),hits:number[]=[];
    assert.deepEqual(bell.update(0),{angle:0,strike:false});
    bell.ring(31);
    for(let i=0;i<=fps*3;i++){
      const tick=31+HZ*i/fps;
      const {angle,strike}=bell.update(tick);
      if(strike)hits.push(angle);
      assert.deepEqual(bell.update(tick),{angle,strike:false});
      if(i===fps*3)assert.equal(angle,0);
    }
    assert.equal(hits.length,2);
    assert(hits[0]>.15&&hits[1]<-.14);
  }
});

test('Un impulso y el sifón bastan para desbloquear toda la orilla, sin retrasar el cero',()=>{
  const s=embark();
  pump(s);
  const visited=new Set<string>();
  while(remaining(s)&&s.tick<96000){
    step(s);
    if(s.tick%HZ===0)for(const id of availableTopics(s))if(isEncounter(id))visited.add(id);
  }
  assert.deepEqual([...visited],encounters);
  assert.equal(s.tick,95553);assert(!remaining(s));
  assert(!s.count.some(Boolean));assert(validLake(s));
});
