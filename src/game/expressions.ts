import type { Topic } from './phone';

const columns = ['happy', 'worried', 'shocked', 'skeptical'] as const;
export type Mood = 'neutral' | typeof columns[number];
const sheets = [
  ['cast', 'lucas', 'inspectora', 'hero', 'carmen'],
  ['town', 'bruno', 'rosa', 'sofia', 'mateo'],
];

// Same 128px cells for both Canvas and React. Inset avoids sampling the neighbouring tile.
export function portraitCell(id: string, mood: Mood) {
  if (mood === 'neutral') return;
  const speaker = id === 'solis' ? 'inspectora' : id;
  for (const sheet of sheets) {
    const row = sheet.indexOf(speaker) - 1;
    if (row >= 0) return { name: 'expressions-' + sheet[0], x: columns.indexOf(mood)*128+2, y: row*128+2, size: 124 };
  }
}

const calls: Record<Topic, Mood> = {
  code:'neutral', fans:'skeptical', dual:'happy', haulers:'skeptical',
  rain:'shocked', heat:'worried', speed:'happy', cart:'skeptical',
  final:'worried', meltdown:'worried', escape:'worried', arrival:'worried',
  campaign:'skeptical', tears:'neutral', pots:'skeptical', subsidy:'happy', ready:'skeptical',
  empty:'shocked', power:'happy', opinion:'worried', outCampaign:'happy', outGreenwash:'neutral', outTears:'worried', outSubsidy:'happy',
};
export function callMood(topic: Topic, page: number): Mood {
  if (topic === 'escape' && page === 1) return 'happy';
  if (topic === 'escape' && page === 2) return 'shocked';
  return calls[topic];
}
export const firstJobMoods: Mood[] = ['skeptical','neutral','happy','skeptical'];
// Each pair belongs to the visitor and the protagonist, in that order.
export const visitMoods: [Mood, Mood][] = [
  ['happy','happy'], ['neutral','skeptical'], ['neutral','happy'], ['happy','happy'],
  ['worried','skeptical'], ['skeptical','worried'], ['shocked','skeptical'],
  ['worried','worried'], ['neutral','skeptical'], ['skeptical','worried'],
];

export function upgradeMood(id: string, level: number): Mood {
  if (id === 'harvest' && level === 5) return 'worried';
  if (id === 'gloves' || id === 'pickaxe' || id === 'scythe' || (id === 'harvest' && level === 4)) return 'skeptical';
  return 'happy';
}

export const villageMoods = {
  709:'skeptical', 710:'skeptical', 711:'skeptical', 712:'worried', 713:'worried', 714:'happy',
  715:'neutral', 716:'happy', 717:'worried', 718:'worried', 719:'skeptical', 720:'worried', 721:'skeptical', 722:'happy',
  723:'skeptical', 724:'shocked', 725:'shocked', 726:'skeptical', 727:'worried', 728:'worried', 729:'happy', 730:'skeptical',
  731:'neutral', 732:'skeptical', 733:'happy', 734:'skeptical', 735:'happy', 736:'neutral', 737:'happy', 738:'skeptical',
  739:'neutral', 740:'shocked', 741:'skeptical', 742:'worried', 743:'happy',
  744:'skeptical', 745:'shocked', 746:'worried', 747:'happy',
  748:'skeptical', 749:'skeptical', 750:'worried', 751:'happy',
  752:'skeptical', 753:'shocked', 754:'worried', 755:'skeptical', 756:'worried', 757:'happy',
} as const;

export const rainMoods = {
  carmen:'happy', bruno:'happy', rosa:'shocked', sofia:'happy',
  mateo:'happy', lucas:'skeptical', inspectora:'skeptical', paco:'happy',
} as const;
export const rainyVisitMoods: [Mood, Mood][] = [
  ['worried','happy'], ['neutral','skeptical'], ['neutral','shocked'], ['happy','worried'],
  ['shocked','skeptical'], ['happy','skeptical'], ['neutral','happy'], ['worried','worried'],
  ['neutral','happy'], ['worried','skeptical'],
];
