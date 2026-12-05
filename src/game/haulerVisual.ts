import type { HaulerEntity } from './types';

/** Purely presentational: the delivery and return path are never delayed. */
const DELIVERY_DURATION = 0.30;
const RETURN_BLEND = 0.14;
const WALK_CYCLE = [0, 1, 2, 1] as const;

export function markHaulerDelivery(h: HaulerEntity): void {
  if (h.carriedLiters <= 0.1) return;
  h.deliveryVisual = { x: h.x, y: h.y, facing: h.facing, remaining: DELIVERY_DURATION };
}

export function advanceHaulerDeliveryVisual(h: HaulerEntity, dt: number): void {
  if (!h.deliveryVisual) return;
  h.deliveryVisual.remaining -= dt;
  if (h.deliveryVisual.remaining <= 0) delete h.deliveryVisual;
}

export function hasHaulerArt(level: number): boolean {
  return level === 1 || level === 2 || level === 3;
}

/** Lv1: 3x2 crawl atlas. Lv2–3: 4x2 stride A/passing/stride B/scoop or pour. */
export function getHaulerVisual(h: HaulerEntity, level = 1) {
  const walking = level === 2 || level === 3;
  const marker = h.deliveryVisual;
  if (marker && marker.remaining > RETURN_BLEND) {
    return { frame: walking ? 7 : 5, x: marker.x, y: marker.y, facing: marker.facing };
  }
  const stride = walking
    ? WALK_CYCLE[Math.floor(h.animTime * (level === 3 ? 13 : 10)) % 4]
    : Math.floor(h.animTime * 6) % 2;
  const columns = walking ? 4 : 3;
  const frame = h.phase === 'scooping' ? columns - 1 : (h.carriedLiters > 0.1 ? columns : 0) + stride;
  const blend = marker ? 1 - Math.max(0, marker.remaining) / RETURN_BLEND : 1;
  return {
    frame,
    x: marker ? marker.x + (h.x - marker.x) * blend : h.x,
    y: marker ? marker.y + (h.y - marker.y) * blend : h.y,
    facing: h.facing,
  };
}
