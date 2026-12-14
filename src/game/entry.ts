import {translator,type Language} from './i18n';
import {SERVER_PLOTS,getPlotNatureRemaining,isPlotBuyUnlocked} from './types';
import type {GameState, PlotId,UpgradeId} from './types';

export const RIVER=24000, FARE=210000;
export const goals=[6,100,300,700,1650,3400,5800,9000,12000];
export const sites=[1,2,2,3,4,5,6,7,8];
const support=[0,0,0,0,.20,.42,.55,.65,.75,.80];
export type Course={visited?:number;due?:number;phone?:import('./phone').Topic[];rainSeen?:boolean; condensationSeen?:boolean; workerDelivered?:number; workerExtracted?:number; level:number; delivered:number; served:PlotId[]; dry:boolean; finished:boolean; cooled:boolean; campaign:boolean; assigned:Partial<Record<PlotId,number>>};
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
  boots:op,aura:n>=3?op:0,gloves:n>=3?op:0,fastnav:Number(n>=9),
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
export function flight(s:GameState):GameState {
 if(!s.course?.dry||s.course.finished||s.money<FARE)return s;
 return {...s,course:{...s.course,finished:true},money:s.money-FARE,lastSavedAt:Date.now()};
}
export const stages=[
 ['Recién llegado','Manos','Machete','S1'],
 ['Aguatero amateur','Cubeta','Botas','S2'],
 ['Emprendedor sospechoso','Aura','Guantes','Soplador'],
 ['Empresario de garaje','Pico','Cubeta grande','S3'],
 ['Jefe de explotación','Hacha','Imagen pública','Trabajador','S4'],
 ['Director de operaciones','Carretilla','Transporte III','S5'],
 ['Inversionista irresponsable','Subsidios','Refrigeración','S6'],
 ['Magnate de la sequía','Transporte IV','Hardware V','S7'],
 ['Enemigo del ecosistema','Navegación','Carretilla XL','S8 y S9'],
 ['Visionario corporativo','S10','Hardware VIII','Transporte VI']
];
export function readyForLucas(s:GameState){
 if(!s.course||!s.mission.step3PacoTour)return;
 const max=limits(s.course.level).lots;
 return SERVER_PLOTS.find(p=>p.index<=max&&!s.plots[p.id].built&&isPlotBuyUnlocked(p.id,s.plots)&&!getPlotNatureRemaining(p.id,s).length);
}
export function objectives(s:GameState,grass:number,language:Language='es'){
 const t=translator(language);
 const c=s.course!,n=c.level,u=s.upgrades,p=Object.values(s.plots),tasks:string[]=[];
 const add=(ok:boolean,label:string)=>{if(!ok)tasks.push(label)};
 if(!s.mission.step2River)return ['Encuentra el río'];
 if(!s.mission.step3PacoTour)return ['Habla con Don Paco'];
 if(n===1){
  if(!s.plots.plot_1.built)return [grass?'Despeja las dos matas':t('arrival.task',{site:'S1'})];
  add(c.delivered>=6,'Lleva 6 L a S1');return tasks;
 }
 if(c.dry)return c.finished?['Villa Cuenca completada']:s.money>=FARE?['Compra el helicóptero']:['Recupera ingresos con la lluvia','Reúne $210.000 para salir'];
 const ready=readyForLucas(s);
 if(ready)tasks.push(t('arrival.task',{site:ready.shortLabel}));
 if(n===2)add(u.harvest>=2,'Compra la cubeta en el río');
 if(n===3){add(!!u.gloves,!u.boots?t('arrival.boots'):!u.aura?t('arrival.aura'):'Prueba los guantes');add(c.cooled,'Abanica un servidor sin carga')}
 if(n===4)add(!!u.pickaxe,'Consigue el pico en la tienda');
 if(n===5)add(!!u.axe,'Consigue el hacha en la tienda');
 if(n===6)add(u.harvest>=4,'Estrena la carretilla');
 if(n===7)add(!!u.subsidy,'Prueba un subsidio');
 if(n===8)add(p.some(x=>x.tankLevel>=4),t('arrival.hauler4'));
 if(n===9)add(u.harvest>=5,'Mejora la carretilla');
 if(n===10){add(s.money>=FARE,'Reserva $210.000');add(c.dry,'Agota el río');return tasks}
 const missing=p.slice(0,limits(n).lots).find(x=>!c.served.includes(x.id));
 if(missing&&c.served.length<sites[n-1]){
  const name=missing.id.replace('plot_','S');
  add(ready?.id===missing.id,missing.built?'Lleva agua a '+name:t('arrival.clear',{site:name}));
 }
 if(c.delivered<goals[n-1])tasks.push('Reparte '+Math.ceil(goals[n-1]-c.delivered)+' L más');
 return tasks.slice(0,3)
}
