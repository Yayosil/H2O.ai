import {crewAtlas} from '../render/crewAtlas';
import {crew,crewPose,Speaker} from './crew';
import {drawBench,SternHoist} from './stern';
import stern from './art/stern.png';
import pressure from './art/pressure.png';
import {relief} from './relief';
import {PlatformMotion} from './platform';
import {swell} from './tide';
import {FleetPainter,pumpActor,sheets} from './fleetArt';
import {PumpMotion,FleetMeter} from './fleetMotion';
import {mooring,vessel,landscape} from './basin';
import bed from './art/basin.png';
import surface from './art/water.png';
import plate from './cubierta.png';
import {extracted,HZ,Lake,production,remaining} from './economy';

export const W=1672,H=941;
const sources=[plate,import.meta.env.BASE_URL+'art/reboot/'+crewAtlas+'.png',bed,surface,pressure,stern,...sheets];

export function loadDeck(){
  return Promise.all(sources.map(async url=>{
    const image=new Image();
    image.src=url;
    await image.decode();
    return image;
  }));
}

type Pen=CanvasRenderingContext2D;
const turn=2*Math.PI;
function oval(c:Pen,x:number,y:number,w:number,h:number,fill:string){
  c.fillStyle=fill;
  c.beginPath(); c.ellipse(x,y,w,h,0,0,turn);c.fill();
}
function ripple(c:Pen,x:number,y:number,r:number,phase:number){
  c.save();
  c.globalAlpha=.8*(1-phase);
  c.strokeStyle='#c4ffff';c.lineWidth=2;
  c.beginPath();c.ellipse(x,y,r*(.8+phase),r*(.33+.42*phase),0,0,turn);c.stroke();
  c.restore();
}

function intakeFlow(c:Pen,t:number,age:number,rate:number){
  if(age>.64&&!rate)return;
  const pulse=Math.max(0,1-age/.64);

  if(pulse)for(let i=0;i<6;i++){
    const f=(t+i*.17)%1;
    const x=870+85*f,y=458+Math.sin(i*8+t*5)*5;
    oval(c,x,y,3.6,3.6,'#49e7f4be');oval(c,x-1,y-1,1.8,1.8,'#edffff');
  }
  for(let i=0;i<3;i++){
    const y=407+i*18;
    c.fillStyle=(t*4+i)%3>1.7?'#b4fff3':'#0bcddc';
    c.fillRect(1046,y,9+20*pulse,3);
  }
  if(pulse)ripple(c,627,695,57,(t*1.3)%1);
  if(pulse)ripple(c,627,695,44,1-pulse);
}

export function deckRenderer(canvas:HTMLCanvasElement,assets:HTMLImageElement[],meter:FleetMeter){
  const c=canvas.getContext('2d',{alpha:false})!;
  const [bg,duo,floor,water,drop,bench,...art]=assets;
  const hoist=new SternHoist(),platform=new PlatformMotion();
  const painter=new FleetPainter(c,art);
  let motion:PumpMotion|undefined;
  let time=0,flowPhase=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  c.imageSmoothingQuality='low';
  return (lake:Lake,dt:number,focus=-1,speaker:Speaker|null=null)=>{
    const dry=!remaining(lake);
    const {x,y,scale,d}=mooring(lake);
    if(!dry)time+=dt;
    const age=lake.lastClick<0?100:(lake.tick-lake.lastClick)/HZ;
    motion??=new PumpMotion(lake.lastClick);
    const phase=motion.update(lake.lastClick,dt);
    landscape(c,floor,water,bg,d,time);
    const wave=swell(d,time,reduced.matches);
    const rig=platform.update(lake,dt,reduced.matches);
    // Floats resist roll, not the vertical rise and fall of the water.
    const roll=wave.roll*(1-.30*(rig?.down??0));
    // Roll the whole boat about its keel. HUD, shore and targets don't roll.
    c.save();c.translate(x+wave.x,y+wave.y);c.scale(scale,scale);
    c.translate(832,521);c.rotate(roll);c.translate(-832,-521);
    c.imageSmoothingEnabled=true;
    drawBench(c,bench,hoist.update(lake,dt,reduced.matches));
    vessel(c,bg,dry);
    painter.draw(lake,dt,time,meter.bucket.phase,age,focus,d,rig,reduced.matches);
    c.imageSmoothingEnabled=true;
    pumpActor(c,art[2],dry?0:phase,time);
    const quiet=reduced.matches||dry;
    const pose=crewPose(lake,time,speaker,painter.installing,painter.briefing,quiet);
    crew(c,duo,'lucas',pose.lucas,quiet?0:time);
    crew(c,duo,'solis',pose.solis,quiet?0:time+2);
    if(!dry&&extracted(lake)){
      const rate=production(lake);
      flowPhase+=dt*(1+Math.min(2,Math.log10(1+rate/1000)/4));
      intakeFlow(c,flowPhase,age,rate);
      if(lake.tick<lake.frenzyEnd){
        c.save();c.globalCompositeOperation='lighter';
        const p=flowPhase*4%1;
        c.globalAlpha=.62;
        c.drawImage(art[4],Math.floor(p*4)*313,939,313,313,681,282,82,82);
        c.restore();
      }
    }
    if(!dry&&extracted(lake)&&(age<.65||production(lake)>0)){
      // The rack controls the cooling service; the plant on the pier
      // handles the water. Only the plant fans move under load.
      c.save();c.setTransform(1,0,0,1,0,0);
      for(const x of [1371,1421]){
        c.save();c.translate(x,153);c.rotate(flowPhase*7);
        for(let j=0;j<6;j++){
          c.rotate(turn/6);oval(c,0,-11,3.7,8.6,'#a6ada7');
        }
        oval(c,0,0,5,5,'#342721');c.restore();
      }
      c.restore();
    }
    relief(c,drop,lake,time,reduced.matches);
    if(!extracted(lake)){
      c.translate(701,272+5*Math.sin(5*time));c.lineJoin='round';
      c.beginPath();c.moveTo(-19,-8);c.lineTo(0,10);c.lineTo(19,-8);
      for(const [w,color] of [[17,'#351809'],[12,'#e78811'],[8,'#ffd132'],[4,'#fff6a9']] as const){
        c.lineWidth=w;c.strokeStyle=color;c.stroke();c.translate(0,-1);
      }
    }
    c.restore();
  };
}
