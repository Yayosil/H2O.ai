import {translator,type Language} from './i18n';
import {SERVER_PLOTS,getPlotNatureRemaining,isPlotBuyUnlocked} from './types';
import type {GameState, PlotId,UpgradeId} from './types';

export const RIVER=24000, FARE=100000;
export const goals=[6,100,300,700,1650,3400,5800,9000,12000];
export const sites=[1,2,2,3,4,5,6,7,8];
const support=[0,0,0,0,.20,.42,.55,.65,.75,.80];
export type Course={tankScale?:number;heatCall?:boolean;planCall?:boolean;deliveryCall?:boolean;visited?:number;due?:number;phone?:import('./phone').Topic[];rainSeen?:boolean; condensationSeen?:boolean; workerDelivered?:number; workerExtracted?:number; level:number; delivered:number; served:PlotId[]; dry:boolean; finished:boolean; cooled:boolean; campaign:boolean; assigned:Partial<Record<PlotId,number>>};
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
 return cap?support[n-1]*Math.min(1,grade/cap):0;
}
export function allowed(s:GameState,id:UpgradeId) {
 return id!=='turbine'&&(!s.course||s.upgrades[id]<limits(s.course.level).global[id]);
}
export function flightReady(s:GameState){
 return !!s.course?.dry&&!s.course.finished&&s.money>=FARE;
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
 if(!s.course||!s.mission.step3PacoTour)return;
 const max=limits(s.course.level).lots;
 return SERVER_PLOTS.find(p=>p.index<=max&&!s.plots[p.id].built&&isPlotBuyUnlocked(p.id,s.plots)&&!getPlotNatureRemaining(p.id,s).length);
}
export function objectives(s:GameState,grass:number,language:Language='es'){
 const t=translator(language);
 const c=s.course!,n=c.level,u=s.upgrades,p=Object.values(s.plots),tasks:string[]=[];
 const add=(ok:boolean,label:string)=>{if(!ok)tasks.push(label)};
 if(!s.mission.step2River)return [t('goal.151')];
 if(!s.mission.step3PacoTour)return [t('goal.152')];
 if(n===1){
  if(!s.plots.plot_1.built)return [grass?t('goal.153'):t('arrival.task',{site:'S1'})];
  add(c.delivered>=6,t('goal.154'));return tasks;
 }
 if(c.dry)return c.finished?[t('goal.155')]:s.money>=FARE?[t('goal.156')]:[t('goal.157'),t('goal.158')];
 const ready=readyForLucas(s);
 if(ready)tasks.push(t('arrival.task',{site:ready.shortLabel}));
 if(n===2)add(u.harvest>=2,t('goal.159'));
 if(n===3){add(!!u.gloves,!u.boots?t('arrival.boots'):!u.aura?t('arrival.aura'):t('goal.160'));add(c.cooled,t('goal.161'))}
 if(n===4)add(!!u.pickaxe,t('goal.162'));
 if(n===5)add(!!u.axe,t('goal.163'));
 if(n===6)add(u.harvest>=4,t('goal.164'));
 if(n===7)add(!!u.subsidy,t('goal.165'));
 if(n===8)add(p.some(x=>x.tankLevel>=4),t('arrival.hauler4'));
 if(n===9)add(u.harvest>=5,t('goal.166'));
 if(n===10){add(s.money>=FARE,t('goal.167'));add(c.dry,t('goal.168'));return tasks}
 const missing=p.slice(0,limits(n).lots).find(x=>!c.served.includes(x.id));
 if(missing&&c.served.length<sites[n-1]){
  const name=missing.id.replace('plot_','S');
  add(ready?.id===missing.id,missing.built?t('goal.site',{site:name}):t('arrival.clear',{site:name}));
 }
 if(c.delivered<goals[n-1])tasks.push(t('goal.remaining',{liters:Math.ceil(goals[n-1]-c.delivered)}));
 return tasks.slice(0,3)
}
