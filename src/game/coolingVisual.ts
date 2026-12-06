import { coolingScale } from './npcScale';
/** Pure presentation: four poses per cooling level, with air emitted from the
 * visible mouth or fan. Coordinates are relative to the anchored feet in
 * world units, in the right-facing source atlas. */
type Vent = readonly [x: number, y: number];
export type CoolingPose = { atlas: string; row: number; frame: number; vents: readonly Vent[]; electric: boolean };
const RATES = [1.2, 1.6, 2, 2.5, .8, .65] as const;
const VENTS: readonly (readonly (readonly Vent[])[])[] = [
  [[], [], [[8, -15]], []],
  [[], [], [[9, -14]], []],
  [[], [], [[14, -18]], [[14, -7]]],
  [[], [[11, -10]], [[13, -17], [8, -10]], [[8, -11]]],
  [[[6, -11]], [[6, -14]], [[7, -16]], [[7, -16]]],
  [[[7, -11]], [[8, -15]], [[8, -15]], [[8, -15]]],
];

export function getCoolingVisual(level: number, time: number, plotIndex: number): CoolingPose | null {
  if (!Number.isInteger(level) || level < 1 || level > 6) return null;
  const phase = time * RATES[level - 1] + plotIndex * .173;
  const frame = Math.floor((phase - Math.floor(phase)) * 4);
  const first = 2 * Math.floor((level - 1) / 2) + 1;
  return {
    atlas: 'cooling-lv' + first + '-' + (first + 1),
    row: (level - 1) % 2, frame, vents: VENTS[level - 1][frame], electric: level >= 5,
  };
}

/** Short pixel streams point toward the installation, independent of simulation. */
export function drawCoolingAir(ctx: CanvasRenderingContext2D, pose: CoolingPose, x: number, baseY: number, time: number, plotIndex: number): void {
  if (!pose.vents.length) return;
  const wave = Math.floor(time * (pose.electric ? 18 : 14) + plotIndex) % 4;
  ctx.save();
  const alpha = ctx.globalAlpha;
  ctx.fillStyle = '#b4edf4';
  for (const [vx, vy] of pose.vents) {
    const ratio = coolingScale(pose.atlas, pose.row) * 3;
    const ox = Math.round(x - vx * ratio), oy = Math.round(baseY + vy * ratio);
    ctx.globalAlpha = alpha * .85;
    ctx.fillRect(ox - 2 - wave, oy, 2, 1);
    ctx.globalAlpha = alpha * .55;
    ctx.fillRect(ox - 6 - wave, oy + 1, 2, 1);
    if (pose.electric) ctx.fillRect(ox - 4 - (wave + 2) % 4, oy - 2, 3, 1);
  }
  ctx.restore();
}
