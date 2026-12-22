import {fleet,milestones} from './economy';

export type Machine=typeof fleet[number]['id'];
// These thresholds change the illustration, never the price or output.
// Later installations have fewer opportunities to buy units.
export const advancedAt={
  crew:45,skiff:45,treadle:30,crank:30,diesel:30,drone:30,
  tug:30,pontoon:30,reactor:20,vortex:20,
} as const satisfies Record<Machine,number>;

export function model(i:number,n:number){
  if(n<2||!fleet[i])return 0;
  if(n<5)return 1;
  if(n<10)return 2;
  return n<advancedAt[fleet[i].id]?3:4;
}

// Between refits the housing takes another section of the auxiliary line.
// Dividing by the *next* threshold keeps even the shortest intervals visible.
export function coupling(n:number){
  let mark=2,grade=0;
  if(n<2)return {grade,extension:0};
  for(const next of milestones){
    if(n<next)return {grade,extension:(n-mark)/(next-mark)};
    grade++;mark=next;
  }
  return {grade,extension:(n-mark)/(250-mark)};
}

// A jump of several tiers is one installation, never a queue of old bodies.
export class RefitMotion {
  private previous?:number;
  private from=0;
  age=10;
  update(n:number,dt:number,quiet:boolean){
    if(this.previous!==undefined&&n>this.previous){
      this.from=this.previous;
      this.age=0;
    }
    this.previous=n;
    this.age=quiet?10:Math.min(10,this.age+dt);
    return this.from&&this.age<.46?this.from:n;
  }
}
