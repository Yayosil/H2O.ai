import type { BulletinTone } from './newsBulletins';
export const HUD_ICONS = ['water','coin','river','happy','hands','machete','pick','axe','bucket','angry','cart'] as const;
export function hudIconPath(kind: string): string | undefined {
  return (HUD_ICONS as readonly string[]).includes(kind) ? 'art/reboot/hud-'+kind+'.png' : undefined;
}
export function broadcastFrame(tone: BulletinTone, tick: number): string {
  if(tone==='farandula') return Math.floor(Math.max(0,tick)*2)%2===0?'tv-celebrity':'tv-celebrity-alt';
  if(tone==='alerta') return Math.floor(Math.max(0,tick)*2)%2===0?'tv-alert':'tv-alert-alt';
  return Math.floor(Math.max(0,tick)*2.5)%2===0?'tv-anchor':'tv-anchor-talk';
}

export function broadcastCandidates(tone: BulletinTone,tick: number): string[] {
  const preferred=broadcastFrame(tone,tick);
  const first=broadcastFrame(tone,0);
  const second=broadcastFrame(tone,.55);
  return [preferred,preferred===first?second:first];
}
