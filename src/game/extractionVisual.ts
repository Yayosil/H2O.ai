export const PUMP_STROKE_SECONDS = .45;
export function manualStrokeFrame(remaining: number, duration=PUMP_STROKE_SECONDS): number {
  if (remaining <= 0) return 0;
  return Math.min(7, Math.floor(Math.max(0, 1 - remaining / Math.max(.001,duration)) * 8));
}
export function extractionPressure(health: number, flow: number): number {
  return (health > 0 ? Math.max(.15, Math.min(1, health / .25)) : 0) * Math.max(0, Math.min(1, flow / 10));
}
export function easeExtraction(current: number, target: number, dt: number): number {
  const next = target + (current - target) * Math.exp(-5 * Math.max(0, dt));
  return next < .001 ? 0 : next;
}

export function pumpStrokeDuration(interval: number): number {
  return Math.min(PUMP_STROKE_SECONDS, Math.max(.001, interval));
}
