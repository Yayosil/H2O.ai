import {embark,extracted,HZ,Lake,pump,remaining,step,validLake} from './economy';

import {currentEncounter,isEncounter} from './shore';
import {availableTopics,introducedIn,scriptVersion} from './lessons';

export const PILOT_KEY='h2o_ai_lake_pilot_v1';
export type Slot=Pick<Storage,'getItem'|'setItem'>;

// Keep an unreadable or newer save intact, even on pagehide. Also stop
// writing if a different tab advanced the same pilot in the meantime.
export function openPilot(storage:()=>Slot,seed:number) {
  let previous:string|null=null;
  let locked=false;
  let lake=embark(seed);
  const read=new Set<string>();
  try {
    previous=storage().getItem(PILOT_KEY);
    if(previous!==null){
      const data=JSON.parse(previous);
      if(data?.version===1&&validLake(data.lake)){
        lake=data.lake;
        // Pre-tutorial pilots keep progress. Explain the new water circuit
        // and controls plus new offers, without dumping ten old unlocks.
        const legacy=!Array.isArray(data.read);
        for(const id of availableTopics(lake,true)){
          // Older pilots never had this dialogue. Keep it in review instead
          // of queuing a whole history when a veteran first opens the lake.
          if((data.script??1)<introducedIn(id)){
            // Let a returning player meet the neighbours at today's shore,
            // but keep previous stops in review only.
            if(!isEncounter(id)||!currentEncounter(lake,id))read.add(id);
            continue;
          }
          if(legacy?!['control','upgrade','valve','postcard'].includes(id):data.read.includes(id))read.add(id);
        }
      }
      else locked=true;
    }
  } catch { locked=true }
  function save(){
    if(locked||!extracted(lake))return !locked;
    try {
      const slot=storage();
      if(slot.getItem(PILOT_KEY)!==previous||!validLake(lake)){locked=true;return false}
      const data=JSON.stringify({version:1,lake,script:scriptVersion,read:[...read]});
      if(data!==previous)slot.setItem(PILOT_KEY,data);
      previous=data;
    } catch { locked=true }
    return !locked;
  }
  return {lake,read,save,get locked(){return locked}};
}

// Single input owner. A keyboard repeat, second pointer or compatibility
// click must not pay again. A held impulse repeats after ten full steps.
export class PilotClock {
  private carry=0;
  private held:string|null=null;
  private next=0;
  constructor(readonly lake:Lake,private receipt:(amount:number)=>void,
    private onFlow?:(lake:Lake,amount:number)=>void){}
  private stroke(){
    const amount=pump(this.lake);
    if(amount)this.receipt(amount);
  }
  press(source:string){
    if(this.held!==null||!remaining(this.lake))return;
    this.held=source;
    this.next=this.lake.tick+HZ/2;
    this.stroke();
  }
  release(source?:string){
    if(source===undefined||this.held===source)this.held=null;
  }
  // Fractional time for smooth feedback, never for debits.
  get displayTick(){return this.lake.tick+this.carry/1000}
  advance(ms:number){
    if(!extracted(this.lake)||!remaining(this.lake))return;
    this.carry+=ms*HZ;
    while(this.carry>=1000&&remaining(this.lake)){
      this.carry-=1000;
      const paid=step(this.lake);
      this.onFlow?.(this.lake,paid);
      if(this.held!==null&&this.lake.tick>=this.next){
        this.next+=HZ/2;
        this.stroke();
      }
    }
  }
}
