import type { GameState, UpgradeId } from './types';

export const CORPORATE_COOLDOWN = 300;
export type CorporateAction = 'tears'|'greenwash'|'subsidy'|'campaign';
export function corporateAction(id: UpgradeId): id is Exclude<CorporateAction,'campaign'> {
  return id==='tears'||id==='greenwash'||id==='subsidy';
}
export function corporateRemaining(s:GameState,id:CorporateAction) {
  const n=s.corporateCooldowns?.[id];
  return typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(CORPORATE_COOLDOWN,n)):0;
}
export function corporateTick(s:GameState,dt:number) {
  const next:NonNullable<GameState['corporateCooldowns']>={};
  for(const id of ['tears','greenwash','subsidy','campaign'] as const){
    const left=corporateRemaining(s,id)-Math.max(0,dt);
    if(left>0)next[id]=left;
  }
  return next;
}
export function cooldownLabel(seconds:number){
  const s=Math.ceil(seconds);
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
export function retiredTurbineRefund(level:number|undefined){
  let refund=0;
  for(let i=0;i<Math.min(10,Math.max(0,Math.floor(level??0)));i++)refund+=Math.floor(1100*1.65**i);
  return refund;
}
export function courseWeatherDuration(level:number,kind:'clear'|'cloudy'|'rain'){
  return level<6?600:kind==='clear'?240:kind==='cloudy'?100:160;
}
export function courseRainLitres(level:number){return level<6?.6:1.8;}
export function riverDepleted(remaining:number,previousPct:number,freeze=false){
  return !freeze&&(remaining<=1e-7||previousPct===0);
}
