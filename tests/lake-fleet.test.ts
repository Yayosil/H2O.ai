import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FleetMeter,PumpMotion,stations,tier} from '../src/game/lake/fleetMotion';
import {embark,HZ,contributions,production,flow,PRIME_TICKS,UNIT,LAKE,buy,quote,
  fleet,milestones,pump,remaining,step} from '../src/game/lake/economy';

test('El aportante es la máquina receptora de la sinergia, no se cobra dos veces',()=>{
  const s=embark();
  s.cash=s.manual=10_000*UNIT;
  s.tick=PRIME_TICKS;
  assert(buy(s,0,10));
  const a=contributions(s);
  const q=quote(s,1,1)!;
  assert(buy(s,1,1));
  const b=contributions(s);
  assert(b.sources[0]>a.sources[0]);
  assert.equal(b.sources[1]+b.sources[0]-a.sources[0],q.gain);
  assert.equal(a.siphon,b.siphon);
  assert.equal(b.total-a.total,q.gain);
});

test('Cada unidad, hito y familia se explica sin cambiar caudal, caja ni semilla',()=>{
  const s=embark(13);pump(s);
  s.tick=PRIME_TICKS;
  for(let i=0;i<fleet.length;i++){
    for(const qty of [1,...milestones]){
      s.count[i]=qty;
      const prev=JSON.stringify(s);
      const {sources,siphon,total}=contributions(s);
      assert.equal(total,production(s));
      assert.equal(sources.reduce((a,b)=>a+b,0),flow(s.count));
      assert.equal(sources.reduce((a,b)=>a+b,0)+siphon,total);
      assert(sources.every((n,j)=>Number.isInteger(n)&&(s.count[j]?n>0:n===0)));
      assert.equal(JSON.stringify(s),prev);
    }
    s.count[i]=i+2;
  }
  s.manual=s.cash=LAKE-1;
  step(s);
  assert.equal(remaining(s),0);
  assert.deepEqual(contributions(s),{sources:fleet.map(()=>0),siphon:0,total:0});
});

test('Los puestos emiten litros reales por segundo, excepto la balsa que los muestra al verter',()=>{
  const s=embark(7);
  s.manual=s.cash=150_000_000_000*UNIT;
  s.tick=PRIME_TICKS;
  for(let i=0;i<fleet.length;i++)assert(buy(s,i,1));
  const meter=new FleetMeter(s);
  const totals=stations.map(()=>0),seen=stations.map(()=>0);
  const ticks=new Set<number>();
  for(let i=0;i<5*HZ;i++){
    const amount=step(s);
    meter.sample(s,amount);
    meter.records.forEach(({tick,litresML},j)=>{
      if(tick!==s.tick)return;
      assert(litresML>0);
      if(j!==0){assert(!ticks.has(tick));ticks.add(tick)}
      totals[j]+=litresML;
      seen[j]++;
      if(seen[j]>=2&&j>0&&j<fleet.length){
        assert(Math.abs(litresML-contributions(s).sources[j])<=1);
      }
    });
  }
  assert.equal(seen[0],3);
  assert(seen.slice(1).every(n=>n===5));
  assert(totals.every(n=>n>0));
  const printed=totals.reduce((a,b)=>a+b);
  assert(printed<=s.automatic);
  assert(s.automatic-printed<=production(s));
});

test('Sifón sin contrataciones: los residuos del guardado no se asignan a un puesto vacío',()=>{
  const s=embark();pump(s);
  while(s.tick<PRIME_TICKS+7)step(s);
  const meter=new FleetMeter(s);
  for(let n=0;n<3*HZ;n++)meter.sample(s,step(s));
  assert(meter.records.slice(0,-1).every(row=>row.litresML===0));
  assert(meter.records.at(-1)!.litresML>0);
});

test('Cada hito cambia de grado y la palanca completa su retorno pese a las ráfagas',()=>{
  milestones.forEach((n,i)=>{assert.equal(tier(n-1),i);assert.equal(tier(n),i+1)});
  assert.equal(stations.length,fleet.length+1);
  for(const fps of [30,60]){
    const motion=new PumpMotion(33);
    assert.equal(motion.update(33,0),0);
    const poses=new Set<number>();
    for(let n=0;n<fps*3;n++){
      const phase=motion.update(34+Math.floor(n*8/fps),1/fps);
      poses.add(Math.round(phase)%8);
    }
    assert.equal(poses.size,8);
    for(let n=0;n<2*fps;n++)motion.update(57,1/fps);
    assert.equal(motion.update(57,0),0);
  }
});

test('Los ocho atlas mantienen las dimensiones y canal alfa de las celdas del lago',()=>{
  const sizes={operator:[1774,887],locals:[1254,1254],machines:[1536,1024],parts:[1254,1254],vfx:[1254,1254],tourism:[1536,1024],pressure:[1254,1254],platform:[1536,1024]};
  for(const [name,[width,height]] of Object.entries(sizes)){
    const png=readFileSync(new URL('../src/game/lake/art/'+name+'.png',import.meta.url));
    assert.equal(png.toString('ascii',1,4),'PNG',name);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[width,height,6],name);
  }
});
