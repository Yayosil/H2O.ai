import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addStroke,cadence,FleetMeter,jump,mount,receiptTicks,socket,stations,type Stroke} from '../src/game/lake/fleetMotion';
import {embark,fleet,HZ,step,UNIT,contributions,PRIME_TICKS} from '../src/game/lake/economy';
import {PilotClock} from '../src/game/lake/session';

test('Cada ampliación acelera la transmisión sin invertirla; la sobrepresión es temporal',()=>{
  for(const i of fleet.keys()){
    for(let n=1;n<250;n++){
      const speed=cadence(i,n,false);
      assert(speed>0&&speed<cadence(i,n+1,false));
      assert(speed<cadence(i,n,true));
    }
  }
});

test('Las balsas se mecen con fases distintas y cada manguera sigue su toma al girar',()=>{
  for(const reduced of [false,true]){
    const paths=new Set<string>();
    for(const i of [0,1,6,8,9]){
      const {x,y}=stations[i];
      const trace=[];
      for(let frame=0;frame<=180;frame++){
        const t=frame/30;
        const pose=mount(i,t,4,reduced,true,1,0);
        trace.push(pose.dy.toFixed(2));
        const [u,v]=socket(i,pose,x+60,y+25);
        assert(Math.abs(Math.hypot(u-x-pose.dx,v-y-pose.dy)-65)<1e-8);
        assert(Math.abs(pose.dy)<=(reduced?3.31:10));
        if(reduced)assert.equal(pose.roll,0);
        assert.equal(mount(i,t,10,reduced,true,1,0).dy,0);
        assert(Math.abs(mount(i,t,9.99,reduced,true,1,0).dy)<.101);
      }
      assert(new Set(trace).size>50);
      paths.add(trace.join());
    }
    assert.equal(paths.size,5);
  }
});

test('El salto nace, sube y desaparece incluso en modo reducido; el reloj visual interpola sin pagar',()=>{
  const s=embark(),clock=new PilotClock(s,()=>{});
  clock.press('space');clock.release();
  const old={...s};
  clock.advance(25);assert.deepEqual(s,old);
  assert.equal(clock.displayTick,.5);
  for(const calm of [true,false]){
    assert.equal(jump(0,calm).opacity,0);
    assert.equal(jump(6,calm).opacity,1);
    assert(jump(8,calm).height>jump(2,calm).height);
    assert.equal(jump(receiptTicks,calm).opacity,0);
    assert.equal(jump(200,calm).opacity,0);
  }
  assert(jump(6,true).height<jump(6,false).height);
});

test('Una ráfaga no borra el cobro anterior ni reinicia su salto; el historial queda acotado',()=>{
  let rows:Stroke[]=[];
  const sums=new Map<number,number>();
  for(let tick=0;tick<200;tick++){
    for(let j=1;j<=3;j++){
      rows=addStroke(rows,j,tick);
      assert(rows.length<=2);
      const row=rows.at(-1)!;
      assert.equal(row.tick,6*Math.floor(tick/6));
      sums.set(row.tick,row.amount);
    }
  }
  assert.equal([...sums.values()].reduce((a,b)=>a+b),1200);
});

test('Los lotes aceleran sin crear litros al cambiar de equipo o al terminar la sobrepresión',()=>{
  const s=embark();s.manual=s.cash=500000*UNIT;s.tick=PRIME_TICKS;
  const meter=new FleetMeter(s),i=3;
  s.count[i]=1;
  let expected=0,printed=0,last=0;
  const intervals=new Set<number>();
  for(let k=0;k<10*HZ;k++){
    if(k===50)s.count[i]=30;
    if(k===95)s.frenzyEnd=s.tick+40;
    expected+=contributions(s).sources[i]/HZ;
    const delivered=step(s),old={...s};
    meter.sample(s,delivered);
    assert.deepEqual(s,old);
    const rec=meter.records[i];
    if(rec.tick!==s.tick)continue;
    if(last)intervals.add(rec.tick-last);
    printed+=rec.litresML;
    assert(Math.abs(printed-expected)<1.01);
    last=rec.tick;
  }
  assert.deepEqual([...intervals].sort((a,b)=>a-b),[14,16,20]);
  assert(Math.min(...intervals)>receiptTicks);
});
