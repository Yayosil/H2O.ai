import { GameState, getActiveSolidRects, WORLD_H, WORLD_OBSTACLES, WORLD_W } from './types';

export function isBlocked(x: number, y: number, removedSet: Set<string>, plots: GameState['plots']): boolean {
  const r = 6;
  for (const rect of getActiveSolidRects(plots)) {
    if (
      x + r > rect.x &&
      x - r < rect.x + rect.w &&
      y + r > rect.y &&
      y - r < rect.y + rect.h
    ) {
      return true;
    }
  }
  for (const obs of WORLD_OBSTACLES) {
    if (obs.kind === 'tall_grass' || removedSet.has(obs.id)) continue;
    if (
      x + r > obs.x + 2 &&
      x - r < obs.x + obs.w - 2 &&
      y + r > obs.y + 2 &&
      y - r < obs.y + obs.h - 2
    ) {
      return true;
    }
  }
  return false;
}

export function moveWithSlide(
  av: { x: number; y: number },
  nx: number,
  ny: number,
  removedSet: Set<string>,
  plots: GameState['plots']
): void {
  const cx = Math.max(20, Math.min(WORLD_W - 20, nx));
  const cy = Math.max(22, Math.min(WORLD_H - 20, ny));
  if (!isBlocked(cx, av.y, removedSet, plots)) av.x = cx;
  if (!isBlocked(av.x, cy, removedSet, plots)) av.y = cy;
}

export function detectTallGrassOverlap(x: number, y: number, removedSet: Set<string>): boolean {
  for (const obs of WORLD_OBSTACLES) {
    if (obs.kind !== 'tall_grass' || removedSet.has(obs.id)) continue;
    if (
      x + 4 > obs.x &&
      x - 4 < obs.x + obs.w &&
      y + 4 > obs.y &&
      y - 4 < obs.y + obs.h
    ) {
      return true;
    }
  }
  return false;
}
