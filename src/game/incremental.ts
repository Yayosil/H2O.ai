import {goals, limits, workerShare, type Course} from './entry';
import {translator, type Language} from './i18n';
import {computeDerivedStats, type GameState, type FloatingPopup, type PlotId, type Receipt, type UpgradeId} from './types';

// Display only. Never turns an animation, sound, or floating number into a payment.
const decimal = {
  es: new Intl.NumberFormat('es-ES',{maximumFractionDigits:2,useGrouping:false}),
  en: new Intl.NumberFormat('en-US',{maximumFractionDigits:2,useGrouping:false}),
};
export function quantity(value:number, language:Language){
  return (value>0 && value<.01 ? '<' : '') + decimal[language].format(value>0 && value<.01 ? .01 : value);
}
const cash = {
  es: new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false}),
  en: new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false}),
};
export function cents(value:number,language:Language){
  return value>0&&value<.01?quantity(value,language):cash[language].format(value);
}

// Progress within this rank, not the campaign total. Destinations are a separate gate.
export function deliveryPercent(c:Course){
  const start = goals[c.level-2] ?? 0, end = goals[c.level-1];
  if(!end)return 0;
  return Math.min(100,Math.max(0,Math.floor(100*(c.delivered-start+1e-7)/(end-start))));
}
export function deliveryMilestone(before:Course, after:Course){
  if(before.level!==after.level || after.dry || after.delivered<=before.delivered)return 0;
  const mark=Math.floor(deliveryPercent(after)/25)*25;
  return mark>deliveryPercent(before) ? mark : 0;
}

// Aggregate fast consecutive pulses at one origin. A different trip always starts fresh.
export function waterReceipt(popups:FloatingPopup[],id:number,x:number,y:number,part:Receipt,language:Language,destination?:string){
  const last=popups.find(p=>p.receipt?.key===part.key);
  const prev=last?.receipt;
  const join=prev && !prev.done && last.life<.65 && Math.hypot(last.x-x,last.y-y)<26;
  const litres=part.litres+(join?prev.litres:0);
  const bonus=part.bonus+(join?prev.bonus:0);
  const text='+'+quantity(litres,language)+' L'+(bonus>0?' · +$'+cents(bonus,language):'')+
    (destination?' → '+destination:'');
  const popup:FloatingPopup={id,x,y,vy:0,life:0,maxLife:part.done?1.15:.85,
    receipt:{...part,litres,bonus},text,color:part.done?'#a7f070':'#73eff7'};
  if(last)Object.assign(last,popup);
  else popups.push(popup);
}

// Money on the roof reflects actual production only. Keep early cents visible;
// switch to whole dollars once a site is easily earning several per trip.
export function roofAmount(value:number,language:Language){
  if(value>=100000)return '$'+quantity(Math.floor(value/100)/10,language)+'k';
  if(value>=100)return '$'+Math.floor(value);
  if(value<1)return '$'+cents(value<.01?value:Math.floor(value*100)/100,language);
  return '$'+quantity(Math.floor(value*10)/10,language);
}

export function kitPreview(state:GameState,id:UpgradeId,language:Language){
  const course=state.course;
  if(!course || !['harvest','boots','gloves','aura'].includes(id))return;
  const level=state.upgrades[id];
  if(level>=limits(course.level).global[id])return;
  const before=computeDerivedStats(state);
  const after=computeDerivedStats({...state,upgrades:{...state.upgrades,[id]:level+1}});
  const t=translator(language);
  const pair=(a:number,b:number)=>quantity(a,language)+' → '+quantity(b,language);
  if(id==='boots')return t('inc.speed',{pair:pair(before.avatarSpeedMult,after.avatarSpeedMult)});
  if(id==='aura')return t('inc.reach',{pair:pair(before.zoneRadiusMult,after.zoneRadiusMult)});
  const capacity=pair(before.carryCapacity,after.carryCapacity)+' L';
  return id==='gloves'?capacity+' · '+t('inc.handling',{pair:pair(before.manualPowerMult,after.manualPowerMult)}):t('inc.carry',{pair:capacity});
}

export function plotPreview(state:GameState,id:PlotId,language:Language){
  const p=state.plots[id],level=state.course?.level;
  if(!level || !p.built)return;
  const cap=limits(level),t=translator(language);
  // A comparable operating point even for a dry/halted machine, not a promise
  // of income at the player's current location. Includes global power limits.
  const running={...p,water:50,heat:30};
  const forecast=(patch:Partial<typeof p>)=>computeDerivedStats({...state,
    plots:{...state.plots,[id]:{...running,...patch}}}).plotStats[id];
  const current=forecast({});
  const pair=(a:number,b:number)=>quantity(a,language)+' → '+quantity(b,language);
  const h=p.hardwareLevel, c=p.coolingLevel, g=p.tankLevel;
  return {
    hardware:h<cap.hardware?t('inc.output',{pair:pair(current.moneyPerSec,forecast({hardwareLevel:h+1}).moneyPerSec)}):undefined,
    cooling:c<cap.cooling?t('inc.heat',{pair:pair(current.heatPerSec,forecast({coolingLevel:c+1}).heatPerSec)}):undefined,
    tank:g<cap.tank?t('inc.support',{pair:pair(100*workerShare(level,g),100*workerShare(level,g+1))}):undefined,
  };
}
