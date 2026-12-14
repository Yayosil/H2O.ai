import {flightReady,limits,type Course} from './entry';
import type {GameState} from './types';
import {corporateRemaining} from './progressionBalance';

export const topics=['code','fans','dual','haulers','rain','heat','speed','cart','final','meltdown','escape','arrival','campaign','tears','pots','subsidy','ready'] as const;
export type Topic=typeof topics[number];
export const isSolis=(id:Topic)=>topics.indexOf(id)>=topics.indexOf('campaign');
const lessons:Topic[]=['code','fans','dual','haulers','rain','heat','speed','cart','final'];
// Only transitions create calls. Loading an older save must not replay the tutorial.
export function queueCalls(before:GameState,after:GameState):Course|undefined {
 const c=after.course,old=before.course;
 if(!c||!old||c.finished)return c;
 const add:Topic[]=[];
 for(let level=old.level+1;level<=c.level&&level<=10;level++){
   add.push(lessons[level-2]);
   if(level===2)add.push('campaign');
   if(level===5)add.push('tears');
 }
 const available=(s:GameState,id:'greenwash'|'subsidy')=>
   limits(s.course!.level).global[id]>0&&s.upgrades[id==='greenwash'?'tears':'greenwash']>0;
 for(const id of ['greenwash','subsidy'] as const)
   if(!available(before,id)&&available(after,id)&&!after.upgrades[id])add.push(id==='greenwash'?'pots':'subsidy');
 if(corporateRemaining(before,'campaign')>0&&!corporateRemaining(after,'campaign'))add.push('ready');
 if(!c.heatCall&&!c.dry&&(after.heat>=75||after.overheated))add.push('meltdown');
 if(!c.planCall&&(after.riverWaterPct<=20||c.dry||(c.due??0)>=8))add.push('escape');
 if(!c.deliveryCall&&flightReady(after))add.push('arrival');
 if(!add.length)return c;
 return {...c,heatCall:c.heatCall||add.includes('meltdown'),planCall:c.planCall||add.includes('escape'),
 deliveryCall:c.deliveryCall||add.includes('arrival'),phone:[...new Set([...(c.phone??[]),...add])],condensationSeen:c.condensationSeen||add.includes('rain')};
}
