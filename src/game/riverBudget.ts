import type {GameState} from './types';

export const RIVER=24000;

// An old save may have no gauge. Rain allows total withdrawals to exceed
// capacity. Keep at least one real litre until the last extraction is observed.
export function savedRiverPct(s:Partial<GameState>,classicCapacity:number):number {
  if(s.course?.dry)return 0;
  if(typeof s.riverWaterPct==='number' && Number.isFinite(s.riverWaterPct)){
    return Math.max(0,Math.min(100,s.riverWaterPct));
  }
  const liters=Number.isFinite(s.liters)?Math.max(0,s.liters!):0;
  if(!s.course)return Math.max(0,100-liters/classicCapacity*100);
  return s.course.dry?0:100*Math.max(1,RIVER-liters)/RIVER;
}

// A positive remainder is still playable: 0.49% in Villa Cuenca is 117.6 L.
export function riverLabel(pct:number):string {
  if(pct>0 && pct<1)return '<1%';
  return Math.max(0,Math.min(100,Math.round(pct)))+'%';
}

/** One shared extraction budget per simulation step. Callers choose ordering;
 * no source can mint water or debit more than the river contains. */
export function availableRiverWater(percent: number, capacity: number): number {
  return Math.max(0,Math.min(100,percent))*capacity/100;
}
export function takeRiverWater(remaining: number, requested: number): number {
  return Math.min(Math.max(0,remaining),Math.max(0,requested));
}
export function riverAfterStep(remaining: number, rechargePct: number, capacity: number): number {
  return Math.max(0,Math.min(100,remaining/capacity*100+Math.max(0,rechargePct)));
}
