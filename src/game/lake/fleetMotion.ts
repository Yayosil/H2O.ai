import {contributions,fleet,HZ,Lake,milestones,remaining} from './economy';
import {model} from './refits';
import {BucketCycle} from './hydraulics';

// Logical boxes, independent of moving blades, waves and tooltips.
// x/y are centers on the same 1672 x 941 plane as the hull.
export const stations=[
  {x:528, y:764,w:167,h:145}, // raft
  {x:314, y:743,w:230,h:182}, // skiff
  {x:466, y:175,w:165,h:142}, // treadle
  {x:700, y:185,w:182,h:121}, // crank
  {x:935, y:174,w:165,h:144}, // diesel
  {x:723, y:55, w:168,h:82},  // drone
  {x:748, y:752,w:203,h:158}, // tug
  {x:1171,y:174,w:181,h:141}, // pontoon
  {x:987, y:743,w:169,h:162}, // reactor
  {x:1225,y:743,w:181,h:157}, // vortex
  {x:871, y:589,w:100,h:101}, // siphon
] as const;
export const siphonIndex=fleet.length;
export const tier=(n:number)=>milestones.filter(m=>n>=m).length;
// The drone and both hose ends use the same mooring, even when the
// lake dries up in a save without a crank to land on.
export function droneOffset(t:number,dry:boolean,hasCrank:boolean){
  if(dry)return {dx:0,dy:hasCrank?30:160};
  return {dx:33*Math.sin(t*1.3),dy:6*Math.sin(t*3.3)};
}

export const rear=[2,3,4,7];
export const fore=[1,6,8,9];

// Work cycles per second, not output multipliers. Heavy machinery winds
// up with each unit; refits change the transmission. Never restart a cycle.
const idleRPM=[36,33,48,41,62,54,39,32,43,50,37];
export function cadence(i:number,n:number,rush:boolean){
  const gearing=1+.048*Math.log2(n)+.085*model(i,n)+.025*tier(n);
  return idleRPM[i]/60*gearing*(rush?1.22:1);
}

// Relative movement only. The common tide is already applied to the whole
// vessel. Deck mounts follow it rigidly; floats respond to passing crests.
export type Mount={dx:number,dy:number,roll:number};
export function mount(i:number,time:number,d:number,reduced:boolean,crank:boolean,age:number,phase:number):Mount{
  let dx=0,dy=0,roll=0;
  if(d>=10)return i===5?{...droneOffset(time,true,crank),roll:0}:{dx:0,dy:0,roll:0};
  const lift=Math.min(1,10-d)*(reduced ? .33 : 1);
  if(i===5){
    const pose=droneOffset(time,false,crank);
    dx=pose.dx*(reduced ? .22 : 1);
    dy=pose.dy*lift;
    roll=reduced?0:-.041*Math.cos(time*1.3);
  }else if(i===0||fore.includes(i)){
    const wave=2.52*time-stations[i].x*.011;
    const light=i===0||i===1;
    dy=lift*((light?8:5.8)*Math.sin(wave)+2*Math.sin(time*3.6+i));
    dx=lift*1.8*Math.cos(wave);
    if(!reduced)roll=lift*(light ? .042 : .021)*Math.cos(wave+.38);
  }else if(i===4&&!reduced){
    dx=1.2*Math.sin(phase*31);dy=1.5*Math.sin(phase*25);
  }
  if(!reduced&&age<.47)dy-=17*Math.cos(age*16)*Math.exp(-age*7);
  return {dx,dy,roll};
}

// A local fitting and its hose must agree even as a skiff rolls about its
// centre. The rail end stays on the ship, not on the floating machine.
export function socket(i:number,pose:Mount,x:number,y:number):[number,number]{
  const centre=stations[i],a=x-centre.x,b=y-centre.y;
  const sin=Math.sin(pose.roll),cos=Math.cos(pose.roll);
  return [centre.x+pose.dx+a*cos-b*sin,centre.y+pose.dy+a*sin+b*cos];
}

export const receiptTicks=12;
export type Stroke={amount:number,tick:number,lane:number};
// Combine rapid clicks into one sum without resetting that number's jump.
export function addStroke(history:Stroke[],amount:number,tick:number){
  const last=history.at(-1);
  if(last&&tick-last.tick<receiptTicks/2)return [...history.slice(0,-1),{...last,amount:last.amount+amount}];
  return [...history.filter(r=>tick-r.tick<receiptTicks),{tick,amount,lane:last?1-last.lane:0}];
}

// Never reset a stroke in progress: extra presses accelerate the cycle
// and request one follow-through. Physics and payment do not wait for art.
export class PumpMotion {
  elapsed=0;
  private duration=0;
  private pending=false;
  private lastStroke=-1;
  constructor(restored:number){this.lastStroke=restored}
  update(last:number,dt:number){
    if(this.lastStroke!==last){
      if(this.duration)this.pending=true;
      else this.duration=.41;
      this.lastStroke=last;
    }
    if(!this.duration)return 0;
    this.elapsed+=dt*(this.pending?1.32:1);
    if(this.elapsed>=this.duration){
      this.elapsed-=this.duration;
      this.duration=this.pending ? .335 : 0;
      this.pending=false;
      if(!this.duration){this.elapsed=0;return 0}
    }
    return Math.min(7.999,this.elapsed/this.duration*8);
  }
}

// Project from game time so pausing, losing focus or re-rendering a
// hovered station cannot start another animation for the same water.
export function jump(age:number,calm:boolean){
  const p=Math.min(1,Math.max(0,age/receiptTicks));
  const height=calm?p*.48:1-(1-p*1.35)**2;
  const scale=calm?1:p<.22 ? .68+2*p : 1+.12*Math.max(0,1-(p-.22)*5);
  const opacity=Math.min(1,p*7,(1-p)*2.8);
  return {height,scale,opacity};
}

// Allocate the actual automatic debit, in mL, not a copy of a quoted
// rate. Preserve each outlet's sub-mL credit and the global carry. No writes
// to the simulation, no synthetic receipts during a pause or on reload.
export class FleetMeter {
  readonly bucket=new BucketCycle();
  private fractions=stations.map(()=>0);
  private until=stations.map((_,i)=>HZ-i*7%HZ);
  private amounts=stations.map(()=>0);
  readonly records=stations.map(()=>({litresML:0,tick:-HZ}));
  constructor(s:Lake){
    const first=s.count.findIndex(Boolean);
    this.fractions[first<0?siphonIndex:first]=s.remainder;
  }
  sample(s:Lake,delivered:number){
    if(!remaining(s))return; // final payment is shown only in the summary
    // The last boosted interval just ended. Attribute its litres to
    // the stations, even though their forward rate is normal again.
    const read=contributions(s,s.tick-1);
    const pour=this.bucket.advance(s);
    let left=delivered;
    for(let i=0;i<stations.length;i++){
      const rate=read.sources[i]??read.siphon;
      this.fractions[i]+=rate;
      const paid=Math.min(left,Math.max(0,Math.floor(this.fractions[i]/HZ)));
      this.fractions[i]-=paid*HZ;
      this.amounts[i]+=paid;
      left-=paid;
    }
    // Only fractional remainders can reach this branch.
    while(left>0){
      const i=this.fractions.indexOf(Math.max(...this.fractions));
      this.fractions[i]-=HZ;
      this.amounts[i]++;
      left--;
    }
    for(let i=0;i<stations.length;i++){
      if(!this.amounts[i])continue;
      if(i===0){
        if(!pour)continue;
      }else{
        // Finish the current batch before changing pace. Each pop is a
        // real subtotal; the tooltip still quotes the full per-second rate.
        if(--this.until[i]>0)continue;
        this.until[i]=HZ-model(i,s.count[i]??1)-(s.tick<s.frenzyEnd?2:0);
      }
      this.records[i]={tick:s.tick,litresML:this.amounts[i]};
      this.amounts[i]=0;
    }
  }
}
