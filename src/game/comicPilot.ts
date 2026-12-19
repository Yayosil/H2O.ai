import { drawComicCell, drawComicImage } from './render/cinematicRaster';
import { drawIsolatedRaster, snapArtCoordinate, visualPolish } from './render/rasterSampling';
import type { ComicPanelId } from './comicAudio';

export interface ComicPilotAssets {
  background: HTMLImageElement;
  actors: HTMLImageElement;
  expandedChildhood?: HTMLImageElement;
  oath: HTMLImageElement;
  oathBackground?: HTMLImageElement;
  oathActors?: HTMLImageElement;
  expandedOath?: HTMLImageElement;
  incident?: HTMLImageElement;
  expandedIncident?: HTMLImageElement;
  rabbitMotion?: HTMLImageElement;
  busDescent?: HTMLImageElement;
  explosion?: HTMLImageElement;
  plan?: HTMLImageElement;
  shop?: HTMLImageElement;
  launch?: HTMLImageElement;
  adult?: HTMLImageElement;
  expandedAdult?: HTMLImageElement;
  bus?: HTMLImageElement;
  arrivalIdle?: HTMLImageElement;
  canonicalHero?: HTMLImageElement;
  roadArrival?: HTMLImageElement;
  transitionActors?: HTMLImageElement;
  expandedTransition?: HTMLImageElement;
  expandedWalk?: HTMLImageElement;
}
let cachedAssets:ComicPilotAssets|undefined;
/** Opt-in comparison: preserve logical scene geometry while retaining source pixels. */
export function cinematicOptions(search:string){
  const q=new URLSearchParams(search);
  const pilot=q.get('intro')!=='clasico';
  return {pilot,canonical:pilot&&q.get('protagonista')!=='clasico',road:pilot&&q.get('llegada')!=='clasica'};
}
const cinematicConfig=cinematicOptions(import.meta.env?.MODE==='demo'||typeof window==='undefined'?'':window.location.search);
export const cinematicPilot=cinematicConfig.pilot;
export const cinematicDetail=cinematicConfig.canonical;
export const CINEMATIC_PIXEL_SCALE = visualPolish ? 1 : 3;
export const roadArrivalPilot = cinematicConfig.road;
export const ROAD_BUS = { width:135, height:67, top:89, stopX:73, stopAt:2.4, departAt:6.25, exitAt:9.65 } as const;
export const ROAD_HERO_SCALE=.65;

function load(name: string) {
  const image = new Image();
  image.src = import.meta.env.BASE_URL+'art/intro/'+name+'.png';
  return image;
}
let opening: Pick<ComicPilotAssets,'background'|'actors'|'expandedChildhood'>;
/** Only warm the first shot on the menu. Resuming a save needs no other panels. */
export function loadComicOpening() {
  return opening ??= {
    background:load('childhood-bg'), actors:load('childhood-actors'),
    expandedChildhood:load('childhood-actors-expanded')
  };
}

export function loadComicPilotAssets(): ComicPilotAssets {
  if(cachedAssets)return cachedAssets;
  const canonicalHero = cinematicDetail ? new Image() : undefined;
  if(canonicalHero) canonicalHero.src=import.meta.env.BASE_URL+'art/reboot/hero-motion.png';
  return cachedAssets={canonicalHero,expandedWalk:cinematicDetail?load('hero-walk-expanded'):undefined,expandedTransition:cinematicDetail?load('transition-actors-expanded'):undefined,transitionActors:cinematicDetail?load("transition-actors"):undefined,roadArrival:roadArrivalPilot?load('launch-road-bg'):undefined,...loadComicOpening(),oath:load('oath-corrected'),oathBackground:load('oath-bg'),oathActors:load('oath-actors'),expandedOath:load('oath-actors-expanded'),incident:load('incident-actors'),expandedIncident:load('incident-actors-expanded'),rabbitMotion:load('rabbit-motion'),busDescent:cinematicDetail?load('bus-descent'):undefined,explosion:load('robot-explosion'),plan:load('plan-bg'),shop:load('shop-bg'),launch:load('launch-bg'),adult:load('adult-actors'),expandedAdult:load('adult-actors-expanded'),bus:load('rural-bus'),arrivalIdle:load('arrival-idle')};
}
export function childhoodPose(elapsed:number){
  const phase=elapsed%3.2;
  return {kid:phase<1.2?0:phase<1.7?1:phase<2.3?2:3,
    robot: phase<.6?0:phase<2.6?1+Math.floor(elapsed*6)%2:3,
    robotX: 188+9*Math.sin(elapsed*1.7)};
}
/** Eight distinct poses, retaining the four approved keyframes and scene timing. */
export function expandedChildhoodPose(elapsed:number){
  const phase=elapsed%3.2;
  const kid=phase<.65?0:phase<1.2?1:phase<1.45?2:phase<1.7?3:phase<2?4:phase<2.3?5:phase<2.75?6:7;
  const robot=phase<.3?0:phase<.6?1:phase<2.6?2+Math.floor((phase-.6)*12)%4:phase<2.9?6:7;
  return {kid,robot,robotX:childhoodPose(elapsed).robotX};
}
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
/** Grounded crouch, push-off, extension and landing from the original rabbit atlas. */
export function rabbitRunPose(elapsed:number,period:number,height:number){
  const phase=(Math.max(0,elapsed)%period)/period;
  const frame=phase<.15||phase>=.85?0:phase<.35?1:phase<.65?2:3;
  const airborne=clamp01((phase-.15)/.70);
  return {frame,lift:height*Math.sin(Math.PI*airborne)};
}
/** Positions and sprite state tied to the existing sound cues, not frame rate. */
export function incidentPose(t:number){
  const leap=clamp01((t-3.55)/.60);
  const flight=clamp01((t-4.15)/1.25);
  const leaving=t>=4.95;
  const running=t<3.55||leaving;
  const run=leaving?rabbitRunPose(t-4.95,.24,5):rabbitRunPose(t,3.55/6,3);
  return {
    kid:t<3.55?0:t<4.15?0:t<5.4?1:2,
    rabbit:running?run.frame:t<3.85?1:t<4.35?2:3,
    rabbitX:leaving?168-(t-4.95)*43:t<3.55?105+42*t/3.55:147+21*leap,
    rabbitY:running?154-run.lift:154-24*(t<=4.15?Math.sin(leap*Math.PI/2):1-clamp01((t-4.15)/.8)),
    rabbitVisible:t<9,
    robotX:188+flight*91,
    robotY:154-38*Math.sin(flight*Math.PI)-32*flight,
    robot:t<4.15?0:1,
    robotVisible:t<5.4,
  };
}
export function robotDeathPose(t:number){
  return {robot:t<4.3?0:t<5.7?2:3,kid:t<4.3?1:3,
    splash:t>=4.3&&t<4.9,boom:t>=5.6&&t<6.18,
    smoke:t>=5.6&&t<9.8};
}
/** Intermediate poses preserve the original trajectory, impact and water contact. */
export function expandedIncidentPose(t:number){
  const p=incidentPose(t);
  const leaving=t>=4.95;
  const running=t<3.55||leaving;
  const period=leaving?.24:3.55/6;
  const phase=((leaving?t-4.95:t)%period)/period;
  const rabbit=running?(phase<.15?0:phase<.28?1:phase<.45?2:phase<.65?3:phase<.85?6:7):t<3.7?2:t<3.85?3:t<4.35?4:t<4.65?5:t<4.82?6:7;
  return {...p,rabbit,kid:t<3.55?Math.floor(t*2)%2:t<4.15?1:t<4.45?2:t<5.4?3:t<5.8?4:5,
    robot:t<4.15?(Math.floor(t*3)%2):t<4.45?2:3};
}
/** Dedicated locomotion and attack atlas: the kick is never part of a repeating gait. */
export function rabbitMotionFrame(t:number):number {
  if(t>=3.55&&t<4.95) return t<3.85?2:t<4.15?8:t<4.35?9:t<4.65?3:5;
  const leaving=t>=4.95, period=leaving?.24:3.55/6;
  const phase=(Math.max(0,leaving?t-4.95:t)%period)/period;
  return Math.min(7,Math.floor(phase*8));
}
export function expandedRobotDeathPose(t:number){
  const p=robotDeathPose(t);
  return {...p,kid:t<4.3?2+Math.floor(t*3)%2:t<5.2?4:t<5.7?5:6+Math.floor((t-5.7)*3)%2,
    robot:t<4.3?Math.floor(t*4)%2:t<5.7?4+Math.floor((t-4.3)*6)%2:6+Math.floor((t-5.7)*2)%2};
}
/** The existing sound starts with a 0.95-second shutdown chime. */
export const ROBOT_EXPLOSION_BEAT=6.55;
const EXPLOSION_STARTS=[5.6,6.55,6.64,6.78,6.98,7.22,7.52,7.88,8.28,8.70,9.10,9.50] as const;
export function robotExplosionPose(t:number){
  if(t<EXPLOSION_STARTS[0]||t>=9.8)return null;
  let frame=0;
  while(frame+1<EXPLOSION_STARTS.length&&t>=EXPLOSION_STARTS[frame+1])frame++;
  const start=EXPLOSION_STARTS[frame],end=EXPLOSION_STARTS[frame+1]??9.8;
  const progress=clamp01((t-start)/(end-start));
  return {frame,progress,alpha:frame===11?1-progress:1,
    shake:Math.max(0,1-(t-ROBOT_EXPLOSION_BEAT)/.36)*(t>=ROBOT_EXPLOSION_BEAT?1:0)};
}
/** Warm reflected light peaks on the explosion, then fades with the embers. */
export function robotExplosionLight(t:number){
  const age=t-ROBOT_EXPLOSION_BEAT;
  if(age<0||age>=1.8)return 0;
  return Math.pow(1-age/1.8,1.8);
}
function drawRobotExplosion(ctx:CanvasRenderingContext2D,atlas:HTMLImageElement,t:number){
  const p=robotExplosionPose(t);
  if(!p)return;
  // All cells use the same river-surface anchor, with room for the cloud to extend left.
  const widths=[38,54,94,142,170,176,180,178,166,146,118,90];
  const heights=[20,38,68,116,126,132,136,136,134,132,126,120];
  const next=Math.min(11,p.frame+1);
  const w=widths[p.frame]+(widths[next]-widths[p.frame])*p.progress*.35;
  const h=heights[p.frame]+(heights[next]-heights[p.frame])*p.progress*.35;
  const center=276-Math.min(24,Math.max(0,t-6.55)*20);
  ctx.save();
  ctx.globalAlpha=p.alpha;
  drawIsolatedRaster(ctx,atlas,(p.frame%4)*192,Math.floor(p.frame/4)*144,192,144,center-w/2,123-h,w,h);
  ctx.restore();
}
/** Final chapters: one-shot narrative beats, then stable idle poses. */
export function adultComicPose(t:number){
  return {
    plan:t<1.15?0:t<5.2?1:t<6.7?2:3,
    shop:t<5?0:t<6.1?2:t<11.2?1:3,
    tailor:t<5?0:1,
    busX: t<1?110-Math.round(t*95):t<2.4?15:15-Math.round(Math.min(2.2,t-2.4)*80),
    busVisible:t<4.6,
    heroVisible:t>=2.4,
    heroX:Math.round(112+Math.min(44,Math.max(0,t-2.4)*16)),
    heroWalking:t>=2.4&&t<5.24,
  };
}
/** Approved chapter-six action beats; final pose returns to the playable atlas. */
export function suitTransitionFrame(t:number):number {
  return t<2.4?0:t<4.2?1:t<6.3?2:3;
}
export function descentTransitionFrame(t:number):number {
  return t<3.45?0:t<3.75?1:t<4.05?2:3;
}
export function expandedSuitFrame(t:number):number {
  return t<1.2?0:t<2.4?1:t<3.3?2:t<4.2?3:t<5.05?4:t<5.8?5:t<6.05?6:t<6.3?7:8;
}
export function expandedDescentFrame(t:number):number {
  return t<3.325?0:t<3.45?1:t<3.6?2:t<3.75?3:t<3.9?4:t<4.05?5:t<4.1?6:7;
}
function drawTransitionActor(ctx:CanvasRenderingContext2D,assets:ComicPilotAssets,row:number,col:number,x:number,feet:number,scale:number):boolean {
  const expanded=assets.expandedTransition;
  const useExpanded=!!expanded&&ready(expanded,1440,300);
  const a=useExpanded?expanded:assets.transitionActors;
  if(!a||(!useExpanded&&!ready(a,720,300)))return false;
  drawComicCell(ctx,a,col*180,row*150,180,150,x-90*scale,feet-117*scale,180*scale,150*scale);
  return true;
}
/** One continuous left-to-right route, stop, exit onto near-side sidewalk. */
export function roadArrivalPose(t:number){
  const b=ROAD_BUS;
  const inPhase=clamp01(t/b.stopAt);
  const outPhase=clamp01((t-b.departAt)/(b.exitAt-b.departAt));
  const busX=t<b.stopAt ? -b.width+(b.stopX+b.width)*(1-(1-inPhase)**2) :
    t<b.departAt ? b.stopX : b.stopX+(321-b.stopX)*outPhase**2;
  const speed=t<b.stopAt?2*(b.stopX+b.width)*(1-inPhase)/b.stopAt:
    t>=b.departAt&&t<b.exitAt?2*(321-b.stopX)*outPhase/(b.exitAt-b.departAt):0;
  const smooth=(x:number)=>x*x*(3-2*x);
  const door= smooth(clamp01((t-2.65)/.45))*(1-smooth(clamp01((t-5.55)/.45)));
  // Door center in the mirrored sprite; first step towards camera, then turn along the curb.
  const step=clamp01((t-3.2)/.8);
  const walk=clamp01((t-4.15)/1.15);
  return {busX, busVisible:t<b.exitAt, moving:speed>0,
    speed, door, doorOpen:door>0, heroVisible:t>=3.2,
    heroX:126+(ARRIVAL_X-126)*walk,
    heroFeet:145+21*smooth(step),
    heroFront:t<4.15, heroWalking:t>=3.2&&t<4 || t>=4.15&&t<5.3,
    heroAnimTime:t<4.15?t-3.2:t-4.15,
    disembark:step, wheelAngle:(busX+b.width)/8};
}
/** A single staged descent; coordinates are tied to the stopped bus doorway. */
export function busDescentPose(t:number) {
  const starts=[3.2,3.34,3.48,3.62,3.76,3.9,4.04,4.12];
  const feet=[143,146,150,154,160,166,166,166];
  const x=[126,126,127,128,129,129,128,126];
  const scales=[.48,.50,.53,.56,.60,.65,.65,.65];
  let frame=0;
  while(frame<7&&t>=starts[frame+1])frame++;
  return {frame,x:x[frame],feet:feet[frame],scale:scales[frame],inside:frame<2};
}
export function hasRoadArrival(assets:ComicPilotAssets):boolean {
  return !!assets.roadArrival&&ready(assets.roadArrival,640,360)&&!!assets.bus&&ready(assets.bus,150,74);
}
export function drawArrivalBackground(ctx:CanvasRenderingContext2D,assets:ComicPilotAssets):void{
  const bg=hasRoadArrival(assets)?assets.roadArrival:assets.launch;
  if(bg)drawComicImage(ctx,bg,0,0,320,180);
}
function drawRoadBus(ctx:CanvasRenderingContext2D,bus:HTMLImageElement,t:number,p:ReturnType<typeof roadArrivalPose>){
  if(!p.busVisible)return;
  const b=ROAD_BUS;
  // Dust trails behind the vehicle, never over the pedestrian path.
  if(p.moving){
    ctx.save();ctx.globalAlpha=.27*clamp01(p.speed/85);
    for(let i=0;i<6;i++){const k=(t*2+i*.19)%1;ctx.fillStyle=i%2?'#c9ab7a':'#a98a5c';ctx.fillRect(Math.round(p.busX-3-k*18),Math.round(153-k*5),3+Math.round(k*6),2);}
    ctx.restore();
  }
  ctx.save();
  const bounce=p.moving?Math.sin(p.wheelAngle*1.4)*.65*clamp01(p.speed/85):0;
  ctx.translate(snapArtCoordinate(ctx,p.busX+b.width,'x'),snapArtCoordinate(ctx,b.top+bounce,'y'));
  ctx.scale(-b.width/150,b.height/74);
  drawComicImage(ctx,bus,0,0);
  // Two folding door leaves projected from the existing adjacent bus panel.
  const leaf=7*(1-p.door);
  if(leaf>.05){
    drawComicCell(ctx,bus,102,15,7,50,83,15,leaf,50);
    drawComicCell(ctx,bus,109,15,7,50,98-leaf,15,leaf,50);
    ctx.fillStyle='#624739';
    ctx.fillRect(83+leaf-.7,16,.7,48);
    ctx.fillRect(98-leaf,16,.7,48);
  }
  if(p.door>.5){
    // Fixed handrail belongs to the vehicle, never to the character sprite.
    ctx.fillStyle='#816c50';ctx.fillRect(82,24,1,39);
    ctx.fillStyle='#c5b18b';ctx.fillRect(81,24,1,39);
  }
  if(p.moving){
    ctx.fillStyle='#b0a08b';
    for(const x of [59,124]){
      const a=-p.wheelAngle;ctx.fillRect(Math.round(x+Math.cos(a)*3),Math.round(64+Math.sin(a)*3),2,2);
    }
  }
  ctx.restore();
}

/** The oath and parents' response stay aligned with the original dialogue. */
export function oathPose(t:number){
  return {
    kid: t<4.4?0:t<5?1:t<7.2?(Math.floor((t-5)*3)%3===0?2:3):3,
    father:t<5?0:t<7.2?1:t<13.2?2:3,
    mother:t<5?0:t<7.2?1:t<13.2?2:3,
    lightning:t>=5&&t<5.18,
  };
}
export function expandedOathPose(t:number){
  const p=oathPose(t);
  const pulse=(start:number,rate:number)=>Math.floor(Math.max(0,t-start)*rate)%2;
  return {...p,kid:p.kid===0?0:2*p.kid+pulse(p.kid===1?4.4:5,5),
    father:2*p.father+pulse(p.father===0?0:p.father===1?5:p.father===2?7.2:13.2,3),
    mother:2*p.mother+pulse(p.mother===0?0:p.mother===1?5:p.mother===2?7.2:13.2,3)};
}
export function expandedAdultPose(t:number){
  const p=adultComicPose(t);
  return {...p,plan:2*p.plan+Math.floor(t*4)%2,shop:2*p.shop+Math.floor(t*4)%2,
    tailor:t<5?Math.floor(t*3)%2:t<7?2+Math.floor((t-5)*3)%2:4+Math.floor((t-7)*2)%2};
}
export const ARRIVAL_FEET=166;
export const ARRIVAL_X=156;
export function canContinuePilotArrival(assets:ComicPilotAssets):boolean {
  return !!assets.launch&&ready(assets.launch,320,180)&&!!assets.adult&&ready(assets.adult,400,300)&&!!assets.arrivalIdle&&ready(assets.arrivalIdle,100,100);
}
export function drawCanonicalComicHero(ctx:CanvasRenderingContext2D,assets:ComicPilotAssets,x:number,y:number,walking:boolean,t:number,facing:'left'|'right'='right',scale=.8,front=false):boolean{
  const a=assets.canonicalHero;
  if(!a||!ready(a,720,450))return false;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,y,'y'));
  if(facing==='left')ctx.scale(-1,1);
  const frame=walking?Math.floor(t*8)%4:0;
  const row=front?0:1;
  const expanded=assets.expandedWalk;
  if(walking&&!front&&expanded&&ready(expanded,1440,150))
    drawComicCell(ctx,expanded,(Math.floor(t*16)%8)*180,0,180,150,-90*scale,-117*scale,180*scale,150*scale);
  else drawComicCell(ctx,a,frame*180,row*150,180,150,-90*scale,-117*scale,180*scale,150*scale);
  ctx.restore();
  return true;
}
export function drawArrivalHero(ctx:CanvasRenderingContext2D,assets:ComicPilotAssets,x:number,y:number,walking:boolean,t:number,facing:'left'|'right'='right',scale=.85):boolean{
  if(drawCanonicalComicHero(ctx,assets,x,y,walking,t,facing,scale))return true;
  const a=assets.adult;if(!a||!ready(a,400,300))return false;
  const size=Math.round(100*scale),top=Math.round(y-96*scale);
  if(facing==='left'){ctx.save();ctx.translate(Math.round(x),0);ctx.scale(-1,1);x=0;}
  if(!walking&&assets.arrivalIdle&&ready(assets.arrivalIdle,100,100))drawComicImage(ctx,assets.arrivalIdle,Math.round(x-size/2),top,size,size);
  else drawComicCell(ctx,a,(walking?2+Math.floor(t*5)%2:2)*100,200,100,100,Math.round(x-size/2),top,size,size);
  if(facing==='left')ctx.restore();
  return true;
}
const ready=(image:HTMLImageElement,w:number,h:number)=>image.complete&&image.naturalWidth===w&&image.naturalHeight===h;

/** Layer compositor; the legacy scene remains an explicit comparison and fallback. */
export function renderComicPilot(ctx:CanvasRenderingContext2D,panel:ComicPanelId,elapsed:number,assets:ComicPilotAssets):boolean{
  if(panel==='childhood'){
    if(!ready(assets.background,320,180)||!ready(assets.actors,400,200))return false;
    ctx.imageSmoothingEnabled=false;
    drawComicImage(ctx,assets.background,0,0,320,180);
    // Small drifting specular glints only in the open river region.
    for(let i=0;i<8;i++){
      const x=70+((i*31+Math.floor(elapsed*9))%222),y=93+(i*7)%14;
      ctx.globalAlpha=.18+.35*Math.max(0,Math.sin(elapsed*3+i));
      ctx.fillStyle='#d2ffff';ctx.fillRect(x,y,2+i%3,1);
    }
    ctx.globalAlpha=1;
    const expanded=assets.expandedChildhood;
    const useExpanded=!!expanded&&ready(expanded,800,200);
    const atlas=useExpanded?expanded:assets.actors;
    const p=useExpanded?expandedChildhoodPose(elapsed):childhoodPose(elapsed);
    ctx.fillStyle='rgba(25,35,22,.26)';
    const robotX=snapArtCoordinate(ctx,p.robotX,'x');
    ctx.fillRect(48,155,36,2);ctx.fillRect(robotX-12,154,24,2);
    drawComicCell(ctx,atlas,p.kid*100,0,100,100,12,60,100,100);
    drawComicCell(ctx,atlas,p.robot*100,100,100,100,robotX-50,59,100,100);
  }else if(panel==='rabbit_attack'||panel==='robot_death'){
    if(!ready(assets.background,320,180)||!ready(assets.actors,400,200)||!assets.incident||!ready(assets.incident,400,300))return false;
    const expanded=assets.expandedIncident;
    const useExpanded=!!expanded&&ready(expanded,800,300);
    const atlas=useExpanded?expanded:assets.incident;
    ctx.imageSmoothingEnabled=false;
    drawComicImage(ctx,assets.background,0,0,320,180);
    const actor=(row:number,frame:number,x:number,feet:number)=>{
      drawComicCell(ctx,atlas,frame*100,row*100,100,100,snapArtCoordinate(ctx,x-50,'x'),snapArtCoordinate(ctx,feet-96,'y'),100,100);
    };
    const splash=(x:number,y:number,age:number)=>{
      const p=clamp01(age/.6);
      ctx.fillStyle='#d5faff';
      for(let i=0;i<7;i++){
        const dx=(i-3)*5,dy=12+Math.abs(i-3)*2;
        ctx.fillRect(Math.round(x+dx*p),Math.round(y-dy*4*p*(1-p)),2,2);
      }
      ctx.fillStyle='#91e8fa';ctx.fillRect(x-Math.round(18*p),y+1,Math.round(36*p),1);
    };
    if(panel==='rabbit_attack'){
      const p=useExpanded?expandedIncidentPose(elapsed):incidentPose(elapsed);
      if(elapsed<3.55&&!useExpanded)drawComicCell(ctx,assets.actors,0,0,100,100,12,60,100,100);
      else actor(0,p.kid,62,156);
      if(p.rabbitVisible){
        const motion=assets.rabbitMotion;
        const drawRabbit=(x:number,y:number)=>{
          if(motion&&ready(motion,1000,100))drawComicCell(ctx,motion,rabbitMotionFrame(elapsed)*100,0,100,100,snapArtCoordinate(ctx,x-50,'x'),snapArtCoordinate(ctx,y-96,'y'),100,100);
          else actor(1,p.rabbit,x,y);
        };
        if(elapsed>=4.95){
          ctx.save();ctx.translate(snapArtCoordinate(ctx,p.rabbitX,'x'),snapArtCoordinate(ctx,p.rabbitY,'y'));ctx.scale(-1,1);
          drawRabbit(0,0);ctx.restore();
        }else drawRabbit(p.rabbitX,p.rabbitY);
      }
      if(p.robotVisible)actor(2,p.robot,p.robotX,p.robotY);
      if(elapsed>=4.15&&elapsed<4.38){
        ctx.fillStyle='#fff2a1';ctx.fillRect(178,111,19,3);ctx.fillRect(186,102,3,20);
        ctx.fillStyle='#ff9d4c';ctx.fillRect(182,106,3,3);ctx.fillRect(193,117,3,3);
      }
      if(elapsed>=5.4&&elapsed<6)splash(279,122,elapsed-5.4);
    }else{
      const p=useExpanded?expandedRobotDeathPose(elapsed):robotDeathPose(elapsed);
      const effect=assets.explosion;
      const shaking=!!effect&&ready(effect,768,432)?robotExplosionPose(elapsed)?.shake??0:0;
      if(shaking>0){
        ctx.save();
        ctx.translate(Math.round(Math.sin(elapsed*74)*2*shaking),Math.round(Math.cos(elapsed*91)*2*shaking));
        drawComicImage(ctx,assets.background,0,0,320,180);
      }
      actor(0,p.kid,62,156);
      // Redraw the same sprite with warm reflected light; no silhouette or background changes.
      const reflected=!!effect&&ready(effect,768,432)?robotExplosionLight(elapsed):0;
      if(reflected>0){
        ctx.save();
        ctx.globalAlpha=reflected*.65;
        ctx.filter='brightness(1.35) sepia(.42) saturate(1.6)';
        actor(0,p.kid,62,156);
        // The child's face receives the strongest light from the river at screen right.
        ctx.beginPath();ctx.rect(52,84,31,36);ctx.clip();
        ctx.globalAlpha=reflected*.48;
        ctx.filter='brightness(1.65) sepia(.55) saturate(1.5)';
        actor(0,p.kid,62,156);
        ctx.restore();
      }
      // Only the upper robot is visible above the waterline.
      ctx.save();ctx.beginPath();ctx.rect(245,70,75,52);ctx.clip();
      actor(2,p.robot,276,134);ctx.restore();
      if(p.splash)splash(276,122,elapsed-4.3);
      const fx=assets.explosion;
      const enhanced=!!fx&&ready(fx,768,432);
      if(enhanced)drawRobotExplosion(ctx,fx,elapsed);
      if(!enhanced&&p.boom){
        const age=elapsed-5.6;
        ctx.fillStyle='#ffe581';
        for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ctx.fillRect(Math.round(276+Math.cos(a)*age*35),Math.round(99+Math.sin(a)*age*35),3,2);}
      }
      if(!enhanced&&p.smoke){
        const age=elapsed-5.6;
        ctx.fillStyle='rgba(77,82,85,.65)';
        for(let i=0;i<4;i++){const n=(age+i*.48)%1.8;ctx.fillRect(Math.round(270+n*5),Math.round(94-n*19),Math.round(6+n*4),Math.round(5+n*3));}
      }
      // The AA battery is ejected during the comic reactor-like explosion.
      if(elapsed>=(enhanced?ROBOT_EXPLOSION_BEAT:5.6)&&elapsed<(enhanced?ROBOT_EXPLOSION_BEAT:5.6)+1){const b=elapsed-(enhanced?ROBOT_EXPLOSION_BEAT:5.6);ctx.fillStyle='#e8b54b';ctx.fillRect(Math.round(278+b*34),Math.round(95-Math.sin(b*Math.PI)*42),7,3);}
      if(shaking>0)ctx.restore();
    }
  }else if(panel==='oath'){
    if(!ready(assets.oath,320,180))return false;
    ctx.imageSmoothingEnabled=false;
    const expanded=assets.expandedOath;
    const useExpanded=!!expanded&&ready(expanded,960,360);
    const p=useExpanded?expandedOathPose(elapsed):oathPose(elapsed);
    const bg=assets.oathBackground,a=useExpanded?expanded:assets.oathActors;
    if(bg&&a&&ready(bg,320,180)&&(useExpanded||ready(a,480,360))){
      drawComicImage(ctx,bg,0,0,320,180);
      const actor=(row:number,col:number,x:number,y:number)=>{
        drawComicCell(ctx,a,col*120,row*120,120,120,x-(row===0?83:60),y-116,120,120);
      };
      // A single jagged bolt, behind the actors and synchronized with the thunder.
      if(p.lightning){
        ctx.fillStyle='#daeaff';
        for(const [x,y,w,h] of [[169,0,4,11],[164,10,9,4],[163,13,3,12],[155,24,11,4],[155,28,3,13],[148,39,10,3],[148,42,3,9]]){
          ctx.fillRect(x,y,w,h);
        }
      }
      actor(0,p.kid,105,146);
      actor(1,p.father,245,162);
      actor(2,p.mother,288,162);
    }else drawComicImage(ctx,assets.oath,0,0,320,180);
    if(p.lightning){
      ctx.fillStyle='rgba(210,230,255,.18)';ctx.fillRect(0,0,320,180);
    }
  }else if(panel==='plan'||panel==='suit_shop'||panel==='launch'){
    const bg=panel==='plan'?assets.plan:panel==='suit_shop'?assets.shop:assets.launch;
    const expanded=assets.expandedAdult;
    const useExpanded=!!expanded&&ready(expanded,800,300);
    const a=useExpanded?expanded:assets.adult;
    if(!bg||!ready(bg,320,180)||!a||(!useExpanded&&!ready(a,400,300)))return false;
    if(panel==='launch'&&(!assets.bus||!ready(assets.bus,150,74)))return false;
    ctx.imageSmoothingEnabled=false;
    if(panel!=='launch'||!hasRoadArrival(assets))drawComicImage(ctx,bg,0,0,320,180);
    const p=useExpanded?expandedAdultPose(elapsed):adultComicPose(elapsed);
    const draw=(row:number,col:number,x:number,feet:number,scale=1)=>{
      const size=Math.round(100*scale);
      drawComicCell(ctx,a,col*100,row*100,100,100,Math.round(x-size/2),Math.round(feet-96*scale),size,size);
    };
    if(panel==='plan'){
      draw(0,p.plan,77,137,1.1);
      // Brief CRT scan line and live light, contained in the actual TV.
      ctx.fillStyle='rgba(170,230,255,.16)';ctx.fillRect(216,33+Math.floor(elapsed*19)%62,74,1);
      ctx.fillStyle=Math.floor(elapsed*2)%2?'#e94b46':'#8b3935';ctx.fillRect(218,35,3,3);
    }else if(panel==='suit_shop'){
      // Counter remains foreground; tailor presents the absurd eco tie.
      draw(2,p.tailor,87,144,.87);
      drawComicCell(ctx,bg,0,120,116,60,0,120,116,60);
      const enhancedTransition=!!assets.expandedTransition&&ready(assets.expandedTransition,1440,300);
      const suitFrame=enhancedTransition?expandedSuitFrame(elapsed):suitTransitionFrame(elapsed);
      if(!(suitFrame<(enhancedTransition?8:3)&&drawTransitionActor(ctx,assets,0,suitFrame,190,165,1.0)) && (elapsed<5||!drawCanonicalComicHero(ctx,assets,190,165,false,elapsed,'right',1.0,true)))draw(1,p.shop,190,165,1.1);
      if(elapsed>=5&&elapsed<6.1){
        ctx.fillStyle='#fff0a0';ctx.fillRect(206,90,1,7);ctx.fillRect(203,93,7,1);
      }
    }else{
      if(hasRoadArrival(assets)){
        const r=roadArrivalPose(elapsed);
        drawArrivalBackground(ctx,assets);
        drawRoadBus(ctx,assets.bus!,elapsed,r);
        // The shelter is on the near sidewalk: its opaque parts occlude the bus, not vice versa.
        if(r.busVisible&&r.busX<58){
          ctx.save();ctx.beginPath();
          for(const poly of [[[0,99],[13,90],[54,103],[54,113],[45,111],[45,154],[35,156],[36,111],[12,110],[12,158],[0,158]],[[0,132],[31,132],[31,144],[51,136],[58,140],[58,154],[0,161]]]){
            ctx.moveTo(poly[0][0],poly[0][1]);for(const [x,y] of poly.slice(1))ctx.lineTo(x,y);ctx.closePath();
          }
          ctx.clip();drawArrivalBackground(ctx,assets);ctx.restore();
        }
        if(r.heroVisible){
          ctx.save();
          const descent=assets.busDescent;
          if(r.heroFront&&descent&&ready(descent,1440,150)){
            const d=busDescentPose(elapsed);
            if(d.inside){
              ctx.beginPath();ctx.rect(119,101,15,48);ctx.clip();
            }
            drawComicCell(ctx,descent,d.frame*180,0,180,150,d.x-90*d.scale,d.feet-117*d.scale,180*d.scale,150*d.scale);
          }else{
            // Preserve the previous renderer as a fallback until the new atlas loads.
            if(r.disembark<1){
              ctx.beginPath();
              const opening=15+Math.max(0,r.disembark-.25)*36;
              ctx.rect(126-opening/2,102,opening,54);
              ctx.rect(0,156,320,24);ctx.clip();
            }
            if(!drawCanonicalComicHero(ctx,assets,r.heroX,r.heroFeet,r.heroWalking,r.heroAnimTime,'right',ROAD_HERO_SCALE,r.heroFront))
              drawArrivalHero(ctx,assets,r.heroX,r.heroFeet,r.heroWalking,r.heroAnimTime,'right',ROAD_HERO_SCALE);
          }
          ctx.restore();
        }
      }else{
      if(p.busVisible)drawComicImage(ctx,assets.bus!,p.busX,91,150,74);
      if(p.heroVisible)drawArrivalHero(ctx,assets,p.heroX,ARRIVAL_FEET,p.heroWalking,elapsed);
      for(let i=0;i<5;i++){
        ctx.fillStyle='rgba(220,255,255,.45)';
        ctx.fillRect(224+(i*17+Math.floor(elapsed*8))%91,128+(i*9)%42,3,1);
      }
      }
    }
  }else return false;
  if(elapsed<.45){ctx.fillStyle='rgba(5,8,15,'+(1-elapsed/.45)+')';ctx.fillRect(0,0,320,180);}
  return true;
}
