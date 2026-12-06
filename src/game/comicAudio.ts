/** Timed one-shot cues; independent of rendering and dialogue reveal. */
export type ComicPanelId = 'childhood' | 'rabbit_attack' | 'robot_death' | 'oath' | 'plan' | 'suit_shop' | 'launch';
export type ComicCue = 'river' | 'robot-beep' | 'whoosh' | 'kick' | 'splash' | 'explosion' | 'thunder' | 'tv' | 'idea' | 'register' | 'crayon' | 'bus' | 'bus-engine' | 'bus-brake' | 'bus-door' | 'footstep' | 'bucket' | 'villain' | 'fabric';
export const COMIC_CUES: Record<ComicPanelId, readonly (readonly [number, ComicCue])[]> = {
  childhood: [[.85,'river'],[4.5,'robot-beep']],
  rabbit_attack: [[3.55,'whoosh'],[4.15,'kick'],[5.4,'splash']],
  robot_death: [[4.3,'splash'],[4.65,'explosion']],
  oath: [[5,'thunder']],
  plan: [[1.15,'tv'],[5.2,'idea']],
  suit_shop: [[5,'register'],[5.35,'crayon']],
  launch: [[1,'bus'],[3.4,'bucket'],[5.2,'villain']],
};
export function comicCuesCrossed(panel: ComicPanelId, previous: number, current: number, pilot = false, road = false, transitions = false): ComicCue[] {
  const cues = transitions && panel === 'suit_shop' ? [[2.4,'fabric'],[4.2,'fabric'],[5,'register'],[5.35,'crayon']] as const : road && panel === 'launch' ? [[1.85,'bus-brake'],[2.65,'bus-door'],[3.55,'footstep'],[4,'footstep'],[4.2,'bucket'],[4.45,'footstep'],[4.85,'footstep'],[5.2,'footstep'],[5.55,'bus-door'],[9.7,'villain']] as const : pilot && panel === "robot_death" ? [[4.3,"splash"],[5.6,"explosion"]] as const : COMIC_CUES[panel];
  return cues.filter(([at])=>previous<at && at<=current).map(([,cue])=>cue);
}
