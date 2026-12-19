import type { HaulerEntity } from './types';

/** Purely presentational: the delivery and return path are never delayed. */
const DELIVERY_DURATION = 0.30;
const RETURN_BLEND = 0.14;
const WALK_CYCLE = [0, 1, 2, 1] as const;

// Fast carriers travel farther in the same interval; limit visual catch-up.
function deliveryDuration(level: number): number {
  return level === 4 ? 0.24 : level === 5 ? 0.22 : level === 6 ? 0.20 : DELIVERY_DURATION;
}

function deliveryBlend(level: number): number {
  return level >= 4 && level <= 6 ? 0.10 : RETURN_BLEND;
}

export function markHaulerDelivery(h: HaulerEntity, level = 1): void {
  if (h.carriedLiters <= 0.1) return;
  h.deliveryVisual = { x: h.x, y: h.y, facing: h.facing, remaining: deliveryDuration(level) };
}

export function advanceHaulerDeliveryVisual(h: HaulerEntity, dt: number): void {
  if (!h.deliveryVisual) return;
  h.deliveryVisual.remaining -= dt;
  if (h.deliveryVisual.remaining <= 0) delete h.deliveryVisual;
}

export function hasHaulerArt(level: number): boolean {
  return Number.isInteger(level) && level >= 1 && level <= 6;
}

// Retain the classic jump cadence, now with distinct takeoff/apex/landing poses.
function jumpPhase(animTime: number): number {
  return (animTime * 8.5 / Math.PI) % 1;
}

export function getHaulerJumpLift(h: HaulerEntity, level: number, frame: number): number {
  if (level !== 6 || h.phase === 'scooping' || frame === 7 || frame === 3) return 0;
  return Math.sin(Math.PI * jumpPhase(h.animTime)) * 6;
}

/** Lv1, 4–5: 3x2 movement A/B, refill or pour. Lv2–3 and 6: 4x2. */
export function getHaulerVisual(h: HaulerEntity, level = 1, riverWet = true) {
  const walking = level === 2 || level === 3;
  const jumping = level === 6;
  const columns = walking || jumping ? 4 : 3;
  const marker = h.deliveryVisual;
  const returnBlend = deliveryBlend(level);
  if (marker && marker.remaining > returnBlend) {
    return { frame: columns * 2 - 1, x: marker.x, y: marker.y, facing: marker.facing };
  }
  const flight = jumping ? jumpPhase(h.animTime) : 0;
  const stride = jumping ? (flight < 0.22 ? 0 : flight < 0.78 ? 1 : 2) : walking
    ? WALK_CYCLE[Math.floor(h.animTime * (level === 3 ? 13 : 10)) % 4]
    : Math.floor(h.animTime * (level === 4 ? 12 : level === 5 ? 15 : 6)) % 2;
  // The wet intake art has a baked splash; use the dry crouch when the river is visually dry.
  const frame = h.phase === 'scooping' ? (!riverWet ? 0 : columns - 1)
    : (h.carriedLiters > 0.1 ? columns : 0) + stride;
  const t = marker ? 1 - Math.max(0, marker.remaining) / returnBlend : 1;
  const blend=t*t*(3-2*t);
  return {
    frame,
    x: marker ? marker.x + (h.x - marker.x) * blend : h.x,
    y: marker ? marker.y + (h.y - marker.y) * blend : h.y,
    facing: h.facing,
  };
}

// Several physical routes share the same intake. Fan them out along the bank
// as they approach; never feed these rendering offsets back into delivery logic.
export function riverQueue(workers:HaulerEntity[]){
  if(workers.length<2)return workers;
  return workers.map(h=>{
    const lane=Number(h.plotId.slice(5));
    const x=206+((lane%3)-1)*4;
    const dist=Math.hypot(h.x-x,h.y-(274+x-206));
    if(dist>=92)return h;
    const t=1-dist/92, weight=t*t*(3-2*t);
    // S1–5 approach from the north, S6–10 from the south.
    const slot=(lane-1)%5, side=lane<=5?-1:1;
    const bankX=side<0?(slot%2?202:218):(slot%2?209:193);
    const dx=bankX-x, dy=side*(8+slot*10)-(x-206);
    return {...h,x:h.x+dx*weight,y:h.y+dy*weight};
  }).sort((a,b)=>a.y-b.y);
}
