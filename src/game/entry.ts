import {translator,type Language,type MessageKey} from './i18n';
import {SERVER_PLOTS,getPlotNatureRemaining,isPlotBuyUnlocked} from './types';
import type {GameState, PlotId,UpgradeId} from './types';

import {FARE, fareText, activeSeconds, type Closeout} from './closeout';
export {FARE};
export {RIVER} from './riverBudget';
export const goals=[6,100,300,700,1650,3400,5800,9000,12000];
export const sites=[1,2,2,3,4,5,6,7,8];
const supportByGrade=[0,.20,.42,.55,.65,.75,.80];
export type Course=Closeout & {secondsByLevel?:number[];tankScale?:number;heatCall?:boolean;planCall?:boolean;deliveryCall?:boolean;visited?:number;due?:number;phone?:import('./phone').Topic[];rainSeen?:boolean; condensationSeen?:boolean; workerDelivered?:number; workerExtracted?:number; level:number; delivered:number; served:PlotId[]; dry:boolean; finished:boolean; cooled:boolean; campaign:boolean; assigned:Partial<Record<PlotId,number>>};
export function course():Course{return {level:1,delivered:0,served:[],dry:false,finished:false,cooled:false,campaign:false,assigned:{}}}
export function advance(old:Course,id:PlotId,litres:number,worker=false):Course {
 if(!Number.isFinite(litres)||litres<=0)return old;
 const served=old.served.includes(id)?old.served:[...old.served,id];
 const delivered=old.delivered+litres;
 let level=old.level;
 while(level<10&&served.length>=sites[level-1]&&delivered+1e-7>=goals[level-1])level++;
 return {...old,served,delivered,level,workerDelivered:(old.workerDelivered??0)+(worker?litres:0)};
}
export function limits(n:number) {
 const i=n-1, op=[0,1,1,2,2,3,3,4,5,5][i], tool=n>=8?3:n>=6?2:1;
 const global:Record<UpgradeId,number>={
  boots:op,aura:n>=3?op:0,gloves:n>=3?op:0,
  harvest:[1,2,2,3,3,4,4,4,5,5][i],pipe:0,aquifer:0,
  turbine:0,tears:Math.max(0,2*(n-4)),greenwash:Math.max(0,2*(n-4)),subsidy:Math.max(0,2*(n-6)),
  scythe:tool,pickaxe:n>=4?tool:0,axe:n>=5?tool:0
 };
 return {global,lots:[1,2,2,3,4,5,6,7,9,10][i],hardware:[1,2,2,3,3,4,4,5,7,8][i],
  tank:[0,0,0,0,1,2,3,4,5,6][i],cooling:Math.max(0,Math.min(6,n-2))};
}
export function workerShare(n:number,grade:number){
 const cap=limits(n).tank;
 // A new license raises the ceiling without demoting existing staff.
 return supportByGrade[Math.max(0,Math.min(cap,Math.floor(grade)))]??0;
}
export function allowed(s:GameState,id:UpgradeId) {
 return id!=='turbine'&&(!s.course||s.upgrades[id]<limits(s.course.level).global[id]);
}
export function flightReady(s:GameState){
 return !!s.course?.dry&&!s.course.finished&&s.course.closing==='boarding'&&s.money>=FARE;
}
export function flight(s:GameState):GameState {
 if(!s.course||!flightReady(s))return s;
 return {...s,course:{...s.course,finished:true},money:s.money-FARE,lastSavedAt:Date.now()};
}
const makeStages=(tr:ReturnType<typeof translator>)=>[
 [tr('level.120'),tr('level.121'),tr('level.122'),'S1'],
 [tr('level.123'),tr('level.124'),tr('level.125'),'S2'],
 [tr('level.126'),tr('level.127'),tr('level.128'),tr('level.129')],
 [tr('level.130'),tr('level.131'),tr('level.132'),'S3'],
 [tr('level.133'),tr('level.134'),tr('level.135'),tr('level.136'),'S4'],
 [tr('level.137'),tr('level.138'),tr('level.139'),'S5'],
 [tr('level.140'),tr('level.141'),tr('level.142'),'S6'],
 [tr('level.143'),tr('level.144'),tr('level.145'),'S7'],
 [tr('level.146'),tr('level.147'),tr('level.pair')],
 [tr('level.148'),'S10',tr('level.149'),tr('level.150')]
];
export const stages=makeStages(translator('es'));
const enStages=makeStages(translator('en'));
export const stageList=(language:Language)=>language==='en'?enStages:stages;

export function readyForLucas(s:GameState){
 if(!s.course||s.course.dry||s.course.finished||!s.mission.step3PacoTour)return;
 const max=limits(s.course.level).lots;
 return SERVER_PLOTS.find(p=>p.index<=max&&!s.plots[p.id].built&&isPlotBuyUnlocked(p.id,s.plots)&&!getPlotNatureRemaining(p.id,s).length);
}

type Task = {id:string; text:string; hint?:MessageKey; lucas?:boolean};
export function journalTasks(s:GameState,grass:number,language:Language='es'):Task[]{
 const t=translator(language);
 const c=s.course!,n=c.level,u=s.upgrades;
 const task=(key:MessageKey,hint?:MessageKey,vars?:Record<string,string|number>):Task=>({
   id:key+':'+(vars?.site??''),text:t(key,vars),hint,lucas:key==='arrival.task'||key==='close.lucas'
 });
 if(c.dry){
   if(c.finished)return [task('goal.155')];
   if(c.closing==='boarding')return [task('close.escape')];
   if(c.closing==='selling')return [task('close.selling')];
   return [task('close.lucas'),...(s.money<FARE?[task('goal.deficit',undefined,{cost:fareText(FARE-s.money,language)})]:[])];
 }
 if(!s.mission.step2River)return [task('goal.151','journal.111')];
 if(!s.mission.step3PacoTour)return [task('goal.152','journal.112')];
 if(n===1){
   if(s.plots.plot_1.built)return [task('goal.154')];
   return [grass?task(grass===1?'goal.clearOne':'goal.153','journal.113'):task('arrival.task','arrival.find',{site:'S1'})];
 }

 const tasks:Task[]=[];
 const ready=readyForLucas(s);
 if(ready && n<10){
   tasks.push(task('arrival.task','arrival.find',{site:ready.shortLabel}));
   if(ready.buildCost>s.money)tasks.push(task('goal.siteCost','journal.funds',{site:ready.shortLabel,cost:ready.buildCost}));
 }
 if(n===10){
   tasks.push(task('goal.168'));
   if(s.money<FARE)tasks.push(task('goal.167','journal.funds'));
   if(ready)tasks.push(task('arrival.task','arrival.find',{site:ready.shortLabel}));
   return tasks.slice(0,3);
 }

 // The next destination and real volume take precedence over optional shopping.
 const maxLots=limits(n).lots;
 const missing=SERVER_PLOTS.find(p=>p.index<=maxLots&&!c.served.includes(p.id));
 if(missing && c.served.length<sites[n-1] && ready?.id!==missing.id){
   const site=missing.shortLabel;
   if(s.plots[missing.id].built)tasks.push(task('goal.site',n<5?'journal.visitEarly':'journal.visit',{site}));
   else {
     const obstacles=getPlotNatureRemaining(missing.id,s);
     if(!u.pickaxe && obstacles.some(o=>o.kind==='rock'))tasks.push(task('goal.162','journal.shop'));
     else if(!u.axe && obstacles.some(o=>o.kind==='tree'))tasks.push(task('goal.163','journal.shop'));
     tasks.push(task('arrival.clear','journal.site',{site}));
   }
 }
 const liters=Math.ceil(goals[n-1]-c.delivered-1e-7);
 if(liters>0)tasks.push(task('goal.remaining',undefined,{liters}));
 if(n===2 && u.harvest<2)tasks.push(task('goal.159','journal.river'));
 if(n===3){
   if(!u.gloves)tasks.push(task(!u.boots?'arrival.boots':!u.aura?'arrival.aura':'goal.160','journal.operator'));
   if(!c.cooled)tasks.push(task('goal.161','journal.fan'));
 }
 if((n===6&&u.harvest<4)||(n===9&&u.harvest<5)){
   tasks.push(task(u.harvest<3?'goal.tool':u.harvest===3?'goal.164':'goal.166','journal.river'));
 }
 if(n===7&&!u.subsidy)tasks.push(task(!u.tears?'goal.tears':!u.greenwash?'goal.pots':'goal.165','journal.pr'));
 if(n===8&&!Object.values(s.plots).some(p=>p.tankLevel>=4))tasks.push(task('arrival.hauler4','journal.worker'));
 return tasks.slice(0,3);
}

export function objectives(s:GameState,grass:number,language:Language='es'){
 return journalTasks(s,grass,language).map(task=>task.text);
}

// Keep legacy (non-course) saves on their original rules. Never replay unlocks here.
export function restoreCourse(old?:Course):Course|undefined {
 if(!old)return;
 const restored={...course(),...old};
 restored.level=Number.isInteger(old.level)?Math.min(10,Math.max(1,old.level)):1;
 restored.served=SERVER_PLOTS.filter(p=>Array.isArray(old.served)&&old.served.includes(p.id)).map(p=>p.id);
 restored.assigned=old.assigned??{};
 if(!Number.isFinite(old.delivered)||old.delivered<0)restored.delivered=0;
 if(!Array.isArray(old.secondsByLevel))delete restored.secondsByLevel;
 // Legacy report progress never charged money; the sale replaces that task.
 Reflect.deleteProperty(restored,'report');
 if(!Number.isFinite(old.totalSeconds)||(old.totalSeconds??0)<0){
   restored.totalSeconds=activeSeconds(restored);
   restored.partialClock=true;
 }
 if(restored.closing==='selling'&&!Array.isArray(restored.sale?.sites) ||
    restored.closing&&!['lucas','selling','boarding'].includes(restored.closing))delete restored.closing;
 return restored;
}

export function recordActiveTime(c:Course,level:number,dt:number):Course {
 if(c.finished || !(dt>0) || !Number.isFinite(dt))return c;
 const seconds=c.secondsByLevel?.slice()??Array(10).fill(0);
 seconds[level-1]=(seconds[level-1]??0)+dt;
 return {...c,secondsByLevel:seconds};
}
