import type { HaulerEntity } from './types';

/** Purely presentational: the delivery and return path are never delayed. */
const DELIVERY_DURATION = 0.30;
const RETURN_BLEND = 0.14;
const WALK_CYCLE = [0, 1, 2, 1] as const;

// Fast carriers travel farther in the same interval; limit visual catch-up.
function deliveryDuration(level: number): number {
  return level === 4 ? 0.24 : level === 5 ? 0.22 : DELIVERY_DURATION;
}

function deliveryBlend(level: number): number {
  return level === 4 || level === 5 ? 0.10 : RETURN_BLEND;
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
  return Number.isInteger(level) && level >= 1 && level <= 5;
}

/** Lv1, 4–5: 3x2 movement A/B, refill or pour. Lv2–3: 4x2 A/passing/B, refill or pour. */
export function getHaulerVisual(h: HaulerEntity, level = 1) {
  const walking = level === 2 || level === 3;
  const marker = h.deliveryVisual;
  const returnBlend = deliveryBlend(level);
  if (marker && marker.remaining > returnBlend) {
    return { frame: walking ? 7 : 5, x: marker.x, y: marker.y, facing: marker.facing };
  }
  const stride = walking
    ? WALK_CYCLE[Math.floor(h.animTime * (level === 3 ? 13 : 10)) % 4]
    : Math.floor(h.animTime * (level === 4 ? 12 : level === 5 ? 15 : 6)) % 2;
  const columns = walking ? 4 : 3;
  const frame = h.phase === 'scooping' ? columns - 1 : (h.carriedLiters > 0.1 ? columns : 0) + stride;
  const blend = marker ? 1 - Math.max(0, marker.remaining) / returnBlend : 1;
  return {
    frame,
    x: marker ? marker.x + (h.x - marker.x) * blend : h.x,
    y: marker ? marker.y + (h.y - marker.y) * blend : h.y,
    facing: h.facing,
  };
}
