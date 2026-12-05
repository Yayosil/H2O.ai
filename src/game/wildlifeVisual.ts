import type {HeroPose} from './heroVisual';
export type LandSpecies='rabbit'|'deer';
export const PET_SPEECH='Te liberaré de esta pesadilla de agua';
export const PET_DURATION=3.1;
export function landAlive(species:LandSpecies,river:number,heat:number){
 return species==='rabbit'?river>=.45:river>=.65&&heat<85;
}
export function isShy(species:LandSpecies,index:number){return species==='rabbit'?index%2===1:index===0;}
export function petEligible(species:LandSpecies,index:number,river:number,heat:number,dist:number){
 return landAlive(species,river,heat)&&!isShy(species,index)&&dist>=5&&dist<=(species==='rabbit'?16:23);
}
export function petPose(species:LandSpecies,elapsed:number,dx:number,dy:number):HeroPose{
 const back=dy<-6&&Math.abs(dy)>Math.abs(dx);
 const col=elapsed<.25?0:elapsed<.65?1:elapsed<PET_DURATION-.45?2:3;
 return {atlas:'hero-pet',row:(species==='deer'?2:0)+(back?1:0),col,mirror:dx<0,kind:'motion'};
}
export function landFrame(species:LandSpecies,time:number,fleeing:boolean,petting:boolean){
 if(petting)return 5;
 if(species==='rabbit')return fleeing?2+Math.floor(time*9)%3:[0,1,2,3,4,0][Math.floor(time*2)%6];
 return fleeing?4:[0,1,2,3,0,3][Math.floor(time*2)%6];
}

export type MortalitySpecies='fish'|'rabbit'|'deer'|'duck'|'frog'|'gull';
const DEATH_THRESHOLDS:Record<MortalitySpecies,readonly number[]> = {
 fish:[.49,.46,.43,.4], rabbit:[.39,.36,.32,.28], deer:[.35,.29],
 duck:[.24,.20,.16], frog:[.39,.35,.31,.27], gull:[0],
};
export function isDroughtCasualty(species:MortalitySpecies,index:number,river:number,fallen=false){
 if(species==='gull')return fallen;
 const levels=DEATH_THRESHOLDS[species];
 return river<levels[index%levels.length];
}
export function droughtCorpsePose(species:MortalitySpecies,index:number,river:number,age:number,fallen=false){
 if(!isDroughtCasualty(species,index,river,fallen))return null;
 const bones=river<(.24-index%4*.025)&&age>=12+index%4*5;
 if(bones){
  return species==='fish'?{row:2,col:3}: {row:3,col:species==='rabbit'?0:species==='deer'?1:species==='frog'?3:2};
 }
 if(species==='fish')return {row:0,col:(river<.4?2:0)+index%2};
 if(species==='rabbit')return {row:1,col:index%2};
 if(species==='deer')return {row:1,col:2+index%2};
 return {row:2,col:species==='duck'?0:species==='gull'?1:2};
}
export function advanceCorpseAge(age:number,dead:boolean,dt:number){
 return dead?Math.min(120,age+Math.max(0,dt)):0;
}
