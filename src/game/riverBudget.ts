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
