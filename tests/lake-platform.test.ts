import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmSale,embark,LAKE,production,sale,UNIT,validLake} from '../src/game/lake/economy';
import {stations} from '../src/game/lake/fleetMotion';
import {outriggers,PlatformMotion,walkway} from '../src/game/lake/platform';
import {swell} from '../src/game/lake/tide';

function ready(){
  const lake=embark(42);
  lake.manual=lake.cash=150_000_000*UNIT;
  lake.lastClick=0;
  for(let i=0;i<7;i++)assert.ok(confirmSale(lake,sale(lake,'workshop',i)!));
  return lake;
}
const secured={track:1,tanks:1,unfold:1,down:1,beacon:0,splash:0};

test('La oferta no monta la plataforma. Solo el primer pontón pagado inicia el despliegue',()=>{
  const s=ready(),rig=new PlatformMotion();
  const offer=sale(s,'workshop',7)!;
  assert.equal(rig.update(s,0,false),null);
  assert.equal(rig.update(s,.1,false),null);
  const before=s.cash,rate=production(s);
  assert.ok(confirmSale(s,offer));
  assert.equal(s.cash,before-offer.price);
  assert.equal(production(s),rate+offer.gain);
  const save=JSON.stringify(s);
  assert.ok(validLake(JSON.parse(save)));
  const first=rig.update(s,.1,false)!;
  assert.ok(first.track>0&&first.track<1);
  assert.equal(first.down,0);
  assert.deepEqual(rig.update(s,0,false),first);
  assert.deepEqual(new PlatformMotion().update(JSON.parse(save),0,false),secured);
  for(let i=0;i<120;i++)rig.update(s,1/60,false);
  assert.equal(JSON.stringify(s),save);
  assert.equal(confirmSale(s,offer),false);
  assert.ok(confirmSale(s,sale(s,'station',7)!));
  assert.deepEqual(rig.update(s,.05,false),secured);
});

test('A 30 y 60 FPS la pasarela precede a los brazos y la espuma solo aparece al tocar el agua',()=>{
  const curves=[30,60].map(fps=>{
    const s=ready(),rig=new PlatformMotion();
    rig.update(s,0,false);
    assert.ok(confirmSale(s,sale(s,'workshop',7)!));
    const frames=[];
    for(let i=1;i<=fps*3;i++){
      const pose=rig.update(s,1/fps,false)!;
      if(pose.down>0)assert.equal(pose.track,1);
      if(pose.splash)assert.equal(pose.down,1);
      if(i%(fps/30)===0)frames.push(pose);
    }
    assert.ok(frames.some(p=>p.beacon>.95));
    assert.ok(frames.some(p=>p.splash>0));
    assert.deepEqual(frames.at(-1),secured);
    return frames;
  });
  curves[0].forEach((pose,i)=>{
    for(const k of Object.keys(pose) as (keyof typeof pose)[]){
      assert.ok(Math.abs(pose[k]-curves[1][i][k])<1e-8,k);
    }
  });
});

test('Al reducir movimiento o varar desaparecen el destello y las ondas sin desmontar el equipo',()=>{
  for(const quiet of [true,false]){
    const s=ready(),rig=new PlatformMotion();
    rig.update(s,0,false);
    assert.ok(confirmSale(s,sale(s,'workshop',7)!));
    for(let i=0;i<12;i++)rig.update(s,.05,false);
    if(!quiet)s.manual=LAKE;
    assert.deepEqual(rig.update(s,.05,quiet),secured);
    assert.deepEqual(rig.update(s,.05,false),secured);
  }
});

test('La plataforma cubre las cuatro bases; el vaivén no mete los flotadores en los blancos laterales',()=>{
  for(const i of [2,3,4,7]){
    const {x,w}=stations[i];
    assert.ok(walkway.x<x-w/2&&walkway.x+walkway.w>x+w/2);
  }
  for(let i=0;i<60*60;i++){
    const wave=swell(5,i/60);
    // Conservative: test even the undamped roll of the original hull.
    outriggers.forEach(({x,y,w,h},side)=>{
      const {x:cx,w:width}=stations[side?9:1];
      const tip=x+(side?-1:1)*w/2;
      for(const edge of [y-h/2-20,y+h/2]){
        const screen=832+wave.x/.86+(tip-832)*Math.cos(wave.roll)-(edge-521)*Math.sin(wave.roll);
        assert.ok(side?screen>cx+width/2:screen<cx-width/2);
      }
    });
  }
});
