import {translator, type Language} from './i18n';
import {directionFromDelta} from './heroVisual';
import type {PlayerAvatarState, PacoTourGuideState} from './types';

type PacoTourStep =
  | {
      kind: 'say';
      durationSec: number;
      text: string;
      pacoFacing?: 'left' | 'right';
      avatarFacing?: 'left' | 'right';
    }
  | {
      kind: 'walk';
      waypoints: Array<{ x: number; y: number }>;
      speed: number;
      pacoOnly?: boolean;
    };

// Cross behind the intern, not through him. The second lane is 23 units east.
const pastLucas=[{x:256,y:145},{x:328,y:145}];
const makePacoTour=(tr:ReturnType<typeof translator>): PacoTourStep[] => [
  {
    kind: 'say',
    durationSec: 4.4,
    text: tr('paco.172'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 204, y: 120 },
      { x: 204, y: 164 },
      { x: 204, y: 231 }, // Keep both pairs of feet north of the pump.
    ],
    speed: 108,
  },
  {
    kind: 'say',
    durationSec: 4.6,
    text: tr('paco.173'),
    pacoFacing: 'left',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 204, y: 164 },
      ...pastLucas,
      { x: 395, y: 164 },
    ],
    speed: 112,
  },
  {
    kind: 'say',
    durationSec: 6.4,
    text: tr('paco.174'),
    pacoFacing: 'right',
    avatarFacing: 'right',
  },
  {
    kind: 'walk',
    waypoints: [{x:650,y:164},{x:696,y:193},{x:758,y:193}],
    speed: 120,
  },
  {
    kind: 'say',
    durationSec: 6.2,
    text: tr('paco.175'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 786, y: 193 },
      { x: 786, y: 344 },
      { x: 618, y: 344 },
    ],
    speed: 120,
  },
  {
    kind: 'say',
    durationSec: 6.4,
    text: tr('paco.176'),
    pacoFacing: 'left',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 676, y: 344 },
      { x: 676, y: 400 }, // View of the fountain from the plaza, clear of the tavern.
    ],
    speed: 112,
  },
  {
    kind: 'say',
    durationSec: 5.0,
    text: tr('paco.177'),
    pacoFacing: 'left',
    avatarFacing: 'right',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 676, y: 344 },
      { x: 230, y: 344 },
      { x: 230, y: 225 },
      { x: 204, y: 164 },
      ...pastLucas,
      { x: 348, y: 164 },
    ],
    speed: 132,
  },
  {
    kind: 'say',
    durationSec: 6.5,
    text: tr('paco.178'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'say',
    durationSec: 6.5,
    text: tr('paco.179'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      ...[...pastLucas].reverse(),
      { x: 204, y: 152 },
      { x: 184, y: 112 },
    ],
    speed: 124,
    pacoOnly: true,
  },
];
const tours={es:makePacoTour(translator('es')),en:makePacoTour(translator('en'))};

type Point={x:number;y:number};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

// Only round the intermediate bends. The dialogue stops and the pier are exact.
// Reparametrize by arc length, so short corners never stall for a whole frame.
export function tourPath(points:Point[],speed:number){
  const nodes=[{...points[0],at:0}];
  let length=0;
  const add=(p:Point)=>{
    const ds=distance(nodes[nodes.length-1],p);
    if(ds<1e-6)return;
    length+=ds;nodes.push({...p,at:length});
  };
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1];
    const ab=distance(a,b),bc=distance(b,c);
    const r=Math.min(13,ab*.42,bc*.42);
    if(!r)continue;
    const start=mix(b,a,r/ab),end=mix(b,c,r/bc);
    add(start);
    for(let j=1;j<=12;j++){
      const t=j/12;
      add(mix(mix(start,b,t),mix(b,end,t),t));
    }
  }
  add(points[points.length-1]);
  const ramp=Math.min(.16,length/speed);
  const duration=length/speed+ramp;
  function sample(seconds:number):Point{
    if(seconds<=0)return nodes[0];
    if(seconds>=duration)return nodes[nodes.length-1];
    const left=duration-seconds;
    const d=seconds<ramp?speed*seconds*seconds/(2*ramp):
      left<ramp?length-speed*left*left/(2*ramp):speed*(seconds-ramp/2);
    let i=1;
    while(i<nodes.length-1&&nodes[i].at<d)i++;
    const a=nodes[i-1],b=nodes[i];
    return mix(a,b,(d-a.at)/(b.at-a.at));
  }
  return {duration,sample};
}

// Approach on the visitor's side of the pier instead of crossing Paco's feet.
function meetingPath(av:Point){
  const path:Point[]=[{x:av.x,y:av.y}];
  if(av.y<106){
    // The fish shop starts at x=204. Stay west of its six-unit margin
    // until both feet have cleared the wall, even on a very early skip.
    if(av.x<190)path.push({x:av.x,y:89});
    path.push({x:197,y:94},{x:197,y:112});
  }else if(av.x<197){
    if(av.x<184)path.push({x:av.x,y:135});
    path.push({x:204,y:135});
  }
  path.push({x:207,y:112});
  return tourPath(path,94);
}

export class PacoTour implements PacoTourGuideState {
  active=false;
  pacoX=184; pacoY=112;
  pacoFacing:'left'|'right'='right';
  pacoWalking=false;
  walkTime=0;
  speechText:string|null=null;
  visibleChars=0;
  private elapsed=0;
  private index=0;
  get focus(){
    // Ease the camera back onto the operator while Paco returns alone.
    const step=this.steps[this.index];
    return step?.kind==='walk'&&step.pacoOnly?Math.max(0,1-this.elapsed/.45):1;
  }

  private path?:ReturnType<typeof tourPath>;
  private advance=false;
  private steps=tours.es;

  constructor(start?:Point,language:Language='es'){
    if(!start)return;
    this.active=true;
    this.steps=tours[language];
    this.path=meetingPath(start);
    this.walkTime=.25; // begin on the passing foot
  }

  // Consume only an already displayed line. Never bank a click during a walk.
  click(){
    if(!this.active||!this.speechText)return;
    if(this.visibleChars<this.speechText.length)this.visibleChars=this.speechText.length;
    else this.advance=true;
  }

  tick(dt:number,av:PlayerAvatarState,stepSound:(distance:number)=>void,instant=false){
    if(!this.active)return {voice:false,typing:false};
    const step=this.steps[this.index];
    const first=this.elapsed===0;
    this.elapsed+=dt;
    this.pacoWalking=av.walking=false;
    let voice=false,typing=false;
    const follow=(next:Point)=>{
      const travel=distance(av,next);
      if(travel<.00001)return;
      av.walking=true;
      av.visualFacing=directionFromDelta(next.x-av.x,next.y-av.y,av.visualFacing??av.facing);
      if(Math.abs(next.x-av.x)>.01)av.facing=next.x>av.x?'right':'left';
      av.x=next.x;av.y=next.y;stepSound(travel);
    };
    if(step.kind==='say'){
      this.speechText=step.text;
      voice=first;
      const old=this.visibleChars;
      const rate=Math.max(44,step.text.length/(step.durationSec*.62));
      this.visibleChars=instant?step.text.length:Math.min(step.text.length,
        Math.max(old,1+Math.floor(this.elapsed*rate)));
      typing=!instant&&!first&&Math.floor(old/5)<Math.floor(this.visibleChars/5);
      if(step.pacoFacing)this.pacoFacing=step.pacoFacing;
      if(this.path)follow(this.path.sample(this.elapsed));
      if(!av.walking&&step.avatarFacing)av.visualFacing=av.facing=step.avatarFacing;
      if((this.advance||this.elapsed>=step.durationSec)&&this.elapsed>=(this.path?.duration??0))
        this.next();
    }else{
      const path=this.path!;
      const p=path.sample(this.elapsed);
      const dx=p.x-this.pacoX,dy=p.y-this.pacoY;
      if(Math.abs(dx)>.01)this.pacoFacing=dx>0?'right':'left';
      this.pacoWalking=Math.hypot(dx,dy)>.00001;
      this.walkTime+=Math.hypot(dx,dy)/50; // cycles, not wall time
      this.pacoX=p.x;this.pacoY=p.y;
      // A small independent delay on the parallel path; even at full speed
      // the two anchors stay at least 18 units apart. End on the same mark.
      const lag=step.pacoOnly?0:.030;
      if(!step.pacoOnly){
        const hero=path.sample(this.elapsed-lag);
        follow({x:hero.x+23,y:hero.y});
      }
      if(this.elapsed>=path.duration+lag)this.next();
    }
    return {voice,typing};
  }

  private next(){
    const step=this.steps[++this.index];
    this.advance=false;this.visibleChars=this.elapsed=0;this.speechText=null;
    this.path=step?.kind==='walk'?tourPath([{x:this.pacoX,y:this.pacoY},...step.waypoints],step.speed*1.2):undefined;
    this.active=!!step;
  }
}
