import {fleet,remaining,type Lake} from './economy';
import {outriggers} from './platform';

const vortex=fleet.findIndex(item=>item.id==='vortex');
export const hasTitan=(s:Lake)=>s.count[vortex]>0;
const duration=2.16;
function travel(t:number,start:number,end:number){
  const f=Math.min(1,Math.max(0,(t-start)/(end-start)));
  return f*f*(3-2*f);
}

// The dredger pulls against the hull. Sleeve the existing rams, lock the
// tank guards, then raise the two ballast beacons. No new extraction line.
export class TitanMotion {
  private installed?:boolean;
  private elapsed=duration;
  update(s:Lake,dt:number,reduced:boolean,ready=true){
    const has=hasTitan(s);
    if(has&&this.installed===false)this.elapsed=0;
    this.installed=has;
    if(!has)return null;
    // A very fast succession of orders must not armor a moving float.
    if(reduced||!remaining(s))this.elapsed=duration;
    else if(ready)this.elapsed=Math.min(duration,this.elapsed+dt);
    const t=this.elapsed;
    return {
      arms:travel(t,0,.72),
      armor:travel(t,.52,1.32),
      lift:travel(t,1.14,1.66),
      beacon:travel(t,1.66,1.86)*(1-travel(t,1.86,duration)),
    };
  }
}
export type TitanPose=NonNullable<ReturnType<TitanMotion['update']>>;
type Pen=CanvasRenderingContext2D;

// Keep the two eyelets at the original pins. Only the chrome slides.
function sleeve(c:Pen,img:HTMLImageElement,px:number,py:number,x:number,y:number,f:number){
  const span=Math.hypot(x-px,y-py)*f;
  c.save();c.translate(px,py);c.rotate(Math.atan2(y-py,x-px));
  const barrel=Math.min(68,span*.44);
  c.drawImage(img,728,609,40,183,0,-16,span,32);
  c.drawImage(img,633,600,403,197,0,-18,barrel,36);
  c.drawImage(img,1036,600,403,197,span-barrel,-18,barrel,36);
  if(span>50)c.drawImage(img,972,600,131,197,span/2-12,-18,24,36);
  for(const [sx,dx] of [[563,0],[1366,span]]){
    c.drawImage(img,sx,624,142,142,dx-14,-14,28,28);
  }
  c.restore();
}

// The armor slides into the two cradles, never across the operator's
// intake. Both faces and the lamps are rigid, even mid-installation.
export const guards=[[172,437],[649,527]] as const;
export function drawTitan(c:Pen,img:HTMLImageElement,pose:TitanPose){
  const {arms,armor,lift,beacon}=pose;
  if(!arms)return;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(armor)for(const [x,w] of guards){
    c.save();c.beginPath();c.rect(x,581,w,88);c.clip();
    c.drawImage(img,17,70,1500,304,x,581-88*(1-armor),w,88);
    c.restore();
  }
  for(const [i,side] of outriggers.entries()){
    const {x,y,h}=side;
    for(const [px,py,dx] of side.arms)sleeve(c,img,px,py,x+dx,y-.26*h,arms);
    if(!lift)continue;
    const w=i===0?122:143,height=w*1.10;
    const bottom=y+h/2,top=bottom-height;
    // The lower weight seats first; the lamp then telescopes above it.
    const foot=height*.43;
    c.save();c.beginPath();c.rect(x-w/2,top,w,height);c.clip();
    c.drawImage(img,40,421,506,558,x-w/2,top+(1-lift)*height,w,height);
    if(lift<1)c.drawImage(img,40,739,506,240,x-w/2,bottom-foot*Math.min(1,lift*3),w,foot);
    c.restore();
    c.save();
    c.beginPath();c.rect(x-w/2,top,w,height);c.clip();
    c.beginPath();c.ellipse(x,bottom-height*lift+height*.072,w*.09,height*.064,0,0,Math.PI*2);
    c.fillStyle='#572809';c.globalAlpha*=.58*(1-beacon)*lift;
    c.fill();
    if(beacon){
      c.globalAlpha=beacon*.8;c.fillStyle='#fff3a6';
      c.shadowColor='#ff9a12';c.shadowBlur=15;c.fill();
    }
    c.restore();
  }
  c.restore();
}
