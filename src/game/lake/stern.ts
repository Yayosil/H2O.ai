import {fleet, type Lake, remaining} from './economy';

// The far rail is at y=293. Let the rail and the existing suction pipe
// occlude the foot of the workbench. All measurements are in hull space.
export const bench={x:120,y:163,w:231,h:149} as const;
const crank=fleet.findIndex(machine=>machine.id==='crank');
export const hasBench=(s:Lake)=>s.count[crank]>0;
const ease=(v:number)=>{
  const t=Math.min(1,Math.max(0,v));
  return t*t*(3-2*t);
};
const cycle=1.18, deployment=.38;

// A completed purchase moves ONE load, not one per unit. Finish a stroke
// already under way, coalescing rapid orders into a single follow-through.
// No timers in the save: a restored bench starts with the gear at rest.
export class SternHoist {
  private last:number|undefined;
  private seconds=cycle;
  private pending=false;
  update(s:Lake,dt:number,reduced:boolean){
    const installed=hasBench(s);
    const units=installed?s.count.reduce((a,b)=>a+b,0):0;
    if(!installed||reduced||!remaining(s)){
      this.seconds=cycle;this.pending=false;
    }else if(this.last!==undefined&&units>this.last){
      if(!this.last)this.seconds=-deployment;
      else if(this.seconds<cycle)this.pending=true;
      else this.seconds=0;
    }
    this.last=units;
    this.seconds+=dt;
    if(this.seconds>=cycle){
      this.seconds=this.pending?this.seconds-cycle:cycle;
      this.pending=false;
    }
    const t=this.seconds;
    return {
      installed,
      offset:116*ease(-t/deployment),
      // Reel the chain in, briefly hold the gear, then ease it onto the bench.
      lift:124*ease(t/.43)*ease((cycle-t)/.55),
    };
  }
}

type Pen=CanvasRenderingContext2D;
type Pose=ReturnType<SternHoist['update']>;
let load:Path2D|undefined;
export function drawBench(c:Pen,sheet:HTMLImageElement,pose:Pose){
  if(!pose.installed)return;
  c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(bench.x,bench.y);
  c.beginPath();c.rect(0,0,bench.w,bench.h);c.clip();
  c.translate(0,pose.offset);
  c.scale(bench.w/sheet.naturalWidth,bench.h/sheet.naturalHeight);
  if(pose.lift<.5){
    c.drawImage(sheet,0,0);
  }else{
    // Source coordinates: isolate chain, hook and toothed wheel as one
    // rigid load. The lowest tooth overlaps the plank when parked.
    load??=new Path2D('M210 254 H330 V416 H463 V751 H328 V787 H235 V751 H93 V416 H210 Z');
    const fixed=new Path2D(load);
    fixed.rect(0,0,sheet.naturalWidth,sheet.naturalHeight);
    c.save();c.clip(fixed,'evenodd');c.drawImage(sheet,0,0);c.restore();
    // Reveal the same board behind the three teeth, not a transparent hole.
    c.drawImage(sheet,418,748,70,46,167,748,222,46);
    c.beginPath();c.rect(0,254,480,540);c.clip();
    c.translate(0,-pose.lift);
    c.clip(load);c.drawImage(sheet,0,0);
  }
  c.restore();
}
