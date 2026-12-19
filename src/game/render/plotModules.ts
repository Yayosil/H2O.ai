import {limits} from '../entry';
import {corporateRemaining} from '../progressionBalance';
import {getPlotHardwareCost,getPlotCoolingCost,getPlotTankCost,type GameState,type PlotState} from '../types';
import {drawIsolatedRaster} from './rasterSampling';

// Hand-trimmed source rectangles. The painted props aren't on a regular grid.
export const modules={
  barrel:[69,61,194,242],drum:[378,30,199,276],glass:[649,10,256,297],pressure:[975,2,245,306],
  vent:[45,380,237,196],fan:[358,356,230,239],pipe:[662,363,235,226],fins:[975,357,236,230],
  cat:[42,667,242,218],crown:[329,669,288,219],leaf:[657,661,252,248],safe:[959,631,266,275],
  sign:[0,940,330,308],pot:[362,946,227,300],tears:[634,937,296,309],dish:[987,959,209,275]
} as const;
type Ctx=CanvasRenderingContext2D;
export type Part=keyof typeof modules;

export function plotUpgradeReady(s:GameState,p:PlotState) {
  if(!p.built||s.course?.dry)return false;
  const cap=limits(s.course?.level??10);
  return p.hardwareLevel<cap.hardware&&s.money>=getPlotHardwareCost(p) ||
    p.coolingLevel<cap.cooling&&s.money>=getPlotCoolingCost(p) ||
    p.tankLevel<cap.tank&&s.money>=getPlotTankCost(p);
}

export function subsidyPulse(s:GameState,rate:number) {
  return rate>0 && !s.course?.dry && s.upgrades.subsidy>0 && corporateRemaining(s,'subsidy')>0;
}

export function part(ctx:Ctx,sheet:HTMLImageElement,name:Part,x:number,y:number,w:number,h:number) {
  const [sx,sy,sw,sh]=modules[name];
  drawIsolatedRaster(ctx,sheet,sx,sy,sw,sh,x-w/2,y-h/2,w,h);
}

function fan(ctx:Ctx,sheet:HTMLImageElement,x:number,y:number,angle:number) {
  part(ctx,sheet,'fan',x,y,11,10);
  // Rotate only the impeller. The mounting screws stay fixed to the roof.
  ctx.save();
  ctx.translate(x,y-.55);
  ctx.scale(1,.87);
  ctx.beginPath();ctx.arc(0,0,3.7,0,Math.PI*2);ctx.clip();
  ctx.rotate(angle);
  part(ctx,sheet,'fan',0,.55,11,11);
  ctx.restore();
}

export function dressPlot(ctx:Ctx,sheet:HTMLImageElement,x:number,y:number,p:PlotState,s:GameState,time:number,rate:number) {
  const {tankLevel:t,coolingLevel:c,hardwareLevel:h}=p;
  const pulse=.5+.5*Math.sin(time*3);
  const moving=!s.course?.dry;
  ctx.save();
  ctx.translate(x,y);
  if(c){
    part(ctx,sheet,'vent',15,19,10,6);
    if(c>=2)part(ctx,sheet,'pipe',7,26,8,8);
    if(c>=3)fan(ctx,sheet,h>=6?20:25,7,moving?time*(2+.45*c):0);
    if(c>=4)part(ctx,sheet,'fins',45,22,7,9);
    if(c>=5)fan(ctx,sheet,h>=6?31:36,7,moving?-time*4.6:0);
    if(c===6&&moving){
      ctx.fillStyle='#c5faff';
      for(let i=0;i<3;i++){
        const q=(time*.8+i/3)%1;
        ctx.globalAlpha=.65*(1-q);ctx.fillRect(44+i*1.6,18-7*q,1,2);
      }
      ctx.globalAlpha=1;
    }
  }
  if(t){
    const height=11+t*1.4;
    part(ctx,sheet,t===1?'barrel':t===2?'drum':t<5?'glass':'pressure',4,46-height/2,height*.83,height);
    const water=Math.min(1,Math.max(0,p.water/100));
    ctx.fillStyle='#0c2536';ctx.fillRect(-1,46,10,2);
    ctx.fillStyle=water<.18?'#ec7552':'#5ae9ff';ctx.fillRect(-.5,46.5,9*water,1);
    if(t>2&&water>.01&&moving){
      ctx.fillStyle='#d0ffff';ctx.globalAlpha=.85*pulse;ctx.fillRect(4,40-4*pulse,1.3,1.3);ctx.globalAlpha=1;
    }
  }
  if(h>=2)part(ctx,sheet,'vent',14,32,9,6);
  if(h>=3){
    const height=8+(h-3)*.75;
    part(ctx,sheet,h>=6?'crown':'cat',32,19+(moving ? .55*pulse : 0),height*1.25,height);
  }
  if(s.upgrades.subsidy>=4){
    part(ctx,sheet,'safe',14,41,8,8);
    ctx.fillStyle='#fff3b5';ctx.globalAlpha=moving?pulse:0;
    ctx.fillRect(11,38,3,1);ctx.globalAlpha=1;
  }
  if(s.upgrades.greenwash)part(ctx,sheet,'leaf',46,11,8,8);
  if(s.upgrades.greenwash>=5)part(ctx,sheet,'pot',46,43,7,9);
  // Keep status LEDs inside the actual rack, away from the door and worker.
  const rack=h>=6?29:h>=3?28:36;
  for(let i=0;i<Math.min(4,1+Math.floor(h/2));i++){
    const on=rate>0&&Math.sin(time*7+i)>-.5;
    ctx.fillStyle=on?(p.heat>75?'#ffd274':'#88fff5'):'#243843';
    ctx.fillRect(rack,29+i*2.5,3,1);
  }
  ctx.restore();
}

export function upgradeMark(ctx:Ctx,x:number,y:number,time:number) {
  ctx.save();ctx.translate(x,y+Math.sin(time*3)*.8);
  ctx.fillStyle='#24170f';ctx.fillRect(-2,-6,5,8);ctx.fillRect(-2,2,5,5);
  ctx.fillStyle='#ffdb48';ctx.fillRect(-1,-5,3,6);ctx.fillRect(-1,3,3,3);
  ctx.fillStyle='#ffffcc';ctx.fillRect(-1,-5,1,4);ctx.restore();
}

// Cache one golden silhouette per approved shell instead of doing ten
// full-screen shadow passes per frame. The original building draws over it.
const halos=new WeakMap<HTMLImageElement,HTMLCanvasElement>();
export function goldenRim(ctx:Ctx,image:HTMLImageElement,x:number,y:number,w:number,h:number,time:number) {
  let mask=halos.get(image);
  if(!mask){
    mask=document.createElement('canvas');mask.width=240;mask.height=210;
    const c=mask.getContext('2d');if(!c)return;
    c.shadowColor='#ffb000';c.shadowBlur=18;
    c.drawImage(image,30,30,180,150);
    c.shadowBlur=5;
    for(const [dx,dy] of [[-5,0],[5,0],[0,-5],[0,5]])c.drawImage(image,30+dx,30+dy,180,150);
    c.globalCompositeOperation='source-in';c.fillStyle='#ffe05a';c.fillRect(0,0,240,210);
    halos.set(image,mask);
  }
  ctx.save();
  ctx.globalAlpha=.8+.18*Math.sin(time*4);
  ctx.drawImage(mask,x-w/2-10,y-h-10,w+20,h+20);
  for(let i=0;i<12;i++){
    const t=(time*.52+i*.27)%1;
    const px=x+(i%2?1:-1)*(w*.48+Math.sin(4*t+i)*4);
    ctx.globalAlpha=Math.sin(Math.PI*t);ctx.fillStyle=i%3?'#ffdd45':'#fff3bc';
    ctx.fillRect(px,y-t*h,1.25,1.8);
  }
  ctx.restore();
}

export function corporateProps(ctx:Ctx,sheet:HTMLImageElement,s:GameState,time:number) {
  const {greenwash:g,subsidy:bonus,tears}=s.upgrades;
  const gleam=.5+.5*Math.sin(3*time);
  ctx.save();
  if(tears){
    const collector=(x:number,y:number,size:number)=>{
      part(ctx,sheet,tears<=3?'glass':'tears',x,y,size,size*1.12);
      if(s.course?.dry)return;
      for(let i=0;i<3;i++){
        const t=(time*.63+i/3)%1;
        ctx.globalAlpha=Math.sin(t*Math.PI);
        ctx.fillStyle='#dfffff';
        ctx.fillRect(x+size*(i*.09-.2),y+size*(.27-t*.35),1,1);
      }
      ctx.globalAlpha=1;
    };
    // A glass conduit with brass collars only connects to an installed rack.
    const conduit=(y:number)=>{
      const metal=ctx.createLinearGradient(0,y-3,0,y+3);
      for(const [i,color] of ['#3b2521','#ffda85','#b9602c','#6e3b2a','#321f22'].entries())
        metal.addColorStop(i/4,color);
      ctx.fillStyle=metal;ctx.fillRect(296,y-2.5,24,5);
      ctx.fillStyle='#135672';ctx.fillRect(296,y-1.25,24,2.5);
      if(!s.course?.dry){
        ctx.fillStyle='#5ae8ee';ctx.fillRect(296,y-.75,24,1.5);
        ctx.fillStyle='#efffff';ctx.fillRect(298+time*12%18,y-.75,3,1);
      }
      ctx.fillStyle=metal;
      for(const x of [304,315])ctx.fillRect(x,y-3,3,6);
    };
    if(s.plots.plot_1.built)conduit(110);
    if(tears>=6&&s.plots.plot_6.built)conduit(290);
    collector(296,110,14+Math.min(6,tears)*1.5);
    if(tears>=6)collector(294,291,22);
  }
  const planter=(x:number,y:number,height:number)=>{
    ctx.save();ctx.translate(x,y);ctx.transform(1,0,.035*Math.sin(time*1.8+x),1,0,0);
    part(ctx,sheet,'pot',0,-height/2,height*.74,height);ctx.restore();
  };
  if(g){
    planter(742,106,19);
    part(ctx,sheet,'leaf',784,85,9,9);
    if(g>=2){
      part(ctx,sheet,'sign',379,212,34,28);
      if(g>=5){
        for(const x of [370,390]){
          const glow=ctx.createRadialGradient(x,209,0,x,209,6);
          glow.addColorStop(0,'#fff8ab');glow.addColorStop(1,'#ffbc3100');
          ctx.fillStyle=glow;ctx.globalAlpha=.55+.4*gleam;ctx.fillRect(x-6,203,12,12);
        }
        ctx.globalAlpha=1;
      }
    }
    if(g>=3){planter(742,128,16);part(ctx,sheet,'leaf',196,255,8,8)}
    if(g>=4){planter(761,139,13);planter(806,139,13)}
    if(g>=6)planter(751,115,13);
  }
  if(bonus){
    part(ctx,sheet,'safe',852,107,30,31);
    ctx.fillStyle='#ffefa8';ctx.globalAlpha=gleam;
    ctx.fillRect(839,97,6,1);ctx.fillRect(841.5,94.5,1,6);ctx.globalAlpha=1;
    if(bonus>=2){
      ctx.save();ctx.translate(799,85);ctx.rotate(.13*Math.sin(time*.9));
      part(ctx,sheet,'dish',0,-7,13,16);ctx.restore();
    }
  }
  ctx.restore();
}
