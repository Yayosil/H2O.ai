/** Presentation only. Each approved resident has idle, activity and dialogue poses. */
const PERIODS = {
  carmen: 6.5, bruno: 4.2, rosa: 5.1, sofia: 5.7,
  mateo: 7.2, lucas: 3.8, inspectora: 4.6,
} as const;

export function getVillagerVisual(id: string, time: number, talking: boolean, playerX: number, npcX: number) {
  if (!Object.prototype.hasOwnProperty.call(PERIODS, id)) return null;
  const period = PERIODS[id as keyof typeof PERIODS];
  const clock = time + npcX * .017;
  const phase = ((clock % period) + period) % period / period;
  const talkPhase = ((clock % 2.4) + 2.4) % 2.4;
  return {
    atlas: 'npc-' + id + '-poses',
    frame: talking ? (talkPhase < 1.65 ? 2 : 0) : (phase >= .68 && phase < .88 ? 1 : 0),
    facingRight: talking ? playerX >= npcX : id !== 'bruno',
  };
}
