// World scale calibrated against the approved hero (about 29 visible world units).
// Fixed per atlas/level, never per animation frame: retain natural posture changes.
export const residentScale = (drought: boolean) => drought ? 27 / 76 : 27 / 72;
export const haulerScale = (level: number) => [0.38, 0.35, 0.35, 0.38, 0.40, 0.40][level - 1] ?? 1 / 3;
export const coolingScale = (atlas: string, row: number) => {
  const first = Number(atlas.match(/lv(\d+)/)?.[1] ?? 1);
  return [27 / 71, 27 / 70, 27 / 65, 27 / 65, 27 / 69, 27 / 69][first + row - 1] ?? 1 / 3;
};
export const protesterScale = (rock: boolean) => rock ? 0.39 : 0.38;
export function npcRect(w: number, h: number, scale: number, anchor = h - 3, lift = 0): [number, number, number, number] {
  return [-w * scale / 2, -anchor * scale - lift, w * scale, h * scale];
}
