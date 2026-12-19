import {rewardFrame} from './frameClock';

export const DANCE_MS=24*85;
const REST_MS=15000;

// Visual clock only. No pose, cooldown or movement is stored in a save.
export class IdleDance {
  private since?:number;
  reset(){this.since=undefined}
  sample(now:number,free:boolean){
    if(!free){this.reset();return}
    this.since??=now;
    const t=(now-this.since)%(REST_MS+DANCE_MS);
    return t>REST_MS?t-REST_MS:undefined;
  }
}

const bakedLift=[0,0,0,8,11,8,0,0,0,4,11,12,11,4,0,0,0,0,0,8,11,8,0,0];
const pulse=(t:number,width:number)=>Math.abs(t)>=width?0:.5+.5*Math.cos(t*Math.PI/width);

// Replace the jumps baked into the drawings with continuous takeoff/landing
// arcs. One silhouette per frame: never dissolve the face or duplicate a hand.
export function danceMotion(ms:number){
  const frame=rewardFrame(true,ms);
  const t=ms/85;
  const lift=12*pulse(t-4.5,2.55)+14*pulse(t-11.5,3.25)+12*pulse(t-20.5,2.55);
  const bend=.05*(pulse(t-1.85,1.25)+pulse(t-7.1,1.13)+pulse(t-14.8,1.3)+
    pulse(t-17.9,1.25)+pulse(t-22.97,1));
  const sway=Math.sin(t*Math.PI/4)*Math.min(1,t,Math.max(0,24-t));
  return {frame,lift,dy:bakedLift[frame]-lift,bend,sway};
}

export function smooth(value:number){
  const t=Math.max(0,Math.min(1,value));
  return t*t*(3-2*t);
}
