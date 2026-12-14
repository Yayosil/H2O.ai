import {translator as localize, type Language as Locale} from './i18n';
import { SERVER_PLOTS, type PlotConfig, type PlotId, type PlotState } from './types';

export function serverFootprint(cfg: Pick<PlotConfig,'x'|'y'|'w'|'h'>) {
  return { x:cfg.x,y:cfg.y,w:cfg.w,h:cfg.h };
}
export type ServerCondition = 'stable'|'low-water'|'hot'|'dry'|'critical'|'attack';
export const SEVERITY: Record<ServerCondition,number> = {stable:0,'low-water':1,hot:2,dry:3,critical:4,attack:5};
export function serverCondition(p: PlotState, attacked=false, previous:ServerCondition='stable'):ServerCondition {
  if (!p.built) return 'stable';
  if (attacked) return 'attack';
  if (p.heat>=95 || (previous==='critical'&&p.heat>=85)) return 'critical';
  if (p.water<=.5 || (previous==='dry'&&p.water<5)) return 'dry';
  if (p.heat>=75 || (previous==='hot'&&p.heat>=65)) return 'hot';
  if (p.water<=35 || (previous==='low-water'&&p.water<45)) return 'low-water';
  return 'stable';
}
export type ServerNotice={id:PlotId;condition:ServerCondition;recovered:boolean;until:number};
export type ServerMonitor={conditions:Partial<Record<PlotId,ServerCondition>>;latest:ServerNotice|null;lastSound:number};
export const newServerMonitor=():ServerMonitor=>({conditions:{},latest:null,lastSound:-Infinity});
export function updateServerMonitor(previous:ServerMonitor,plots:Record<PlotId,PlotState>,attacked:ReadonlySet<PlotId>,now:number) {
  const conditions:ServerMonitor['conditions']={};
  const changes:ServerNotice[]=[];
  for(const {id} of SERVER_PLOTS){
    const p=plots[id]; if(!p?.built)continue;
    const old=previous.conditions[id], condition=serverCondition(p,attacked.has(id),old);
    conditions[id]=condition;
    if((old!==undefined&&old!==condition)||(old===undefined&&condition!=='stable')){
      if(condition!=='stable'||old!=='stable')changes.push({id,condition,recovered:condition==='stable',until:now+6500});
    }
  }
  changes.sort((a,b)=>SEVERITY[b.condition]-SEVERITY[a.condition]);
  const current=previous.latest&&previous.latest.until>now&&conditions[previous.latest.id]===previous.latest.condition?previous.latest:null;
  const latest=changes.length&&(!current||SEVERITY[changes[0].condition]>=SEVERITY[current.condition])?changes[0]:current;
  const sound=changes.some(n=>SEVERITY[n.condition]>=3)&&now-previous.lastSound>=15000;
  return {monitor:{conditions,latest,lastSound:sound?now:previous.lastSound},sound};
}
export function serverSignal(p:PlotState, time:number, index:number){
  const condition=serverCondition(p);
  return {condition, powered:p.built&&p.water>.5, steam:p.built&&p.heat>=75,
    pulse: Math.floor(time*(p.heat>=75?5:2)+index)%3!==0,
    phase: ((time*.65+index*.31)%1+1)%1};
}
export function ambientProfile(zone:'none'|'pump'|'server'|'office',rain:boolean,river:number,server?:PlotState){
  if(zone==='server'&&server?.built)return {kind:'industrial' as const,frequency:server.water<=.5?60:90+server.heat*.8,volume:server.water<=.5?.018:.045};
  if(rain)return {kind:'rain' as const,frequency:160,volume:.045};
  if(zone==='pump')return {kind:'river' as const,frequency:130+Math.max(0,Math.min(100,river))*2,volume:.015+Math.max(0,Math.min(100,river))*.00035};
  return {kind:'quiet' as const,frequency:130,volume:.018};
}
export function serverNoticeLabel(condition:ServerCondition,language:Locale='es') {
  const tr=localize(language);
  return {stable:tr('status.965'), 'low-water':tr('status.966'), hot:tr('status.967'), dry:tr('status.968'), critical:tr('status.969'), attack:tr('status.970')}[condition];
}

/** Manual work boosts only the server being operated, not the entire company. */
export function localProductionBoost(total:number,local:number,multiplier:number):number {
  return total+Math.max(0,local)*(Math.max(1,multiplier)-1);
}
