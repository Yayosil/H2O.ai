import {gaitFrame} from './render/gait';
import type { ObstacleKind } from './types';
export type HeroDirection = 'front' | 'back' | 'left' | 'right';
export type HeroPose = { phase?:number; between?:number; actionTime?:number; atlas: string; row: number; col: number; mirror: boolean; kind: 'motion' | 'tool' | 'water'; empty?:boolean; equipment?:number; fill?:number };
export function directionFromDelta(dx:number,dy:number,fallback:HeroDirection):HeroDirection {
  if(Math.hypot(dx,dy)<.001)return fallback;
  return Math.abs(dy)>Math.abs(dx)*1.05 ? dy>0?'front':'back' : dx<0?'left':'right';
}
export function getHeroPose(direction:HeroDirection,walking:boolean,time:number,harvest=1,fill=0,showTool=false,
  tool?:{kind:ObstacleKind;level:number;life:number},water?:'scoop'|'pour',waterAge=0):HeroPose {
  const side=direction==='left'||direction==='right', suffix=side?'side':direction;
  const gait=walking?{...gaitFrame(time),between:(time*16)%1}:{col:0,phase:undefined,between:undefined};
  const mirror=direction==='left';
  if(tool){
    const row=tool.kind==='tall_grass'?0:tool.kind==='rock'?1:2;
    const actionTime=Math.max(0,Math.min(1,tool.life/.34));
    const col=actionTime<.12?0:actionTime<.46?1:actionTime<.74?2:3;
    if(side&&tool.level>=2&&col===2)return {atlas:'hero-advanced',row:0,col:row===2?(tool.level>=3?2:3):row,actionTime,mirror,kind:'tool'};
    return {atlas:'hero-tools-'+suffix,row,col,actionTime,mirror,kind:'tool'};
  }
  if(water||(harvest===1&&fill>0)){
    return {atlas:'hero-water-'+suffix,row:harvest===1?0:harvest<=3?1:2,
      col:water==='scoop'?0:water==='pour'?3:gait.col%2?2:1,
      phase:water?undefined:gait.phase,between:water?undefined:gait.between,
      actionTime:water?Math.max(0,Math.min(1,waterAge/.25)):undefined,
      mirror,kind:'water',empty:false,equipment:harvest};
  }
  if(fill>0||(harvest>=2&&showTool)){
    return {atlas:'hero-carry-'+(harvest<=2?'bucket':harvest===3?'double':'cart'),row:side?1:direction==='front'?0:2,
      ...gait,mirror,kind:'water',empty:fill<=.001,equipment:harvest,fill};
  }
  return {atlas:'hero-motion',row:side?1:direction==='front'?0:2,...gait,mirror,kind:'motion'};
}
export type Destination = {x:number;y:number;started:number;ended?:number};
export function updateDestination(prev:Destination|null,x:number|null,y:number|null,time:number):Destination|null {
  if(x!==null&&y!==null)return prev&&prev.x===x&&prev.y===y&&prev.ended===undefined?prev:{x,y,started:time};
  if(!prev)return null;
  const ended=prev.ended??time;
  return time-ended>.22?null:{...prev,ended};
}
