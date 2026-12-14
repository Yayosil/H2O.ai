import type { ObstacleKind } from './types';
export type HeroDirection = 'front' | 'back' | 'left' | 'right';
export type HeroPose = { atlas: string; row: number; col: number; mirror: boolean; kind: 'motion' | 'tool' | 'water'; empty?:boolean; equipment?:number; fill?:number };
export function directionFromDelta(dx:number,dy:number,fallback:HeroDirection):HeroDirection {
  if(Math.hypot(dx,dy)<.001)return fallback;
  return Math.abs(dy)>Math.abs(dx)*1.05 ? dy>0?'front':'back' : dx<0?'left':'right';
}
export function getHeroPose(direction:HeroDirection,walking:boolean,time:number,harvest=1,fill=0,showTool=false,
  tool?:{kind:ObstacleKind;level:number;life:number},water?:'scoop'|'pour'):HeroPose {
  const side=direction==='left'||direction==='right', suffix=side?'side':direction;
  const mirror=direction==='left';
  if(tool){
    const row=tool.kind==='tall_grass'?0:tool.kind==='rock'?1:2;
    const col=Math.min(3,Math.floor(tool.life/.34*4));
    if(side&&tool.level>=2&&col===2)return {atlas:'hero-advanced',row:0,col:row===2?(tool.level>=3?2:3):row,mirror,kind:'tool'};
    return {atlas:'hero-tools-'+suffix,row,col,mirror,kind:'tool'};
  }
  if(water||(harvest===1&&fill>0)){
    return {atlas:'hero-water-'+suffix,row:harvest===1?0:harvest<=3?1:2,
      col:water==='scoop'?0:water==='pour'?3:walking?1+Math.floor(time*7)%2:1,
      mirror,kind:'water',empty:false,equipment:harvest};
  }
  if(fill>0||(harvest>=2&&showTool)){
    return {atlas:'hero-carry-'+(harvest<=2?'bucket':harvest===3?'double':'cart'),row:side?1:direction==='front'?0:2,
      col:walking?(side&&harvest===2?[1,2,3,0][Math.floor(time*8)%4]:1+Math.floor(time*7)%3):0,mirror,kind:'water',empty:fill<=.001,equipment:harvest,fill};
  }
  return {atlas:'hero-motion',row:side?1:direction==='front'?0:2,col:walking?1+Math.floor(time*8)%3:0,mirror,kind:'motion'};
}
export type Destination = {x:number;y:number;started:number;ended?:number};
export function updateDestination(prev:Destination|null,x:number|null,y:number|null,time:number):Destination|null {
  if(x!==null&&y!==null)return prev&&prev.x===x&&prev.y===y&&prev.ended===undefined?prev:{x,y,started:time};
  if(!prev)return null;
  const ended=prev.ended??time;
  return time-ended>.22?null:{...prev,ended};
}
