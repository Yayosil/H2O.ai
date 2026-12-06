/** Narrative timing is derived from readable text, not a fixed scene duration. */
export const COMIC_CHARS_PER_SECOND = 36;
export const COMIC_READ_PAUSE = .65;
export interface ComicTypingLine { text: string; earliest: number }
export interface ComicTypingBeat extends ComicTypingLine { start: number; end: number }
export function comicTypingTimeline(lines: readonly ComicTypingLine[], essentialEnd = 0): ComicTypingBeat[] {
  const beats: ComicTypingBeat[] = [];
  for (const line of lines) {
    const previous = beats.at(-1);
    const duration = Array.from(line.text).length / COMIC_CHARS_PER_SECOND;
    const start = Math.max(line.earliest, previous ? previous.end + COMIC_READ_PAUSE : 0,
      beats.length === lines.length - 1 ? essentialEnd - duration : 0);
    beats.push({...line,start,end:start+duration});
  }
  return beats;
}
export function comicTypingState(beats: readonly ComicTypingBeat[], elapsed: number) {
  let index = -1;
  for (let i=0;i<beats.length;i++) if(elapsed>=beats[i].start) index=i;
  if(index<0) return {index, count:0, done:false};
  const beat=beats[index];
  const count=elapsed>=beat.end?Array.from(beat.text).length:Math.max(0,Math.floor((elapsed-beat.start)*COMIC_CHARS_PER_SECOND));
  return {index,count,done:index===beats.length-1&&elapsed>=beat.end};
}
