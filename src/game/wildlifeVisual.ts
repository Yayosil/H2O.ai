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
