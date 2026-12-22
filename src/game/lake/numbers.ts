import {UNIT} from './economy';

// Presentation only. Both locales use narrow non-breaking groups: a dot
// or comma could look like a fraction when ES and EN players compare saves.
const digits=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const group=(n:number)=>digits.format(n).replaceAll(',','\u202f');

// Prices are whole credits. Never promise an unaffordable purchase.
export const money=(credits:number)=>group(Math.floor(credits/UNIT));

// Count completed litres down, water still owed up. The last mL matters:
// neither a dry lake nor a finished contract should appear one step early.
export function volume(ml:number,kind:'done'|'left'|'sample'='sample'){
  if(ml>0&&ml<UNIT)return group(Math.max(1,Math.round(ml)))+' mL';
  const round=kind==='left'?Math.ceil:kind==='done'?Math.floor:Math.round;
  return group(round(ml/UNIT))+' L';
}

export const rate=(ml:number)=>volume(ml)+'/s';

// Keep moving receipts short enough for neighbouring machines. The
// stationary readouts and purchase prices never use these abbreviations.
export function receipt(ml:number){
  if(ml>=100_000_000*UNIT)return group(Math.floor(ml/(1_000_000*UNIT)))+' ML';
  if(ml>=100_000*UNIT)return group(Math.floor(ml/(1_000*UNIT)))+' kL';
  return volume(ml);
}
