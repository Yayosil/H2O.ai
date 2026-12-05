import type { ProtesterEntity, PlotConfig } from './types';

const SIGN_CENTERS = [
  [[6.3,-24.5],[5.5,-24],[5.5,-23.5],[5.3,-25.2]],
  [[6.3,-24.8],[6.5,-24],[6,-23.7],[6,-25.7]],
  [[6.2,-26.2],[6,-25.2],[7,-22.2],[6.8,-27.3]],
  [[6.3,-26.3],[6.8,-25.3],[5.3,-22.3],[6.8,-28.2]],
] as const;
const FRONT_SIGNS = [
  [[7.7,-24.3],[5.7,-23.7],[7,-20.3],[7.7,-26]],
  [[7.7,-24.3],[5,-23.7],[7.3,-21],[7.3,-26]],
  [[7.7,-25],[5.3,-24.7],[7,-21],[7.3,-26]],
  [[8,-26],[5.3,-24.7],[8,-21],[6.3,-26.3]],
] as const;
export const ROCK_OPINION_THRESHOLD = -90;
export function isRockAttack(p:ProtesterEntity, opinion:number, target?:PlotConfig):boolean {
  return !!target && p.attacking && !p.retreating && opinion<=ROCK_OPINION_THRESHOLD;
}
export function getProtesterVisual(p: ProtesterEntity, time: number, builtPlots: readonly PlotConfig[], opinion=0) {
  const variant = ((p.id % 4) + 4) % 4;
  const target = builtPlots.length ? builtPlots[p.targetPlotIndex % builtPlots.length] : undefined;
  const targetX = p.retreating ? 662 : target ? target.stationX + ((p.id % 3) - 1) * 12 : p.x;
  const targetY = p.retreating ? 470 : target ? target.y + target.h + (p.attacking ? -8 : 12) : p.y;
  const dx=targetX-p.x,dy=targetY-p.y;
  const direction=Math.abs(dy)>Math.abs(dx)*1.05?(dy<0?'back':'front'):'side';
  const rate = p.retreating ? 11 : p.attacking ? 4 : 7;
  const step = ((Math.floor(time * rate + p.phase) % 2) + 2) % 2;
  const frame = (p.retreating ? 4 : p.attacking ? 2 : 0) + step;
  const rock=isRockAttack(p,opinion,target);
  const progress=Math.max(0,Math.min(1,1-p.attackTimer/1.1));
  const rockFrame=progress<.27?0:progress<.5?1:progress<.72?2:3;
  return {
    atlas:rock?'protester-rocks':direction==='side'?'protester-'+variant:'protester-'+direction,
    row:rock||direction!=='side'?variant:0,
    frame:rock?rockFrame:frame,
    columns:rock?4:6,
    facingRight: dx>=0,
    mirror:!rock&&direction==='side'&&dx<0,
    direction, rock, progress, target,
    sign:rock||frame>=4||direction==='back'?null:direction==='front'?FRONT_SIGNS[variant][frame]:SIGN_CENTERS[variant][frame],
    fallbackAtlas:'protester-'+variant, fallbackFrame:frame,
  };
}
/** Flight and impact follow the existing 1.1 second attack timer; no gameplay damage. */
export function getRockEffect(p:ProtesterEntity, builtPlots:readonly PlotConfig[], opinion:number){
  const pose=getProtesterVisual(p,0,builtPlots,opinion);
  if(!pose.rock||!pose.target||pose.progress<.5)return null;
  const tx=pose.target.stationX,ty=pose.target.y+pose.target.h-8;
  const t=Math.min(1,(pose.progress-.5)/.33);
  const x=p.x+7+(tx-p.x-7)*t;
  const y=p.y-21+(ty-p.y+21)*t-13*Math.sin(Math.PI*t);
  return {x,y,tx,ty,impact:t>=1,fade:Math.max(0,1-(pose.progress-.83)/.17)};
}
