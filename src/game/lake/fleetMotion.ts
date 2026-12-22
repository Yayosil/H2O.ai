import {contributions,fleet,HZ,Lake,milestones,remaining} from './economy';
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

// Allocate the actual automatic debit, in mL, not a copy of a quoted
// rate. Preserve each outlet's sub-mL credit and the global carry. No writes
// to the simulation, no synthetic receipts during a pause or on reload.
export class FleetMeter {
  readonly bucket=new BucketCycle();
  private fractions=stations.map(()=>0);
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
      if((i===0?!pour:(s.tick+i*7)%HZ!==0)||!this.amounts[i])continue;
      this.records[i]={tick:s.tick,litresML:this.amounts[i]};
      this.amounts[i]=0;
    }
  }
}
