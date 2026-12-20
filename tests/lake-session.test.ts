import test from 'node:test';
import assert from 'node:assert/strict';
import {openPilot,PILOT_KEY,PilotClock} from '../src/game/lake/session';
import {buy,embark,extracted,HZ,pump,step,UNIT,validLake} from '../src/game/lake/economy';

function memory(){
  const data=new Map<string,string>([['villa','untouched']]);
  const slot={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value)}};
  return {data,access:()=>slot};
}

test('La Bañera · 30 y 60 FPS, mantener, soltar y entradas solapadas',()=>{
  for(const fps of [30,60]){
    const lake=embark();
    let received=0;
    const c=new PilotClock(lake,n=>received+=n);
    c.advance(5000);
    assert.equal(lake.tick,0);
    c.press('key');
    c.press('key');
    c.press('pointer');
    c.release('pointer');
    for(let i=0;i<6*fps-1;i++)c.advance(1000/fps);
    assert.equal(received,12*UNIT);
    assert.equal(extracted(lake),received);
    c.release();
    c.advance(500);
    assert.equal(received,12*UNIT);
    c.press('pointer');
    assert.equal(received,13*UNIT);
  }
});

test('La Bañera · guardar y reanudar sin tocar Villa ni producir al cerrar',()=>{
  const {data,access}=memory();
  const a=openPilot(access,9);
  a.save();
  assert.equal(data.size,1);
  for(let i=0;i<120;i++)pump(a.lake);
  assert(buy(a.lake,0,1));
  for(let i=0;i<32*HZ+3;i++)step(a.lake);
  for(let i=0;i<101;i++)pump(a.lake);
  assert(a.save());
  const b=openPilot(access,2);
  assert.deepEqual(b.lake,a.lake);
  for(let i=0;i<256;i++){
    step(a.lake);step(b.lake);
    if(i%8===0)assert.equal(pump(a.lake),pump(b.lake));
  }
  assert.deepEqual(b.lake,a.lake);
  assert(b.save());
  assert.equal(a.save(),false);
  assert.equal(data.size,2);
  assert.equal(data.get('villa'),'untouched');
});

test('La Bañera · caja, reloj, inventario y ranuras incompatibles',()=>{
  const lake=embark();
  pump(lake);
  assert(validLake(lake));
  for(const diff of [{cash:0},{automatic:Infinity},{tick:-1},{count:[]},{count:lake.count.map(()=>251)},{pressure:100}]){
    assert(!validLake({...lake,...diff}));
  }
  const {data,access}=memory();
  for(const raw of ['{',JSON.stringify({version:2,lake}),'null','']){
    data.set(PILOT_KEY,raw);
    const p=openPilot(access,1);
    pump(p.lake);
    assert(!p.save());
    assert.equal(data.get(PILOT_KEY),raw);
  }
  assert(openPilot(()=>{throw Error('offline')},9).locked);
});
