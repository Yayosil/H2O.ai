// Shared map artwork. The atlas faces right. Coordinates are absolute in
// the source, measured at the shoes (not the centre of the outstretched arm).
export const crewAtlas = 'npc-lucas-solis-hd';
const anchors = {
  lucas: { top: 0,   x: [271, 766, 1260], y: 493, height: 454 },
  solis: { top: 512, x: [272, 764, 1265], y: 997, height: 463 },
} as const;
export type CrewMember = keyof typeof anchors;

// Draw relative to the caller's foot position, direction and camera.
// Both scenes now downsample from the original art, never from each other.
export function drawCrewPose(ctx: CanvasRenderingContext2D, sheet: HTMLImageElement,
  actor: CrewMember, frame: number, height: number) {
  const a = anchors[actor], sx = frame * 512, scale = height / a.height;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sheet, sx, a.top, 512, 512,
    (sx - a.x[frame]) * scale, (a.top - a.y) * scale, 512 * scale, 512 * scale);
}
