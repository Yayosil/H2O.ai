import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {embark,confirmSale,LAKE,production,sale,UNIT,validLake,type Lake} from '../src/game/lake/economy';
import {TitanMotion,guards,hasTitan} from '../src/game/lake/titan';
import {outriggers} from '../src/game/lake/platform';
import {stations} from '../src/game/lake/fleetMotion';
import {availableTopics,script,scriptVersion} from '../src/game/lake/lessons';
import {openPilot} from '../src/game/lake/session';

function ready(){
  const s=embark(34);
  s.cash=s.manual=50_000_000_000*UNIT;s.lastClick=0;
  for(let i=0;i<9;i++)assert(confirmSale(s,sale(s,'workshop',i)!));
  return s;
}
function mount(s:Lake){
  const offer=sale(s,'workshop',9)!;
  const balance=s.cash,rate=production(s);
  assert(confirmSale(s,offer));assert(!confirmSale(s,offer));
  assert.equal(s.cash,balance-offer.price);
  assert.equal(production(s),rate+offer.gain);
  assert(validLake(s));
}
const fixed={arms:1,armor:1,lift:1,beacon:0};

test('Titán: la oferta en el dique no lo instala. Una compra, una obra, sin pago ni caudal adicional',()=>{
  const s=ready(),motion=new TitanMotion();
  assert(availableTopics(s).includes('vortex'));
  assert(!availableTopics(s,true).includes('titan'));
  assert.equal(motion.update(s,1,false),null);
  mount(s);assert(hasTitan(s));
  const state=JSON.stringify(s);
  assert(availableTopics(s).includes('titan'));
  assert.deepEqual(motion.update(s,1,false,false),{arms:0,armor:0,lift:0,beacon:0});
  const partial=motion.update(s,.4,false)!;
  assert(partial.arms>0&&partial.arms<1&&partial.armor===0);
  assert.deepEqual(motion.update(s,0,false),partial);
  assert.equal(JSON.stringify(s),state);
  assert(confirmSale(s,sale(s,'station',9)!));
  assert(motion.update(s,.1,false)!.arms>partial.arms);
  assert.deepEqual(motion.update(s,2,false),fixed);
  assert(confirmSale(s,sale(s,'station',9)!));
  assert.deepEqual(motion.update(s,.01,false),fixed);
});

test('Titán: 30 y 60 FPS siguen la misma curva; las balizas esperan al cierre de las piezas',()=>{
  const traces=[30,60].map(fps=>{
    const s=ready(),job=new TitanMotion();
    job.update(s,0,false);mount(s);
    const frames=[];
    for(let i=1;i<=fps*3;i++){
      const pose=job.update(s,1/fps,false)!;
      if(i%(fps/30)===0)frames.push(pose);
      if(pose.beacon>0)assert(pose.arms===1&&pose.armor===1&&pose.lift===1);
      if(pose.lift>0)assert(pose.arms===1);
      if(pose.armor>0)assert(pose.arms>0);
    }
    assert(frames.some(p=>p.beacon>.95));
    assert.deepEqual(frames.at(-1),fixed);
    return frames;
  });
  traces[0].forEach((pose,i)=>{
    for(const k of Object.keys(pose) as (keyof typeof pose)[]){
      assert(Math.abs(pose[k]-traces[1][i][k])<1e-8);
    }
  });
});

test('Titán: al cargar, reducir movimiento o varar, las dos bases quedan aseguradas y sin destellos',()=>{
  for(const reduced of [false,true])for(const elapsed of [.1,1.2,1.85]){
    const s=ready(),motion=new TitanMotion();
    motion.update(s,0,false);mount(s);
    assert.deepEqual(new TitanMotion().update(s,0,false),fixed);
    motion.update(s,elapsed,false);
    if(!reduced){s.automatic=LAKE-s.manual;s.cash+=s.automatic}
    assert.deepEqual(motion.update(s,.01,reduced),fixed);
    assert.deepEqual(motion.update(s,.1,false),fixed);
    assert(validLake(s));
  }
});

test('Guion: los veteranos pueden repasar el Titán y una compra nueva conserva su charla pendiente',()=>{
  const s=ready();mount(s);
  let data=JSON.stringify({version:1,script:3,lake:s,read:['factory']});
  const store=()=>({getItem:()=>data,setItem:(_:string,v:string)=>{data=v}});
  const veteran=openPilot(store,1);
  assert.deepEqual(veteran.lake,s);
  assert(veteran.read.has('titan')&&availableTopics(veteran.lake,true).includes('titan'));
  data=JSON.stringify({version:1,script:3,lake:ready(),read:['factory']});
  const fresh=openPilot(store,2);mount(fresh.lake);assert(fresh.save());
  assert.equal(JSON.parse(data).script,scriptVersion);
  const pending=openPilot(store,3);
  assert(!pending.read.has('titan'));
  pending.read.add('titan');assert(pending.save());
  assert(openPilot(store,4).read.has('titan'));
  assert.deepEqual(script.titan.map(line=>line[0]),['lucas','boss','lucas','boss']);
});

test('Titán: el atlas conserva el canal central, las siluetas laterales y las áreas de clic',()=>{
  const img=readFileSync(new URL('../src/game/lake/art/titan.png',import.meta.url));
  assert.deepEqual([img.readUInt32BE(16),img.readUInt32BE(20),img[25]],[1536,1024,6]);
  assert(guards[0][0]+guards[0][1]<610&&guards[1][0]>646);
  const left=stations[1],right=stations[9];
  assert(outriggers[0].x+122/2<left.x-left.w/2);
  assert(outriggers[1].x-143/2>right.x+right.w/2);
});
