import type { ProtesterEntity, PlotConfig } from './types';

const SIGN_CENTERS = [
  [[6.3,-24.5],[5.5,-24],[5.5,-23.5],[5.3,-25.2]],
  [[6.3,-24.8],[6.5,-24],[6,-23.7],[6,-25.7]],
  [[6.2,-26.2],[6,-25.2],[7,-22.2],[6.8,-27.3]],
  [[6.3,-26.3],[6.8,-25.3],[5.3,-22.3],[6.8,-28.2]],
] as const;

/** Only visual state; match App's destination and priority without modifying it. */
export function getProtesterVisual(p: ProtesterEntity, time: number, builtPlots: readonly PlotConfig[]) {
  const variant = ((p.id % 4) + 4) % 4;
  const target = builtPlots.length ? builtPlots[p.targetPlotIndex % builtPlots.length] : undefined;
  const targetX = p.retreating ? 662 : target ? target.stationX + ((p.id % 3) - 1) * 12 : p.x;
  const rate = p.retreating ? 11 : p.attacking ? 4 : 7;
  const step = ((Math.floor(time * rate + p.phase) % 2) + 2) % 2;
  const frame = (p.retreating ? 4 : p.attacking ? 2 : 0) + step;
  return {
    atlas: 'protester-' + variant,
    frame,
    facingRight: targetX >= p.x,
    sign: frame < 4 ? SIGN_CENTERS[variant][frame] : null,
  };
}
