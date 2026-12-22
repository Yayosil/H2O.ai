import {contributions,fleet,HZ,intake,Lake,marks,remaining} from './economy';

// Every installation has its own intake and its own branch to the cooler.
// A synergy is not a physical dependency. A boat bought without its neighbour
// has to be able to deliver exactly the same way as a full row of boats.
export const upperBank=[2,3,4,5,7] as const;
export const lowerBank=[0,1,6,8,9,fleet.length] as const;
export function circuit(s:Lake){
  const {sources,siphon,total}=contributions(s);
  const rates=[...sources,siphon];
  const sum=(positions:readonly number[])=>positions.reduce((v,i)=>v+rates[i],0);
  return {rates,upper:sum(upperBank),lower:sum(lowerBank),total};
}

// Progress is local to each intake. The ten intakes are not equal volumes.
// This value is for the shore only; it is never subtracted from the reserve.
export function drawdown(s:Lake){
  const zone=intake(s);
  if(!zone)return marks.length;
  return zone.index+1-zone.water/zone.capacity;
}

// Visual catch -> lift -> pour -> drain -> recover. A matched animation
// clock prevents a purchase, pause or frame skip from refilling the pail.
export const pourAt=.62;
// The stream starts on cel 5. It reaches the copper hopper at pourAt;
// cel 7 pulls the empty pail back. The hose and receipt use this same edge.
export function bucketPose(phase:number,dry=false){
  const p=dry?0:phase;
  const frame=p<.1?0:p<.28?1:p<.39?2:p<.48?3:p<.57?4:p<.71?5:p<.81?6:p<.92?7:0;
  const dip=p<.28?Math.min(1,p/.16):Math.max(0,1-(p-.28)/.07);
  const stream=frame===5||frame===6;
  return {frame,dip,stream,discharge:stream&&p>=pourAt};
}

// The pump and the other stations can run while the bucket is empty.
// These switches control the hose, controller and pier, never payment.
export function visibleFlow(s:Lake,phase:number,strokeAge:number){
  const {rates,total}=circuit(s);
  const open=bucketPose(phase).discharge;
  const running=(i:number)=>rates[i]>0&&(i!==0||open);
  const automatic=open?total:total-rates[0];
  const active=remaining(s)>0&&(automatic>0||strokeAge<.65);
  return {running,automatic,active,total};
}

export class BucketCycle {
  phase=0;
  advance(s:Lake){
    if(!s.count[0]||!remaining(s))return false;
    const prev=this.phase;
    const duration=Math.max(1.08,1.84-.105*Math.log2(s.count[0]));
    this.phase+=1/(HZ*duration);
    const delivered=prev<pourAt&&this.phase>=pourAt;
    this.phase%=1;
    return delivered;
  }
}
