import {drawCrewPose} from '../render/crewAtlas';
import {dropReady,HZ,Lake,purging,remaining} from './economy';

// Positions are on the unscaled boat;
// each pair of shoes stands inside the planks, not on the gunwale.
export const berths={
  lucas:{x:1179,y:486,height:154},
  solis:{x:1304,y:467,height:154}
} as const;
export type Speaker=keyof typeof berths;
export function crewPose(s:Lake,time:number,speaker:Speaker|null,install:boolean,brief:boolean,quiet:boolean){
  if(!remaining(s))return {lucas:0,solis:0};
  const point=dropReady(s)&&s.tick-s.drop!.due<2*HZ;
  const lucas=install||point||speaker==='lucas'?2:purging(s)||(!quiet&&time%8>5)?1:0;
  const solis=brief||speaker==='solis'?2:!quiet&&time%10>6?1:0;
  return {lucas,solis};
}
export function crew(c:CanvasRenderingContext2D,sheet:HTMLImageElement,actor:Speaker,pose:number,t:number){
  const {x,y,height}=berths[actor];
  c.save();c.translate(x,y);
  c.beginPath();c.ellipse(0,-2,35,8,0,0,2*Math.PI);
  c.fillStyle='#45210988';c.fill();
  c.beginPath();c.ellipse(0,-1,24,4,0,0,2*Math.PI);
  c.fillStyle='#3216029a';c.fill();
  // Face the lever. Breathing pivots at the soles, not the head.
  c.scale(-1,1+Math.sin(3*t)*.004);
  drawCrewPose(c,sheet,actor,pose,height);
  c.restore();
}
