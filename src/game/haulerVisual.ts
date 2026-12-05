import type { HaulerEntity } from './types';

/** Purely presentational: the delivery and return path are never delayed. */
const DELIVERY_DURATION = 0.30;
const RETURN_BLEND = 0.14;

export function markHaulerDelivery(h: HaulerEntity): void {
  if (h.carriedLiters <= 0.1) return;
  h.deliveryVisual = { x: h.x, y: h.y, facing: h.facing, remaining: DELIVERY_DURATION };
}

export function advanceHaulerDeliveryVisual(h: HaulerEntity, dt: number): void {
  if (!h.deliveryVisual) return;
  h.deliveryVisual.remaining -= dt;
  if (h.deliveryVisual.remaining <= 0) delete h.deliveryVisual;
}

/** Atlas order: empty crawl A/B, scoop, loaded crawl A/B, pour. */
export function getHaulerVisual(h: HaulerEntity) {
  const marker = h.deliveryVisual;
  if (marker && marker.remaining > RETURN_BLEND) {
    return { frame: 5, x: marker.x, y: marker.y, facing: marker.facing };
  }
  const stride = Math.floor(h.animTime * 6) % 2;
  const frame = h.phase === 'scooping' ? 2 : (h.carriedLiters > 0.1 ? 3 : 0) + stride;
  const blend = marker ? 1 - Math.max(0, marker.remaining) / RETURN_BLEND : 1;
  return {
    frame,
    x: marker ? marker.x + (h.x - marker.x) * blend : h.x,
    y: marker ? marker.y + (h.y - marker.y) * blend : h.y,
    facing: h.facing,
  };
}
