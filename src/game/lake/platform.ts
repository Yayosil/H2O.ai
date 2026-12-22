import type {TitanPose} from './titan';
import {fleet,type Lake,remaining} from './economy';

const pontoon=fleet.findIndex(item=>item.id==='pontoon');
const ramp=(t:number)=>{
  const u=Math.min(1,Math.max(0,t));
  return u*u*(3-2*u);
};
const touch=1.42, duration=touch+.52;
export const walkway={x:345,y:193,w:944,h:78} as const;
// Coordinates in hull space. Leave room for the skiff's stationary target
// even at full roll. Each of the four rams has two actual attachment points.
export const outriggers=[
  {x:131,y:737,w:121,h:94,arms:[[182,564,-28],[250,613,25]]},
  {x:1411,y:736,w:157,h:106,arms:[[1341,586,-30],[1429,549,34]]},
] as const;

// Load an existing installation already secured. Only the transition
// from zero to at least one paid pontoon starts the folding mechanism.
export class PlatformMotion {
  private installed?:boolean;
  private elapsed=duration;
  update(s:Lake,dt:number,quiet:boolean){
    const has=s.count[pontoon]>0;
    if(has&&this.installed===false)this.elapsed=0;
    this.installed=has;
    if(!has)return null;
    const t=this.elapsed=quiet||!remaining(s)?duration:Math.min(duration,this.elapsed+dt);
    const down=ramp((t-.70)/(touch-.70));
    return {
      track:ramp(t/.55),
      tanks:ramp((t-.22)/.58),
      unfold:ramp((t-.48)/.32),
      down,
      beacon:t>=.48&&t<touch+.12?Math.sin(Math.PI*(t-.48)*3)**2:0,
      splash:t>touch&&t<duration?(t-touch)/(duration-touch):0,
    };
  }
}
export type PlatformPose=NonNullable<ReturnType<PlatformMotion['update']>>;
type Pen=CanvasRenderingContext2D;

// Slide the chrome rod between two rigid ends. Scaling a whole jack as a
// single sprite would squash the two pin holes and stretch the barrel.
function ram(c:Pen,img:HTMLImageElement,x:number,y:number,u:number,v:number){
  const span=Math.hypot(u-x,v-y);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
  c.drawImage(img,929,760,156,132,55,-12,span-63,24);
  c.drawImage(img,548,760,375,132,-8,-12,68,24);
  c.drawImage(img,1091,760,113,132,span-12,-12,21,24);
  c.restore();
}

function float(c:Pen,img:HTMLImageElement,pose:PlatformPose,side:typeof outriggers[number],depth:number,titan:TitanPose|null){
  const {x,y,w,h,arms}=side;
  const cy=y-(1-pose.down)*54;
  const foot=cy+h/2-6;
  const wet=Math.min(1,Math.max(0,(10-depth)*5));
  c.save();
  // The platform folds down from its mount, then the pistons extend.
  c.globalAlpha*=pose.unfold;
  if(titan?.arms!==1)for(const [px,py,dx] of arms)ram(c,img,px,py,x+dx,cy-.26*h*pose.unfold);
  c.fillStyle=wet?'#03233888':'#3e241577';
  c.beginPath();c.ellipse(x,y+h/2-4,w*.54,12,0,0,2*Math.PI);c.fill();
  if(wet&&pose.down===1){
    c.save();c.globalAlpha*=wet;
    c.beginPath();c.ellipse(x,foot,w*.51,10,0,0,Math.PI*2);
    c.strokeStyle='#79f6fa96';c.lineWidth=2;c.stroke();
    if(pose.splash){
      const p=pose.splash;
      c.globalAlpha*=1-p;c.lineWidth=3;c.strokeStyle='#e4ffff';
      c.beginPath();c.ellipse(x,foot,w*.51+18*p,10+12*p,0,0,2*Math.PI);c.stroke();
    }
    c.restore();
  }
  if(titan?.lift===1){c.restore();return}
  const top=cy-h*pose.unfold/2;
  c.drawImage(img,36,694,476,288,x-w/2,top,w,h*pose.unfold);
  if(titan?.lift){c.restore();return}
  c.drawImage(img,1270,710,202,241,x-14,top-20,28,32);
  c.beginPath();c.ellipse(x,top-11,9,8,0,0,Math.PI*2);
  c.fillStyle=pose.beacon?'#ffe67a':'#3d1e158c';
  if(pose.beacon){
    c.globalAlpha*=pose.beacon;
    c.shadowColor='#ff9a1e';c.shadowBlur=12;
  }
  c.fill();
  c.restore();
}

export function drawPlatform(c:Pen,img:HTMLImageElement,pose:PlatformPose,depth:number,titan:TitanPose|null=null){
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  // Extend from the new twin tanks at the right to the pedal pump.
  const {x,y,w,h}=walkway;
  c.save();c.beginPath();c.rect(x+w*(1-pose.track),y,w*pose.track,h);c.clip();
  c.drawImage(img,24,104,1488,198,x,y,w,h);c.restore();
  // Leave an uninterrupted channel for the operator's intake at x=627.
  if(pose.tanks&&titan?.armor!==1){
    const height=75*pose.tanks;
    c.drawImage(img,34,396,1468,216,174,625-height/2,433,height);
    c.drawImage(img,34,396,1468,216,651,625-height/2,523,height);
  }
  if(pose.unfold)for(const side of outriggers)float(c,img,pose,side,depth,titan);
  c.restore();
}
