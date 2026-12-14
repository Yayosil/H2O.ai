/** Presentation only. Each approved resident has idle, activity and dialogue poses. */
const PERIODS = {
  carmen: 6.5, bruno: 4.2, rosa: 5.1, sofia: 5.7,
  mateo: 7.2, lucas: 3.8, inspectora: 4.6,
} as const;

const DROUGHT_ROWS = ['bruno', 'carmen', 'inspectora', 'lucas', 'mateo', 'rosa', 'sofia'];

export function getVillagerVisual(id: string, time: number, talking: boolean, playerX: number, npcX: number, riverPct = 1, raining = false) {
  if (!Object.prototype.hasOwnProperty.call(PERIODS, id)) return null;
  const period = PERIODS[id as keyof typeof PERIODS];
  const clock = time + npcX * .017;
  const phase = ((clock % period) + period) % period / period;
  const talkPhase = ((clock % 2.4) + 2.4) % 2.4;
  const normalFrame = talking ? (talkPhase < 1.65 ? 2 : 0) : (phase >= .68 && phase < .88 ? 1 : 0);
  // Open palm to catch drops, check paperwork or hold the hat. Keep the feet planted.
  if (raining) {
    const gesture = id === 'mateo' || id === 'lucas' || id === 'inspectora' ? 1 : 2;
    const beat = talking ? talkPhase / 2.4 : phase;
    return {
      drought: null, atlas: 'npc-' + id + '-poses',
      frame: beat < .24 ? 0 : beat < .63 ? gesture : beat < .77 ? 0 : talking ? 2 : gesture,
      facingRight: talking ? playerX >= npcX : id !== 'bruno',
    };
  }
  const row = DROUGHT_ROWS.indexOf(id);
  // Reuse the environmental stages; periodic gestures are presentation only.
  const droughtFrame = riverPct < .25
    ? (talking || phase >= .55 ? 3 : phase >= .35 ? 2 : 0)
    : riverPct < .48
      ? (talking || phase >= .65 ? 2 : phase >= .35 ? 1 : 0)
      : (phase >= .62 || talking ? 1 : 0);
  return {
    drought: riverPct < .72 ? { row, frame: droughtFrame } : null,
    atlas: 'npc-' + id + '-poses',
    frame: normalFrame,
    facingRight: talking ? playerX >= npcX : id !== 'bruno',
  };
}
