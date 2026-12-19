import {limits,type Course} from './entry';
import {PLOT_IDS,MAX_PLOT_HARDWARE,MAX_PLOT_COOLING,MAX_PLOT_TANK,type GameState} from './types';
import {corporateRemaining} from './progressionBalance';

export const topics=['code','fans','dual','haulers','rain','heat','speed','cart','final','meltdown','escape','arrival','empty','power','campaign','tears','pots','subsidy','ready','opinion','outCampaign','outTears','outGreenwash','outSubsidy'] as const;
export type Topic=typeof topics[number];
export const isSolis=(id:Topic)=>topics.indexOf(id)>=topics.indexOf('campaign');
const lessons:Topic[]=['code','fans','dual','haulers','rain','heat','speed','cart','final'];
const outgoing={campaign:'outCampaign',tears:'outTears',greenwash:'outGreenwash',subsidy:'outSubsidy'} as const;
export function atFullPower(s:GameState) {
 return PLOT_IDS.every(id=>{
   const p=s.plots[id];
   return p.built&&p.hardwareLevel===MAX_PLOT_HARDWARE&&p.coolingLevel===MAX_PLOT_COOLING&&p.tankLevel===MAX_PLOT_TANK;
 });
}
// Only transitions create calls. Loading an older save must not replay the tutorial.
export function queueCalls(before:GameState,after:GameState):Course|undefined {
 const c=after.course,old=before.course;
 if(!c||!old||c.finished||c.dry)return c;
 const add:Topic[]=[];
 for(const id of Object.keys(outgoing) as (keyof typeof outgoing)[]){
   if(!corporateRemaining(before,id)&&corporateRemaining(after,id)>0)add.push(outgoing[id]);
 }
 if(!c.opinionCall&&after.publicOpinion<0)add.push('opinion');
 if(!c.powerCall&&c.level===10&&atFullPower(after))add.push('power');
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

 if(!add.length)return c;
 return {...c,heatCall:c.heatCall||add.includes('meltdown'),planCall:c.planCall||add.includes('escape'),
 opinionCall:c.opinionCall||add.includes('opinion'),powerCall:c.powerCall||add.includes('power'),
 phone:[...new Set([...add.filter(id=>id.startsWith('out')),...(c.phone??[]),...add])],condensationSeen:c.condensationSeen||add.includes('rain')};
}
