import {useEffect,useRef} from 'react';
import {ConceptArt} from '../game/render/ConceptArt';
import {getHeroPose} from '../game/heroVisual';
import type {GameState} from '../game/types';
const art=new ConceptArt();
export function OperatorKit({state}:{state:GameState}){
 const ref=useRef<HTMLCanvasElement>(null),u=state.upgrades;
 useEffect(()=>{
  const c=ref.current!,ctx=c.getContext('2d')!;
  const draw=()=>{
   ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#f2dfb9';ctx.fillRect(0,0,240,210);
   ctx.fillStyle='#c8aa7e';ctx.beginPath();ctx.ellipse(120,183,66,9,0,0,7);ctx.fill();
   ctx.translate(120,182);ctx.scale(5.5,5.5);
   return art.heroPose(ctx,0,0,getHeroPose('front',false,0,u.harvest,state.carriedWater>0?1:0,true),state.onda?.equipped?1:undefined,u);
  };
  if(!draw()){const timer=setInterval(()=>{if(draw())clearInterval(timer)},100);return ()=>clearInterval(timer)}
 },[u,state.onda?.equipped,state.carriedWater]);
 return <canvas width="240" height="210" ref={ref} style={{width:'min(230px,18vw)',imageRendering:'pixelated'}}/>;
}
