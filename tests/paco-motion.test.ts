import test from 'node:test';
import assert from 'node:assert/strict';
import {PacoTour,tourPath} from '../src/game/pacoTour';
import {pacoMotion} from '../src/game/render/gait';
import {danceMotion,DANCE_MS,IdleDance} from '../src/game/stageMotion';
import {isBlocked} from '../src/game/worldCollision';
import {createInitialState,NPCS,type PlayerAvatarState} from '../src/game/types';
import {translator,type Language} from '../src/game/i18n';
import {visibleDock,HUD_SCALE} from '../src/game/hudLayout';

const avatar=():PlayerAvatarState=>({x:213,y:119,targetX:null,targetY:null,facing:'left',working:false,walking:false,walkTime:0});

test('Paco: clic revela, segundo clic avanza, incluso si falta ocupar el lado libre',()=>{
  const av=avatar(),p=new PacoTour(av,'es');
  assert(p.tick(.016,av,()=>{}).voice);
  const full=p.speechText!;
  assert(p.visibleChars>0&&p.visibleChars<full.length);
  p.click();assert.equal(p.visibleChars,full.length);
  p.click();p.tick(.016,av,()=>{});
  assert.equal(p.speechText,full);
  for(let i=0;i<16;i++)p.tick(.02,av,()=>{});
  assert.equal(p.speechText,null);
  assert(p.pacoWalking);
  p.click();p.click();
  for(let i=0;i<100&&!p.speechText;i++)p.tick(.02,av,()=>{});
  assert.equal(p.speechText,translator('es')('paco.173'));
  assert(p.visibleChars<translator('es')('paco.173').length);
});

function simulate(language:Language,hz:number,skip:boolean){
  const av=avatar(),p=new PacoTour(av,language),s=createInitialState();
  const lines:string[]=[],removed=new Set<string>();
  let ticks=0,voices=0,previous='',closest=Infinity;
  while(p.active&&ticks++<hz*75){
    const oldX=p.pacoX,oldY=p.pacoY;
    const events=p.tick(1/hz,av,d=>{av.walkTime+=d/94},!skip);
    if(events.voice)voices++;
    if(p.speechText&&p.speechText!==previous){
      lines.push(p.speechText);
      previous=p.speechText;
      if(!skip)assert.equal(p.visibleChars,previous.length);
    }
    if(skip)p.click();
    assert(Math.hypot(p.pacoX-oldX,p.pacoY-oldY)<=132*1.2/hz+.001);
    closest=Math.min(closest,Math.hypot(p.pacoX-av.x,p.pacoY-av.y));
    for(const [x,y] of [[p.pacoX,p.pacoY],[av.x,av.y]]){
      assert(!isBlocked(x,y,removed,s.plots),'Trayecto dentro de un sólido');
      for(const n of NPCS){
        if(n.id!=='paco')assert(Math.abs(n.x-x)>=17||Math.abs(n.y-y)>=29,n.id);
      }
    }
  }
  assert(!p.active);assert(closest>=18);
  assert.equal(voices,8);
  const t=translator(language);
  assert.deepEqual(lines,['paco.172','paco.173','paco.174','paco.175','paco.176','paco.177','paco.178','paco.179'].map(k=>t(k as Parameters<typeof t>[0])));
  assert.deepEqual([av.x,av.y,p.pacoX,p.pacoY],[371,164,184,112]);
  return ticks/hz;
}

test('Ocho paradas, sin atravesar vecinos ni edificios; S1 y muelle a ambas frecuencias',()=>{
  const quick=simulate('es',30,true);
  assert(Math.abs(quick-simulate('en',60,true))<.6);
  const automatic=simulate('en',30,false);
  assert(automatic>quick+40&&automatic<75);
});

test('Las curvas no frenan en cada esquina y los pasos responden a la distancia',()=>{
  const path=tourPath([{x:0,y:0},{x:100,y:0},{x:100,y:100}],100);
  const mid=path.sample(path.duration/2);
  assert(mid.x<100&&mid.y>0);
  const a=path.sample(.01),b=path.sample(path.duration-.01);
  assert(a.x>0&&a.x<.1&&b.y<100&&b.y>99.9);
  const poses=Array.from({length:8},(_,k)=>pacoMotion(k/8).phase);
  assert.deepEqual(poses,[0,1,2,3,4,5,6,7]);
  assert.equal(pacoMotion(1).lift,0);
});

test('Baile: 15 s completos de reposo, cancelación inmediata y otro descanso antes de repetir',()=>{
  const idle=new IdleDance();
  assert.equal(idle.sample(50,true),undefined);
  assert.equal(idle.sample(15050,true),undefined);
  assert.equal(idle.sample(15051,true),1);
  assert.equal(idle.sample(15300,false),undefined);
  assert.equal(idle.sample(67000,true),undefined);
  assert.equal(idle.sample(82001,true),1);
  assert.equal(idle.sample(82000+DANCE_MS,true),undefined);
  assert.equal(idle.sample(97001+DANCE_MS,true),1);
});

test('Los tres saltos usan las 24 poses y aterrizan en el mismo punto a 30/60',()=>{
  for(const hz of [30,60]){
    const frames=new Set<number>();
    for(let i=0;i*1000/hz<DANCE_MS;i++){
      const ms=i*1000/hz,pose=danceMotion(ms);
      frames.add(pose.frame);
      assert(pose.lift>=0&&pose.lift<=14);
      assert(Math.abs(pose.lift-danceMotion(ms+.001).lift)<.001);
    }
    assert.equal(frames.size,24);
  }
  for(const t of [0,DANCE_MS])assert.equal(danceMotion(t).lift,0);
});

test('El HUD ocupa el 80 % y los paneles ocultos no desplazan la cámara',()=>{
  assert.equal(HUD_SCALE,.8);
  assert.equal(visibleDock({width:0,height:0,top:0} as DOMRect),undefined);
  const dock={width:220,height:92,top:620} as DOMRect;
  assert.equal(visibleDock(dock),dock);
});

test('La entrada desde el norte también rodea la pescadería al acelerar el saludo',()=>{
  const removed=new Set<string>(),plots=createInitialState().plots;
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    const av={...avatar(),x:184+35*Math.cos(a),y:112+35*Math.sin(a)};
    if(isBlocked(av.x,av.y,removed,plots))continue;
    const p=new PacoTour(av);
    for(let n=0;n<130&&!p.pacoWalking;n++){
      p.tick(1/60,av,()=>{});p.click();
      assert(!isBlocked(av.x,av.y,removed,plots),[i,av.x,av.y].join(','));
    }
    assert(p.pacoWalking);
  }
});
