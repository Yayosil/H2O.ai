import type {GameState, PlotId} from './types';
import {PLOT_IDS} from './types';

export const FARE = 100_000;
export type Closeout = {
  closing?:'lucas'|'selling'|'boarding';
  lastRain?:boolean;
  sale?:{amount:number; sites:PlotId[]};
  totalSeconds?:number;
  partialClock?:boolean;
  opinionCall?:boolean;
  powerCall?:boolean;
};

export function touchesFare(s:GameState,cost:number){
  return !!s.course && !s.course.finished && (s.course.planCall || s.course.dry) &&
    s.money>=FARE && s.money-cost<FARE;
}

export function fareText(amount:number,language:'es'|'en'){
  const cents=amount>0&&amount<.005;
  return (cents?'< $':'$')+(cents ? .01 : amount).toLocaleString(language==='es'?'es-AR':'en-US',{maximumFractionDigits:2});
}
export const missingFare=(s:GameState)=>Math.max(0,FARE-s.money);

// The last withdrawal wins over rain on that same tick. Also recovers old dry
// saves with water left on the gauge, or an unfinished paperwork job.
export function closeRiver(s:GameState,raining:boolean):GameState {
  const c=s.course;
  if(!c||c.finished||!c.dry)return s;
  const next={...s,riverWaterPct:0,publicOpinion:-100,weather:{kind:'clear' as const,timer:0,duration:240}};
  if(c.closing)return next;
  return {...next,course:{...c,closing:'lucas',lastRain:raining,phone:['empty'],
    visited:10,due:10,planCall:true,deliveryCall:false}};
}

export function acceptSale(s:GameState):GameState {
  const c=s.course;
  if(!c?.dry||c.finished||c.closing!=='lucas'||c.phone?.length)return s;
  const amount=missingFare(s);
  if(!amount)return {...s,course:{...c,closing:'boarding'}};
  const sites=PLOT_IDS.filter(id=>s.plots[id].built);
  return {...s,course:{...c,closing:'selling',sale:{amount,sites}}};
}

// Do not bank intermediate animation frames. One persisted transaction moves
// ownership and the precise balance; resuming it cannot pay twice.
export function completeSale(s:GameState):GameState {
  const c=s.course;
  if(!c?.dry||c.finished||c.closing!=='selling'||!c.sale)return s;
  const plots={...s.plots};
  for(const id of c.sale.sites)plots[id]={...plots[id],built:false,water:0};
  return {...s,money:FARE,plots,tankWater:0,carriedWater:0,
    course:{...c,assigned:{},closing:'boarding'}};
}

export function activeSeconds(c:{secondsByLevel?:number[]}){
  return (c.secondsByLevel??[]).reduce((a,v)=>a+(Number.isFinite(v)&&v>0?v:0),0);
}
export function clockText(seconds:number) {
  const sec=Math.max(0,Math.floor(seconds));
  return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
}

// Wall time inside this run (including dialogue and pauses), not time offline.
export class RunClock {
  private start:number|null=null;
  private elapsed=0;
  reset(seconds:number,now:number,visible:boolean) {
    this.elapsed=seconds;
    this.start=visible?now:null;
  }
  read(now:number){return this.elapsed+(this.start===null?0:Math.max(0,now-this.start)/1000)}
  visible(visible:boolean,now:number){this.reset(this.read(now),now,visible)}
}
