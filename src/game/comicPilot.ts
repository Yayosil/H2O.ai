import type { ComicPanelId } from './comicAudio';

export interface ComicPilotAssets {
  background: HTMLImageElement;
  actors: HTMLImageElement;
  oath: HTMLImageElement;
}
export function loadComicPilotAssets(): ComicPilotAssets {
  const load=(name:string)=>{
    const image=new Image();
    image.src=import.meta.env.BASE_URL+'art/intro/'+name+'.png';
    return image;
  };
  return {background:load('childhood-bg'),actors:load('childhood-actors'),oath:load('oath-corrected')};
}
export function childhoodPose(elapsed:number){
  const phase=elapsed%3.2;
  return {kid:phase<1.2?0:phase<1.7?1:phase<2.3?2:3,
    robot: phase<.6?0:phase<2.6?1+Math.floor(elapsed*6)%2:3,
    robotX: 188+Math.round(9*Math.sin(elapsed*1.7))};
}
const ready=(image:HTMLImageElement,w:number,h:number)=>image.complete&&image.naturalWidth===w&&image.naturalHeight===h;

/** Experimental 320x180 layer compositor; legacy scene remains fallback and default. */
export function renderComicPilot(ctx:CanvasRenderingContext2D,panel:ComicPanelId,elapsed:number,assets:ComicPilotAssets):boolean{
  if(panel==='childhood'){
    if(!ready(assets.background,320,180)||!ready(assets.actors,400,200))return false;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(assets.background,0,0,320,180);
    // Small drifting specular glints only in the open river region.
    for(let i=0;i<8;i++){
      const x=70+((i*31+Math.floor(elapsed*9))%222),y=93+(i*7)%14;
      ctx.globalAlpha=.18+.35*Math.max(0,Math.sin(elapsed*3+i));
      ctx.fillStyle='#d2ffff';ctx.fillRect(x,y,2+i%3,1);
    }
    ctx.globalAlpha=1;
    const p=childhoodPose(elapsed);
    ctx.fillStyle='rgba(25,35,22,.26)';
    ctx.fillRect(48,155,36,2);ctx.fillRect(p.robotX-12,154,24,2);
    ctx.drawImage(assets.actors,p.kid*100,0,100,100,12,60,100,100);
    ctx.drawImage(assets.actors,p.robot*100,100,100,100,p.robotX-50,59,100,100);
  }else if(panel==='oath'){
    if(!ready(assets.oath,320,180))return false;
    ctx.imageSmoothingEnabled=false;ctx.drawImage(assets.oath,0,0,320,180);
    // Single subdued lightning flash at the narrative beat; no repetitive strobing.
    if(elapsed>=5&&elapsed<5.18){
      ctx.fillStyle='rgba(210,230,255,.18)';ctx.fillRect(0,0,320,180);
    }
  }else return false;
  if(elapsed<.45){ctx.fillStyle='rgba(5,8,15,'+(1-elapsed/.45)+')';ctx.fillRect(0,0,320,180);}
  return true;
}
