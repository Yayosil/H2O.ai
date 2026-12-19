/** Limit Canvas work while keeping deadlines tied to elapsed time on all refresh rates. */
export type FrameLimit = 30 | 60;
export const normalizeFrameLimit = (value: unknown): FrameLimit => value === 30 ? 30 : 60;
let selectedLimit: FrameLimit = 60;
export function setFrameLimit(value: FrameLimit) { selectedLimit = normalizeFrameLimit(value); }

/** Hold the item up while the player reads. The last two cels fit INSIDE
 * the existing fade; skipping early never jumps forward into a lifted pose. */
export function rewardFrame(levelUp:boolean,elapsedMs:number,exitMs?:number){
  if(levelUp)return Math.min(23,Math.floor(elapsedMs/85));
  const raised=Math.min(9,Math.floor(elapsedMs/100));
  if(exitMs===undefined)return raised;
  if(raised<4)return Math.max(0,raised-1-Math.floor(exitMs/50));
  return exitMs<85?10:11;
}

export class FrameGate {
  private deadline = -Infinity;
  private previousLimit?: FrameLimit;

  ready(now: number, limit: FrameLimit): boolean {
    const interval = 1000 / limit;
    if (this.previousLimit !== limit) {
      this.previousLimit = limit;
      this.deadline = now;
    }
    // Allow sub-millisecond vsync jitter. Keep phase on 120/144/165 Hz monitors.
    if (now + 0.5 < this.deadline) return false;
    // Skip missed deadlines after a stall; never draw multiple frames to catch up.
    this.deadline += interval * Math.max(1, Math.floor((now - this.deadline) / interval) + 1);
    if (this.deadline <= now + 0.5) this.deadline += interval;
    return true;
  }
}

/** Each canvas has its own cadence. Cleanup cancels the outstanding browser callback. */
export function startFrameLoop(frame: FrameRequestCallback, getLimit = () => selectedLimit): () => void {
  const gate = new FrameGate();
  let id = 0, active = true;
  function tick(now: number) {
    if (!active) return;
    if (gate.ready(now, getLimit())) frame(now);
    if (active) id = window.requestAnimationFrame(tick);
  }
  id = window.requestAnimationFrame(tick);
  return () => { active = false; window.cancelAnimationFrame(id); };
}
