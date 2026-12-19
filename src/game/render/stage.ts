import {drawOnda} from '../ondaArt';
import {danceMotion} from '../stageMotion';
import {drawRaster} from './rasterSampling';
import type {GameState} from '../types';
import {heroCell} from './heroCell';

const atlases=new Map<string,HTMLImageElement>();
export function atlas(name:string){
  let a=atlases.get(name);
  if(!a){
    a=new Image();a.src=import.meta.env.BASE_URL+'entrada/sprites/'+name+'.png';
    atlases.set(name,a);
  }
  return a;
}

export function dance(ctx:CanvasRenderingContext2D,x:number,y:number,scale:number,
    ms:number,ondaTime?:number,kit?:GameState['upgrades']){
  const image=atlas('baile');
  if(!image.naturalWidth)return false;
  const {frame,dy,bend,sway}=danceMotion(ms);
  const col=frame%6,row=Math.floor(frame/6);
  const cell=kit&&(kit.boots||kit.gloves||kit.aura)?
    heroCell(image,{atlas:'baile',row,col,mirror:false,kind:'motion'},kit):undefined;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.translate(0,dy);
  ctx.transform(1+bend*.42,0,.018*sway,1-bend,0,0);
  ctx.translate(-90,-117);
  if(cell)drawRaster(ctx,cell,0,0,180,150);
  else drawRaster(ctx,image,col*180,row*150,180,150,0,0,180,150);
  if(ondaTime!==undefined)drawOnda(ctx,'baile',frame,false,ondaTime);
  ctx.restore();
  return true;
}
