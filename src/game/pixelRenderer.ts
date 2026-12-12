import { limits } from './entry';
import { extractionPressure, easeExtraction, pumpStrokeDuration, PUMP_STROKE_SECONDS } from './extractionVisual';
import { setRasterSampling, isRasterSampling } from './render/rasterSampling';
import { serverFootprint, serverSignal } from './serverOperations';
import { interfacePilot } from './interfacePilot';
import {isDroughtCasualty,droughtCorpsePose,advanceCorpseAge,type MortalitySpecies} from './wildlifeVisual';
import { landAlive,isShy,petEligible,petPose,landFrame,PET_DURATION,PET_SPEECH,type LandSpecies } from './wildlifeVisual';
import { getRockEffect } from './protesterVisual';
import { directionFromDelta, getHeroPose, updateDestination, type Destination } from './heroVisual';
import { ConceptArt, riverBounds } from './render/ConceptArt';
import { drawCoolingAir, getCoolingVisual } from './coolingVisual';
import { TerrainArt } from './render/TerrainArt';
import {
  ActiveNpcDialogue,
  ActiveZone,
  DerivedStats,
  FloatingPopup,
  GameState,
  getDayPhase,
  getObstacleToolId,
  HaulerEntity,
  isPlotBuyUnlocked,
  getRemovedObstacleSet,
  plotNeedsAttention,
  getPlotNatureRemaining,
  MinimapPosition,
  NPCS,
  ObstacleKind,
  PacoTourGuideState,
  PlayerAvatarState,
  PLOT_CONFIG_MAP,
  PlotConfig,
  PlotId,
  ProtesterEntity,
  SERVER_PLOTS,
  STATIONS,
  UpgradeEffect,
  WEATHER_PHASE_DURATION_SEC,
  WeatherState,
  WORLD_H,
  WORLD_OBSTACLES,
  WORLD_W,
  WorldHoverTarget,
} from './types';

export const CANVAS_W = 640;
export const CANVAS_H = 360;

export interface HudInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
  edgePad?: number;
  // Franja libre entre los HUD inferiores, en unidades de pantalla Canvas.
  dialogueLane?: { left:number;right:number;bottom:number };
}

export interface RenderDisplayOptions {
  showMapLabels: boolean;
  showMapHints: boolean;
  minimapPosition: MinimapPosition;
  conceptualHud?: boolean;
}

const DEFAULT_INSETS: HudInsets = { top: 0, right: 0, bottom: 0, left: 0, edgePad: 6 };
const DEFAULT_DISPLAY_OPTIONS: RenderDisplayOptions = {
  showMapLabels: true,
  showMapHints: true,
  minimapPosition: 'top_right',
};

const PALETTE: Record<string, string> = {
  G: '#38b764',
  L: '#a7f070',
  D: '#257179',
  B: '#181e28',
  T: '#7a444a',
  K: '#4d2b32',
  W: '#f4f4f4',
  S: '#c0cbdc',
  C: '#8b9bb4',
  F: '#feae34',
  O: '#f77622',
  R: '#e43b44',
  E: '#262b44',
  I: '#73eff7',
  Y: '#ffcd75',
  P: '#f4ccb8',
  H: '#3a261e',
  N: '#22d3ee',
  U: '#1e293b',
  V: '#485078',
  A: '#9b6240',
  J: '#d89a82',
};

const SPRITE_TREE_TOP_LUSH = [
  '..DGGGDD..',
  '.DGLGLGGD.',
  'DGLGGLLGGD',
  'GLLGGGLGGD',
  'DGGGLGGDDD',
  '.DGGDDGGD.',
  '..DDGDDD..',
  '....TT....',
];

const SPRITE_TREE_TOP_DRY = [
  '..T...T...',
  '.TT..TT.T.',
  '...TTT.T..',
  '.TT.TTT...',
  '...TT..TT.',
  '....TK....',
  '....TK....',
  '...TTK....',
];

const SPRITE_FAKE_TREE = [
  '..LLLLLL..',
  '.LGGGGGG..',
  'LGGLLLLGGL',
  '.GGGGGGGG.',
  '..GGDDGG..',
  '....TT....',
  '...OOOO...',
];

const SPRITE_FISH_R = ['..FF..', 'FFYYF.', 'FFFFFW', 'FFYYF.', '..FF..'];
const SPRITE_FISH_L = ['..FF..', '.FYYFF', 'WFFFFF', '.FYYFF', '..FF..'];
const SPRITE_FISH_BR = ['..II..', 'IISSII', 'IIIIIW', 'IISSII', '..II..'];
const SPRITE_FISH_BL = ['..II..', 'IISSII', 'WIIIII', 'IISSII', '..II..'];
const SPRITE_BONE = ['W.W.W..W', 'WWWWWWWC', 'W.W.W..W'];
const SPRITE_ECO_STICKER = ['.GGGGGG.', 'GLLGGLLG', 'GLGGGGGG', 'GGLLGGGG', 'GGLGGGG.', '.GGGGGG.'];
const SPRITE_CAT_HOLO = ['I......I', 'II....II', 'IIIIIIII', 'IIWIIWII', 'IIIIIIII', '.IIIIII.', '..IIII..'];
const SPRITE_CAT_HOLO_GOLD = ['Y......Y', 'YY....YY', 'YYYYYYYY', 'YYWYYWYY', 'YYYYYYYY', '.YYYYYY.', '..YYYY..'];
const SPRITE_GLACIER = [
  '....IIIIII....',
  '..IIWWWWWWII..',
  '.IWWIIIIIIWWI.',
  'IIWIISSSSIIWII',
  'IISSSSSSSSSSII',
  'CCCCCCCCCCCCCC',
];
const SPRITE_STEAM_LG = [
  '..WWWWWW....',
  '.WWWWWWWW...',
  'WWWWWWWWWW..',
  'WWWWSSSSWWW.',
  'SSSSSSSSSSS.',
  '.CCCCCCCCC..',
];
const SPRITE_STEAM_MD = ['.WWWW..', 'WWWWWW.', 'WWSSSW.', '.CCCC..'];

const SPRITE_DUCK_R = ['.WW..', 'WWWWY', '.WW..'];
const SPRITE_DUCK_L = ['..WW.', 'YWWWW', '..WW.'];
const SPRITE_FROG = ['G.G', 'LGL', 'G.G'];
const SPRITE_RABBIT = ['W.W.', 'WPWB', 'SWW.'];
const SPRITE_DEER_R = ['..T..T.', '..TTT..', 'TTTTTT.', '.T..T..'];
const SPRITE_DEER_L = ['.T..T..', '..TTT..', '.TTTTTT', '..T..T.'];
const SPRITE_BIRD_1 = ['I.I', '.I.'];
const SPRITE_BIRD_2 = ['.I.', 'I.I'];
const SPRITE_CROW_1 = ['B.B', '.B.', 'B.B'];
const SPRITE_CROW_2 = ['.B.', 'BBB', '.B.'];
const SPRITE_DEER_SKULL = ['W..W', '.WW.', 'WWWW', '.WW.'];
const SPRITE_SMALL_BONE = ['W.W', '.W.', 'W.W'];
const SPRITE_FEATHER = ['W.', '.S'];
const SPRITE_PROTEST_SIGN = ['RRRRR', 'RWWWR', 'RRRRR', '..T..', '..T..'];

const SPRITE_GULL_FLY1 = ['W......W', '.W....W.', '..WWWW..', '.SSWWWF.'];
const SPRITE_GULL_FLY2 = ['..WWWW..', '.SSWWWF.', '.W....W.', 'S......S'];
const SPRITE_GULL_GLIDE = ['W..WW..W', '.WWWWWFW', '..SSSS..'];
const SPRITE_GULL_PERCH_R = ['..WW..', '.WWWF.', '.SSSS.', '..FF..'];
const SPRITE_GULL_FALLEN = ['.S.WW..', 'SWWWWF.', '..SS...'];

const AVATAR_IDLE_R = [
  '..HHAAHH..',
  '.HHAAHHHH.',
  '.HHPPPPPH.',
  '.HHBIBBIB.',
  '..PPJPPP..',
  '..VWWRVU..',
  '.UVVVRVUU.',
  '.PUUURUUP.',
  '..UUUUUU..',
  '..UU..UU..',
  '..UU..UU..',
  '..BB..BB..',
];
const AVATAR_WALK1_R = [
  '..HHAAHH..',
  '.HHAAHHHH.',
  '.HHPPPPPH.',
  '.HHBIBBIB.',
  '..PPJPPP..',
  '..VWWRVU..',
  '.UVVVRVUU.',
  'PUUUURUUU.',
  '..UUUUUUP.',
  '..UU..UU..',
  '.UU....UU.',
  '.BB....BB.',
];
const AVATAR_WALK2_R = [
  '..HHAAHH..',
  '.HHAAHHHH.',
  '.HHPPPPPH.',
  '.HHBIBBIB.',
  '..PPJPPP..',
  '..VWWRVU..',
  '.UVVVRVUU.',
  '.UUUURUUUP',
  '.PUUUUUU..',
  '...UUUU...',
  '..UU..UU..',
  '..BB..BB..',
];
const AVATAR_WORK_R = [
  '..HHAAHH..',
  '.HHAAHHHH.',
  '.HHPPPPPH.',
  '.HHBIBBIB.',
  '..PPJPPP..',
  '..VWWRVU..',
  '.UVVVRVUU.',
  '.UUUUURUP.',
  '..UUUUUU..',
  '..UU..UU..',
  '..UU..UU..',
  '..BB..BB..',
];

function flipMatrix(matrix: string[]): string[] {
  return matrix.map((row) => row.split('').reverse().join(''));
}

const AVATAR_IDLE_L = flipMatrix(AVATAR_IDLE_R);
const AVATAR_WALK1_L = flipMatrix(AVATAR_WALK1_R);
const AVATAR_WALK2_L = flipMatrix(AVATAR_WALK2_R);
const AVATAR_WORK_L = flipMatrix(AVATAR_WORK_R);
const SPRITE_GULL_PERCH_L = flipMatrix(SPRITE_GULL_PERCH_R);

function drawMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  overrideColor?: string
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  for (let row = 0; row < matrix.length; row++) {
    const line = matrix[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.') continue;
      ctx.fillStyle = overrideColor ?? PALETTE[ch] ?? '#ffffff';
      ctx.fillRect(px + col, py + row, 1, 1);
    }
  }
}

function drawPixelEllipseRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  stroke: string
): void {
  if (isRasterSampling(ctx) && rx > 0 && ry > 0) {
    // Same center, radii and 0.72 squared-radius transition, without the one-world-unit staircase.
    const inner = Math.sqrt(.72);
    ctx.beginPath();
    ctx.ellipse(cx,cy,rx*inner,ry*inner,0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);
    ctx.ellipse(cx,cy,rx*inner,ry*inner,0,0,Math.PI*2);
    ctx.fillStyle=stroke;ctx.fill('evenodd');
    return;
  }
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const dist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (dist <= 1) {
        ctx.fillStyle = dist > 0.72 ? stroke : fill;
        ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
      }
    }
  }
}

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'sm' | 'md' | 'lg';
  life: number;
  maxLife: number;
  tint?: string;
  alpha?: number;
}

interface LakeBubble {
  x: number;
  y: number;
  vy: number;
  size: number;
  wobblePhase: number;
  maxY: number;
}

interface LakeFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  blue: boolean;
  phase: number;
}

interface TrailParticle {
  x: number;
  y: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

// FX puramente visuales: nunca modifican GameState ni los obstáculos.
interface GroundFX {
  x:number; y:number; vx:number; vy:number; z:number; vz:number;
  life:number; maxLife:number; color:string; size:number;
  kind:'leaf'|'dust'|'splash'|'chip'|'footprint';
}
interface ToolFX {
  x:number; y:number; kind:ObstacleKind; life:number; level:number;
}
interface WildlifeEntity {
  fleeing?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

interface Raindrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  splashTimer: number;
}

export interface CameraState {
  x: number;
  y: number;
}

const PACO_TRIP_INTERVAL_SEC = 15 * 60; // 15 minutes internal timer

type PacoTripPhase =
  | 'idle'
  | 'to_pier'
  | 'boarding'
  | 'sail_out'
  | 'cast_net'
  | 'fishing_wait'
  | 'haul_net'
  | 'sail_back'
  | 'disembark'
  | 'to_home';

interface PacoTripState {
  timer: number;
  phase: PacoTripPhase;
  phaseTime: number;
  pacoX: number;
  pacoY: number;
  pacoFacing: 'left' | 'right';
  boatX: number;
  boatY: number;
  boatFacing: 'left' | 'right';
  netProgress: number;
  netTargetX: number;
  netTargetY: number;
  caughtFish: number;
}

type FamilyMemberPhase = 'inside' | 'exiting' | 'strolling' | 'pausing' | 'returning';

interface MateoFamilyMember {
  id: 'wife' | 'kid1' | 'kid2';
  isChild: boolean;
  shirtColor: string;
  hairColor: string;
  umbrellaColor: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: 'left' | 'right';
  phase: FamilyMemberPhase;
  timer: number;
  strollsLeft: number;
  animTime: number;
}

interface FountainKid {
  angle: number;
  speed: number;
  radiusX: number;
  radiusY: number;
  phase: number;
  shirtColor: string;
  hairColor: string;
  capColor?: string;
  restX: number;
  restY: number;
}

// Decorative trees on the far-west cliff bank across Río Churupitono (non-blocking)
const WEST_CLIFF_TREES: [number, number][] = [
  [14, 178],
  [14, 376],
];

interface SeagullEntity {
  x: number;
  y: number;
  alt: number;
  vx: number;
  vy: number;
  mode: 'fly' | 'perch' | 'falling' | 'fallen';
  modeTimer: number;
  perchX: number;
  perchY: number;
  fallTargetX: number;
  fallTargetY: number;
  riverPatrol: boolean;
  fallThreshold: number;
  facing: 'left' | 'right';
  phase: number;
}

const GULL_PERCHES: [number, number][] = [
  [152, 92],
  [156, 118],
  [164, 152],
  [163, 212],
  [164, 248],
  [164, 304],
  [164, 356],
  [162, 412],
  [164, 468],
  [44, 134],
  [43, 280],
  [44, 422],
];

export class PixelSceneRenderer {
  private readonly conceptArt = new ConceptArt();
  private readonly terrainArt = new TerrainArt();
  public hideCelebratingHero = false;
  public camera: CameraState = { x: 60, y: 60 };
  public viewW = CANVAS_W;
  public viewH = CANVAS_H;
  public renderScale = 3;
  private smoothRaster = false;
  private steam: SteamParticle[] = [];
  private lakeBubbles: LakeBubble[] = [];
  private trailParticles: TrailParticle[] = [];
  private groundFX: GroundFX[] = [];
  private grassContact = new Map<string,number>();
  private lastGroundStep: {x:number;y:number} | null = null;
  private groundDistance = 0;
  private footSide = 1;
  private toolFX: ToolFX | null = null;
  private waterFX: {kind:"scoop"|"pour"; x:number;y:number;tx:number;ty:number;life:number}|null=null;
  private destination:Destination|null=null;

  // Los rectángulos de camino coinciden con renderTerrainLayer; las huellas
  // no afectan a la velocidad ni requieren comprar botas.
  private isPaved(x:number,y:number):boolean {
    return (x>=192&&x<=798&&((y>=152&&y<=176)||(y>=332&&y<=356)))
      || (y>=152&&y<=356&&((x>=192&&x<=220)||(x>=500&&x<=524)||(x>=774&&x<=798)))
      || (x>=668&&x<=708&&y>=356&&y<=420)
      || (x>=443&&x<=917&&y>=419&&y<=508);
  }

  private addGroundFX(p:GroundFX):void {
    if(this.groundFX.length>=240)this.groundFX.shift();
    this.groundFX.push(p);
  }

  // Emisión por distancia recorrida: mismo resultado a 30 o 60 FPS.
  // La inclinación de la hierba decae con el tiempo, incluso al alejarse.
  private updateGroundContact(dt:number,state:GameState,avatar:PlayerAvatarState,health:number,weather:WeatherState):void {
    for(const [id,bend] of this.grassContact){
      const next=bend*Math.exp(-4.5*dt);
      if(Math.abs(next)<.04)this.grassContact.delete(id);else this.grassContact.set(id,next);
    }
    if(this.waterFX){this.waterFX.life+=dt;if(this.waterFX.life>=.25)this.waterFX=null;}
    if(this.toolFX){
      this.toolFX.life+=dt;
      if(this.toolFX.life>=.34)this.toolFX=null;
    }
    for(let i=this.groundFX.length-1;i>=0;i--){
      const p=this.groundFX[i];p.life+=dt;
      if(p.life>=p.maxLife){this.groundFX.splice(i,1);continue;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z=Math.max(0,p.z+p.vz*dt);
      if(p.kind!=='dust'&&p.kind!=='footprint'){
        p.vz-=64*dt;
        if(p.z<=0&&p.vz<0){p.vz=0;p.vx*=Math.exp(-8*dt);p.vy*=Math.exp(-8*dt);}
      }
    }
    const prev=this.lastGroundStep;
    this.lastGroundStep={x:avatar.x,y:avatar.y};
    if(!prev)return;
    const dx=avatar.x-prev.x,dy=avatar.y-prev.y,dist=Math.hypot(dx,dy);
    if(!avatar.walking||dist<.02||dist>24){this.groundDistance=0;return;}
    const removed=getRemovedObstacleSet(state);
    let nearGrass=false;
    for(const obs of WORLD_OBSTACLES){
      if(obs.kind!=='tall_grass'||removed.has(obs.id))continue;
      const ox=Math.max(obs.x,Math.min(obs.x+obs.w,avatar.x));
      const oy=Math.max(obs.y,Math.min(obs.y+obs.h,avatar.y));
      const distance=Math.hypot(ox-avatar.x,oy-avatar.y);
      if(distance>=12)continue;
      nearGrass=true;
      const sign=Math.abs(dx)>.05?Math.sign(dx):Math.sign(obs.x+obs.w/2-avatar.x)||1;
      const target=sign*(1-distance/12)*3.8;
      const old=this.grassContact.get(obs.id)||0;
      this.grassContact.set(obs.id,old+(target-old)*(1-Math.exp(-18*dt)));
    }
    this.groundDistance+=dist;
    if(this.groundDistance<7)return;
    this.groundDistance%=7;this.footSide*=-1;
    const x=avatar.x+this.footSide*2,y=avatar.y+1;
    const paved=this.isPaved(x,y), wet=weather.kind==='rain';
    if(!paved&&health<.45&&!wet){
      this.addGroundFX({x,y,vx:0,vy:0,z:0,vz:0,life:0,maxLife:1.5,color:'#795438',size:2,kind:'footprint'});
    }
    const kind=wet?'splash':paved?'dust':health>.46&&nearGrass?'leaf':'dust';
    const colors=kind==='splash'?['#b4e6e8','#78b6c4']:kind==='leaf'?['#519c39','#91b94d','#d5cf65']:health<.45?['#c29b66','#a87f51']:['#8d8b6a','#b3a67d'];
    const count=paved&&!wet?1:3;
    for(let i=0;i<count;i++){
      this.addGroundFX({x:x+(i-1)*1.4,y,vx:-dx/dist*(5+i*2)+(i-1)*5,vy:-dy/dist*5+(i-1)*2,
        z:.5,vz:kind==='dust'?3:10+i*3,life:0,maxLife:.25+i*.09,color:colors[i%colors.length],size:kind==='leaf'?2:1,kind});
    }
  }

  private renderGroundFX(ctx:CanvasRenderingContext2D):void {
    ctx.save();
    for(const p of this.groundFX){
      const t=Math.min(1,p.life/p.maxLife);
      ctx.globalAlpha=(1-t)*(p.kind==='footprint'?.28:p.kind==='dust'?.46:.88);
      ctx.fillStyle=p.color;
      const x=Math.round(p.x),y=Math.round(p.y-p.z);
      if(p.kind==='dust'){
        const r=1+Math.round(t*2);
        ctx.fillStyle='#a78055';ctx.fillRect(x-r,y,r*2+1,2);
        ctx.fillStyle='#dfbe91';ctx.fillRect(x-r+1,y-1,Math.max(1,r*2-1),2);
      }else if(p.kind==='splash'){
        ctx.fillStyle='#247ca4';ctx.fillRect(x,y-1,2,3);
        ctx.fillStyle='#8de6ef';ctx.fillRect(x,y-1,1,2);
      }else ctx.fillRect(x,y,p.size,p.kind==='footprint'?3:1);
      if(p.kind==='chip'||p.kind==='leaf')ctx.fillRect(x+1,y+1,1,1);
      if(p.kind==='splash')ctx.fillRect(x-1,y+1,1,1);
    }
    ctx.restore();
  }

  // Redibujar solo la parte de copa que tapa al operador situado detrás.
  // No alterar la capa de colisión ni ocultar indicadores de la interfaz.
  private renderHeroCanopy(ctx:CanvasRenderingContext2D,state:GameState,avatar:PlayerAvatarState,health:number):void {
    const removed=getRemovedObstacleSet(state);
    const wind=this.currentWeatherKind==='rain'?1.65:this.currentWeatherKind==='cloudy'?1.20:1;
    for(const obs of WORLD_OBSTACLES){
      if(obs.kind!=='tree'||removed.has(obs.id))continue;
      const x=obs.x+obs.w/2,base=obs.y+obs.h-2,w=Math.max(20,obs.w+6);
      if(avatar.y>=base-4||avatar.y<base-w*1.25-5||Math.abs(avatar.x-x)>w/2+8)continue;
      ctx.save();ctx.beginPath();ctx.rect(avatar.x-30,avatar.y-39,60,50);ctx.clip();
      ctx.beginPath();ctx.rect(x-w/2-4,base-w*1.25-2,w+8,w*.90);ctx.clip();
      this.conceptArt.tree(ctx,x,base,w,health,obs.x%3===0,this.blinkTimer,wind);
      ctx.restore();
    }
  }

  public triggerHeroWaterAction(kind:"scoop"|"pour",x:number,y:number,tx:number,ty:number):void {
    this.waterFX={kind,x,y,tx,ty,life:0};
  }

  public triggerToolSwing(x:number,y:number,kind:ObstacleKind,level=1):void {
    this.toolFX={x,y,kind,level,life:0};
  }

  private renderToolSwing(ctx:CanvasRenderingContext2D,avatar:PlayerAvatarState):void {
    const fx=this.toolFX;if(!fx)return;
    const t=fx.life/.34,dir=fx.x>=avatar.x?1:-1;
    const angle=-1.2+t*2.2;
    const hx=avatar.x+dir*5,hy=avatar.y-12;
    const ex=hx+dir*Math.cos(angle)*11,ey=hy+Math.sin(angle)*11;
    ctx.save();ctx.globalAlpha=Math.sin(t*Math.PI);
    ctx.strokeStyle='#65452c';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.strokeStyle='#dce5dc';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(ex-dir*2,ey-3);ctx.lineTo(ex+dir*3,ey+1);ctx.stroke();
    if(fx.kind==='tall_grass'){
      ctx.strokeStyle='rgba(207,245,170,.7)';ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(hx,hy,15,11,0,dir===1?-.9:2.2,dir===1?.7:3.8);ctx.stroke();
    }
    ctx.restore();
  }
  private raindrops: Raindrop[] = [];
  private trailAccum = 0;
  private fish: LakeFish[] = [
    { x: 96, y: 120, vx: 12, vy: 4, blue: false, phase: 0 },
    { x: 112, y: 220, vx: -10, vy: 6, blue: true, phase: 1.7 },
    { x: 92, y: 330, vx: 9, vy: -5, blue: false, phase: 3.1 },
    { x: 114, y: 420, vx: -11, vy: 4, blue: true, phase: 4.5 },
  ];
  private ducks: WildlifeEntity[] = [
    { x: 90, y: 162, vx: 7, vy: 2, phase: 0 },
    { x: 112, y: 292, vx: -6, vy: 3, phase: 2.1 },
    { x: 98, y: 392, vx: 6, vy: -2, phase: 4.0 },
  ];
  private frogs: WildlifeEntity[] = [
    { x: 166, y: 196, vx: 0, vy: 0, phase: 0.4 },
    { x: 168, y: 312, vx: 0, vy: 0, phase: 1.9 },
    { x: 636, y: 432, vx: 0, vy: 0, phase: 3.2 },
    { x: 676, y: 462, vx: 0, vy: 0, phase: 4.8 },
  ];
  private rabbits: WildlifeEntity[] = [
    { x: 256, y: 62, vx: 10, vy: 4, phase: 0.3 },
    { x: 356, y: 404, vx: -9, vy: 5, phase: 1.5 },
    { x: 544, y: 214, vx: 11, vy: -4, phase: 2.8 },
    { x: 862, y: 368, vx: -8, vy: -5, phase: 4.1 },
  ];
  private deer: WildlifeEntity[] = [
    { x: 244, y: 426, vx: 6, vy: 0, phase: 0.5 },
    { x: 846, y: 54, vx: -5, vy: 0, phase: 2.7 },
  ];
  private corpseAges=new Map<string,number>();
  private ageCorpses(dt:number,river:number){
    const groups:[MortalitySpecies,number][]=[['fish',this.fish.length],['duck',this.ducks.length],['frog',this.frogs.length],['rabbit',this.rabbits.length],['deer',this.deer.length],['gull',this.seagulls.length]];
    for(const [species,count] of groups)for(let index=0;index<count;index++){
      const key=species+index,dead=isDroughtCasualty(species,index,river,species==='gull'&&this.seagulls[index].mode==='fallen');
      this.corpseAges.set(key,advanceCorpseAge(this.corpseAges.get(key)??0,dead,dt));
    }
  }
  private drawDroughtCorpse(ctx:CanvasRenderingContext2D,species:MortalitySpecies,index:number,river:number,x:number,y:number,scale:number,fallen=false){
    const pose=droughtCorpsePose(species,index,river,this.corpseAges.get(species+index)??0,fallen);
    if(!pose)return false;
    if(!this.conceptArt.wildlife(ctx,'wildlife-drought',pose.row,pose.col,x,y,scale,index%2===1)){
      drawMatrix(ctx,species==='deer'?SPRITE_DEER_SKULL:species==='fish'?SPRITE_BONE:SPRITE_SMALL_BONE,x,y);
    }
    return true;
  }
  private petHover: WildlifeEntity|null=null;
  private pet: { animal:WildlifeEntity; species:LandSpecies; elapsed:number; x:number;y:number }|null=null;

  private landCreatures():{animal:WildlifeEntity;species:LandSpecies;index:number}[]{
    return [...this.rabbits.map((animal,index)=>({animal,species:'rabbit' as const,index})),...this.deer.map((animal,index)=>({animal,species:'deer' as const,index}))];
  }
  private findPet(x:number,y:number,avatar:PlayerAvatarState,state:GameState,river:number){
    return this.landCreatures().filter(({animal,species,index})=>
      !animal.fleeing&&petEligible(species,index,river,state.heat,Math.hypot(avatar.x-animal.x,avatar.y-animal.y))&&
      Math.hypot(x-animal.x,y-(animal.y-(species==='deer'?9:2)))< (species==='deer'?13:8)
    ).sort((a,b)=>Math.hypot(x-a.animal.x,y-a.animal.y)-Math.hypot(x-b.animal.x,y-b.animal.y))[0];
  }
  public canPet(x:number,y:number,avatar:PlayerAvatarState,state:GameState,river:number):boolean{
    const found=this.findPet(x,y,avatar,state,river);
    this.petHover=found?.animal??null;return !!found;
  }
  public startPet(x:number,y:number,avatar:PlayerAvatarState,state:GameState,river:number):boolean{
    if(this.pet||avatar.working||this.toolFX||this.waterFX)return false;
    const found=this.findPet(x,y,avatar,state,river);if(!found)return false;
    this.pet={animal:found.animal,species:found.species,elapsed:0,x:avatar.x,y:avatar.y};
    avatar.targetX=null;avatar.targetY=null;avatar.walking=false;
    return true;
  }
  public clearPetHover(){this.petHover=null;}
  public cancelPet(){this.pet=null;this.petHover=null;}
  private updatePet(dt:number,avatar:PlayerAvatarState,river:number,heat:number){
    if(!this.pet)return;
    const p=this.pet;
    if(avatar.walking||avatar.working||avatar.targetX!==null||Math.hypot(avatar.x-p.x,avatar.y-p.y)>2||!landAlive(p.species,river,heat)){this.pet=null;return;}
    p.elapsed+=dt;if(p.elapsed>=PET_DURATION)this.pet=null;
  }
  private updateLandAnimal(a:WildlifeEntity,species:LandSpecies,index:number,dt:number,avatar:PlayerAvatarState){
    if(this.pet?.animal===a)return;
    const dx=a.x-avatar.x,dy=a.y-avatar.y,dist=Math.hypot(dx,dy);
    a.fleeing=isShy(species,index)&&dist<38;
    if(a.fleeing){
      const speed=species==='rabbit'?35:46;
      a.x=Math.max(236,Math.min(876,a.x+dx/Math.max(1,dist)*speed*dt));
      a.y=Math.max(52,Math.min(470,a.y+dy/Math.max(1,dist)*speed*dt));
      a.vx=dx<0?-speed:speed;
      return;
    }
    if(dist<25)return;
    a.phase+=dt*(species==='rabbit'?3.5:1);
    if(species==='rabbit'&&Math.sin(a.phase)>.2){
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      if(a.x<236||a.x>876)a.vx*=-1;
      if(a.y<52||a.y>420)a.vy*=-1;
    }else if(species==='deer')a.x+=Math.sin(a.phase*.8)*6*dt;
  }
  private seagulls: SeagullEntity[] = Array.from({ length: 14 }, (_, idx) => {
    const riverPatrol = idx < 8;
    const perchedInitially = idx % 3 === 0;
    const perch = GULL_PERCHES[idx % GULL_PERCHES.length];
    return {
      x: perchedInitially ? perch[0] : riverPatrol ? 64 + (idx % 4) * 22 : 210 + idx * 45,
      y: perchedInitially ? perch[1] : 76 + ((idx * 53) % 410),
      alt: perchedInitially ? 0 : 14 + (idx % 4) * 4,
      vx: (idx % 2 === 0 ? 1 : -1) * (riverPatrol ? 15 + (idx % 3) * 4 : 24 + (idx % 4) * 4),
      vy: (idx % 3 === 0 ? 1 : -1) * (riverPatrol ? 18 + (idx % 3) * 4 : 11 + (idx % 3) * 4),
      mode: perchedInitially ? 'perch' : 'fly',
      modeTimer: 4 + (idx % 5) * 2.1,
      perchX: perch[0],
      perchY: perch[1],
      fallTargetX: 72 + ((idx * 19) % 140),
      fallTargetY: 84 + ((idx * 41) % 390),
      riverPatrol,
      fallThreshold: 0.1 + idx * 0.028,
      facing: idx % 2 === 0 ? 'right' : 'left',
      phase: idx * 0.85,
    };
  });
  private pacoTrip: PacoTripState = {
    timer: 0,
    phase: 'idle',
    phaseTime: 0,
    pacoX: 184,
    pacoY: 112,
    pacoFacing: 'left',
    boatX: 136,
    boatY: 106,
    boatFacing: 'left',
    netProgress: 0,
    netTargetX: 78,
    netTargetY: 198,
    caughtFish: 0,
  };
  private mateoFamily: MateoFamilyMember[] = [
    {
      id: 'wife',
      isChild: false,
      shirtColor: '#ec4899',
      hairColor: '#451a03',
      umbrellaColor: '#e11d48',
      x: 824,
      y: 464,
      targetX: 816,
      targetY: 478,
      facing: 'left',
      phase: 'inside',
      timer: 2.5,
      strollsLeft: 2,
      animTime: 0,
    },
    {
      id: 'kid1',
      isChild: true,
      shirtColor: '#38bdf8',
      hairColor: '#78350f',
      umbrellaColor: '#f59e0b',
      x: 824,
      y: 464,
      targetX: 842,
      targetY: 476,
      facing: 'right',
      phase: 'inside',
      timer: 6.0,
      strollsLeft: 3,
      animTime: 1.2,
    },
    {
      id: 'kid2',
      isChild: true,
      shirtColor: '#a7f070',
      hairColor: '#1e293b',
      umbrellaColor: '#22d3ee',
      x: 824,
      y: 464,
      targetX: 804,
      targetY: 482,
      facing: 'left',
      phase: 'inside',
      timer: 10.5,
      strollsLeft: 3,
      animTime: 2.4,
    },
  ];
  private fountainKids: FountainKid[] = [
    {
      angle: 0.4,
      speed: 1.35,
      radiusX: 22,
      radiusY: 16,
      phase: 0.0,
      shirtColor: '#38bdf8',
      hairColor: '#3a261e',
      capColor: '#ef4444',
      restX: 641,
      restY: 464,
    },
    {
      angle: 2.5,
      speed: 1.35,
      radiusX: 24,
      radiusY: 17,
      phase: 2.1,
      shirtColor: '#fde047',
      hairColor: '#78350f',
      restX: 678,
      restY: 463,
    },
    {
      angle: 4.6,
      speed: 1.35,
      radiusX: 21,
      radiusY: 15,
      phase: 4.2,
      shirtColor: '#4ade80',
      hairColor: '#1e293b',
      capColor: '#a855f7',
      restX: 654,
      restY: 467,
    },
  ];
  private pipeOffset = 0;
  private extractionPressure = 0;
  private pumpAngle = 0;
  private turbineAngle = 0;
  private blinkTimer = 0;
  private pumpFlash = 0;
  private pumpStrokeDuration = PUMP_STROKE_SECONDS;
  private shakeTimer = 0;
  private waterfallSignTimer = 0;
  private readonly waterfallSignDuration = 8.5;
  private currentWeatherKind: WeatherState['kind'] = 'clear';

  public setViewportSize(width: number, height: number, scale = 3, smoothRaster = false): void {
    this.smoothRaster = smoothRaster;
    this.viewW = Math.max(200, smoothRaster ? width : Math.round(width));
    this.viewH = Math.max(150, Math.round(height));
    this.renderScale = Math.max(.5, scale);
  }

  public snapCameraFocus(
    focusX: number,
    focusY: number,
    insets: HudInsets = DEFAULT_INSETS
  ): void {
    const playW = Math.max(120, this.viewW - insets.left - insets.right);
    const playH = Math.max(100, this.viewH - insets.top - insets.bottom);
    const minCamX = -insets.left;
    const maxCamX = Math.max(minCamX, WORLD_W - insets.left - playW);
    const minCamY = -insets.top;
    const maxCamY = Math.max(minCamY, WORLD_H - insets.top - playH);
    this.camera.x =
      playW >= WORLD_W
        ? (WORLD_W - playW) / 2 - insets.left
        : Math.max(minCamX, Math.min(maxCamX, focusX - (insets.left + playW / 2)));
    this.camera.y =
      playH >= WORLD_H
        ? (WORLD_H - playH) / 2 - insets.top
        : Math.max(minCamY, Math.min(maxCamY, focusY - (insets.top + playH / 2)));
  }

  public snapCameraClamp(avatar: PlayerAvatarState, insets: HudInsets = DEFAULT_INSETS): void {
    this.snapCameraFocus(avatar.x, avatar.y, insets);
  }

  public triggerPumpEffect(interval=PUMP_STROKE_SECONDS): void {
    this.pumpStrokeDuration = pumpStrokeDuration(interval);
    this.pumpFlash = this.pumpStrokeDuration;
  }

  public triggerShake(): void {
    this.shakeTimer = 0.25;
  }

  public triggerWaterfallSign(): void {
    this.waterfallSignTimer = this.waterfallSignDuration;
  }

  public spawnObstacleDebris(x: number, y: number, kind: ObstacleKind, health=1): void {
    // Fragmentos con gravedad y restos breves. El corte real continúa en App.
    const dry=health<.4;
    const palette=kind==='rock'?['#98938a','#c5b79e','#77746d']:
      kind==='tree'?['#a17a45','#725139',dry?'#b39554':'#729e46']:
      dry?['#bfa269','#94713e','#d4b981']:['#619b39','#a6c65b','#3f7134'];
    for(let i=0;i<14;i++){
      const ang=i*2.399,spd=8+(i%5)*4;
      this.addGroundFX({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd*.55,z:2+(i%3),vz:15+(i%4)*5,
        life:0,maxLife:.48+(i%5)*.12,color:palette[i%3],size:1+i%3,kind:kind==='tall_grass'?'leaf':'chip'});
    }
  }

  public update(
    dt: number,
    state: GameState,
    stats: DerivedStats,
    avatar: PlayerAvatarState,
    manualPumping: boolean,
    insets: HudInsets = DEFAULT_INSETS,
    weather: WeatherState = { kind: 'clear', timer: WEATHER_PHASE_DURATION_SEC, duration: WEATHER_PHASE_DURATION_SEC },
    cameraFocus?: { x: number; y: number },
    lockPacoIdle = false
  ): void {
    this.blinkTimer += dt;
    this.currentWeatherKind = weather.kind;
    if (this.pumpFlash > 0) this.pumpFlash = Math.max(0, this.pumpFlash - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.waterfallSignTimer > 0) {
      this.waterfallSignTimer = Math.max(0, this.waterfallSignTimer - dt);
    }

    // Smooth camera follow centered in the unobstructed HUD playfield
    const playW = Math.max(120, this.viewW - insets.left - insets.right);
    const playH = Math.max(100, this.viewH - insets.top - insets.bottom);
    const minCamX = -insets.left;
    const maxCamX = Math.max(minCamX, WORLD_W - insets.left - playW);
    const minCamY = -insets.top;
    const maxCamY = Math.max(minCamY, WORLD_H - insets.top - playH);
    const focusX = cameraFocus ? cameraFocus.x : avatar.x;
    const focusY = cameraFocus ? cameraFocus.y : avatar.y;

    const targetCamX =
      playW >= WORLD_W
        ? (WORLD_W - playW) / 2 - insets.left
        : Math.max(minCamX, Math.min(maxCamX, focusX - (insets.left + playW / 2)));
    const targetCamY =
      playH >= WORLD_H
        ? (WORLD_H - playH) / 2 - insets.top
        : Math.max(minCamY, Math.min(maxCamY, focusY - (insets.top + playH / 2)));

    const lerp = 1 - Math.exp(-7 * dt);
    this.camera.x += (targetCamX - this.camera.x) * lerp;
    this.camera.y += (targetCamY - this.camera.y) * lerp;

    const isActivelyPumping = this.pumpFlash > 0 || manualPumping || stats.litersPerSec > 0;
    const riverPct = stats.riverHealthPct / 100;
    this.updateGroundContact(dt,state,avatar,riverPct,weather);

    const pressureTarget = extractionPressure(riverPct, stats.litersPerSec);
    this.extractionPressure = easeExtraction(this.extractionPressure, pressureTarget, dt);
    this.pumpAngle = (this.pumpAngle + dt * (2 + state.upgrades.pipe * .25) * this.extractionPressure) % (Math.PI*2);
    this.turbineAngle = (this.turbineAngle + dt * (3 + state.upgrades.turbine * .5) * this.extractionPressure) % (Math.PI*2);
    this.pipeOffset = (this.pipeOffset + dt * (20 + Math.min(48, stats.litersPerSec / 6)) * this.extractionPressure) % 1000;

    // Boots speed trail & Gloves hydraulic work sparks
    const bootsLvl = state.upgrades.boots;
    if (bootsLvl > 0 && avatar.walking) {
      this.trailAccum += dt * (8 + bootsLvl * 3);
      while (this.trailAccum >= 1) {
        this.trailAccum -= 1;
        this.trailParticles.push({
          x: avatar.x + (Math.random() * 4 - 2),
          y: avatar.y + 1,
          color: bootsLvl >= 5 ? '#ffcd75' : bootsLvl >= 3 ? '#73eff7' : '#a5f3fc',
          size: bootsLvl >= 4 ? 2 : 1,
          life: 0,
          maxLife: 0.28 + bootsLvl * 0.04,
        });
      }
    }
    const glovesLvl = state.upgrades.gloves;
    if (glovesLvl > 0 && avatar.working && Math.random() < (4 + glovesLvl * 1.5) * dt) {
      this.trailParticles.push({
        x: avatar.x + (avatar.facing === 'right' ? 5 : -5),
        y: avatar.y - 5 + (Math.random() * 4 - 2),
        color: glovesLvl >= 5 ? '#ffcd75' : '#22d3ee',
        size: glovesLvl >= 5 ? 2 : 1,
        life: 0,
        maxLife: 0.35,
      });
    }
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const tp = this.trailParticles[i];
      tp.life += dt;
      if (tp.life >= tp.maxLife) {
        this.trailParticles.splice(i, 1);
      }
    }

    // Swimming fish inside the top-down river (strictly disappear below 40%)
    const swimBounds = (y: number) => {
      const b = riverBounds(y, riverPct);
      return { min: b.left + 4, max: Math.max(b.left + 4, b.right - 10) };
    };

    if (riverPct >= 0.4) {
      for (const [index,f] of this.fish.entries()) {
        if(isDroughtCasualty('fish',index,riverPct))continue;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const { min: minFishX, max: maxFishX } = swimBounds(f.y);
        if (f.x < minFishX) {
          f.x = minFishX;
          f.vx = Math.abs(f.vx);
        } else if (f.x > maxFishX) {
          f.x = maxFishX;
          f.vx = -Math.abs(f.vx);
        }
        if (f.y < 58) {
          f.y = 58;
          f.vy = Math.abs(f.vy);
        } else if (f.y > 524) {
          f.y = 524;
          f.vy = -Math.abs(f.vy);
        }
      }
    }

    if (riverPct >= 0.65) {
      for (const d of this.ducks) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const { min: minFishX, max: maxFishX } = swimBounds(d.y);
        if (d.x < minFishX) { d.x = minFishX; d.vx = Math.abs(d.vx); }
        else if (d.x > maxFishX) { d.x = maxFishX; d.vx = -Math.abs(d.vx); }
        if (d.y < 66) { d.y = 66; d.vy = Math.abs(d.vy); }
        else if (d.y > 512) { d.y = 512; d.vy = -Math.abs(d.vy); }
      }
    }

    if(cameraFocus)this.cancelPet();
    this.updatePet(dt,avatar,riverPct,state.heat);
    if(this.petHover){const h=this.landCreatures().find(({animal})=>animal===this.petHover);if(!h||!petEligible(h.species,h.index,riverPct,state.heat,Math.hypot(avatar.x-h.animal.x,avatar.y-h.animal.y)))this.petHover=null;}
    for(const {animal,species,index} of this.landCreatures()){
      if(landAlive(species,riverPct,state.heat))this.updateLandAnimal(animal,species,index,dt,avatar);
    }

    this.updateSeagulls(dt, riverPct, state.dayTime ?? 0.28, weather);
    this.ageCorpses(dt,riverPct);

    // Lake bubbles (also boosted when rain hits the river)
    if (riverPct > 0.06) {
      const rainSplashes = weather.kind === 'rain' ? 14 : 0;
      const bubbleRate = (isActivelyPumping ? 16 : 6) * riverPct + rainSplashes;
      if (Math.random() < bubbleRate * dt) {
        const nearIntake = isActivelyPumping && Math.random() < 0.45;
        const by = nearIntake ? 256 + Math.random() * 28 : 58 + Math.random() * 468;
        const b = riverBounds(by, riverPct);
        const bx = b.left + 1 + Math.random() * Math.max(0, b.right - b.left - 3);
        this.lakeBubbles.push({
          x: bx,
          y: by,
          vy: -10 - Math.random() * 8,
          size: Math.random() < 0.3 ? 2 : 1,
          wobblePhase: Math.random() * Math.PI * 2,
          maxY: by - 14 - Math.random() * 10,
        });
      }
    }

    for (let i = this.lakeBubbles.length - 1; i >= 0; i--) {
      const b = this.lakeBubbles[i];
      b.y += b.vy * dt;
      b.x += Math.sin(this.blinkTimer * 7 + b.wobblePhase) * 3 * dt;
      const bounds = riverBounds(b.y, riverPct);
      if (b.y <= b.maxY || riverPct <= 0.05 || b.x < bounds.left || b.x + b.size > bounds.right) {
        this.lakeBubbles.splice(i, 1);
      }
    }

    // Per-plot subtle smoke/steam wisps emitted when built plots are active & generating heat
    const ventPositions: Array<{ x: number; y: number; heat: number; tint?: string; subtle?: boolean }> = [];
    for (const cfg of SERVER_PLOTS) {
      const plot = state.plots[cfg.id];
      if (!plot.built) continue;
      const plotHeatRate = stats.plotStats[cfg.id]?.heatPerSec ?? 0;
      if (plot.heat >= 2 || plotHeatRate > 0 || this.pumpFlash > 0) {
        ventPositions.push({
          x: cfg.x + Math.floor(cfg.w / 2),
          y: cfg.y + 8,
          heat: plot.heat,
          subtle: true,
        });
        if (plot.hardwareLevel >= 2 && plot.heat >= 22) {
          ventPositions.push({
            x: cfg.x + cfg.w - 13,
            y: cfg.y + 9,
            heat: plot.heat * 0.85,
            subtle: true,
          });
        }
      }
    }
    if (state.upgrades.turbine >= 3) {
      ventPositions.push({ x: 268, y: 244, heat: 35, tint: '#73eff7' });
    }
    // Subtle forge & bakery chimney smoke in Villa Cuenca (fades if river collapses)
    if (riverPct >= 0.25) {
      ventPositions.push({ x: 467, y: 419, heat: 26, tint: '#d8c0a6', subtle: true });
      if (riverPct >= 0.35) {
        ventPositions.push({ x: 517, y: 425, heat: 18, tint: '#e2e8f0', subtle: true });
      }
    }

    for (const vent of ventPositions) {
      const hNorm = Math.max(0.08, Math.min(1, vent.heat / 100));
      const emitRate = vent.tint
        ? 1.8
        : (0.75 + hNorm * 6.0) + (this.pumpFlash > 0 ? 1.2 : 0);
      if (Math.random() < emitRate * dt) {
        const kind: 'sm' | 'md' | 'lg' = vent.tint
          ? 'sm'
          : hNorm > 0.78
          ? Math.random() < 0.5
            ? 'lg'
            : 'md'
          : hNorm > 0.42
          ? Math.random() < 0.45
            ? 'md'
            : 'sm'
          : 'sm';
        this.steam.push({
          x: vent.x + Math.floor(Math.random() * 9) - 4,
          y: vent.y,
          vx: -2.5 + Math.random() * 6,
          vy: -6.5 - hNorm * 11 - Math.random() * 3,
          kind,
          life: 0,
          maxLife: 1.05 + hNorm * 0.85 + Math.random() * 0.35,
          tint: vent.tint,
          alpha: vent.subtle ? Math.min(0.85, 0.32 + hNorm * 0.52) : 0.85,
        });
      }
    }

    for (let i = this.steam.length - 1; i >= 0; i--) {
      const p = this.steam[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.steam.splice(i, 1);
      }
    }

    if (lockPacoIdle) {
      this.pacoTrip.phase = 'idle';
      this.pacoTrip.phaseTime = 0;
      this.pacoTrip.pacoX = 184;
      this.pacoTrip.pacoY = 112;
      this.pacoTrip.pacoFacing = 'left';
      this.pacoTrip.caughtFish = 0;
    } else {
      this.updatePacoTrip(dt, riverPct);
    }
    this.updateMateoFamily(dt, riverPct);
    this.updateFountainKids(dt, riverPct);
    this.updateRain(dt, weather);
  }

  private updateMateoFamily(dt: number, riverPct: number): void {
    const doorX = 824;
    const doorY = 465;
    const porchY = 472;

    const pickTarget = (isChild: boolean): { x: number; y: number } => {
      if (riverPct < 0.24) {
        return {
          x: 806 + Math.random() * 36,
          y: 469 + Math.random() * 8,
        };
      }
      const xMin = isChild ? 774 : 788;
      const xMax = isChild ? 892 : 872;
      const yMin = 470;
      const yMax = isChild ? 496 : 490;
      return {
        x: xMin + Math.random() * (xMax - xMin),
        y: yMin + Math.random() * (yMax - yMin),
      };
    };

    const moveStep = (m: MateoFamilyMember, tx: number, ty: number, speed: number): boolean => {
      const dx = tx - m.x;
      const dy = ty - m.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.3) m.facing = dx >= 0 ? 'right' : 'left';
      const step = speed * dt;
      if (dist <= Math.max(1, step)) {
        m.x = tx;
        m.y = ty;
        return true;
      }
      m.x += (dx / dist) * step;
      m.y += (dy / dist) * step;
      m.animTime += dt;
      return false;
    };

    const rainSpeedMult = this.currentWeatherKind === 'rain' ? 1.18 : 1;

    for (const m of this.mateoFamily) {
      switch (m.phase) {
        case 'inside': {
          m.x = doorX;
          m.y = doorY;
          m.timer -= dt;
          if (m.timer <= 0) {
            m.phase = 'exiting';
            m.targetX = doorX + (Math.random() * 6 - 3);
            m.targetY = porchY;
            m.strollsLeft = riverPct < 0.25 ? 1 : 2 + Math.floor(Math.random() * 2);
          }
          break;
        }
        case 'exiting': {
          if (moveStep(m, m.targetX, m.targetY, 16 * rainSpeedMult)) {
            const next = pickTarget(m.isChild);
            m.targetX = next.x;
            m.targetY = next.y;
            m.phase = 'strolling';
          }
          break;
        }
        case 'strolling': {
          const spd = (m.isChild ? 20 : 15) * rainSpeedMult;
          if (moveStep(m, m.targetX, m.targetY, spd)) {
            m.phase = 'pausing';
            m.timer = 1.4 + Math.random() * 2.2;
          }
          break;
        }
        case 'pausing': {
          m.timer -= dt;
          if (m.timer <= 0) {
            if (m.strollsLeft > 0) {
              m.strollsLeft -= 1;
              const next = pickTarget(m.isChild);
              m.targetX = next.x;
              m.targetY = next.y;
              m.phase = 'strolling';
            } else {
              m.targetX = doorX;
              m.targetY = porchY;
              m.phase = 'returning';
            }
          }
          break;
        }
        case 'returning': {
          if (moveStep(m, doorX, doorY, 17 * rainSpeedMult)) {
            m.phase = 'inside';
            m.timer = (riverPct < 0.25 ? 14 : 6) + Math.random() * 10;
          }
          break;
        }
      }
    }
  }

  private updateFountainKids(dt: number, riverPct: number): void {
    const speedMult = riverPct >= 0.55 ? 1.0 : riverPct >= 0.30 ? 0.35 : 0;
    for (const k of this.fountainKids) {
      if (speedMult > 0) {
        k.angle = (k.angle + k.speed * speedMult * dt) % (Math.PI * 2);
        k.phase += dt * (riverPct >= 0.55 ? 7 : 3);
      } else {
        k.phase += dt * 1.5;
      }
    }
  }

  private updatePacoTrip(dt: number, riverPct: number): void {
    const pt = this.pacoTrip;
    const dockBoatY = 106, fishSpotY = 192;
    const dockBounds = riverBounds(dockBoatY, riverPct);
    const spotBounds = riverBounds(fishSpotY, riverPct);
    const inside = (x: number, b: { left: number; right: number }, margin: number) => {
      const m = Math.min(margin, (b.right - b.left) / 2);
      return Math.max(b.left + m, Math.min(b.right - m, x));
    };
    const dockBoatX = riverPct >= 0.18 ? inside(138, dockBounds, 10) : 136;
    const fishSpotX = inside(104, spotBounds, 12);
    pt.netTargetX = inside(fishSpotX - 18, riverBounds(204, riverPct), 8);
    pt.netTargetY = 204;
    // A sudden drought (including a developer preset) strands the skiff safely.
    if (riverPct < 0.18 && pt.phase !== 'idle') {
      pt.phase = 'idle';
      pt.phaseTime = 0;
      pt.timer = 0;
    }

    const moveToward = (
      cx: number,
      cy: number,
      tx: number,
      ty: number,
      speed: number
    ): { x: number; y: number; done: boolean } => {
      const dx = tx - cx;
      const dy = ty - cy;
      const dist = Math.hypot(dx, dy);
      const step = speed * dt;
      if (dist <= Math.max(1.2, step)) {
        return { x: tx, y: ty, done: true };
      }
      return {
        x: cx + (dx / dist) * step,
        y: cy + (dy / dist) * step,
        done: false,
      };
    };

    pt.phaseTime += dt;

    switch (pt.phase) {
      case 'idle': {
        pt.pacoX = 184;
        pt.pacoY = 112;
        pt.pacoFacing = 'left';
        pt.boatX = dockBoatX;
        pt.boatY = dockBoatY;
        pt.boatFacing = 'left';
        pt.netProgress = 0;
        pt.caughtFish = 0;
        pt.timer += dt;
        if (pt.timer >= PACO_TRIP_INTERVAL_SEC) {
          if (riverPct >= 0.2) {
            pt.timer = 0;
            pt.phase = 'to_pier';
            pt.phaseTime = 0;
          } else {
            pt.timer = PACO_TRIP_INTERVAL_SEC - 15;
          }
        }
        break;
      }
      case 'to_pier': {
        pt.boatX = dockBoatX;
        pt.boatY = dockBoatY;
        pt.pacoFacing = 'left';
        const res = moveToward(pt.pacoX, pt.pacoY, 154, 106, 22);
        pt.pacoX = res.x;
        pt.pacoY = res.y;
        if (res.done) {
          pt.phase = 'boarding';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'boarding': {
        pt.boatX = dockBoatX;
        pt.boatY = dockBoatY;
        const t = Math.min(1, pt.phaseTime / 0.7);
        pt.pacoX = 154 + (dockBoatX - 154) * t;
        pt.pacoY = 106 + (dockBoatY - 106) * t;
        if (pt.phaseTime >= 0.7) {
          pt.phase = 'sail_out';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'sail_out': {
        const res = moveToward(pt.boatX, pt.boatY, fishSpotX, fishSpotY, 26);
        pt.boatFacing = fishSpotX < pt.boatX - 0.5 ? 'left' : 'right';
        pt.boatX = res.x;
        pt.boatY = res.y;
        pt.pacoX = res.x;
        pt.pacoY = res.y;
        pt.pacoFacing = pt.boatFacing;
        if (res.done) {
          pt.phase = 'cast_net';
          pt.phaseTime = 0;
          pt.boatFacing = 'left';
          pt.pacoFacing = 'left';
        }
        break;
      }
      case 'cast_net': {
        pt.boatX = fishSpotX;
        pt.boatY = fishSpotY;
        pt.pacoX = fishSpotX;
        pt.pacoY = fishSpotY;
        pt.netProgress = Math.min(1, pt.phaseTime / 1.45);
        if (pt.phaseTime >= 2.1) {
          pt.netProgress = 1;
          pt.phase = 'fishing_wait';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'fishing_wait': {
        pt.boatX = fishSpotX;
        pt.boatY = fishSpotY;
        pt.pacoX = fishSpotX;
        pt.pacoY = fishSpotY;
        pt.netProgress = 1;
        if (pt.phaseTime >= 4.5) {
          pt.caughtFish = riverPct >= 0.4 ? 3 : 1;
          pt.phase = 'haul_net';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'haul_net': {
        pt.boatX = fishSpotX;
        pt.boatY = fishSpotY;
        pt.pacoX = fishSpotX;
        pt.pacoY = fishSpotY;
        pt.netProgress = Math.max(0, 1 - pt.phaseTime / 2.2);
        if (pt.phaseTime >= 2.4) {
          pt.netProgress = 0;
          pt.phase = 'sail_back';
          pt.phaseTime = 0;
          pt.boatFacing = 'right';
          pt.pacoFacing = 'right';
        }
        break;
      }
      case 'sail_back': {
        const res = moveToward(pt.boatX, pt.boatY, dockBoatX, dockBoatY, 26);
        pt.boatFacing = 'right';
        pt.boatX = res.x;
        pt.boatY = res.y;
        pt.pacoX = res.x;
        pt.pacoY = res.y;
        pt.pacoFacing = 'right';
        if (res.done) {
          pt.phase = 'disembark';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'disembark': {
        pt.boatX = dockBoatX;
        pt.boatY = dockBoatY;
        const t = Math.min(1, pt.phaseTime / 0.7);
        pt.pacoX = dockBoatX + (154 - dockBoatX) * t;
        pt.pacoY = dockBoatY + (106 - dockBoatY) * t;
        pt.pacoFacing = 'right';
        if (pt.phaseTime >= 0.7) {
          pt.phase = 'to_home';
          pt.phaseTime = 0;
        }
        break;
      }
      case 'to_home': {
        pt.boatX = dockBoatX;
        pt.boatY = dockBoatY;
        pt.boatFacing = 'left';
        pt.pacoFacing = 'right';
        const res = moveToward(pt.pacoX, pt.pacoY, 184, 112, 22);
        pt.pacoX = res.x;
        pt.pacoY = res.y;
        if (res.done) {
          pt.phase = 'idle';
          pt.phaseTime = 0;
          pt.pacoFacing = 'left';
          pt.caughtFish = 0;
        }
        break;
      }
    }
  }

  private updateRain(dt: number, weather: WeatherState): void {
    const isRaining = weather.kind === 'rain';
    const targetCount = isRaining ? 115 : 0;

    while (this.raindrops.length < targetCount) {
      this.raindrops.push({
        x: Math.random() * (this.viewW + 40),
        y: Math.random() * this.viewH,
        speed: 220 + Math.random() * 90,
        len: 5 + Math.floor(Math.random() * 4),
        splashTimer: 0,
      });
    }

    for (let i = this.raindrops.length - 1; i >= 0; i--) {
      const drop = this.raindrops[i];
      if (drop.splashTimer > 0) {
        drop.splashTimer -= dt;
        if (drop.splashTimer <= 0) {
          if (!isRaining || this.raindrops.length > targetCount) {
            this.raindrops.splice(i, 1);
          } else {
            drop.x = Math.random() * (this.viewW + 40);
            drop.y = -Math.random() * 24;
            drop.splashTimer = 0;
          }
        }
        continue;
      }

      drop.x -= 42 * dt;
      drop.y += drop.speed * dt;
      if (drop.y >= this.viewH - 4) {
        drop.splashTimer = 0.08;
      } else if (drop.x < -12) {
        if (!isRaining || this.raindrops.length > targetCount) {
          this.raindrops.splice(i, 1);
        } else {
          drop.x = this.viewW + Math.random() * 24;
          drop.y = Math.random() * this.viewH * 0.7;
        }
      }
    }
  }

  private updateSeagulls(
    dt: number,
    riverPct: number,
    dayTime: number,
    weather: WeatherState
  ): void {
    const dayPhase = getDayPhase(dayTime);
    const roostPreferred = dayPhase === 'night' || dayPhase === 'dusk' || weather.kind === 'rain';

    for (let idx = 0; idx < this.seagulls.length; idx++) {
      const g = this.seagulls[idx];
      g.phase += dt * 3.2;

      // Drought fall threshold: as river dries out, gulls drop onto riverbed or dry ground
      if (riverPct < g.fallThreshold) {
        if (g.mode === 'fly' || g.mode === 'perch') {
          g.mode = 'falling';
          // Prefer dropping onto the drying riverbed or nearby dry shoreline
          const dropInRiver = idx % 2 === 0;
          g.fallTargetX = dropInRiver
            ? 56 + ((idx * 17) % 92)
            : Math.max(46, Math.min(340, g.x + ((idx % 3) - 1) * 28));
          g.fallTargetY = Math.max(64, Math.min(WORLD_H - 34, g.y + ((idx % 2) * 2 - 1) * 20));
          g.alt = Math.max(g.alt, 8);
        }
      } else if (riverPct >= g.fallThreshold + 0.06 && (g.mode === 'fallen' || g.mode === 'falling')) {
        g.mode = 'fly';
        g.alt = 6;
        g.modeTimer = 6 + Math.random() * 8;
        g.vx = (Math.random() < 0.5 ? -1 : 1) * 22;
        g.vy = (Math.random() < 0.5 ? -1 : 1) * 16;
      }

      if (g.mode === 'falling') {
        const dx = g.fallTargetX - g.x;
        const dy = g.fallTargetY - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2) {
          const spiral = Math.sin(g.phase * 3) * 14;
          g.x += ((dx / dist) * 28 + spiral) * dt;
          g.y += (dy / dist) * 28 * dt;
        }
        g.alt = Math.max(0, g.alt - 16 * dt);
        if (g.alt <= 0.4) {
          g.alt = 0;
          g.mode = 'fallen';
          this.trailParticles.push({
            x: g.x,
            y: g.y,
            color: '#e2e8f0',
            size: 2,
            life: 0,
            maxLife: 0.45,
          });
        }
        continue;
      }

      if (g.mode === 'fallen') {
        continue;
      }

      g.modeTimer -= dt;

      if (g.mode === 'perch') {
        const dx = g.perchX - g.x;
        const dy = g.perchY - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.5) {
          const step = Math.min(dist, 34 * dt);
          g.x += (dx / dist) * step;
          g.y += (dy / dist) * step;
          g.facing = dx >= 0 ? 'right' : 'left';
          g.alt = Math.max(0, g.alt - 14 * dt);
        } else {
          g.alt = 0;
          if (Math.random() < 0.4 * dt) {
            g.facing = g.facing === 'left' ? 'right' : 'left';
          }
          if (g.modeTimer <= 0) {
            const keepRoosting = roostPreferred && idx >= 2;
            if (keepRoosting) {
              g.modeTimer = 6 + Math.random() * 8;
            } else {
              g.mode = 'fly';
              g.modeTimer = roostPreferred ? 4 + Math.random() * 4 : 7 + Math.random() * 10;
              const spd = g.riverPatrol ? 18 : 26;
              const ang = Math.random() * Math.PI * 2;
              g.vx = Math.cos(ang) * spd;
              g.vy = Math.sin(ang) * spd;
            }
          }
        }
        continue;
      }

      // mode === 'fly'
      const targetAlt = g.riverPatrol ? 15 + Math.sin(g.phase * 0.5) * 3 : 21 + Math.sin(g.phase * 0.4) * 4;
      g.alt += (targetAlt - g.alt) * Math.min(1, 2.5 * dt);

      if (roostPreferred && idx >= 2 && g.modeTimer > 1.5) {
        g.modeTimer = Math.min(g.modeTimer, 1.5);
      }

      if (g.modeTimer <= 0) {
        const shouldPerch = roostPreferred || Math.random() < (g.riverPatrol ? 0.62 : 0.42);
        if (shouldPerch) {
          const perch = GULL_PERCHES[Math.floor(Math.random() * GULL_PERCHES.length)];
          g.perchX = perch[0] + (Math.random() * 8 - 4);
          g.perchY = perch[1] + (Math.random() * 10 - 5);
          g.mode = 'perch';
          g.modeTimer = roostPreferred ? 10 + Math.random() * 10 : 5 + Math.random() * 8;
          continue;
        } else {
          g.modeTimer = 6 + Math.random() * 8;
          const ang = Math.random() * Math.PI * 2;
          const spd = g.riverPatrol ? 19 : 27;
          g.vx = Math.cos(ang) * spd;
          g.vy = Math.sin(ang) * spd;
        }
      }

      // Circular/patrol steering
      const turn = Math.sin(g.phase * 0.35 + idx) * 14 * dt;
      g.x += g.vx * dt + turn * 0.3;
      g.y += g.vy * dt;
      g.facing = g.vx >= 0 ? 'right' : 'left';

      const minX = 36;
      const maxX = g.riverPatrol ? 205 : WORLD_W - 36;
      if (g.x < minX) {
        g.x = minX;
        g.vx = Math.abs(g.vx);
      } else if (g.x > maxX) {
        g.x = maxX;
        g.vx = -Math.abs(g.vx);
      }
      if (g.y < 36) {
        g.y = 36;
        g.vy = Math.abs(g.vy);
      } else if (g.y > WORLD_H - 36) {
        g.y = WORLD_H - 36;
        g.vy = -Math.abs(g.vy);
      }
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    stats: DerivedStats,
    popups: FloatingPopup[],
    upgradeEffects: UpgradeEffect[],
    avatar: PlayerAvatarState,
    activeZone: ActiveZone,
    nearbyNpc: ActiveNpcDialogue | null,
    protesters: ProtesterEntity[],
    manualPumping: boolean,
    inspectedPlotId: PlotId | null,
    insets: HudInsets = DEFAULT_INSETS,
    displayOpts: RenderDisplayOptions = DEFAULT_DISPLAY_OPTIONS,
    hoverTarget: WorldHoverTarget | null = null,
    weather: WeatherState = { kind: 'clear', timer: WEATHER_PHASE_DURATION_SEC, duration: WEATHER_PHASE_DURATION_SEC },
    haulers: HaulerEntity[] = [],
    pacoTour: PacoTourGuideState | null = null,
    playerSpeech: string | null = null
  ): void {
    setRasterSampling(ctx, this.smoothRaster);
    // Snap only to physical backing pixels, not coarse world pixels.
    const camX = Math.round(this.camera.x * this.renderScale) / this.renderScale;
    const camY = Math.round(this.camera.y * this.renderScale) / this.renderScale;
    const riverPct = stats.riverHealthPct / 100;
    const isActivelyPumping = this.pumpFlash > 0 || manualPumping || stats.litersPerSec > 0;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.scale(this.renderScale, this.renderScale);

    ctx.save();
    ctx.translate(-camX, -camY);
    // Heat warnings remain in the HUD; never shake the entire view continuously.
    // Short explicit impact effects use a smooth, rapidly decaying displacement.
    if (this.shakeTimer > 0) {
      const strength = this.shakeTimer / 0.25;
      const offset = Math.sin((0.25 - this.shakeTimer) * 38) * strength * 0.65;
      ctx.translate(Math.round(offset * this.renderScale) / this.renderScale, 0);
    }

    // Layer 1: Terrain, avenues, expansion pads, Villa Cuenca plaza, animated grass, rocks, trees
    this.renderTerrainLayer(ctx, state, riverPct, avatar, hoverTarget);

    // Layer 2: River basin, shoreline wildlife, aquifer drill
    this.renderWaterLayer(ctx, state, riverPct);

    // Layer 3: Ground pipes (only after pipe >= 1) and cryo/turbine manifolds
    this.renderConnectionsLayer(ctx, state, riverPct, isActivelyPumping);

    // Layer 4: Action zones, River bank station, 10 Server Plots, Upgrade props, Office, Village
    this.renderStructuresLayer(
      ctx,
      state,
      stats,
      avatar,
      activeZone,
      manualPumping,
      inspectedPlotId,
      displayOpts,
      hoverTarget
    );

    // Layer 5: Player, NPCs, Haulers, Protesters, Birds, Steam, Sparks, Dialogue, Popups
    this.renderEntitiesAndEffectsLayer(
      ctx,
      state,
      stats,
      popups,
      upgradeEffects,
      avatar,
      nearbyNpc,
      protesters,
      haulers,
      hoverTarget,
      pacoTour
    );

    ctx.restore();

    // Weather & Day/Night atmospheric layer (sky tint, twinkling stars, clouds & pixel raindrops)
    this.renderWeatherOverlay(ctx, weather, state.dayTime ?? 0.28, camX, camY);

    // REDISEÑO: polvo de sequía en coordenadas del mundo. Se desvanece
    // antes de reaparecer; no se desliza con la cámara ni tapa el HUD.
    if (riverPct < .45 && weather.kind !== 'rain') {
      ctx.save();
      const stress=Math.max(0,Math.min(1,(.45-riverPct)/.45));
      for(let i=0;i<54;i++){
        const raw=this.blinkTimer*(.10+(i%5)*.016)+i*.271;
        const p=raw-Math.floor(raw);
        const wx=170+(i*97%720)+p*(22+i%5*7);
        const wy=18+(i*53%500)+Math.sin(p*Math.PI*2+i)*3;
        const x=wx-camX,y=wy-camY;
        if(x<0||x>this.viewW||y<0||y>this.viewH)continue;
        const alpha=stress*Math.sin(p*Math.PI)*(.13+(i%4)*.045);
        ctx.fillStyle='rgba(219,184,132,'+alpha+')';
        ctx.fillRect(Math.round(x),Math.round(y),1+i%3,1);
      }
      ctx.restore();
    }

    // Layer 6: Off-screen arrows & Minimap
    this.renderScreenHUDLayer(
      ctx,
      state,
      stats,
      upgradeEffects,
      protesters,
      avatar,
      inspectedPlotId,
      camX,
      camY,
      insets,
      displayOpts
    );

    // La lluvia, la noche y las partículas no oscurecen los diálogos.
    if(pacoTour?.active&&pacoTour.speechText)
      this.drawDialoguePanel(ctx,'paco','Don Paco',pacoTour.speechText,riverPct,insets,0);
    else if(!pacoTour?.active&&this.pet&&this.pet.elapsed>=.65)
      this.drawDialoguePanel(ctx,'hero','Protagonista',PET_SPEECH,riverPct,insets);
    else if(!pacoTour?.active&&playerSpeech)
      this.drawDialoguePanel(ctx,'hero','Protagonista',playerSpeech,riverPct,insets);
    else if(!pacoTour?.active&&nearbyNpc)
      this.drawDialoguePanel(ctx,nearbyNpc.id,nearbyNpc.name,nearbyNpc.text,riverPct,insets,state.publicOpinion < -10 || riverPct < .55 ? 2 : riverPct < .75 ? 3 : 1);
    else this.dialogueKey='';

    ctx.restore();
  }

  private renderWeatherOverlay(
    ctx: CanvasRenderingContext2D,
    weather: WeatherState,
    dayTime: number,
    camX: number,
    camY: number
  ): void {
    const t = ((dayTime % 1) + 1) % 1;
    const phase = getDayPhase(t);

    if (phase === 'dawn') {
      const k = 1 - Math.abs((t - 0.15) / 0.07);
      ctx.fillStyle = `rgba(251, 146, 60, ${(0.12 * Math.max(0.2, k)).toFixed(3)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    } else if (phase === 'dusk') {
      const p = (t - 0.68) / 0.14;
      const warmA = Math.max(0, 1 - p * 1.4) * 0.16;
      const coolA = Math.max(0, p) * 0.24;
      if (warmA > 0.01) {
        ctx.fillStyle = `rgba(217, 119, 6, ${warmA.toFixed(3)})`;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (coolA > 0.01) {
        ctx.fillStyle = `rgba(17, 24, 58, ${coolA.toFixed(3)})`;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
    } else if (phase === 'night') {
      ctx.fillStyle = 'rgba(10, 16, 42, 0.34)';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Warm window/lantern glows around key landmarks so night feels cozy and readable
      const lights: [number, number, number][] = [
        [216, 90, 18],   // Pescaderia lantern
        [784, 114, 24],  // Tienda sign
        [478, 456, 20],  // Herreria forge glow
        [534, 456, 18],  // Panaderia oven glow
        [592, 456, 16],  // Casa Carmen
        [718, 456, 18],  // Bar El Grifo Seco
        [772, 456, 16],  // Fruteria
        [826, 452, 22],  // Granja Mateo
        [660, 450, 22],  // Plaza fountain lamp
      ];
      for (const [lx, ly, rad] of lights) {
        const sx = Math.round(lx - camX);
        const sy = Math.round(ly - camY);
        if (sx < -40 || sx > this.viewW + 40 || sy < -40 || sy > this.viewH + 40) continue;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.11)';
        ctx.fillRect(sx - rad, sy - Math.round(rad * 0.65), rad * 2, Math.round(rad * 1.3));
        ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
        ctx.fillRect(sx - Math.round(rad * 0.5), sy - Math.round(rad * 0.35), rad, Math.round(rad * 0.7));
      }

      // Subtle fireflies/starlight glints on clear nights
      if (weather.kind === 'clear') {
        for (let i = 0; i < 14; i++) {
          const sx = ((i * 73 + 29) % (this.viewW - 20)) + 10;
          const sy = ((i * 47 + 17) % (this.viewH - 20)) + 10;
          const tw = Math.sin(this.blinkTimer * 3 + i * 1.4);
          if (tw > 0.35) {
            ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(186, 230, 253, 0.45)';
            ctx.fillRect(sx, sy, 1, 1);
          }
        }
      }
    }

    if (weather.kind === 'cloudy') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Terrain-anchored cloud shadows (static in world coordinates so camera movement never drags them)
      const terrainClouds: ReadonlyArray<[number, number, number, number]> = [
        [52, 74, 108, 30],
        [318, 42, 126, 34],
        [632, 66, 118, 32],
        [178, 242, 112, 30],
        [498, 266, 134, 34],
        [734, 386, 116, 32],
        [114, 410, 104, 28],
      ];
      for (const [wx, wy, cw, ch] of terrainClouds) {
        const sx = Math.round(wx - camX);
        const sy = Math.round(wy - camY);
        if (sx + cw < -12 || sx > this.viewW + 12 || sy + ch < -12 || sy > this.viewH + 12) continue;
        ctx.fillStyle = 'rgba(8, 13, 24, 0.16)';
        ctx.fillRect(sx, sy, cw, ch);
        ctx.fillRect(sx + Math.round(cw * 0.18), sy - 7, Math.round(cw * 0.64), ch + 14);
        ctx.fillStyle = 'rgba(8, 13, 24, 0.09)';
        ctx.fillRect(sx + Math.round(cw * 0.28), sy - 11, Math.round(cw * 0.44), ch + 22);
      }
    } else if (weather.kind === 'rain' || this.raindrops.length > 0) {
      if (weather.kind === 'rain') {
        ctx.fillStyle = 'rgba(10, 22, 40, 0.24)';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }

      for (let i = 0; i < this.raindrops.length; i++) {
        const d = this.raindrops[i];
        const rx = Math.round(d.x);
        const ry = Math.round(d.y);
        if (d.splashTimer > 0) {
          ctx.fillStyle = 'rgba(115, 239, 247, 0.72)';
          ctx.fillRect(rx - 2, ry, 2, 1);
          ctx.fillRect(rx + 1, ry, 2, 1);
          continue;
        }
        ctx.fillStyle = i % 3 === 0 ? 'rgba(115, 239, 247, 0.75)' : 'rgba(56, 189, 248, 0.58)';
        for (let step = 0; step < d.len; step++) {
          ctx.fillRect(rx - Math.floor(step * 0.35), ry + step, 1, 1);
        }
      }
    }
  }

  private drawCornerBrackets(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    tag?: string
  ): void {
    const len = 5;
    ctx.fillStyle = color;
    // Top-left
    ctx.fillRect(x, y, len, 1);
    ctx.fillRect(x, y, 1, len);
    // Top-right
    ctx.fillRect(x + w - len, y, len, 1);
    ctx.fillRect(x + w - 1, y, 1, len);
    // Bottom-left
    ctx.fillRect(x, y + h - 1, len, 1);
    ctx.fillRect(x, y + h - len, 1, len);
    // Bottom-right
    ctx.fillRect(x + w - len, y + h - 1, len, 1);
    ctx.fillRect(x + w - 1, y + h - len, 1, len);

    if (tag) {
      ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
      const tw = tag.length * 5 + 6;
      const tx = Math.round(x + w / 2 - tw / 2);
      const ty = Math.round(y - 3);
      ctx.fillStyle = 'rgba(9, 13, 20, 0.94)';
      ctx.fillRect(tx, ty - 7, tw, 9);
      ctx.fillStyle = color;
      ctx.fillRect(tx, ty - 7, tw, 1);
      ctx.fillRect(tx, ty + 1, tw, 1);
      ctx.fillText(tag, tx + 3, ty);
    }
  }

  private renderTerrainLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    riverPct: number,
    avatar: PlayerAvatarState,
    hoverTarget: WorldHoverTarget | null
  ): void {
    const u = state.upgrades;

    // Base biome grass -> parched earth as river dries
    // Interpolate visual colors only; simulation thresholds remain unchanged.
    const water = Math.max(0, Math.min(1, riverPct));
    const blend = (a: number[], b: number[], t: number): string =>
      'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
    const palette = (dry: number[], stressed: number[], lush: number[]): string =>
      water < 0.5 ? blend(dry, stressed, water * 2) : blend(stressed, lush, (water - 0.5) * 2);
    // Arte de producción modular; mantener el paisaje anterior de respaldo.
    const productionReady=this.terrainArt.landscape(ctx,WORLD_W,WORLD_H,riverPct,this.blinkTimer,this.currentWeatherKind==='rain');
    const landscapeReady=productionReady||this.conceptArt.landscape(ctx,WORLD_W,WORLD_H,riverPct);
    if (!landscapeReady) {
    const grassBase = palette([121, 86, 59], [117, 107, 64], [52, 122, 69]);
    const grassAlt = palette([137, 100, 71], [133, 118, 74], [67, 139, 76]);
    ctx.fillStyle = grassBase;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Deterministic, world-anchored ground detail. Purely decorative:
    // roads, water and structures are painted over this layer.
    const healthy = riverPct > 0.5;
    const severe = riverPct <= 0.22;
    const groundColors = healthy
      ? [grassAlt, '#39794a', '#245b39', '#59994e']
      : severe
        ? [grassAlt, '#79563b', '#493529', '#98734e']
        : [grassAlt, '#827447', '#514a30', '#9b8950'];
    for (let gy = 16; gy < WORLD_H - 16; gy += 16) {
      for (let gx = 16; gx < WORLD_W - 16; gx += 16) {
        const seed = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
        const x = gx + seed % 11;
        const y = gy + (seed >>> 8) % 11;
        ctx.fillStyle = groundColors[(seed >>> 16) % groundColors.length];
        ctx.fillRect(x, y, 2 + seed % 4, 2);
        if (healthy && seed % 13 === 0 && (seed >>> 12) % 100 < Math.round((water - 0.5) * 200)) {
          ctx.fillStyle = '#347443';
          ctx.fillRect(x + 1, y - 2, 1, 4);
          ctx.fillStyle = seed % 2 === 0 ? '#f6ce69' : '#eaa0bd';
          ctx.fillRect(x, y - 3, 3, 1);
          ctx.fillRect(x + 1, y - 4, 1, 3);
        } else if (water < 0.5 && seed % 5 === 0 && (seed >>> 12) % 100 < Math.round((0.5 - water) * 200)) {
          ctx.fillStyle = '#493529';
          ctx.fillRect(x, y, 5, 1);
          ctx.fillRect(x + 2, y + 1, 1, 3);
          if (severe) ctx.fillRect(x + 3, y + 3, 3, 1);
        }
      }
    }

    } // procedural ground fallback only

    // Greenwash Lv 4+: Fake bright-green astro-turf strips painted near river & courtyard
    if (u.greenwash >= 4) {
      ctx.fillStyle = '#38b764';
      ctx.fillRect(168, 200, 14, 42);
      ctx.fillRect(168, 290, 14, 38);
      ctx.fillStyle = '#a7f070';
      ctx.fillRect(170, 204, 10, 2);
      ctx.fillRect(170, 294, 10, 2);
    }

    // Keep the northern landscape open: the entrance trail and waterfall
    // meet natural ground, not a dark horizontal perimeter wall.
    // The simulation boundary and the locked entrance gate are unchanged.
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, WORLD_H - 12, WORLD_W, 12);
    ctx.fillRect(0, 0, 12, WORLD_H);
    ctx.fillRect(WORLD_W - 12, 0, 12, WORLD_H);

    ctx.fillStyle = '#475569';
    ctx.fillRect(10, WORLD_H - 12, WORLD_W - 20, 2);
    ctx.fillRect(10, 10, 2, WORLD_H - 20);
    ctx.fillRect(WORLD_W - 12, 10, 2, WORLD_H - 20);

    // Paved Campus Avenues connecting River Pump <-> 10 Server Plots <-> Tienda <-> Villa Cuenca
    if (!landscapeReady) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(192, 152, 28, 204); // West avenue by River Pump
    ctx.fillRect(192, 152, 606, 24); // North avenue (Plots 1..5 -> Tienda)
    ctx.fillRect(192, 332, 606, 24); // South avenue (Plots 6..10 -> East)
    ctx.fillRect(500, 152, 24, 204); // Central campus spine
    ctx.fillRect(774, 152, 24, 204); // East spine from Tienda down

    // Walkway curb highlights
    ctx.fillStyle = '#475569';
    ctx.fillRect(192, 152, 606, 2);
    ctx.fillRect(192, 332, 606, 2);

    // Dirt path & Fisherman's Pier (NW)
    ctx.fillStyle = '#6b5344';
    ctx.fillRect(176, 98, 44, 54);
    }
    // Top-Left One-Way Entrance Dirt Trail & Locked Wooden Gate (from Town Entrance)
    if (!landscapeReady) {
    ctx.fillStyle = '#6b5344';
    ctx.fillRect(240, 12, 26, 140);
    ctx.fillStyle = '#574133';
    ctx.fillRect(239, 12, 1, 140);
    ctx.fillRect(266, 12, 1, 140);
    for (let sy = 20; sy < 148; sy += 16) {
      ctx.fillStyle = '#856a58';
      ctx.fillRect(245 + (sy % 7), sy, 3, 2);
      ctx.fillRect(256 - (sy % 5), sy + 6, 2, 2);
    }
    }
    // Closed wooden barrier blocking any return up the trail
    ctx.fillStyle = '#451a03';
    ctx.fillRect(236, 8, 4, 10);
    ctx.fillRect(266, 8, 4, 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(236, 10, 34, 3);
    ctx.fillRect(236, 14, 34, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(251, 11, 4, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(252, 12, 2, 2);

    // Poblado "Villa Cuenca" Cobblestone Plaza & Connecting Street (SE)
    if (!landscapeReady) {
    ctx.fillStyle = riverPct >= 0.45 ? '#475569' : '#57534e';
    ctx.fillRect(668, 356, 40, 64); // Street down from South Avenue
    ctx.fillStyle = riverPct >= 0.5 ? '#8c8075' : riverPct >= 0.25 ? '#756b5e' : '#665044';
    ctx.fillRect(444, 420, 474, 88);
    ctx.fillStyle = riverPct >= 0.5 ? '#c3b29a' : riverPct >= 0.25 ? '#958575' : '#94745a';
    for (let cy = 424; cy < 504; cy += 8) {
      for (let cx = 448; cx < 912; cx += 12) {
        ctx.fillRect(cx + ((cy * 3) % 5), cy, 5, 3);
      }
    }
    } // legacy plaza fallback
    // Las grietas de los nuevos adoquines están pintadas en el atlas.
    if (!productionReady && riverPct < 0.65) {
      ctx.fillStyle = '#292524';
      for (let cr = 0; cr < 7; cr++) {
        const crX = 468 + cr * 62;
        const crY = 472 + ((cr * 11) % 20);
        ctx.fillRect(crX, crY, 8, 1);
        ctx.fillRect(crX + 3, crY + 1, 1, 4);
        if (riverPct < 0.35) {
          ctx.fillRect(crX + 18, crY - 6, 9, 1);
          ctx.fillRect(crX + 21, crY - 5, 1, 5);
        }
      }
    }

    // Dust deposits accumulate on the plaza before the existing farm is drawn.
    if (!productionReady && riverPct < 0.5) {
      ctx.fillStyle = 'rgba(194, 157, 108, 0.30)';
      const count = Math.floor((0.5 - water) * 100);
      for (let i = 0; i < count; i++) {
        const x = 448 + (i * 73) % 460;
        const y = 424 + (i * 29) % 78;
        ctx.fillRect(x, y, 3 + i % 4, 1);
      }
    }

    if (!this.conceptArt.garden(ctx, riverPct)) {
      // Granja de Mateo: Huerta de Zanahorias y Cebollas (no signs or labels!)
      const huertaX = 804;
      const huertaY = 470;
      const huertaW = 104;
      const huertaH = 34;
      // Wooden garden perimeter fence
      ctx.fillStyle = riverPct >= 0.35 ? '#78350f' : '#573b2c';
      ctx.fillRect(huertaX - 2, huertaY - 1, huertaW + 4, 2);
      ctx.fillRect(huertaX - 2, huertaY + huertaH, huertaW + 4, 2);
      ctx.fillRect(huertaX + huertaW, huertaY - 1, 2, huertaH + 3);
      for (let fx = huertaX; fx <= huertaX + huertaW; fx += 12) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(fx, huertaY - 3, 2, 4);
        ctx.fillRect(fx, huertaY + huertaH - 1, 2, 4);
      }

      // Soil beds (rich moist soil -> cracked dusty soil)
      ctx.fillStyle = riverPct >= 0.55 ? '#3f2a1d' : riverPct >= 0.28 ? '#5c4332' : '#6e5642';
      ctx.fillRect(huertaX + 4, huertaY + 3, 44, 28); // Left patch: Zanahorias
      ctx.fillRect(huertaX + 54, huertaY + 3, 44, 28); // Right patch: Cebollas
      if (riverPct < 0.32) {
        ctx.fillStyle = '#24160e';
        ctx.fillRect(huertaX + 10, huertaY + 14, 14, 1);
        ctx.fillRect(huertaX + 64, huertaY + 18, 12, 1);
      }

      // Carrots (Zanahorias) on left 2 soil rows (x: 810..848) - subtle, zero text signs
      for (let row = 0; row < 2; row++) {
        const ry = huertaY + 9 + row * 12;
        ctx.fillStyle = riverPct >= 0.55 ? '#2d1c12' : '#4a3525';
        ctx.fillRect(huertaX + 6, ry + 2, 40, 2);
        for (let col = 0; col < 5; col++) {
          const cx = huertaX + 9 + col * 8;
          if (riverPct >= 0.58) {
            const sway = Math.round(Math.sin(this.blinkTimer * 2.5 + col + row) * 0.6);
            // Feathery green carrot leaves + bright orange root shoulder peeking from soil
            ctx.fillStyle = '#38b764';
            ctx.fillRect(cx + sway, ry - 4, 3, 3);
            ctx.fillStyle = '#a7f070';
            ctx.fillRect(cx + 1 + sway, ry - 5, 1, 2);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(cx, ry - 1, 3, 3);
            ctx.fillStyle = '#fb923c';
            ctx.fillRect(cx + 1, ry - 1, 1, 2);
          } else if (riverPct >= 0.30) {
            // Wilting olive tops & smaller pale carrot tops
            ctx.fillStyle = '#84a93c';
            ctx.fillRect(cx + 1, ry - 3, 2, 2);
            ctx.fillStyle = '#ea580c';
            ctx.fillRect(cx, ry, 2, 2);
          } else {
            // Dried withered stems
            ctx.fillStyle = '#785a40';
            ctx.fillRect(cx + 1, ry - 1, 2, 2);
          }
        }
      }

      // Onions (Cebollas) on right 2 soil rows (x: 860..898) - subtle, zero text signs
      for (let row = 0; row < 2; row++) {
        const ry = huertaY + 9 + row * 12;
        ctx.fillStyle = riverPct >= 0.55 ? '#2d1c12' : '#4a3525';
        ctx.fillRect(huertaX + 56, ry + 2, 40, 2);
        for (let col = 0; col < 5; col++) {
          const cx = huertaX + 59 + col * 8;
          const isPurple = (col + row) % 2 === 1;
          if (riverPct >= 0.58) {
            const sway = Math.round(Math.sin(this.blinkTimer * 2.2 + col * 1.3) * 0.6);
            // Slender green onion stalks
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(cx + 1 + sway, ry - 6, 1, 5);
            ctx.fillRect(cx + 2 + sway, ry - 5, 1, 4);
            // Plump onion bulb (white or purple)
            ctx.fillStyle = isPurple ? '#c084fc' : '#f1f5f9';
            ctx.fillRect(cx, ry - 2, 3, 3);
            ctx.fillStyle = isPurple ? '#9333ea' : '#cbd5e1';
            ctx.fillRect(cx + 2, ry - 1, 1, 2);
          } else if (riverPct >= 0.30) {
            ctx.fillStyle = '#a3a338';
            ctx.fillRect(cx + 1, ry - 3, 2, 2);
            ctx.fillStyle = isPurple ? '#a855f7' : '#d6d3d1';
            ctx.fillRect(cx, ry - 1, 2, 2);
          } else {
            ctx.fillStyle = '#6b5344';
            ctx.fillRect(cx + 1, ry, 2, 2);
          }
        }
      }

    }

    // Subsidy Lv 1+: VIP Red & Gold carpet leading East of Tienda to Sovereign Vault
    if (u.subsidy >= 1) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(812, 114, 24, 12);
      ctx.fillStyle = '#feae34';
      ctx.fillRect(812, 114, 24, 1);
      ctx.fillRect(812, 125, 24, 1);
    }

    // Subsidy Lv 4+: Sovereign Golden Helipad at (826, 184)
    if (u.subsidy >= 4) {
      const hx = 826;
      const hy = 184;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(hx, hy, 48, 42);
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx + 2, hy + 2, 44, 38);
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(hx + 14, hy + 10, 4, 22);
      ctx.fillRect(hx + 30, hy + 10, 4, 22);
      ctx.fillRect(hx + 14, hy + 19, 20, 4);
      const beaconOn = Math.floor(this.blinkTimer * (u.subsidy >= 6 ? 8 : 4)) % 2 === 0;
      ctx.fillStyle = beaconOn ? '#fef08a' : '#b45309';
      ctx.fillRect(hx + 2, hy + 2, 3, 3);
      ctx.fillRect(hx + 43, hy + 2, 3, 3);
      ctx.fillRect(hx + 2, hy + 37, 3, 3);
      ctx.fillRect(hx + 43, hy + 37, 3, 3);
    }

    // La turbina aún no existe al inicio: no mostrar una plataforma negra.
    // Mantener las coordenadas de la mejora y su lógica de construcción.
    if(u.turbine>=1){
      ctx.save();ctx.beginPath();
      ctx.moveTo(244,238);ctx.lineTo(291,238);ctx.lineTo(294,241);
      ctx.lineTo(294,281);ctx.lineTo(291,284);ctx.lineTo(245,284);
      ctx.lineTo(242,281);ctx.lineTo(242,241);ctx.closePath();ctx.clip();
      if(!this.terrainArt.plot(ctx,242,238,52,46,true,riverPct)){
        ctx.fillStyle='#8c8070';ctx.fillRect(242,238,52,46);
      }
      ctx.restore();
    }

    // Prestige glaciers flanking the waterfall gorge in NW sector
    if (state.prestigeCount > 0) {
      drawMatrix(ctx, SPRITE_GLACIER, 22, 20);
      drawMatrix(ctx, SPRITE_GLACIER, 168, 22);
    }

    // REDISEÑO: viento compartido por la vegetación, sin mover las colisiones.
    // La lluvia aumenta el viento; la copa y las raíces tienen animaciones separadas.
    const artWind = this.currentWeatherKind === 'rain' ? 1.65 : this.currentWeatherKind === 'cloudy' ? 1.20 : 1;
    // Far-west decorative cliffside trees (across the river)
    for (const [tx, ty] of WEST_CLIFF_TREES) {
      if (!this.conceptArt.tree(ctx, tx + 5, ty + 8, 23, riverPct, tx % 3 === 0, this.blinkTimer, artWind)) {
        drawMatrix(ctx, riverPct > 0.36 ? SPRITE_TREE_TOP_LUSH : SPRITE_TREE_TOP_DRY, tx, ty);
      }
    }

    // Green-zone interactive obstacles (animated tall grass, rocks, and trees)
    // Low turf edges and survey stones sit beneath the removable vegetation.
    {
      for (const cfg of SERVER_PLOTS) {
        if (state.plots[cfg.id].built) continue;
        const { x, y, w, h } = cfg;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = 'rgba(91,73,42,.19)';
        ctx.beginPath();
        ctx.moveTo(2, 5); ctx.lineTo(w - 6, 2); ctx.lineTo(w - 2, 7);
        ctx.lineTo(w - 4, h - 3); ctx.lineTo(4, h - 2); ctx.lineTo(1, h - 7);
        ctx.closePath(); ctx.fill();
        for (const dx of [3, w - 6]) {
          ctx.fillStyle = '#675746'; ctx.fillRect(dx, h - 5, 4, 3);
          ctx.fillStyle = '#b4a085'; ctx.fillRect(dx, h - 6, 3, 2);
        }
        ctx.restore();
      }
    }
    const removedSet = getRemovedObstacleSet(state);
    const windSpeed = this.currentWeatherKind === 'rain' ? 5.2 : 2.8;
    const camX = Math.round(this.camera.x);
    const camY = Math.round(this.camera.y);
    const viewRight = camX + this.viewW + 10;
    const viewBottom = camY + this.viewH + 10;
    for (const obs of WORLD_OBSTACLES) {
      if (removedSet.has(obs.id)) continue;
      if (
        obs.x + obs.w < camX - 10 ||
        obs.x > viewRight ||
        obs.y + obs.h < camY - 10 ||
        obs.y > viewBottom
      ) {
        continue;
      }

      if (obs.kind === 'tall_grass') {
        const nearGrass = Math.hypot(avatar.x-(obs.x+obs.w/2),avatar.y-(obs.y+obs.h/2));
        const rustleAmount = Math.max(0,1-nearGrass/24)*.9;
        if (!this.conceptArt.grass(ctx, obs.x, obs.y, obs.w, obs.h, riverPct, this.blinkTimer, artWind, rustleAmount, this.grassContact.get(obs.id)||0)) {
        const distToPlayer = Math.hypot(
          avatar.x - (obs.x + obs.w / 2),
          avatar.y - (obs.y + obs.h / 2)
        );
        const rustle = distToPlayer < 24;
        const baseColor = riverPct > 0.35 ? '#27613b' : '#665039';
        const midColor = riverPct > 0.35 ? '#54a74d' : '#a18b48';
        const tipColor = riverPct > 0.35 ? '#b7d96b' : '#c2a05b';

        // No rectangular backing; even fallback grass has an organic silhouette.

        const padX = obs.w < 12 ? 2 : 3;
        const startY = obs.y + (obs.h < 12 ? 3 : 4);
        for (let gy = startY; gy < obs.y + obs.h - 1; gy += 6) {
          for (let gx = obs.x + padX; gx < obs.x + obs.w - padX; gx += 6) {
            const seed = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
            if (seed % 7 === 0) continue;
            const phase = gx * 0.25 + gy * 0.17;
            const amp = rustle ? 2.2 : 1.1;
            const spd = rustle ? 14 : windSpeed;
            const sway = Math.round(Math.sin(this.blinkTimer * spd + phase) * amp);
            // Shadow base
            ctx.fillStyle = baseColor;
            ctx.fillRect(gx, gy + 1, 3, 2);
            // Swaying grass blades (3px tall pixel blades)
            ctx.fillStyle = midColor;
            ctx.fillRect(gx + sway, gy - 2, 1, 3);
            ctx.fillRect(gx + 2 + sway, gy - 3, 1, 4);
            ctx.fillStyle = tipColor;
            ctx.fillRect(gx + sway, gy - 3, 1, 1);
            ctx.fillRect(gx + 2 + sway, gy - 4, 1, 1);
            if (riverPct > 0.5 && seed % 17 === 0) {
              ctx.fillStyle = seed % 2 === 0 ? '#f5cc69' : '#eaa0bd';
              ctx.fillRect(gx + sway - 1, gy - 4, 3, 1);
              ctx.fillRect(gx + sway, gy - 5, 1, 3);
            }
          }
        }
        }
      } else if (obs.kind === 'rock') {
        if (!this.conceptArt.rock(ctx, obs.x, obs.y, obs.w, obs.h, riverPct)) {
        const rx = obs.x;
        const ry = obs.y;
        // Ground shadow + faceted pixel rock boulder
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.fillRect(rx + 2, ry + obs.h - 3, obs.w - 2, 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(rx + 2, ry + 3, obs.w - 4, obs.h - 5);
        ctx.fillRect(rx + 4, ry + 1, obs.w - 8, obs.h - 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(rx + 3, ry + 2, obs.w - 7, obs.h - 6);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(rx + 4, ry + 3, 6, 3);
        ctx.fillRect(rx + 5, ry + 2, 4, 2);
        // Subtle moss specks when river is healthy
        if (riverPct >= 0.45) {
          ctx.fillStyle = '#38b764';
          ctx.fillRect(rx + 4, ry + obs.h - 5, 3, 2);
          ctx.fillRect(rx + obs.w - 7, ry + 4, 2, 2);
        }
        }
      } else {
        // Tree obstacle
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(obs.x + 5, obs.y + obs.h - 3, 12, 4);
        const treeMatrix = riverPct > 0.36 ? SPRITE_TREE_TOP_LUSH : SPRITE_TREE_TOP_DRY;
        const sway = Math.round(Math.sin(this.blinkTimer * 1.9 + obs.x * 0.1) * 0.6);
        // No sumar sway a x: el tronco y el ID del obstáculo son permanentes.
        if (!this.conceptArt.tree(ctx, obs.x + obs.w / 2, obs.y + obs.h - 2, Math.max(20, obs.w + 6), riverPct, obs.x % 3 === 0, this.blinkTimer, artWind)) {
          drawMatrix(ctx, treeMatrix, obs.x + 6 + sway, obs.y + 6);
        }
      }

      if (hoverTarget?.kind === 'obstacle' && hoverTarget.obstacleId === obs.id) {
        const toolId = getObstacleToolId(obs.kind);
        const hasTool = (state.upgrades[toolId] || 0) >= 1;
        const tag = hasTool
          ? obs.kind === 'tall_grass'
            ? 'PODAR GRAMA'
            : obs.kind === 'rock'
            ? 'PICAR PIEDRA'
            : 'TALAR ÁRBOL'
          : obs.kind === 'tall_grass'
          ? 'REQ. MACHETE'
          : obs.kind === 'rock'
          ? 'REQ. PICO'
          : 'REQ. HACHA';
        const color = hasTool ? '#a3e635' : '#fcd34d';
        this.drawCornerBrackets(ctx, obs.x - 2, obs.y - 2, obs.w + 4, obs.h + 4, color, tag);
      }
    }
  }

  private renderWaterLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    riverPct: number
  ): void {
    const basinX = 46;
    const basinY = 48;
    const basinW = 112;
    const basinH = WORLD_H - basinY; // Extends cleanly to the bottom edge of the map (540)

    const illustratedRiver = this.camera.x > 190 || this.conceptArt.river(ctx, WORLD_H, riverPct, this.blinkTimer);
    if (!illustratedRiver) {
    // Sandy/muddy outer banks running from waterfall base to the bottom edge of the map
    ctx.fillStyle = '#785a40';
    ctx.fillRect(basinX - 4, basinY, basinW + 8, basinH);
    // Dry riverbed mud
    ctx.fillStyle = '#523828';
    ctx.fillRect(basinX, basinY, basinW, basinH);
    ctx.fillStyle = '#3f2a1d';
    ctx.fillRect(basinX + 12, basinY, basinW - 24, basinH);

    // Cracked dry mud patterns along the banks
    ctx.fillStyle = '#24160e';
    for (let cy = basinY + 18; cy < WORLD_H - 16; cy += 36) {
      const leftX = basinX + 8 + ((cy * 5) % 14);
      const rightX = basinX + basinW - 24 - ((cy * 3) % 10);
      ctx.fillRect(leftX, cy, 14, 1);
      ctx.fillRect(leftX + 5, cy + 1, 1, 5);
      ctx.fillRect(rightX, cy + 10, 12, 1);
      ctx.fillRect(rightX + 4, cy + 6, 1, 5);
    }

    } // fallback dry riverbed

    // Continuous river channel from waterfall base (y = 46) all the way to map end (y = WORLD_H)
    const waterW = Math.max(riverPct > 0.02 ? 6 : 0, Math.round(basinW * riverPct));
    const waterH = WORLD_H - 46;
    const waterX = Math.round(102 - waterW / 2);
    const waterY = 46;

    if (waterW > 4) {
      if (!illustratedRiver) {
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(waterX, waterY, waterW, waterH);
      ctx.fillStyle = '#2992d6';
      ctx.fillRect(waterX + 3, waterY, Math.max(1, waterW - 6), waterH);

      // Layered turquoise shallows and world-anchored surface reflections.
      // All decoration stays within the existing water channel.
      if (waterW >= 16) {
        const edge = Math.min(5, Math.floor(waterW / 4));
        ctx.fillStyle = riverPct >= 0.5 ? '#36b7c5' : '#568f92';
        ctx.fillRect(waterX + 1, waterY, edge, waterH);
        ctx.fillRect(waterX + waterW - edge - 1, waterY, edge, waterH);
        const rippleTick = Math.floor(this.blinkTimer * 8);
        for (let y = waterY + 8; y < WORLD_H - 3; y += 13) {
          const span = waterW - 2 * edge - 6;
          if (span <= 0) continue;
          const x = waterX + edge + 1 + ((y * 17) % span);
          ctx.fillStyle = riverPct >= 0.5 ? '#48b8df' : '#6da0a4';
          ctx.fillRect(x, y, 4, 1);
          if ((y + rippleTick) % 5 === 0) {
            ctx.fillStyle = '#b8f1eb';
            ctx.fillRect(x + 1, y, 2, 1);
          }
        }
      }

      // Animated downward flowing current streaks & chevrons reaching the bottom edge
      const flowSpeed = 24 + 14 * riverPct;
      const flowY = Math.floor(this.blinkTimer * flowSpeed);
      const laneW = Math.max(1, waterW - 8);
      for (let seg = -24; seg < waterH + 24; seg += 20) {
        for (let col = 0; col < 3; col++) {
          if (waterW < 14 && col > 0) continue;
          const xSpread =
            waterW <= 18
              ? Math.floor(laneW / 2)
              : Math.floor(((col + 0.5) / 3) * Math.max(4, laneW - 6));
          const sx = waterX + 4 + xSpread + ((col % 2 === 0 ? 1 : -1) * ((seg >> 4) % 2));
          const sy = waterY + ((seg + flowY + col * 7) % (waterH + 16));
          if (sy >= waterY + 6 && sy < WORLD_H - 1) {
            ctx.fillStyle = col === 1 ? '#73eff7' : '#38bdf8';
            ctx.fillRect(sx, sy, 1, Math.min(5, WORLD_H - sy));
            ctx.fillStyle = col === 1 ? '#bae6fd' : '#73eff7';
            if (sy + 4 < WORLD_H) ctx.fillRect(sx + (col === 2 ? -1 : 1), sy + 3, 1, 2);
          }
        }
      }

      // Subtle bank foam shimmer along inner water edges flowing downward
      ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
      if (waterW >= 16) {
        for (let ey = waterY + (flowY % 18); ey < WORLD_H; ey += 18) {
          ctx.fillRect(waterX + 2, ey, 1, Math.min(6, WORLD_H - ey));
          ctx.fillRect(waterX + waterW - 3, (ey + 9) < WORLD_H ? ey + 9 : ey, 1, 5);
        }
      }

      } // fallback current and foam; wildlife remains independent of artwork

      if (riverPct >= 0.4 && waterW > 22) {
        for (const [index,f] of this.fish.entries()) {
          if(isDroughtCasualty('fish',index,riverPct))continue;
          const clampedY = Math.max(waterY + 14, Math.min(WORLD_H - 12, f.y));
          const bounds = illustratedRiver ? riverBounds(clampedY, riverPct) : { left: waterX, right: waterX + waterW };
          const clampedX = Math.max(bounds.left + 3, Math.min(bounds.right - 9, f.x));
          const goingRight = f.vx >= 0;
          const sprite = f.blue
            ? goingRight
              ? SPRITE_FISH_BR
              : SPRITE_FISH_BL
            : goingRight
            ? SPRITE_FISH_R
            : SPRITE_FISH_L;
          const phase=(this.blinkTimer+f.phase)%7;
          const col=phase>6.5?(f.blue?3:2):f.blue?(phase%1<.5?1:5):(phase%1<.5?0:4);
          const nativeRight=col===2||col===5;
          if (!this.conceptArt.wildlife(ctx,'wildlife-water',0,col,clampedX+3,clampedY+3,.11,nativeRight!==goingRight)&&(!f.blue || !this.conceptArt.fieldSprite(ctx, 'bluegill', clampedX + 3, clampedY + 3, 8, 5, goingRight))) {
            drawMatrix(ctx, sprite, clampedX, clampedY);
          }
        }
      }

      if (riverPct >= 0.65 && waterW > 22) {
        for (const d of this.ducks) {
          const clampedY = Math.max(waterY + 18, Math.min(WORLD_H - 16, d.y));
          const bounds = illustratedRiver ? riverBounds(clampedY, riverPct) : { left: waterX, right: waterX + waterW };
          const clampedX = Math.max(bounds.left + 3, Math.min(bounds.right - 8, d.x));
          const cycle=(this.blinkTimer+d.phase)%9;
          const col=cycle>8.4?5:cycle>7.4?4:cycle>6.8?2:cycle>6.2?3:Math.floor(cycle*3)%2;
          if (!this.conceptArt.wildlife(ctx,'wildlife-water',1,col,clampedX+2,clampedY+4,.14,d.vx<0)&&!this.conceptArt.fieldSprite(ctx, 'duck', clampedX + 2, clampedY + 4, 10, 8, d.vx >= 0)) {
            drawMatrix(ctx, d.vx >= 0 ? SPRITE_DUCK_R : SPRITE_DUCK_L, clampedX, clampedY);
          }
        }
      }

      for (const b of this.lakeBubbles) {
        const bounds = illustratedRiver ? riverBounds(b.y, riverPct) : { left: waterX, right: waterX + waterW };
        if (b.x >= bounds.left && b.x <= bounds.right - b.size && b.y >= waterY + 6 && b.y <= WORLD_H - 2) {
          ctx.fillStyle = b.size > 1 ? '#ffffff' : '#73eff7';
          ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
        }
      }
    }

    if (!illustratedRiver) {
    // Bottom bank stone culvert curbs so the river visibly exits past the bottom wall
    ctx.fillStyle = '#334155';
    ctx.fillRect(basinX - 7, WORLD_H - 14, 5, 14);
    ctx.fillRect(basinX + basinW + 2, WORLD_H - 14, 5, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(basinX - 6, WORLD_H - 14, 2, 14);
    ctx.fillRect(basinX + basinW + 4, WORLD_H - 14, 2, 14);

    } // fallback culvert

    // =========================================================================
    // TOP WATERFALL CLIFF & CASCADE (x = 40..164, y = 0..56) feeding the river
    // =========================================================================
    if (this.camera.x <= 176 && this.camera.y <= 100 && !this.conceptArt.waterfall(ctx, riverPct, this.blinkTimer)) {
    // Rocky gorge walls flanking the waterfall chute
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(38, 0, 128, 16);
    ctx.fillRect(38, 0, 14, 52);
    ctx.fillRect(152, 0, 14, 52);
    // Highlighted granite ledges
    ctx.fillStyle = '#334155';
    ctx.fillRect(40, 12, 12, 38);
    ctx.fillRect(152, 12, 12, 38);
    ctx.fillRect(42, 2, 120, 10);
    ctx.fillStyle = '#475569';
    ctx.fillRect(42, 10, 14, 4);
    ctx.fillRect(148, 10, 14, 4);
    ctx.fillRect(44, 22, 8, 4);
    ctx.fillRect(152, 26, 8, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(44, 14, 6, 2);
    ctx.fillRect(154, 14, 6, 2);

    // Waterfall chute matching current river stream width
    const fallW = Math.max(riverPct > 0.02 ? 6 : 0, Math.min(basinW - 8, waterW));
    const fallX = Math.round(102 - fallW / 2);
    // Dark wet rock behind cascade
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(52, 12, 100, 38);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(54, 14, 96, 34);

    if (fallW > 2) {
      // Top intake river stream pouring into the cliff crest (y = 0..14)
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(fallX, 0, fallW, 14);
      ctx.fillStyle = '#2992d6';
      ctx.fillRect(fallX + 2, 0, Math.max(1, fallW - 4), 14);

      // Vertical waterfall sheet (y = 14..50)
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(fallX, 14, fallW, 36);
      ctx.fillStyle = '#2992d6';
      ctx.fillRect(fallX + 2, 14, Math.max(1, fallW - 4), 36);

      // Contrasting vertical ribbons give the cascade depth.
      for (let fx = fallX + 2; fx < fallX + fallW - 3; fx += 7) {
        ctx.fillStyle = fx % 2 === 0 ? '#46c4dc' : '#2588bd';
        ctx.fillRect(fx, 15, 2, 33);
      }

      // Animated fast downward waterfall foam streaks
      const fallShift = Math.floor(this.blinkTimer * 56);
      for (let fx = fallX + 1; fx < fallX + fallW - 1; fx += 4) {
        const stripeOffset = (fx * 7) % 12;
        for (let fy = 12; fy < 50; fy += 10) {
          const drawY = 12 + ((fy - 12 + fallShift + stripeOffset) % 38);
          ctx.fillStyle = (fx + fy) % 3 === 0 ? '#ffffff' : '#73eff7';
          ctx.fillRect(fx, drawY, 2, Math.min(5, 51 - drawY));
        }
      }

      // Frothy crest lip where water spills over the cliff edge (y = 11..15)
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(fallX, 11, fallW, 3);
      ctx.fillStyle = '#ffffff';
      const lipTick = Math.floor(this.blinkTimer * 10);
      for (let lx = fallX; lx < fallX + fallW - 2; lx += 5) {
        if ((lx + lipTick) % 2 === 0) {
          ctx.fillRect(lx, 12, 3, 2);
        }
      }

      // Turbulent white/cyan splash foam pool at waterfall base (y = 46..57)
      const splashW = Math.min(basinW, fallW + 10);
      const splashX = Math.round(102 - splashW / 2);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(splashX, 47, splashW, 4);
      const foamTick = Math.floor(this.blinkTimer * 12);
      for (let sx = splashX; sx < splashX + splashW - 2; sx += 3) {
        const bob = (sx + foamTick) % 3 === 0 ? -1 : (sx + foamTick) % 2;
        ctx.fillStyle = (sx + foamTick) % 4 === 0 ? '#ffffff' : '#bae6fd';
        ctx.fillRect(sx, 48 + bob, 2, 3);
        if ((sx + foamTick) % 5 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx, 44 - (foamTick % 2), 1, 1);
        }
      }
      // Subtle mist ripple extending slightly downstream
      ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
      for (let rx = splashX + 2; rx < splashX + splashW - 4; rx += 7) {
        ctx.fillRect(rx + (foamTick % 2), 53 + ((rx + foamTick) % 3), 4, 1);
      }
    }

    } // fallback cascade

    if (riverPct < 0.6) {
      drawMatrix(ctx, SPRITE_FEATHER, 64, 210);
      drawMatrix(ctx, SPRITE_FEATHER, 134, 366);
    }

    // Bodies are drawn even with a fully dry channel; no duplicate living counterpart.
    for(const [index,f] of this.fish.entries()){
      if(!isDroughtCasualty('fish',index,riverPct))continue;
      const y=Math.max(64,Math.min(WORLD_H-20,f.y));
      const b=riverBounds(y,riverPct),full=riverBounds(y,1);
      const x=riverPct>=.4?Math.max(b.left+4,Math.min(b.right-4,f.x)):index%2?full.right-10:full.left+10;
      this.drawDroughtCorpse(ctx,'fish',index,riverPct,x,y,.11);
    }
    for(const [index,d] of this.ducks.entries()){
      const y=Math.max(64,Math.min(WORLD_H-20,d.y)),full=riverBounds(y,1);
      this.drawDroughtCorpse(ctx,'duck',index,riverPct,index%2?full.right-8:full.left+8,y,.13);
    }
    for(const [index,fr] of this.frogs.entries()){
      if(riverPct>=.55){
        const hop=Math.max(0,Math.round(Math.sin(this.blinkTimer*5+fr.phase)*2));
        if(!this.conceptArt.wildlife(ctx,'wildlife-water',2,Math.floor(this.blinkTimer*3+fr.phase)%6,fr.x,fr.y-hop,.09))drawMatrix(ctx,SPRITE_FROG,fr.x,fr.y-hop);
      }else this.drawDroughtCorpse(ctx,'frog',index,riverPct,fr.x,fr.y,.09);
    }

    // Subterranean Aquifer Drill Rig (at 168, 366) — scales visually Lv.1..8
    const aqLvl = state.upgrades.aquifer;
    if (aqLvl > 0) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(166, 362, 22, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(167, 363, 20, 20);
      ctx.fillStyle = aqLvl >= 5 ? '#475569' : '#64748b';
      ctx.fillRect(170, 359, 14, 12);

      // Bolted pad rivets (Lv.2+)
      if (aqLvl >= 2) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(168, 364, 1, 1);
        ctx.fillRect(185, 364, 1, 1);
        ctx.fillRect(168, 381, 1, 1);
        ctx.fillRect(185, 381, 1, 1);
      }

      const drillJitter = Math.floor(this.blinkTimer * (8 + aqLvl * 2)) % 2;
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(175 + drillJitter, 366, 4, 8);
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#22d3ee' : '#0e7490';
      ctx.fillRect(175, 371, 4, 4);

      if (aqLvl >= 2) {
        // North condenser drum
        ctx.fillStyle = '#155e75';
        ctx.fillRect(165, 347, 12, 11);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(167, 349, 8, 2);
      }
      if (aqLvl >= 3) {
        // Copper pressure manifold & warning beacon
        ctx.fillStyle = '#d97706';
        ctx.fillRect(178, 353, 6, 5);
        ctx.fillStyle = Math.floor(this.blinkTimer * 5) % 2 === 0 ? '#feae34' : '#78350f';
        ctx.fillRect(180, 351, 2, 2);
      }
      if (aqLvl >= 4) {
        // South auxiliary bore pump
        ctx.fillStyle = '#334155';
        ctx.fillRect(168, 391, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(172, 395, 6, 6);
      }
      if (aqLvl >= 5) {
        // Steel A-frame derrick tower over rig
        ctx.fillStyle = '#64748b';
        ctx.fillRect(172, 350, 2, 10);
        ctx.fillRect(180, 350, 2, 10);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(173, 347, 8, 3);
        ctx.fillStyle = Math.floor(this.blinkTimer * 7) % 2 === 0 ? '#ef4444' : '#fca5a5';
        ctx.fillRect(176, 345, 2, 2);
      }
      if (aqLvl >= 6) {
        // Deep north turbo-bore station
        ctx.fillStyle = '#334155';
        ctx.fillRect(168, 328, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8 + 1) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(172, 332, 6, 6);
      }
      if (aqLvl >= 7) {
        // Twin cyan stabilizer coils
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(162, 366, 4, 14);
        ctx.fillRect(188, 366, 4, 14);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(163, 368, 2, 10);
        ctx.fillRect(189, 368, 2, 10);
      }
      if (aqLvl >= 8) {
        // Max Pleistocene Mega-Extractor crown & energized bore beam
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(167, 360, 20, 2);
        ctx.fillStyle = Math.floor(this.blinkTimer * 14) % 2 === 0 ? '#ffffff' : '#73eff7';
        ctx.fillRect(176, 364, 2, 15);
      }
    }
  }

  private drawPipeSegment(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    flowActive: boolean,
    flowColor: string,
    dashCol: string,
    flowShift: number,
    thick = false
  ): void {
    const horiz = y1 === y2;
    const x = Math.min(x1, x2);
    const y = Math.min(y1, y2);
    const len = horiz ? Math.abs(x2 - x1) : Math.abs(y2 - y1);
    const outer = thick ? 9 : 7;
    const halfOut = Math.floor(outer / 2);
    const inner = thick ? 5 : 3;
    const halfIn = Math.floor(inner / 2);

    ctx.fillStyle = '#334155';
    if (horiz) ctx.fillRect(x, y - halfOut, len, outer);
    else ctx.fillRect(x - halfOut, y, outer, len);

    // Metallic edge highlights and couplings, without changing the flow channel.
    ctx.fillStyle = '#64748b';
    if (horiz) ctx.fillRect(x, y - halfOut, len, 1);
    else ctx.fillRect(x - halfOut, y, 1, len);
    ctx.fillStyle = '#b08a51';
    for (let d = 6; d + 2 <= len; d += 18) {
      if (horiz) ctx.fillRect(x + d, y - halfOut, 2, outer);
      else ctx.fillRect(x - halfOut, y + d, outer, 2);
    }

    ctx.fillStyle = '#0f172a';
    if (horiz) ctx.fillRect(x, y - halfIn, len, inner);
    else ctx.fillRect(x - halfIn, y, inner, len);

    if (flowActive) {
      ctx.fillStyle = '#1f6fb2';
      if (horiz) ctx.fillRect(x, y - halfIn, len, inner);
      else ctx.fillRect(x - halfIn, y, inner, len);

      for (let d = 0; d < len; d++) {
        const ph = (d - flowShift + 1000) % 8;
        if (ph < 4) {
          ctx.fillStyle = ph === 3 ? dashCol : flowColor;
          if (horiz) ctx.fillRect(x + d, y - halfIn, 1, inner);
          else ctx.fillRect(x - halfIn, y + d, inner, 1);
        }
      }
    }
  }

  private renderConnectionsLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    riverPct: number,
    isActivelyPumping: boolean
  ): void {
    const u = state.upgrades;
    const flowShift = Math.floor(this.pipeOffset);
    const dashCol = this.pumpFlash > 0 ? '#ffffff' : '#73eff7';
    const waterFlow = this.extractionPressure > .01 && riverPct > 0;

    if (u.pipe > 0) {
      // Main distribution spine from River -> North Row (y=142) & South Row (y=322)
      const thick = u.pipe >= 8;
      this.drawPipeSegment(ctx, 118, 260, 206, 260, waterFlow, '#22d3ee', dashCol, flowShift, thick);
      this.drawPipeSegment(ctx, 206, 260, 298, 260, waterFlow, '#22d3ee', dashCol, flowShift, thick);
      this.drawPipeSegment(ctx, 298, 142, 298, 322, waterFlow, '#22d3ee', dashCol, flowShift, thick);

      // Horizontal manifold feeding built North Row & South Row plots
      const builtPlots = SERVER_PLOTS.filter((p) => state.plots[p.id].built);
      const northBuilt = builtPlots.filter((p) => p.index <= 5);
      const southBuilt = builtPlots.filter((p) => p.index >= 6);

      if (northBuilt.length > 0) {
        const maxNX = Math.max(...northBuilt.map((p) => p.stationX));
        this.drawPipeSegment(ctx, 298, 142, maxNX, 142, waterFlow, '#22d3ee', dashCol, flowShift, thick);
        for (const p of northBuilt) {
          this.drawPipeSegment(ctx, p.stationX, 134, p.stationX, 142, waterFlow, '#22d3ee', dashCol, flowShift);
        }
      }
      if (southBuilt.length > 0) {
        const maxSX = Math.max(...southBuilt.map((p) => p.stationX));
        this.drawPipeSegment(ctx, 298, 322, maxSX, 322, waterFlow, '#22d3ee', dashCol, flowShift, thick);
        for (const p of southBuilt) {
          this.drawPipeSegment(ctx, p.stationX, 314, p.stationX, 322, waterFlow, '#22d3ee', dashCol, flowShift);
        }
      }

      if (u.pipe >= 3) {
        this.drawPipeSegment(ctx, 118, 142, 298, 142, waterFlow, '#22d3ee', dashCol, flowShift);
      }
      if (u.pipe >= 6) {
        this.drawPipeSegment(ctx, 118, 368, 224, 368, waterFlow, '#22d3ee', dashCol, flowShift);
        this.drawPipeSegment(ctx, 224, 260, 224, 368, waterFlow, '#22d3ee', dashCol, flowShift);
      }
    }

    // Aquifer feed pipe
    if (u.aquifer >= 1) {
      this.drawPipeSegment(ctx, 186, 372, 224, 372, riverPct > 0.01, '#06b6d4', '#73eff7', flowShift);
      this.drawPipeSegment(ctx, 224, 322, 224, 372, riverPct > 0.01, '#06b6d4', '#73eff7', flowShift);
    }

    // Turbine return manifold
    if (u.turbine >= 1) {
      this.drawPipeSegment(ctx, 268, 260, 298, 260, waterFlow, '#73eff7', '#ffffff', flowShift);
    }

    // Tears cryo line feeding Plot #1 (and Plot #6 at Lv 6+)
    if (u.tears >= 1) {
      this.drawPipeSegment(ctx, 304, 110, 318, 110, true, '#73eff7', '#ffffff', flowShift);
    }
    if (u.tears >= 6) {
      this.drawPipeSegment(ctx, 304, 290, 318, 290, true, '#73eff7', '#ffffff', flowShift);
    }
  }

  private drawPlotBuilding(
    ctx: CanvasRenderingContext2D,
    cfg: PlotConfig,
    state: GameState,
    stats: DerivedStats,
    isInspected: boolean,
    displayOpts: RenderDisplayOptions
  ): void {
    const u = state.upgrades;
    const plot = state.plots[cfg.id];
    const isNextToBuild = !plot.built && (!state.course || cfg.index <= limits(state.course.level).lots) && isPlotBuyUnlocked(cfg.id, state.plots);
    const isMostUrgent = plot.built && stats.mostUrgentPlotId === cfg.id;

    // REDISEÑO: sin rectángulos negros. Lote natural hasta que se habilita
    // y se limpia; después, obra de tierra y grava. El servidor conserva
    // sus indicadores/animaciones y su huella lógica.
    const remaining=plot.built?0:getPlotNatureRemaining(cfg.id,state).length;
    const prepared=!plot.built&&isNextToBuild&&state.mission?.step3PacoTour&&remaining===0;
    if(plot.built||prepared){
      const x=cfg.x,y=cfg.y,w=cfg.w,h=cfg.h;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x+3,y+1);ctx.lineTo(x+w-5,y);ctx.lineTo(x+w,y+5);
      ctx.lineTo(x+w-1,y+h-4);ctx.lineTo(x+w-5,y+h);ctx.lineTo(x+4,y+h-1);
      ctx.lineTo(x,y+h-5);ctx.lineTo(x+1,y+5);ctx.closePath();ctx.clip();
      const textured=this.terrainArt.plot(ctx,x,y,w,h,plot.built,stats.riverHealthPct/100);
      if(!textured){
      ctx.fillStyle=plot.built?'#8d8374':'#a98753';ctx.fillRect(x,y,w,h);
      for(let i=0;i<85;i++){
        const px=x+(i*37+cfg.index*13)%w,py=y+(i*23+cfg.index*7)%h;
        ctx.fillStyle=i%3===0?'#746957':i%3===1?'#bcaa8b':'#96876b';
        ctx.fillRect(px,py,1+i%3,1);
      }
      if(plot.built){
        // Losa con adoquines/grava visible a ambos lados del equipo.
        for(let py=y+3;py<y+h;py+=7)for(let px=x+3+(py%2)*3;px<x+w-4;px+=10){
          ctx.fillStyle='#776e62';ctx.fillRect(px,py,8,5);
          ctx.fillStyle='#aaa08d';ctx.fillRect(px,py,8,1);
        }
      }
      } // respaldo de textura, hasta que cargue el PNG
      if(!plot.built){
        // Estacas de obra aparecen solo después de despejar y habilitar.
        for(const [px,py] of [[x+3,y+4],[x+w-5,y+4],[x+3,y+h-5],[x+w-5,y+h-5]]){
          ctx.fillStyle='#513a25';ctx.fillRect(px,py-3,2,5);
          ctx.fillStyle='#d0ad6d';ctx.fillRect(px,py-3,1,3);
        }
        ctx.fillStyle='#d0ab62';ctx.fillRect(x+4,y+h-3,w-8,1);
      }
      ctx.restore();
    }
    if(!plot.built){
      // Cartel rural pequeño: los terrenos bloqueados no parecen obras.
      if(displayOpts.showMapLabels){
        const sx=cfg.x+cfg.w/2-9,sy=cfg.y+cfg.h-12;
        {
          ctx.fillStyle = 'rgba(44,32,22,.32)';
          ctx.fillRect(sx + 3, sy + 10, 18, 2);
          ctx.fillStyle = '#443324';
          ctx.fillRect(sx - 2, sy - 2, 22, 10);
          ctx.fillStyle = '#ba965c';
          ctx.fillRect(sx - 2, sy - 2, 21, 1);
          ctx.fillStyle = '#d2ad74';
          ctx.fillRect(sx, sy + 2, 1, 1);
          ctx.fillRect(sx + 17, sy + 2, 1, 1);
        }
        ctx.fillStyle='#513a28';ctx.fillRect(sx+8,sy+6,2,5);
        ctx.fillStyle='#553b29';ctx.fillRect(sx,sy,18,7);
        ctx.fillStyle='#ad8951';ctx.fillRect(sx,sy,18,1);
        ctx.font='bold 7px "IBM Plex Mono", Consolas, monospace';
        ctx.fillStyle=prepared?'#fcd34d':'#e2c794';
        ctx.fillText(cfg.shortLabel,sx+4,sy+6);
      }
      return;
    }

    // BUILT DATA CENTER — scales independently by hardwareLevel (1..8), coolingLevel (0..6), tankLevel (0..6)
    const hw = plot.hardwareLevel;
    const cool = plot.coolingLevel;
    const tank = plot.tankLevel;

    const {x:bx,y:by,w:bw,h:bh}=serverFootprint(cfg);
    const signal=serverSignal(plot,this.blinkTimer,cfg.index);

    // Selection highlight halo if currently inspected
    if (isInspected) {
      const pulse = Math.floor(this.blinkTimer * 6) % 2 === 0;
      ctx.fillStyle = pulse ? '#73eff7' : '#22d3ee';
      ctx.fillRect(cfg.x - 2, cfg.y - 2, cfg.w + 4, 2);
      ctx.fillRect(cfg.x - 2, cfg.y + cfg.h, cfg.w + 4, 2);
      ctx.fillRect(cfg.x - 2, cfg.y - 2, 2, cfg.h + 4);
      ctx.fillRect(cfg.x + cfg.w, cfg.y - 2, 2, cfg.h + 4);
    }

    const facadeH = Math.max(10, Math.min(16, Math.round(bh * 0.34)));
    const illustrated = this.conceptArt.server(ctx, hw, bx + bw / 2, by + bh, bw, bh);
    if (!illustrated) {
      ctx.fillStyle = hw <= 2 ? '#72513b' : '#506475';
      ctx.fillRect(bx, by, bw, bh - facadeH);
      ctx.fillStyle = '#233444';
      ctx.fillRect(bx, by + bh - facadeH, bw, facadeH);
    }
    if (u.subsidy >= 4) {
      ctx.fillStyle = '#dfb65c';
      ctx.fillRect(bx + 3, by + bh - 4, 4, 2);
    }

    // Structural cooling hardware on roof/trim (`coolingLevel` 1..6)
    if (cool >= 1) {
      // Passive intake louver on left wall (doubles at Lv.2)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx + 2, by + bh - facadeH + 3, 3, cool >= 2 ? 7 : 4);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(bx + 2, by + bh - facadeH + 4, 2, 1);
      if (cool >= 2) {
        ctx.fillRect(bx + 2, by + bh - facadeH + 7, 2, 1);
        // Copper heat-pipe along left roof trim
        ctx.fillStyle = '#d97706';
        ctx.fillRect(bx + 2, by + 3, 12, 2);
      }
      if (cool >= 3) {
        // Spinning roof exhaust fan unit
        const fx = bx + 14;
        const fy = by + 5;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(fx, fy, 7, 7);
        ctx.fillStyle = '#73eff7';
        if (Math.floor(this.blinkTimer * (10 + cool * 3) + cfg.index) % 2 === 0) {
          ctx.fillRect(fx + 1, fy + 3, 5, 1);
          ctx.fillRect(fx + 3, fy + 1, 1, 5);
        } else {
          ctx.fillRect(fx + 2, fy + 2, 3, 3);
        }
      }
      if (cool >= 4) {
        // Dual copper/cyan radiator fins along right roof
        ctx.fillStyle = '#0891b2';
        ctx.fillRect(bx + bw - 18, by + 3, 10, 3);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(bx + bw - 17, by + 4, 8, 1);
      }
      if (cool >= 5) {
        // Second high-speed roof exhaust fan
        const fx2 = bx + bw - 21;
        const fy2 = by + 5;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(fx2, fy2, 7, 7);
        ctx.fillStyle = '#a5f3fc';
        if (Math.floor(this.blinkTimer * 18 + cfg.index) % 2 === 0) {
          ctx.fillRect(fx2 + 1, fy2 + 3, 5, 1);
          ctx.fillRect(fx2 + 3, fy2 + 1, 1, 5);
        } else {
          ctx.fillRect(fx2 + 2, fy2 + 2, 3, 3);
        }
      }
      if (cool >= 6) {
        // Cryo-vapor frost rim across top roof
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(bx + 12, by + 2, Math.max(6, bw - 24), 1);
      }
    }

    // Per-plot Water Reservoir / Cistern beside left base (`tankLevel` 1..6)
    if (tank >= 1) {
      const tx = Math.max(cfg.x, bx - 5);
      const ty = by + bh - 12;
      if (tank === 1) {
        // Wooden water barrel
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx, ty + 3, 6, 8);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx + 1, ty + 4, 4, 6);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(tx + 2, ty + 4, 2, 2);
      } else if (tank === 2) {
        // Steel-banded drum
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx, ty + 1, 6, 10);
        ctx.fillStyle = '#475569';
        ctx.fillRect(tx + 1, ty + 2, 4, 8);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(tx + 2, ty + 3, 2, 3);
      } else {
        // Pressurized vertical cistern with live water level window (Lv.3..6)
        const cH = tank >= 6 ? 15 : tank >= 5 ? 13 : 11;
        const cY = by + bh - cH - 1;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx - 1, cY, 7, cH);
        ctx.fillStyle = tank >= 5 ? '#0e7490' : '#1e293b';
        ctx.fillRect(tx, cY + 1, 5, cH - 2);
        const fillH = Math.max(1, Math.round((plot.water / 100) * (cH - 4)));
        ctx.fillStyle = plot.water <= 20 ? '#ef4444' : '#73eff7';
        ctx.fillRect(tx + 1, cY + cH - 2 - fillH, 3, fillH);
        if (tank >= 4) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(tx + 5, cY + 3, 2, 2);
        }
        if (tank >= 6) {
          ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#73eff7' : '#ffffff';
          ctx.fillRect(tx + 1, cY - 1, 3, 1);
        }
      }
    }

    // Per-plot Soplador NPC (`coolingLevel` 1..6): stands beside plot blowing air onto racks
    // Lv.1-2: mouth blow | Lv.3-4: folding hand fan (abanico) | Lv.5-6: rechargeable handheld fan
    if (cool >= 1) {
      const sx = Math.min(cfg.x + cfg.w - 4, bx + bw + 2);
      const sy = by + bh - 10;
      const pose = getCoolingVisual(cool, this.blinkTimer, cfg.index);
      if (pose && this.conceptArt.coolingWorker(ctx, pose, sx, sy + 10)) {
        drawCoolingAir(ctx, pose, sx, sy + 10, this.blinkTimer, cfg.index);
      } else {
        const cycle = this.blinkTimer * (cool >= 5 ? 16 : cool >= 3 ? 9 : 5.5) + cfg.index;
        const puff = Math.sin(cycle) > 0;
        const shirtCol = cool >= 5 ? '#22d3ee' : cool >= 3 ? '#f59e0b' : '#94a3b8';

        const illustratedFan = cool >= 3 && cool <= 4 &&
          this.conceptArt.fieldSprite(ctx, 'worker-fan', sx, sy + 10, 16, 22, false);
        if (!illustratedFan) {
          // Shadow + NPC body (facing left toward building)
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(sx - 3, sy + 9, 7, 2);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(sx - 2, sy + 7, 2, 2);
          ctx.fillRect(sx + 1, sy + 7, 2, 2);
          ctx.fillStyle = shirtCol;
          ctx.fillRect(sx - 2, sy + 3, 5, 4);
          // Head + hair
          ctx.fillStyle = '#3a261e';
          ctx.fillRect(sx - 2, sy - 1, 5, 2);
          ctx.fillStyle = '#f4ccb8';
          ctx.fillRect(sx - 2, sy + 1, 4, 2);
          ctx.fillStyle = '#181e28';
          ctx.fillRect(sx - 2, sy + 1, 1, 1);
        }

        if (cool <= 2) {
          // Blowing with mouth: puffed cheek + air puffs
          if (puff) {
            ctx.fillStyle = '#fda4af';
            ctx.fillRect(sx - 3, sy + 2, 1, 1);
            ctx.fillStyle = '#73eff7';
            ctx.fillRect(sx - 6, sy + 1, 2, 1);
            ctx.fillRect(sx - 9, sy + 2, 2, 1);
          } else {
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(sx - 5, sy + 2, 1, 1);
          }
        } else if (cool <= 4) {
          // Waving folding hand fan (abanico)
          if (!illustratedFan) {
            const fanY = sy + 2 + (puff ? -2 : 1);
            ctx.fillStyle = '#f4ccb8';
            ctx.fillRect(sx - 4, sy + 4, 2, 1);
            ctx.fillStyle = '#fcd34d';
            ctx.fillRect(sx - 6, fanY, 3, 3);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(sx - 5, fanY + 1, 1, 2);
          }
          ctx.fillStyle = puff ? '#73eff7' : '#38bdf8';
          ctx.fillRect(sx - 9, sy + 1, 2, 1);
          ctx.fillRect(sx - 11, sy + 4, 2, 1);
        } else {
          // Rechargeable handheld fan with spinning blades & battery LED
          ctx.fillStyle = '#f4ccb8';
          ctx.fillRect(sx - 4, sy + 4, 2, 1);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(sx - 5, sy + 4, 1, 3); // handle
          ctx.fillStyle = '#34d399';
          ctx.fillRect(sx - 5, sy + 6, 1, 1); // charge LED
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sx - 7, sy + 1, 3, 3); // fan head
          ctx.fillStyle = '#73eff7';
          if (puff) {
            ctx.fillRect(sx - 7, sy + 2, 3, 1);
          } else {
            ctx.fillRect(sx - 6, sy + 1, 1, 3);
          }
          // Strong cool air stream
          const wave = Math.floor(this.blinkTimer * 18 + cfg.index) % 4;
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(sx - 9 - wave, sy + 1, 3, 1);
          ctx.fillRect(sx - 11 - ((wave + 2) % 4), sy + 3, 3, 1);
        }
      }
    }

    // Front Server Rack LEDs driven by this plot's hardwareLevel, water, and heat
    const ledMain = plot.heat >= 80 ? '#e43b44' : plot.heat >= 50 ? '#feae34' : '#38b764';
    const ledAlt = plot.heat >= 80 ? '#ff7777' : plot.heat >= 50 ? '#ffcd75' : '#a7f070';
    const bSpd = plot.heat >= 80 ? 12 : plot.heat >= 50 ? 6 : 3;

    const cols = hw >= 5 ? 3 : hw >= 3 ? 2 : 1;
    const rackW = Math.min(16, Math.floor((bw - 8) / cols) - 2);
    const startRx = bx + Math.floor((bw - cols * (rackW + 2)) / 2);
    const rackH = Math.max(6, facadeH - 4);
    for (let c = 0; c < cols; c++) {
      const rx = startRx + c * (rackW + 2);
      const ry = by + bh - facadeH + 2;
      if (!illustrated) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx, ry, rackW, rackH);
      }
      const leds = Math.max(2, Math.min(4, Math.floor((rackW - 1) / 3)));
      for (let l = 0; l < leds; l++) {
        const lit = signal.powered && signal.pulse && ((Math.floor(this.blinkTimer * bSpd) + c + l) % 3) !== 0;
        ctx.fillStyle = lit && plot.water > 0.5 ? (l % 2 === 0 ? ledMain : ledAlt) : '#334155';
        ctx.fillRect(rx + 1 + l * 3, ry + 2, 2, 2);
        if (rackH >= 9) {
          ctx.fillRect(rx + 1 + l * 3, ry + 5, 2, 2);
        }
        if (hw >= 8 && rackH >= 11) {
          ctx.fillRect(rx + 1 + l * 3, ry + 8, 2, 2);
        }
      }
    }

    // Per-plot Hardware Lv 3+: Floating Holo Cat badge (Gold at Lv 6+, Crown halo at Lv 8)
    if (hw >= 3) {
      const bob = Math.round(Math.cos(this.blinkTimer * 4 + cfg.index) * 1.5);
      drawMatrix(
        ctx,
        hw >= 6 ? SPRITE_CAT_HOLO_GOLD : SPRITE_CAT_HOLO,
        bx + bw - 10,
        by + 6 + bob
      );
      if (hw >= 8) {
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(bx + bw - 8, by + 4 + bob, 4, 1);
      }
    }

    // Greenwash eco stickers on built plots
    if (u.greenwash >= 1) {
      drawMatrix(ctx, SPRITE_ECO_STICKER, bx + 2, by + bh - facadeH - 6);
    }
    if (u.greenwash >= 5 && bw >= 42) {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(bx + 6, by + Math.max(12, Math.floor((bh - facadeH) / 2)), bw - 12, 4);
      ctx.fillStyle = Math.floor(this.blinkTimer * 4) % 2 === 0 ? '#a7f070' : '#38b764';
      ctx.fillRect(bx + 8, by + Math.max(13, Math.floor((bh - facadeH) / 2) + 1), bw - 16, 2);
    }

    // Quiet, local operating feedback: a steady indicator and two short steam pixels.
    if(signal.condition!=='stable'){
      ctx.fillStyle=signal.condition==='critical'||signal.condition==='dry'?'#e43b44':'#feae34';
      ctx.fillRect(bx+bw-4,by+2,2,2);
    }
    if(signal.steam){
      ctx.save();
      ctx.globalAlpha=.38*(1-signal.phase);
      ctx.fillStyle='#cbd5e1';
      const rise=Math.floor(signal.phase*9);
      ctx.fillRect(bx+Math.floor(bw/2),by-2-rise,3,2);
      ctx.fillRect(bx+Math.floor(bw/2)+4,by-5-rise,2,2);
      ctx.restore();
    }

    // Per-plot compact Water & Heat gauges + urgent beacon
    this.drawServerBarsAndUrgency(
      ctx,
      cfg.x + cfg.w / 2,
      by - 9,
      plot.water,
      plot.heat,
      isMostUrgent,
      state.carriedWater > 0,
      cfg.shortLabel,
      displayOpts.showMapHints
    );
  }

  private drawServerBarsAndUrgency(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    barY: number,
    water: number,
    heat: number,
    isMostUrgent: boolean,
    carrying: boolean,
    shortLabel: string,
    showUrgencyBeacon: boolean
  ): void {
    const cx = Math.round(centerX);
    const totalW = 34;
    const x0 = cx - Math.floor(totalW / 2);

    ctx.fillStyle = 'rgba(9, 12, 16, 0.9)';
    ctx.fillRect(x0 - 1, barY - 1, totalW + 2, 6);

    const wFill = Math.max(0, Math.min(15, Math.round((water / 100) * 15)));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x0, barY, 15, 4);
    ctx.fillStyle = water <= 18 ? '#ef4444' : water <= 45 ? '#38bdf8' : '#22d3ee';
    ctx.fillRect(x0, barY, wFill, 4);

    const hFill = Math.max(0, Math.min(15, Math.round((heat / 100) * 15)));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x0 + 19, barY, 15, 4);
    ctx.fillStyle = heat >= 80 ? '#ef4444' : heat >= 50 ? '#f59e0b' : '#a7f070';
    ctx.fillRect(x0 + 19, barY, hFill, 4);

    if (showUrgencyBeacon && isMostUrgent && carrying) {
      const bob = Math.round(Math.sin(this.blinkTimer * 7) * 1.5);
      const pulse = Math.floor(this.blinkTimer * 8) % 2 === 0;
      const tag =
        water <= 0.5 ? `${shortLabel} SIN AGUA` : carrying ? `ENTREGAR ${shortLabel}` : heat >= 55 ? `${shortLabel} CALOR` : `${shortLabel} AGUA BAJA`;
      const tw = tag.length * 5 + 4;
      const tx = cx - Math.floor(tw / 2);
      const ty = barY - 11 + bob;
      ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
      ctx.fillStyle = 'rgba(9, 12, 16, 0.94)';
      ctx.fillRect(tx, ty - 6, tw, 8);
      ctx.fillStyle =
        water <= 15 || heat >= 80 ? (pulse ? '#ef4444' : '#ffcd75') : pulse ? '#73eff7' : '#22d3ee';
      ctx.fillRect(tx, ty - 6, tw, 1);
      ctx.fillRect(tx, ty + 1, tw, 1);
      ctx.fillText(tag, tx + 2, ty);
      ctx.fillRect(cx - 1, ty + 2, 3, 1);
      ctx.fillRect(cx, ty + 3, 1, 1);
    }
  }

  private renderUpgradeStructures(ctx: CanvasRenderingContext2D, state: GameState): void {
    const u = state.upgrades;

    // 1. Reverse Hydro-Turbine on Pad (242, 238, 52, 46) — scales visually Lv.1..10
    if (u.turbine >= 1) {
      const tx = 245;
      const ty = 241;
      if(this.conceptArt.hydroTurbine(ctx,this.turbineAngle,u.turbine)){
        // Level markers are kept on the housing, not the ground.
        const lights = 1 + Math.floor((u.turbine - 1) / 2);
        for(let i=0;i<lights;i++){
          ctx.fillStyle = Math.floor(this.blinkTimer*4+i)%3===0 ? '#e4f6d1' : '#278c9b';
          ctx.fillRect(tx+5+i*3,ty+34,2,1);
        }
        if(u.turbine>=7){ctx.fillStyle='#d8b16a';ctx.fillRect(tx+3,ty+32,2,2);ctx.fillRect(tx+41,ty+32,2,2);}
      }else{
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx + 2, ty + 2, 46, 40);
      ctx.fillStyle = u.turbine >= 5 ? '#334155' : '#1e293b';
      ctx.fillRect(tx, ty, 46, 40);
      ctx.fillStyle = u.turbine >= 7 ? '#0e7490' : '#257179';
      ctx.fillRect(tx + 3, ty + 3, 40, 34);

      if (u.turbine >= 2) {
        // Copper stator busbar & output meter LEDs
        ctx.fillStyle = '#d97706';
        ctx.fillRect(tx + 4, ty + 33, 38, 2);
        const mLit = Math.floor(this.blinkTimer * 6) % 3;
        ctx.fillStyle = mLit === 0 ? '#a7f070' : '#22d3ee';
        ctx.fillRect(tx + 6, ty + 4, 4, 2);
        ctx.fillRect(tx + 12, ty + 4, 4, 2);
      }
      if (u.turbine >= 5) {
        // Twin side cyan capacitor banks
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx + 1, ty + 10, 3, 18);
        ctx.fillRect(tx + 42, ty + 10, 3, 18);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(tx + 2, ty + 12, 1, 14);
        ctx.fillRect(tx + 43, ty + 12, 1, 14);
      }

      const rot = Math.floor(this.blinkTimer * (6 + u.turbine * 2)) % 2;
      const r1x = u.turbine >= 3 ? tx + 13 : tx + 23;
      const r1y = ty + 20;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r1x - 8, r1y - 8, 16, 16);
      ctx.fillStyle = u.turbine >= 9 ? '#ffffff' : '#73eff7';
      if (rot === 0) {
        ctx.fillRect(r1x - 6, r1y - 1, 12, 2);
        ctx.fillRect(r1x - 1, r1y - 6, 2, 12);
      } else {
        ctx.fillRect(r1x - 5, r1y - 5, 3, 3);
        ctx.fillRect(r1x + 2, r1y - 5, 3, 3);
        ctx.fillRect(r1x - 5, r1y + 2, 3, 3);
        ctx.fillRect(r1x + 2, r1y + 2, 3, 3);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(r1x - 1, r1y - 1, 2, 2);

      if (u.turbine >= 3) {
        const r2x = tx + 33;
        const r2y = ty + 20;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(r2x - 8, r2y - 8, 16, 16);
        ctx.fillStyle = '#22d3ee';
        if (rot === 1) {
          ctx.fillRect(r2x - 6, r2y - 1, 12, 2);
          ctx.fillRect(r2x - 1, r2y - 6, 2, 12);
        } else {
          ctx.fillRect(r2x - 5, r2y - 5, 3, 3);
          ctx.fillRect(r2x + 2, r2y - 5, 3, 3);
          ctx.fillRect(r2x - 5, r2y + 2, 3, 3);
          ctx.fillRect(r2x + 2, r2y + 2, 3, 3);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r2x - 1, r2y - 1, 2, 2);
      }
      if (u.turbine >= 7) {
        // Glowing plasma-coolant bridge + gold rotor bolts
        ctx.fillStyle = Math.floor(this.blinkTimer * 10) % 2 === 0 ? '#73eff7' : '#22d3ee';
        ctx.fillRect(tx + 18, ty + 19, 10, 2);
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(tx + 4, ty + 2, 2, 2);
        ctx.fillRect(tx + 40, ty + 2, 2, 2);
      }
      if (u.turbine >= 9) {
        // Hyper-turbine top coolant vents & arc sparks
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(tx + 10, ty + 1, 8, 2);
        ctx.fillRect(tx + 28, ty + 1, 8, 2);
        if (Math.floor(this.blinkTimer * 14) % 2 === 0) {
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(tx + 22, ty + 12, 2, 2);
        }
      }
      }
    }

    // 2. Dev Tears Collector beside Plot #1 (288, 96) & Plot #6 (288, 276) — scales Lv.1..10
    if (u.tears === 1) {
      const tx = 290;
      const ty = 104;
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(tx, ty + 6, 12, 8);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(tx + 3, ty, 6, 7);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(tx + 4, ty + 3, 4, 3);
    } else if (u.tears >= 2 && u.tears <= 3) {
      const tx = 286;
      const ty = 96;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, ty, 18, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx + 1, ty + 1, 16, 20);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(tx + 4, ty + 8, 10, 10);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(tx + 6, ty + 3, 6, 3);
      if (u.tears >= 3) {
        // Dual glass distillery tubes & LED
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(tx + 3, ty + 4, 2, 12);
        ctx.fillRect(tx + 13, ty + 4, 2, 12);
        ctx.fillStyle = Math.floor(this.blinkTimer * 5) % 2 === 0 ? '#73eff7' : '#0ea5e9';
        ctx.fillRect(tx + 8, ty + 1, 2, 2);
      }
    } else if (u.tears >= 4) {
      const tx = 282;
      const ty = 86;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, ty, 24, 34);
      ctx.fillStyle = u.tears >= 7 ? '#26384d' : '#1e293b';
      ctx.fillRect(tx + 1, ty + 1, 22, 32);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(tx + 4, ty + 13, 16, 17);
      ctx.fillStyle = '#73eff7';
      const dropY = ty + 8 + (Math.floor(this.blinkTimer * 6) % 5);
      ctx.fillRect(tx + 11, dropY, 2, 2);
      if (u.tears >= 5) {
        // Frosted copper cooling jacket & pressure dial
        ctx.fillStyle = '#d97706';
        ctx.fillRect(tx + 2, ty + 10, 20, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(tx + 5, ty + 4, 5, 4);
      }
      if (u.tears >= 7) {
        // External frost fins & digital strip
        ctx.fillStyle = '#64748b';
        ctx.fillRect(tx - 1, ty + 14, 2, 12);
        ctx.fillRect(tx + 23, ty + 14, 2, 12);
        ctx.fillStyle = '#a5f3fc';
        ctx.fillRect(tx + 6, ty + 20, 12, 2);
      }
      if (u.tears >= 9) {
        // Golden corporate crown & glowing cryo cap
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(tx + 2, ty + 1, 20, 2);
        ctx.fillStyle = Math.floor(this.blinkTimer * 7) % 2 === 0 ? '#e0f2fe' : '#73eff7';
        ctx.fillRect(tx + 7, ty - 2, 10, 3);
      }
    }
    if (u.tears >= 6) {
      const bx = 282;
      const by = 276;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, 22, 28);
      ctx.fillStyle = u.tears >= 8 ? '#1e3a5f' : '#1e293b';
      ctx.fillRect(bx + 1, by + 1, 20, 26);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(bx + 3, by + 4, 16, 20);
      ctx.fillStyle = '#a5f3fc';
      const shimmer = Math.floor(this.blinkTimer * 5) % 4;
      ctx.fillRect(bx + 5 + shimmer, by + 10, 6, 2);
      if (u.tears >= 9) {
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(bx + 2, by + 1, 18, 2);
      }
    }

    // 3. Greenwashing Props: Fake Potted Trees, Billboard & Eco Marquee (Lv.1..6)
    if (u.greenwash >= 1) {
      drawMatrix(ctx, SPRITE_FAKE_TREE, 736, 92);
      if (u.greenwash >= 3) {
        drawMatrix(ctx, SPRITE_FAKE_TREE, 736, 114);
      }
      if (u.greenwash >= 6) {
        // Extra symmetrical plastic palm + Tienda roof illuminated eco marquee
        drawMatrix(ctx, SPRITE_FAKE_TREE, 746, 102);
        ctx.fillStyle = Math.floor(this.blinkTimer * 4) % 2 === 0 ? '#a7f070' : '#34d399';
        ctx.fillRect(764, 83, 42, 3);
      }
    }
    if (u.greenwash >= 2) {
      const bx = 362;
      const by = 200;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(bx + 2, by + 2, 34, 20);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(bx, by, 34, 18);
      ctx.fillStyle = '#38b764';
      ctx.fillRect(bx + 1, by + 1, 32, 16);
      ctx.fillStyle = '#a7f070';
      ctx.fillRect(bx + 4, by + 4, 26, 3);
      ctx.fillStyle = '#f4f4f4';
      ctx.fillRect(bx + 4, by + 10, 18, 2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 6, by + 18, 3, 6);
      ctx.fillRect(bx + 25, by + 18, 3, 6);
      if (u.greenwash >= 5) {
        // Illuminated spotlight trim on billboard
        ctx.fillStyle = Math.floor(this.blinkTimer * 5) % 2 === 0 ? '#fef08a' : '#a7f070';
        ctx.fillRect(bx + 2, by - 1, 5, 1);
        ctx.fillRect(bx + 27, by - 1, 5, 1);
      }
    }

    // 4. Subsidy Sovereign Vault & Helipad East of Tienda (Lv.1..6)
    if (u.subsidy >= 1) {
      const vx = 834;
      const vy = 86;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(vx + 2, vy + 2, 36, 36);
      ctx.fillStyle = u.subsidy >= 6 ? '#475569' : '#334155';
      ctx.fillRect(vx, vy, 36, 36);
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(vx, vy, 36, u.subsidy >= 3 ? 5 : 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(vx + 4, vy + 8, 14, 16);
      ctx.fillStyle = '#feae34';
      ctx.fillRect(vx + 8, vy + 12, 6, 8);

      if (u.subsidy >= 2) {
        // Vault steel door bolts & security roof beacon
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(vx + 5, vy + 10, 2, 2);
        ctx.fillRect(vx + 5, vy + 20, 2, 2);
        ctx.fillStyle = Math.floor(this.blinkTimer * 5) % 2 === 0 ? '#34d399' : '#065f46';
        ctx.fillRect(vx + 16, vy + 2, 3, 2);
      }
      if (u.subsidy >= 3) {
        // Twin bullion/solar roof cells
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(vx + 5, vy + 27, 10, 5);
        ctx.fillRect(vx + 20, vy + 27, 10, 5);
      }

      const dx = vx + 26;
      const dy = vy + 18;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(dx - 5, dy - 5, 10, 10);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dx - 3, dy - 3, 6, 6);
      const sweep = Math.floor(this.blinkTimer * 4) % 4;
      const tipX = sweep === 0 ? 3 : sweep === 1 ? 0 : sweep === 2 ? -3 : 0;
      const tipY = sweep === 1 ? 3 : sweep === 3 ? -3 : 0;
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(dx + tipX - 1, dy + tipY - 1, 3, 3);

      if (u.subsidy >= 6) {
        // Secondary sovereign dish & gilded roof crest
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(vx + 16, vy - 5, 6, 5);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(vx + 18, vy - 7, 2, 3);
      }

      if (u.subsidy >= 5) {
        // Parked corporate mini-helicopter on helipad (826, 184)
        const hx = 836;
        const hy = 196;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(hx + 2, hy + 11, 24, 6);
        // Landing skids
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(hx + 4, hy + 12, 18, 1);
        ctx.fillRect(hx + 7, hy + 10, 1, 2);
        ctx.fillRect(hx + 17, hy + 10, 1, 2);
        // Tail boom & rear stabilizer
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(hx + 18, hy + 5, 11, 3);
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(hx + 27, hy + 2, 2, 6);
        // Executive green/gold fuselage & cockpit glass
        ctx.fillStyle = '#065f46';
        ctx.fillRect(hx + 4, hy + 3, 16, 8);
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(hx + 5, hy + 8, 14, 2);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(hx + 5, hy + 4, 6, 4);
        // Main rotor mast & slow idle blade sweep
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(hx + 11, hy + 1, 2, 2);
        const rPhase = Math.floor(this.blinkTimer * (u.subsidy >= 6 ? 10 : 3)) % 2;
        ctx.fillStyle = u.subsidy >= 6 ? 'rgba(255,205,117,0.85)' : '#e2e8f0';
        if (rPhase === 0) {
          ctx.fillRect(hx - 1, hy + 1, 26, 1);
        } else {
          ctx.fillRect(hx + 4, hy, 16, 1);
          ctx.fillRect(hx + 11, hy - 2, 2, 5);
        }
      }
    }
  }

  private renderStructuresLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    stats: DerivedStats,
    avatar: PlayerAvatarState,
    activeZone: ActiveZone,
    manualPumping: boolean,
    inspectedPlotId: PlotId | null,
    displayOpts: RenderDisplayOptions,
    hoverTarget: WorldHoverTarget | null
  ): void {
    // Station proximity is handled by gameplay, without ground interaction markers.
    // Operador Aura Ring beneath player's feet
    const auraLvl = state.upgrades.aura;
    if (auraLvl > 0) {
      const pulse = Math.round(Math.sin(this.blinkTimer * 5) * 1.5);
      const arx = Math.min(26, 8 + auraLvl * 3 + pulse);
      const ary = Math.max(4, Math.round(arx * 0.45));
      drawPixelEllipseRing(
        ctx,
        avatar.x,
        avatar.y + 1,
        arx,
        ary,
        'rgba(115, 239, 247, 0.12)',
        auraLvl >= 4 ? '#ffcd75' : '#73eff7'
      );
    }

    // 2. Riverbank Extraction Area (centered around pump station x: 206, y: 274)
    const u = state.upgrades;
    const hLvl = Math.max(1, u.harvest || 1);

    if (u.pipe === 0 && this.conceptArt.manualPump(ctx, stats.riverHealthPct / 100, hLvl, this.pumpFlash, this.pumpStrokeDuration)) {
      // Visual feedback only; keep the existing manual collection mechanics.
      const wet = stats.riverHealthPct > 2;
      if (this.pumpFlash > 0) {
        const phase = Math.min(2, Math.floor((1-this.pumpFlash/this.pumpStrokeDuration)*3));
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(173, 265 + phase, 1, 2);
        ctx.fillRect(171, 268, 3, 1);
      }
      for (let i = 1; i < Math.min(hLvl, 3); i++) {
        const x = 207 + (i-1)*5;
        ctx.fillStyle = '#594131';ctx.fillRect(x,263,4,5);
        ctx.fillStyle = wet ? '#65b7bb' : '#6a5740';ctx.fillRect(x+1,263,2,1);
      }
      if(hLvl>=4){ctx.fillStyle='#788b8d';ctx.fillRect(211,253,3,8);}
      if(hLvl>=5){ctx.fillStyle='#d4ab65';ctx.fillRect(211,253,3,1);}
    } else if (u.pipe === 0) {
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(162, 256, 16, 12);
      ctx.fillStyle = '#4d2b32';
      ctx.fillRect(166, 256, 1, 12);
      ctx.fillRect(172, 256, 1, 12);

      ctx.fillStyle = this.pumpFlash > 0 || manualPumping ? '#22d3ee' : '#2992d6';
      ctx.fillRect(180, 258, 6, 4);
      ctx.fillRect(187, 255, 4, 3);

      if (hLvl === 1) {
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(192, 244, 18, 12);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(193, 245, 16, 10);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(168, 270, 6, 4);
        ctx.fillRect(176, 272, 5, 4);
      } else if (hLvl <= 3) {
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(191, 242, 24, 16);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(193, 244, 20, 12);
        ctx.fillStyle = '#2992d6';
        ctx.fillRect(195, 246, 16, 8);
        const bucketCount = hLvl >= 3 ? 3 : 2;
        for (let b = 0; b < bucketCount; b++) {
          const bkx = 184 + b * 8;
          const bky = 260;
          ctx.fillStyle = hLvl >= 3 ? '#94a3b8' : '#7a444a';
          ctx.fillRect(bkx, bky, 5, 6);
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(bkx + 1, bky + 1, 3, 2);
        }
        if (hLvl >= 3) {
          // Lantern post & iron trough trim
          ctx.fillStyle = '#451a03';
          ctx.fillRect(216, 244, 2, 12);
          ctx.fillStyle = '#fcd34d';
          ctx.fillRect(215, 242, 4, 3);
        }
      } else {
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(180, 252, 12, 16);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(191, 242, 24, 16);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(194, 245, 18, 10);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(214, 249, 3, 3);
        ctx.fillStyle = hLvl >= 5 ? '#94a3b8' : '#7a444a';
        ctx.fillRect(201, 246, 14, 7);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(203, 244, 10, 4);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(205, 244, 4, 2);
        if (hLvl >= 5) {
          // Reinforced steel hoist frame & overflow drum
          ctx.fillStyle = '#1f6fb2';
          ctx.fillRect(194, 260, 6, 7);
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(195, 261, 4, 2);
          ctx.fillStyle = '#475569';
          ctx.fillRect(190, 239, 26, 3);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(192, 240, 6, 1);
          ctx.fillRect(208, 240, 6, 1);
        }
      }
    } else {
      // Automated Pipe Station — scales visually across pipe Lv.1..15
      const pLvl = u.pipe;
      if (!this.conceptArt.pumpStation(ctx, stats.riverHealthPct / 100, this.pumpAngle, this.extractionPressure)) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(193, 243, pLvl >= 7 ? 30 : 26, pLvl >= 10 ? 22 : 20);
        ctx.fillStyle = pLvl >= 10 ? '#334155' : '#1e293b';
        ctx.fillRect(191, 241, pLvl >= 7 ? 30 : 26, pLvl >= 10 ? 22 : 20);
        ctx.fillStyle = pLvl >= 13 ? '#73eff7' : '#22d3ee';
        ctx.fillRect(195, 245, 18, 6);

      if (pLvl >= 2) {
        // Copper intake collar & pressure gauge
        ctx.fillStyle = '#d97706';
        ctx.fillRect(184, 256, 7, 6);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(196, 253, 4, 4);
      }
      if (pLvl >= 4) {
        // Twin piston chambers & blinking status LED
        ctx.fillStyle = '#475569';
        ctx.fillRect(203, 253, 6, 6);
        ctx.fillRect(211, 253, 6, 6);
        ctx.fillStyle = Math.floor(this.blinkTimer * 7) % 2 === 0 ? '#34d399' : '#065f46';
        ctx.fillRect(192, 242, 2, 2);
      }
      if (pLvl >= 7) {
        // Industrial hazard trim & cooling radiator fins
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(193, 239, 8, 2);
        ctx.fillRect(207, 239, 8, 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(217, 244, 3, 14);
      }
      if (pLvl >= 10) {
        // Overhead gantry beam & glowing dual cyan core meters
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(189, 237, 34, 3);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(204, 254, 4, 4);
        ctx.fillRect(212, 254, 4, 4);
      }
      if (pLvl >= 13) {
        // Armored mega-pump twin exhaust stacks & beacon
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(195, 233, 5, 5);
        ctx.fillRect(209, 233, 5, 5);
        ctx.fillStyle = Math.floor(this.blinkTimer * 10) % 2 === 0 ? '#73eff7' : '#ffffff';
        ctx.fillRect(204, 235, 2, 2);
      }

      const lvY = manualPumping ? 240 + (Math.floor(this.blinkTimer * 10) % 2) * 3 : 240;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(pLvl >= 7 ? 223 : 219, lvY, 3, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(pLvl >= 7 ? 222 : 218, lvY, 5, 3);
      }
    }

    if (state.upgrades.greenwash >= 3) {
      drawMatrix(ctx, SPRITE_ECO_STICKER, 192, 253);
    }

    // 3. Draw all 10 Individual Data Center Plots
    for (const cfg of SERVER_PLOTS) {
      const hoveredPlot = hoverTarget?.kind === 'plot' && hoverTarget.plotId === cfg.id;
      this.drawPlotBuilding(
        ctx,
        cfg,
        state,
        stats,
        inspectedPlotId === cfg.id || hoveredPlot,
        displayOpts
      );
      if (hoveredPlot) {
        const plot = state.plots[cfg.id];
        const tag = plot.built
          ? `MEJORAR ${cfg.shortLabel}`
          : (!state.course || cfg.index <= limits(state.course.level).lots) && isPlotBuyUnlocked(cfg.id, state.plots)
          ? (getPlotNatureRemaining(cfg.id,state).length ? `LIMPIAR ${cfg.shortLabel}` : `CONSTRUIR ${cfg.shortLabel}`)
          : `${cfg.shortLabel} BLOQ.`;
        this.drawCornerBrackets(
          ctx,
          cfg.x - 2,
          cfg.y - 2,
          cfg.w + 4,
          cfg.h + 4,
          plot.built ? '#73eff7' : '#fcd34d',
          tag
        );
      }
    }

    // 4. Global world modules (Turbine, Tears, Greenwash, Subsidy)
    this.renderUpgradeStructures(ctx, state);

    // 5. Tienda / Upgrades Office Kiosk at (758, 86, 54, 50)
    const subLvl = state.upgrades.subsidy;
    if (!this.conceptArt.kiosk(ctx, stats.riverHealthPct / 100)) {
      ctx.fillStyle = '#214b46';
      ctx.fillRect(758, 86, 54, 50);
      ctx.fillStyle = '#32424b';
      ctx.fillRect(764, 101, 42, 22);
    }
    ctx.fillStyle = activeZone === 'office' ? '#b4f075' : '#c1985b';
    ctx.fillRect(781, 113, 8, 1);
    if (subLvl >= 2) {
      ctx.fillStyle = '#e1b35f';
      ctx.fillRect(776, 110, 18, 1);
    }
    if (subLvl >= 4) {
      ctx.fillStyle = '#982f32';
      ctx.fillRect(776, 134, 18, 4);
    }
    if (subLvl >= 6) {
      // Golden sovereign spire on Tienda roof
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(783, 74, 4, 6);
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#73eff7' : '#ffffff';
      ctx.fillRect(784, 72, 2, 2);
    }
    drawMatrix(ctx, SPRITE_ECO_STICKER, 781, 80);
    if (state.upgrades.greenwash >= 4) {
      // Decorative plastic planters flanking Tienda entrance (rendered above Tienda base)
      ctx.fillStyle = '#78350f';
      ctx.fillRect(760, 132, 6, 5);
      ctx.fillRect(804, 132, 6, 5);
      ctx.fillStyle = '#38b764';
      ctx.fillRect(761, 129, 4, 4);
      ctx.fillRect(805, 129, 4, 4);
    }

    // 5.5 Tiny interactive wooden sign beside Río Churupitono waterfall (x: 167, y: 42)
    ctx.fillStyle = '#4e3528';
    ctx.fillRect(169, 45, 2, 8);
    ctx.fillStyle = '#8b6844';
    ctx.fillRect(170, 45, 1, 7);
    ctx.fillStyle = '#533a2b';
    ctx.fillRect(164, 40, 12, 8);
    ctx.fillStyle = '#bf945e';
    ctx.fillRect(165, 40, 10, 1);
    ctx.fillStyle = '#76c9bf';
    ctx.fillRect(167, 43, 6, 1);
    ctx.fillRect(166, 44, 2, 1);
    ctx.fillRect(171, 44, 2, 1);

    if (hoverTarget?.kind === 'waterfall_sign') {
      this.drawCornerBrackets(ctx, 164, 39, 14, 15, '#73eff7', 'LETRERO');
    } else if (hoverTarget?.kind === 'extraction') {
      this.drawCornerBrackets(ctx, 186, 238, 36, 28, '#73eff7', 'EXTRACCIÓN');
    } else if (hoverTarget?.kind === 'corporate') {
      this.drawCornerBrackets(ctx, 755, 83, 60, 56, '#34d399', 'TIENDA / PR');
    }

    // 6. Fisherman Shack (NW) & Poblado "Villa Cuenca" (SE)
    this.renderVillageAndWildlifeProps(ctx, stats.riverHealthPct / 100, state.heat);

    // 7. Floating labels for Pump, Tienda, and built/urgent plot tags
    if (displayOpts.showMapLabels) {
      ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
      for (const st of STATIONS) {
        if (st.plotId) {
          const plot = state.plots[st.plotId];
          if (!plot.built) continue;
          const urgent = st.plotId === stats.mostUrgentPlotId && (state.carriedWater > 0 || plotNeedsAttention(state.plots[st.plotId].water, state.plots[st.plotId].heat));
          const inspected = st.plotId === inspectedPlotId;
          const near = Math.hypot(avatar.x - st.x, avatar.y - st.y) <= 34;
          if (!urgent && !inspected && !near) {
            const cfg = PLOT_CONFIG_MAP[st.plotId];
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(st.x - 9, st.y - 6, 18, 8);
            ctx.fillStyle = '#f59e0b';
            ctx.fillText(cfg.shortLabel, st.x - (cfg.shortLabel.length * 5) / 2, st.y);
            continue;
          }
        }
        const bob = Math.round(Math.sin(this.blinkTimer * 4 + st.x * 0.03) * 1.5);
        const labelY = st.y - 32 + bob;
        const urgent = st.plotId !== undefined && st.plotId === stats.mostUrgentPlotId && (state.carriedWater > 0 || plotNeedsAttention(state.plots[st.plotId].water, state.plots[st.plotId].heat));
        const text = urgent ? `${st.shortLabel} !` : st.label;
        const textW = text.length * 5 + 6;
        const boxX = Math.round(st.x - textW / 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(boxX, labelY - 7, textW, 9);
        ctx.fillStyle = st.plotId === inspectedPlotId ? '#73eff7' : urgent && state.carriedWater > 0 ? '#73eff7' : st.color;
        ctx.fillRect(boxX, labelY - 7, textW, 1);
        ctx.fillRect(boxX, labelY + 1, textW, 1);
        ctx.fillText(text, boxX + 3, labelY);
        ctx.fillRect(Math.round(st.x) - 1, labelY + 3, 3, 1);
        ctx.fillRect(Math.round(st.x), labelY + 4, 1, 1);
      }
    }
  }

  // Decorative roof tiles, clipped to the existing building footprint.
  private drawVillageRoofDetail(
    ctx: CanvasRenderingContext2D,
    x: number, y: number, w: number, h: number, riverPct: number
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(24, 18, 22, 0.24)';
    for (let row = 4; row < h - 1; row += 5) {
      ctx.fillRect(x, y + row, w, 1);
      for (let col = 3 + (row % 2) * 3; col < w - 1; col += 7) {
        ctx.fillRect(x + col, y + row - 3, 1, 3);
      }
    }
    ctx.fillStyle = 'rgba(255, 236, 193, 0.22)';
    ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillStyle = 'rgba(24, 18, 22, 0.38)';
    ctx.fillRect(x, y + h - 2, w, 2);
    if (riverPct < 0.35) {
      ctx.fillStyle = '#40362f';
      ctx.fillRect(x + w - 10, y + 3, 5, 2);
      ctx.fillRect(x + w - 8, y + 5, 1, 3);
    }
    ctx.restore();
  }

  private drawVillageHouse(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    roofCol: string,
    trimCol: string,
    riverPct: number
  ): void {
    const dry = riverPct < 0.35;
    const stressed = riverPct < 0.62;
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(x + 2, y + 2, w, h);
    ctx.fillStyle = dry ? '#57534e' : roofCol;
    ctx.fillRect(x, y, w, h - 14);
    ctx.fillStyle = dry ? '#78716c' : trimCol;
    ctx.fillRect(x, y + Math.floor((h - 14) / 2), w, 2);
    this.drawVillageRoofDetail(ctx, x, y, w, h - 14, riverPct);
    ctx.fillStyle = '#4d2b32';
    ctx.fillRect(x + 5, y + 3, 6, 6);
    ctx.fillStyle = dry ? '#a89a84' : stressed ? '#c4b196' : '#d6c3a5';
    ctx.fillRect(x, y + h - 14, w, 14);
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(x + Math.floor(w / 2) - 4, y + h - 10, 8, 10);
    ctx.fillStyle = dry ? '#1e293b' : stressed ? '#0ea5e9' : '#38bdf8';
    ctx.fillRect(x + 5, y + h - 10, 6, 5);
    ctx.fillRect(x + w - 11, y + h - 10, 6, 5);
    // Window frames, lintels and warm plaster edge.
    ctx.fillStyle = dry ? '#66594b' : '#f4dfb8';
    for (const wx of [x + 5, x + w - 11]) {
      ctx.fillRect(wx - 1, y + h - 11, 8, 1);
      ctx.fillRect(wx + 2, y + h - 10, 1, 5);
      ctx.fillRect(wx - 1, y + h - 5, 8, 1);
    }
    ctx.fillStyle = '#b18b64';
    ctx.fillRect(x, y + h - 1, w, 1);
    // Gradual facade cracks & wilted flowerbox
    if (stressed) {
      ctx.fillStyle = '#44403c';
      ctx.fillRect(x + 12, y + h - 12, 1, 5);
      ctx.fillRect(x + 13, y + h - 9, 2, 1);
    }
    if (dry) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(x + w - 15, y + h - 13, 1, 7);
      ctx.fillRect(x + w - 16, y + h - 8, 3, 1);
    }
    ctx.fillStyle = riverPct >= 0.65 ? '#38b764' : riverPct >= 0.35 ? '#a16207' : '#573b2c';
    ctx.fillRect(x + 4, y + h - 4, 8, 2);
    if (riverPct >= 0.65) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(x + 5, y + h - 5, 2, 1);
      ctx.fillRect(x + 9, y + h - 5, 2, 1);
    }
  }

  private renderVillageAndWildlifeProps(
    ctx: CanvasRenderingContext2D,
    riverPct: number,
    maxHeat: number
  ): void {
    if (!this.conceptArt.dock(ctx)) {
      // Wooden Fisherman Pier extending over riverbank edge (148..188, 98..112)
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(149, 111, 38, 3);
      // Support pilings
      ctx.fillStyle = '#451a03';
      ctx.fillRect(150, 108, 3, 6);
      ctx.fillRect(162, 108, 3, 6);
      // Plank deck
      ctx.fillStyle = '#78350f';
      ctx.fillRect(148, 99, 40, 12);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(148, 99, 40, 9);
      ctx.fillStyle = '#451a03';
      for (let px = 152; px < 186; px += 5) {
        ctx.fillRect(px, 99, 1, 12);
      }
      // Mooring bollard post on pier tip
      ctx.fillStyle = '#451a03';
      ctx.fillRect(149, 101, 3, 6);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(149, 100, 3, 2);

    }
    if (!this.conceptArt.fishShop(ctx, riverPct)) {
      // NW Fisherman Pescaderia Shack (204, 74, 30, 26)
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(206, 76, 30, 26);
      // Roof base (dark nautical slate blue)
      ctx.fillStyle = riverPct >= 0.35 ? '#1e3a5f' : '#334155';
      ctx.fillRect(204, 74, 30, 11);
      ctx.fillStyle = '#334155';
      ctx.fillRect(204, 74, 30, 2);
      this.drawVillageRoofDetail(ctx, 204, 74, 30, 11, riverPct);
      // Nautical blue & white striped Pescaderia awning (y = 85..90)
      for (let sx = 0; sx < 30; sx += 3) {
        ctx.fillStyle = (sx / 3) % 2 === 0 ? (riverPct >= 0.35 ? '#0284c7' : '#64748b') : '#f8fafc';
        ctx.fillRect(204 + sx, 85, Math.min(3, 30 - sx), 5);
      }
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(204, 89, 30, 1);
      // Weathered timber front wall
      ctx.fillStyle = riverPct >= 0.4 ? '#d6c3a5' : '#a89a84';
      ctx.fillRect(204, 90, 30, 10);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(204, 98, 30, 2);
      // Wooden doorway
      ctx.fillStyle = '#451a03';
      ctx.fillRect(206, 92, 6, 8);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(210, 96, 1, 1);
      // Fishmonger iced display counter window
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(214, 91, 18, 7);
      if (riverPct >= 0.35) {
        ctx.fillStyle = '#bae6fd'; // crushed ice bed
        ctx.fillRect(215, 95, 16, 3);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(216, 95, 14, 1);
        // Fresh fish displayed on ice
        ctx.fillStyle = '#f97316';
        ctx.fillRect(217, 94, 4, 2);
        if (riverPct >= 0.55) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(223, 94, 4, 2);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(228, 94, 3, 2);
        }
      }
      // Roof fish signboard
      ctx.fillStyle = '#451a03';
      ctx.fillRect(211, 68, 16, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(212, 69, 14, 5);
      ctx.fillStyle = riverPct >= 0.35 ? '#73eff7' : '#94a3b8';
      ctx.fillRect(216, 71, 5, 2);
      ctx.fillRect(221, 70, 1, 3);
      ctx.fillRect(215, 71, 1, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(217, 71, 1, 1);
      // Hanging drying fishing net & iced fish crate beside entrance
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(203, 90, 2, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(202, 92, 2, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(230, 97, 6, 4);
      if (riverPct >= 0.35) {
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(231, 97, 4, 1);
      }

    }

    // =========================================================================
    // POBLADO "VILLA CUENCA" BUILDINGS (SE) - Reacting to riverPct deterioration
    // =========================================================================

    // 1. Herrería "El Yunque" (454, 430, 48, 36)
    if (!this.conceptArt.building(ctx, 'smith', 454, 430, 48, 36, riverPct)) {
      const hx = 454;
      const hy = 430;
      const hw = 48;
      const hh = 36;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(hx + 2, hy + 2, hw, hh);
      // Brick chimney on left
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(hx + 3, hy - 7, 7, 10);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(hx + 2, hy - 8, 9, 2);
      // Dark iron roof
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(hx, hy, hw, 18);
      ctx.fillStyle = '#475569';
      ctx.fillRect(hx, hy + 8, hw, 2);
      this.drawVillageRoofDetail(ctx, hx, hy, hw, 18, riverPct);
      // Stone workshop wall
      ctx.fillStyle = riverPct >= 0.35 ? '#64748b' : '#57534e';
      ctx.fillRect(hx, hy + 18, hw, 18);
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx, hy + 34, hw, 2);
      if (riverPct < 0.55) {
        ctx.fillStyle = '#292524';
        ctx.fillRect(hx + 28, hy + 21, 1, 7);
        ctx.fillRect(hx + 29, hy + 25, 3, 1);
      }
      ctx.fillStyle = 'rgba(35, 28, 24, 0.20)';
      for (let row = 20; row < 34; row += 5) {
        ctx.fillRect(hx, hy + row, hw, 1);
      }
      // Forge glowing furnace arch on left
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hx + 4, hy + 21, 14, 13);
      const coalPulse = Math.floor(this.blinkTimer * 7) % 2 === 0;
      if (riverPct >= 0.25) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(hx + 6, hy + 28, 10, 5);
        ctx.fillStyle = coalPulse ? '#f97316' : '#feae34';
        ctx.fillRect(hx + 7, hy + 26, 8, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(hx + 9, hy + 28, 4, 2);
      } else {
        ctx.fillStyle = '#44403c'; // cold ash in severe drought
        ctx.fillRect(hx + 6, hy + 29, 10, 4);
      }
      // Hanging tools / horseshoe rack on right wall
      ctx.fillStyle = '#451a03';
      ctx.fillRect(hx + 22, hy + 21, 18, 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(hx + 24, hy + 23, 2, 7); // tongs/blade
      ctx.fillRect(hx + 30, hy + 23, 3, 3); // horseshoe
      ctx.fillRect(hx + 35, hy + 23, 2, 6);
      // Wooden workshop door
      ctx.fillStyle = '#451a03';
      ctx.fillRect(hx + 22, hy + 28, 8, 8);
      // Quenching water barrel beside door
      ctx.fillStyle = '#78350f';
      ctx.fillRect(hx + 41, hy + 27, 6, 8);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(hx + 41, hy + 30, 6, 1);
      ctx.fillStyle =
        riverPct >= 0.55 ? '#22d3ee' : riverPct >= 0.28 ? '#64748b' : '#24160e';
      ctx.fillRect(hx + 42, hy + 27, 4, 2);
      // Small anvil emblem on roof
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(hx + 20, hy + 4, 8, 3);
      ctx.fillRect(hx + 22, hy + 7, 4, 2);
    }

    // 2. Panadería "La Espiga" (512, 432, 46, 34)
    if (!this.conceptArt.building(ctx, 'bakery', 512, 432, 46, 34, riverPct)) {
      const px = 512;
      const py = 432;
      const pw = 46;
      const ph = 34;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(px + 2, py + 2, pw, ph);
      // Brick oven chimney
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(px + 4, py - 6, 6, 8);
      // Warm terracotta roof
      ctx.fillStyle = riverPct >= 0.35 ? '#b45309' : '#78716c';
      ctx.fillRect(px, py, pw, 15);
      ctx.fillStyle = riverPct >= 0.35 ? '#d97706' : '#a8a29e';
      ctx.fillRect(px, py + 7, pw, 2);
      this.drawVillageRoofDetail(ctx, px, py, pw, 15, riverPct);
      // Bakery awning (striped amber & cream)
      for (let ax = 0; ax < pw; ax += 4) {
        ctx.fillStyle = (ax / 4) % 2 === 0 ? (riverPct >= 0.35 ? '#f59e0b' : '#9ca3af') : '#fef3c7';
        ctx.fillRect(px + ax, py + 15, Math.min(4, pw - ax), 4);
      }
      // Cream plaster front wall (weathers & cracks in drought)
      ctx.fillStyle = riverPct >= 0.6 ? '#f5e6d3' : riverPct >= 0.35 ? '#d6c3a5' : '#a89a84';
      ctx.fillRect(px, py + 19, pw, 15);
      if (riverPct < 0.55) {
        ctx.fillStyle = '#57534e';
        ctx.fillRect(px + 18, py + 20, 1, 6);
        ctx.fillRect(px + 19, py + 24, 3, 1);
      }
      // Doorway
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 6, py + 23, 8, 11);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px + 12, py + 28, 1, 1);
      // Display window with warm bread loaves
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 20, py + 21, 21, 9);
      ctx.fillStyle = riverPct >= 0.4 ? '#fef08a' : '#334155';
      ctx.fillRect(px + 21, py + 22, 19, 7);
      if (riverPct >= 0.35) {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + 23, py + 26, 5, 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(px + 24, py + 25, 3, 2);
        if (riverPct >= 0.58) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px + 30, py + 26, 4, 3);
          ctx.fillRect(px + 35, py + 25, 4, 4);
        }
      }
      // Bread basket outside door
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 14, py + 30, 5, 4);
      if (riverPct >= 0.45) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(px + 15, py + 29, 3, 2);
      }
      // Golden baguette/wheat emblem on roof
      ctx.fillStyle = riverPct >= 0.4 ? '#fcd34d' : '#9ca3af';
      ctx.fillRect(px + 19, py + 3, 8, 3);
    }

    // 3. Casa de Doña Carmen, on the south side of the plaza (582, 472, 44, 34)
    if (!this.conceptArt.building(ctx, 'carmen', 582, 472, 44, 34, riverPct)) {
      this.drawVillageHouse(ctx, 582, 472, 44, 34, '#b45309', '#f59e0b', riverPct);
    }

    // 4. Detailed Village Stone Fountain (646, 438, 28, 24)
    if (!this.conceptArt.fountain(ctx, riverPct, this.blinkTimer)) {
      const fx = 646;
      const fy = 438;
      const fw = 28;
      const fh = 24;
      // Outer stone shadow & stepped octagon base
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(fx + 2, fy + 2, fw, fh);
      ctx.fillStyle = '#475569';
      ctx.fillRect(fx, fy + 2, fw, fh - 4);
      ctx.fillRect(fx + 2, fy, fw - 4, fh);
      // Carved highlight stone rim & 4 corner stone pillars
      ctx.fillStyle = riverPct >= 0.4 ? '#94a3b8' : '#78716c';
      ctx.fillRect(fx + 2, fy + 1, fw - 4, fh - 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fx + 2, fy + 1, 3, 3);
      ctx.fillRect(fx + fw - 5, fy + 1, 3, 3);
      ctx.fillRect(fx + 2, fy + fh - 4, 3, 3);
      ctx.fillRect(fx + fw - 5, fy + fh - 4, 3, 3);
      // Inner basin pool
      ctx.fillStyle =
        riverPct >= 0.45 ? '#1f6fb2' : riverPct >= 0.25 ? '#4d3b2c' : '#3f2a1d';
      ctx.fillRect(fx + 4, fy + 4, fw - 8, fh - 8);
      if (riverPct >= 0.45) {
        ctx.fillStyle = '#2992d6';
        ctx.fillRect(fx + 5, fy + 5, fw - 10, fh - 10);
      } else if (riverPct < 0.28) {
        // Cracked dry mud basin
        ctx.fillStyle = '#24160e';
        ctx.fillRect(fx + 7, fy + 9, 12, 1);
        ctx.fillRect(fx + 13, fy + 10, 1, 7);
        ctx.fillRect(fx + 10, fy + 14, 7, 1);
      }
      // Stone joints around the fountain rim.
      ctx.fillStyle = 'rgba(30, 41, 59, 0.38)';
      for (let offset = 6; offset < fw - 5; offset += 5) {
        ctx.fillRect(fx + offset, fy + 1, 1, 3);
        ctx.fillRect(fx + offset, fy + fh - 4, 1, 3);
      }
      // Center sculpted pedestal & upper bowl
      const cx = fx + 14;
      const cy = fy + 12;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 3, cy - 3, 6, 7);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - 4, cy - 4, 8, 3);
      ctx.fillRect(cx - 1, cy - 6, 2, 2);

      // Animated water jet & concentric basin ripples
      if (riverPct >= 0.55) {
        const tick = Math.floor(this.blinkTimer * 9);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(cx - 1, cy - 9 - (tick % 2), 2, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 3, cy - 7 + (tick % 2), 1, 2);
        ctx.fillRect(cx + 2, cy - 7 + ((tick + 1) % 2), 1, 2);
        // Sparkling basin ripples
        ctx.fillStyle = 'rgba(186, 230, 253, 0.8)';
        const rOff = tick % 3;
        ctx.fillRect(cx - 6 - rOff, cy + 2, 2, 1);
        ctx.fillRect(cx + 5 + rOff, cy + 2, 2, 1);
        ctx.fillRect(cx - 3, cy + 5 + (rOff % 2), 6, 1);
      } else if (riverPct >= 0.30) {
        // Weak sputter trickle
        if (Math.floor(this.blinkTimer * 4) % 2 === 0) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(cx, cy - 6, 1, 2);
        }
      }
    }

    // 5. Bar "El Grifo Seco" (696, 430, 46, 36)
    if (!this.conceptArt.building(ctx, 'tavern', 696, 430, 46, 36, riverPct)) {
      this.drawVillageHouse(ctx, 696, 430, 46, 36, '#334155', '#64748b', riverPct);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(705, 435, 28, 6);
      ctx.fillStyle = riverPct < 0.45 ? '#ef4444' : '#22d3ee';
      ctx.fillRect(707, 437, 24, 2);
    }

    // 6. Frutería del Valle (752, 432, 40, 34) - adjacent to Mateo's farm
    if (!this.conceptArt.building(ctx, 'fruit', 752, 432, 40, 34, riverPct)) {
      const fx = 752;
      const fy = 432;
      const fw = 40;
      const fh = 34;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(fx + 2, fy + 2, fw, fh);
      // Timber roof
      ctx.fillStyle = riverPct >= 0.35 ? '#15803d' : '#57534e';
      ctx.fillRect(fx, fy, fw, 14);
      ctx.fillStyle = riverPct >= 0.35 ? '#22c55e' : '#78716c';
      ctx.fillRect(fx, fy + 6, fw, 2);
      this.drawVillageRoofDetail(ctx, fx, fy, fw, 14, riverPct);
      // Green & white striped market awning
      for (let sx = 0; sx < fw; sx += 4) {
        ctx.fillStyle = (sx / 4) % 2 === 0 ? (riverPct >= 0.35 ? '#16a34a' : '#6b7280') : '#f8fafc';
        ctx.fillRect(fx + sx, fy + 14, Math.min(4, fw - sx), 4);
      }
      // Shopfront wall
      ctx.fillStyle = riverPct >= 0.45 ? '#e7d6be' : '#a89a84';
      ctx.fillRect(fx, fy + 18, fw, 16);
      // Doorway
      ctx.fillStyle = '#78350f';
      ctx.fillRect(fx + 4, fy + 22, 7, 12);
      // Stepped wooden fruit display crates out front
      ctx.fillStyle = '#78350f';
      ctx.fillRect(fx + 14, fy + 22, 24, 12);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(fx + 15, fy + 23, 10, 4);
      ctx.fillRect(fx + 27, fy + 23, 10, 4);
      ctx.fillRect(fx + 15, fy + 29, 10, 4);
      ctx.fillRect(fx + 27, fy + 29, 10, 4);
      // Colorful pixel fruits (healthy -> sparse -> empty dusty crates)
      if (riverPct >= 0.58) {
        ctx.fillStyle = '#ef4444'; // manzanas
        ctx.fillRect(fx + 16, fy + 22, 2, 2);
        ctx.fillRect(fx + 20, fy + 22, 2, 2);
        ctx.fillRect(fx + 18, fy + 24, 2, 2);
        ctx.fillStyle = '#f97316'; // naranjas
        ctx.fillRect(fx + 28, fy + 22, 2, 2);
        ctx.fillRect(fx + 32, fy + 22, 2, 2);
        ctx.fillRect(fx + 30, fy + 24, 2, 2);
        ctx.fillStyle = '#fde047'; // plátanos
        ctx.fillRect(fx + 16, fy + 28, 4, 2);
        ctx.fillRect(fx + 21, fy + 29, 3, 2);
        ctx.fillStyle = '#16a34a'; // sandías
        ctx.fillRect(fx + 28, fy + 28, 4, 3);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(fx + 33, fy + 28, 3, 3);
      } else if (riverPct >= 0.30) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(fx + 17, fy + 23, 2, 2);
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(fx + 29, fy + 23, 2, 2);
      }
      // Tiny apple pixel emblem on roof
      ctx.fillStyle = riverPct >= 0.4 ? '#ef4444' : '#78716c';
      ctx.fillRect(fx + 18, fy + 3, 4, 3);
      ctx.fillStyle = riverPct >= 0.4 ? '#4ade80' : '#78716c';
      ctx.fillRect(fx + 20, fy + 2, 2, 1);
    }

    // 7. Granja más grande de Granjero Mateo (804, 424, 58, 42)
    if (!this.conceptArt.building(ctx, 'farm', 804, 424, 58, 42, riverPct)) {
      const mx = 804;
      const my = 424;
      const mw = 58;
      const mh = 42;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(mx + 2, my + 2, mw, mh);
      // Farmhouse roof (left 38px) + Attached barn roof (right 20px)
      ctx.fillStyle = riverPct >= 0.35 ? '#991b1b' : '#57534e';
      ctx.fillRect(mx, my, 38, 22);
      ctx.fillStyle = riverPct >= 0.35 ? '#ef4444' : '#78716c';
      ctx.fillRect(mx, my + 10, 38, 2);
      ctx.fillStyle = riverPct >= 0.35 ? '#7c2d12' : '#44403c';
      ctx.fillRect(mx + 38, my + 6, 20, 16);
      // Chimney
      ctx.fillStyle = '#4d2b32';
      ctx.fillRect(mx + 6, my + 2, 6, 7);
      this.drawVillageRoofDetail(ctx, mx, my, 38, 22, riverPct);
      this.drawVillageRoofDetail(ctx, mx + 38, my + 6, 20, 16, riverPct);
      // Farmhouse & Barn lower facade
      ctx.fillStyle = riverPct >= 0.55 ? '#e7d6be' : riverPct >= 0.3 ? '#c4b196' : '#9c8b75';
      ctx.fillRect(mx, my + 22, 38, 20);
      ctx.fillStyle = riverPct >= 0.4 ? '#92400e' : '#6b5344';
      ctx.fillRect(mx + 38, my + 22, 20, 20);
      // Farmhouse door (at x=820..828, y=456 — family exits here!)
      ctx.fillStyle = '#451a03';
      ctx.fillRect(mx + 16, my + 30, 8, 12);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(mx + 22, my + 36, 1, 1);
      // Farmhouse windows & flowerboxes
      ctx.fillStyle = riverPct >= 0.35 ? '#38bdf8' : '#1e293b';
      ctx.fillRect(mx + 5, my + 28, 7, 6);
      ctx.fillRect(mx + 28, my + 28, 7, 6);
      ctx.fillStyle = riverPct >= 0.6 ? '#38b764' : '#785a40';
      ctx.fillRect(mx + 4, my + 35, 9, 2);
      if (riverPct >= 0.65) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(mx + 5, my + 34, 2, 1);
        ctx.fillRect(mx + 9, my + 34, 2, 1);
      }
      // Barn double doors + hayloft window + farm water trough
      ctx.fillStyle = '#78350f';
      ctx.fillRect(mx + 42, my + 28, 12, 14);
      ctx.fillStyle = '#fde68a'; // hay peeking in loft
      ctx.fillRect(mx + 45, my + 14, 6, 5);
      // Farm water trough outside barn
      ctx.fillStyle = '#573b2c';
      ctx.fillRect(mx + 41, my + 40, 14, 4);
      if (riverPct >= 0.45) {
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(mx + 42, my + 41, 12, 2);
      }
      // Cracks on walls during drought
      if (riverPct < 0.5) {
        ctx.fillStyle = '#292524';
        ctx.fillRect(mx + 13, my + 24, 1, 6);
        ctx.fillRect(mx + 26, my + 36, 2, 5);
      }
    }

    if (riverPct < 0.55) {
      drawMatrix(ctx, SPRITE_PROTEST_SIGN, 624, 454);
      if (riverPct < 0.32) {
        drawMatrix(ctx, SPRITE_PROTEST_SIGN, 692, 458);
      }
    }

    ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(628, 412, 68, 9);
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(628, 412, 68, 1);
    ctx.fillRect(628, 420, 68, 1);
    ctx.fillText('VILLA CUENCA', 631, 419);

    for(const {animal:a,species,index} of this.landCreatures()){
      if(landAlive(species,riverPct,maxHeat)){
        const petting=this.pet?.animal===a&&this.pet.elapsed>=.65;
        const row=(species==='deer'?2:0)+index%2;
        const frame=landFrame(species,a.phase,a.fleeing??false,petting);
        const mirror=petting?this.pet!.x<a.x:species==='rabbit'||a.fleeing?a.vx<0:Math.cos(a.phase*.8)<0;
        const ok=this.conceptArt.wildlife(ctx,'wildlife-land',row,frame,a.x,a.y,species==='rabbit'?.13:.24,mirror);
        if(!ok){
          if(species==='rabbit')drawMatrix(ctx,SPRITE_RABBIT,a.x,a.y);
          else drawMatrix(ctx,mirror?SPRITE_DEER_L:SPRITE_DEER_R,a.x,a.y);
        }
        if(this.petHover===a&&!this.pet&&!a.fleeing){
          ctx.save();ctx.font='bold 7px monospace';ctx.textAlign='center';ctx.fillStyle='#10222a';ctx.fillRect(a.x-22,a.y-(species==='deer'?32:20),44,10);ctx.fillStyle='#f1e5c7';ctx.fillText('Acariciar',a.x,a.y-(species==='deer'?24:12));ctx.restore();
        }
      }else this.drawDroughtCorpse(ctx,species,index,riverPct,a.x,a.y,species==='rabbit'?.13:.24);
    }
    // Insectos decorativos, menos abundantes al deteriorarse el valle.
    const insectCount=riverPct>=.75?12:riverPct>=.45?5:0;
    for(let i=0;i<insectCount;i++){
      const time=this.blinkTimer*.7+i*1.7;
      const x=236+(i*83)%620+Math.sin(time)*12,y=70+(i*61)%335+Math.cos(time*1.3)*8;
      this.conceptArt.wildlife(ctx,'wildlife-insects',i%3,Math.floor(this.blinkTimer*8+i)%4,x,y,.075);
    }

  }

  // INTERFAZ 2.0: panel en coordenadas de pantalla después del clima.
  // No depende de la posición del personaje, no recibe clics y respeta
  // las áreas reservadas al HUD. El texto se mide, no se corta por caracteres.
  private dialogueKey='';
  private dialogueOpenedAt=0;
  private drawDialoguePanel(ctx:CanvasRenderingContext2D, id:string, name:string,
    text:string, riverPct:number, insets:HudInsets, expression = 0):void {
    // Usar la franja inferior entre minimapa, estado y noticiero si cabe.
    // En resoluciones estrechas se mantiene el área segura superior.
    const lane=insets.dialogueLane;
    const hasLane=!!lane&&lane.right-lane.left>=208;
    const left=hasLane?lane!.left:insets.left+8;
    const right=hasLane?lane!.right:this.viewW-insets.right-8;
    const top=insets.top+8,bottom=hasLane?lane!.bottom:this.viewH-insets.bottom-8;
    const availableW=right-left,availableH=bottom-top;
    if(availableW<40||availableH<24)return;
    const width=Math.min(252,availableW);
    // No dibujar iniciales gigantes de personajes que aún no tienen arte.
    const portrait=width>=170&&availableH>=48?30:0;
    const textWidth=width-16-(portrait?portrait+7:0);
    const fontFamily='"IBM Plex Mono", Consolas, monospace';
    let font=8,lineHeight=10,lines:string[]=[];
    const wrap=()=>{
      ctx.font=font+'px '+fontFamily;
      const result:string[]=[];
      let line='';
      for(const word of text.trim().split(/\s+/)){
        const candidate=line?line+' '+word:word;
        if(ctx.measureText(candidate).width<=textWidth){line=candidate;continue;}
        if(line){result.push(line);line='';}
        for(const ch of word){
          if(line&&ctx.measureText(line+ch).width>textWidth){result.push(line);line='';}
          line+=ch;
        }
      }
      if(line.trim())result.push(line.trimEnd());
      return result;
    };
    ctx.save();
    ctx.textAlign='left';
    lines=wrap();
    while(20+lines.length*lineHeight>availableH&&font>6){
      font--;lineHeight=font+3;lines=wrap();
    }
    const height=Math.min(availableH,Math.max(portrait+10,20+lines.length*lineHeight));
    const x=Math.round(left+(availableW-width)/2),y=Math.round(bottom-height);
    const drought=Math.max(0,Math.min(1,(.75-riverPct)/.75));
    const mix=(a:number[],b:number[])=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*drought)).join(',')+')';
    const accent=mix([102,231,246],[234,172,106]);
    const edge=mix([38,100,120],[127,77,49]);
    const fill=mix([12,33,46],[43,28,25]);
    const key=id+'|'+text;
    if(key!==this.dialogueKey){this.dialogueKey=key;this.dialogueOpenedAt=this.blinkTimer;}
    ctx.globalAlpha*=Math.max(.72,Math.min(1,.72+(this.blinkTimer-this.dialogueOpenedAt)*2));
    ctx.textBaseline='alphabetic';
    const frame=(px:number,py:number,w:number,h:number)=>{
      const k=Math.min(5,w/5,h/5);
      ctx.beginPath();ctx.moveTo(px+k,py);ctx.lineTo(px+w-k,py);ctx.lineTo(px+w,py+k);
      ctx.lineTo(px+w,py+h-k);ctx.lineTo(px+w-k,py+h);ctx.lineTo(px+k,py+h);
      ctx.lineTo(px,py+h-k);ctx.lineTo(px,py+k);ctx.closePath();
    };
    ctx.fillStyle='rgba(0,0,0,.58)';frame(x+2,y+3,width,height);ctx.fill();
    frame(x,y,width,height);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.stroke();
    frame(x+2,y+2,width-4,height-4);ctx.lineWidth=.8;ctx.strokeStyle=accent;ctx.stroke();
    ctx.fillStyle=accent;ctx.fillRect(x+7,y+3,19,1);ctx.fillRect(x+width-26,y+height-4,19,1);
    const tx=x+8+(portrait?portrait+7:0);
    if(portrait){
      const px=x+7,py=y+Math.round((height-portrait)/2);
      ctx.fillStyle='#080f18';ctx.fillRect(px-1,py-1,portrait+2,portrait+2);
      ctx.fillStyle=edge;ctx.fillRect(px,py,portrait,portrait);
      if(!this.conceptArt.dialoguePortrait(ctx,id,px,py,portrait,expression)){
        ctx.font='bold 15px '+fontFamily;ctx.textAlign='center';ctx.fillStyle=accent;
        ctx.fillText(name.split(' ').map(w=>w[0]).slice(0,2).join(''),px+portrait/2,py+portrait/2+5);
        ctx.textAlign='left';
      }
      ctx.strokeStyle=accent;ctx.lineWidth=1;ctx.strokeRect(px-.5,py-.5,portrait+1,portrait+1);
    }
    ctx.save();ctx.beginPath();ctx.rect(tx,y+3,textWidth,height-6);ctx.clip();
    ctx.font='bold '+Math.min(10,font+1)+'px "Chakra Petch", "Segoe UI", sans-serif';
    ctx.fillStyle=accent;ctx.fillText(name,tx,y+11);
    ctx.font=font+'px '+fontFamily;
    ctx.fillStyle='#f0f4f5';
    for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],tx,y+13+lineHeight*(i+1));
    ctx.restore();
    ctx.restore();
  }

  private renderEntitiesAndEffectsLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    stats: DerivedStats,
    popups: FloatingPopup[],
    upgradeEffects: UpgradeEffect[],
    avatar: PlayerAvatarState,
    nearbyNpc: ActiveNpcDialogue | null,
    protesters: ProtesterEntity[],
    haulers: HaulerEntity[],
    hoverTarget: WorldHoverTarget | null,
    pacoTour: PacoTourGuideState | null = null
  ): void {
    const u = state.upgrades;
    const riverPct = stats.riverHealthPct / 100;

    this.destination=updateDestination(this.destination,avatar.targetX,avatar.targetY,this.blinkTimer);
    if(this.destination){
      const d=this.destination,age=this.blinkTimer-d.started;
      const fade=d.ended===undefined?1:Math.max(0,1-(this.blinkTimer-d.ended)/.22);
      const radius=5+Math.min(1,age/.35)*5;
      ctx.save();ctx.globalAlpha=fade;ctx.lineWidth=1;
      ctx.strokeStyle='#122b34';ctx.beginPath();ctx.ellipse(d.x,d.y,5,3,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#73eff7';ctx.beginPath();ctx.ellipse(d.x,d.y,4,2,0,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#e0f2fe';ctx.fillRect(Math.round(d.x),Math.round(d.y),1,1);
      if(age<.35){ctx.globalAlpha=fade*(1-age/.35);ctx.beginPath();ctx.ellipse(d.x,d.y,radius,radius*.55,0,0,Math.PI*2);ctx.stroke();}
      ctx.restore();
    }

    for (const tp of this.trailParticles) {
      ctx.globalAlpha = Math.max(0, 1 - tp.life / tp.maxLife);
      ctx.fillStyle = tp.color;
      ctx.fillRect(Math.round(tp.x), Math.round(tp.y), tp.size, tp.size);
    }
    ctx.globalAlpha = 1;

    this.renderGroundFX(ctx);

    // Don Paco's river boat + fishing net + Don Paco boat/pier animation
    this.renderPacoBoatAndNet(ctx, riverPct);

    // Mateo's Family (wife + 2 kids exiting farmhouse, walking around, carrying umbrellas when raining)
    for (const m of this.mateoFamily) {
      if (m.phase === 'inside') continue;
      const fx = Math.round(m.x);
      const fy = Math.round(m.y);
      const moving = m.phase === 'exiting' || m.phase === 'strolling' || m.phase === 'returning';
      const stride = moving ? Math.round(Math.sin(m.animTime * 11) * 1) : 0;
      const bodyTop = fy - (m.isChild ? 8 : 10);

      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(fx - 3, fy + 1, 6, 2);

      const familyRow = m.id === 'wife' ? 0 : m.id === 'kid1' ? 1 : 2;
      const familyFrame = moving ? 1 + Math.floor(m.animTime * 9) % 3 : 0;
      if (this.conceptArt.ruralPerson(ctx, familyRow, familyFrame, m.x, m.y, m.facing,
        this.currentWeatherKind === 'rain')) continue;

      // Hair + face
      ctx.fillStyle = m.hairColor;
      ctx.fillRect(fx - 2, bodyTop, 5, 2);
      ctx.fillStyle = '#f4ccb8';
      ctx.fillRect(fx - 2, bodyTop + 2, 4, 2);
      // Shirt/dress
      ctx.fillStyle = m.shirtColor;
      ctx.fillRect(fx - 2, bodyTop + 4, 5, m.isChild ? 3 : 4);
      // Legs
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(fx - 2 + stride, fy - 1, 2, 2);
      ctx.fillRect(fx + 1 - stride, fy - 1, 2, 2);

      // Umbrella whenever it is raining!
      if (this.currentWeatherKind === 'rain') {
        const ux = fx;
        const uy = bodyTop - 4;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(ux + 2, uy + 2, 1, 4); // umbrella handle
        ctx.fillStyle = m.umbrellaColor;
        ctx.fillRect(ux - 3, uy, 7, 2);
        ctx.fillRect(ux - 2, uy - 1, 5, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ux - 1, uy - 1, 1, 1);
      }
    }

    // Children playing around the detailed Villa Cuenca fountain (660, 450)
    for (const k of this.fountainKids) {
      const joyful = riverPct >= 0.55;
      const sluggish = riverPct >= 0.30 && riverPct < 0.55;
      const kx = joyful || sluggish
        ? Math.round(660 + Math.cos(k.angle) * k.radiusX)
        : k.restX;
      const ky = joyful || sluggish
        ? Math.round(450 + Math.sin(k.angle) * k.radiusY)
        : k.restY;
      const hop = joyful ? Math.max(0, Math.round(Math.abs(Math.sin(k.phase)) * 2.5)) : 0;
      const stride = joyful || sluggish ? Math.round(Math.sin(k.phase * 1.4) * 1) : 0;
      const topY = ky - 8 - hop + (joyful || sluggish ? 0 : 2);

      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(kx - 2, ky + 1, 5, 1);

      const kidRow = 3 + this.fountainKids.indexOf(k);
      const kidFrame = joyful ? Math.floor(k.phase*2) % 3 : sluggish ? Math.floor(k.phase) % 3 : 3;
      const kidFacing = Math.sin(k.angle) > 0 ? 'left' : 'right';
      if (this.conceptArt.ruralPerson(ctx, kidRow, kidFrame, kx, ky-hop, kidFacing)) continue;

      // Head / cap
      ctx.fillStyle = k.capColor ?? k.hairColor;
      ctx.fillRect(kx - 2, topY, 4, 2);
      ctx.fillStyle = '#f4ccb8';
      ctx.fillRect(kx - 2, topY + 2, 4, 2);
      // Shirt
      ctx.fillStyle = k.shirtColor;
      ctx.fillRect(kx - 2, topY + 4, 4, 3);
      // Animated arms waving when joyful
      if (joyful) {
        const wave = Math.floor(k.phase) % 2 === 0 ? -1 : 0;
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(kx - 3, topY + 4 + wave, 1, 2);
        ctx.fillRect(kx + 2, topY + 4 - wave, 1, 2);
      }
      // Legs
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(kx - 2 + stride, ky - 1 - hop, 1, 2);
      ctx.fillRect(kx + 1 - stride, ky - 1 - hop, 1, 2);
    }

    // NPCs (with custom blacksmith hammering, baker hat, greengrocer apron, farmer hat)
    for (const npc of NPCS) {
      if (npc.id === 'paco' && (this.pacoTrip.phase !== 'idle' || pacoTour?.active)) {
        continue; // Rendered dynamically via renderPacoBoatAndNet or guided tour
      }
      const nx = Math.round(npc.x - 4);
      const bobIdle = npc.id === 'bruno' ? 0 : Math.round(Math.sin(this.blinkTimer * 3 + npc.x * 0.05) * 0.6);
      const ny = Math.round(npc.y - 10 + bobIdle);
      const illustratedNpc = npc.id === 'paco'
        ? this.conceptArt.paco(ctx, npc.x, npc.y + 1, 'left', nearbyNpc?.id === 'paco' ? 'talk' : 'idle', this.blinkTimer)
        : this.conceptArt.villager(ctx, npc.id, npc.x, npc.y, this.blinkTimer, nearbyNpc?.id === npc.id, avatar.x, riverPct);
      if (illustratedNpc && npc.id === 'bruno') {
        const ax = Math.round(npc.x - 15);
        const ay = Math.round(npc.y - 4);
        if (!this.conceptArt.forgeAnvil(ctx, ax + 4, ay + 6)) {
          ctx.fillStyle = '#27303b';
          ctx.fillRect(ax, ay + 3, 8, 3);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(ax - 1, ay, 10, 3);
        }
        if (riverPct >= 0.25) {
          const phase = ((this.blinkTimer + npc.x * .017) % 4.2) / 4.2;
          const cycle = (phase - .88) / .12;
          const striking = riverPct >= .72 && cycle >= 0 && cycle < .22 && nearbyNpc?.id !== 'bruno';
          ctx.fillStyle = striking ? '#fff0a3' : '#e88736';
          ctx.fillRect(ax + 2, ay - 1, 4, 1);
          if (striking) {
            const progress = cycle / .22;
            ctx.save();
            ctx.globalAlpha = 1 - progress;
            for (let i = 0; i < 5; i++) {
              const x = ax + 4 + Math.round((i - 2) * (2 + progress * 3));
              const y = ay - 3 - Math.round(progress * (5 + i % 3));
              ctx.fillStyle = i % 2 ? '#ffb542' : '#fff0a3';
              ctx.fillRect(x, y, 1, 2);
            }
            ctx.restore();
          }
        }
      }
      if (!illustratedNpc) {
      if (npc.id === 'bruno') {
        // Iron Anvil (yunque) right beside Herrero Bruno
        const ax = Math.round(npc.x - 11);
        const ay = Math.round(npc.y - 3);
        ctx.fillStyle = '#0f141c';
        ctx.fillRect(ax - 1, ay + 4, 9, 2);
        ctx.fillStyle = '#475569';
        ctx.fillRect(ax + 1, ay + 2, 5, 3); // base
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(ax - 1, ay, 8, 2); // horn & face
        ctx.fillRect(ax - 2, ay, 2, 1);

        // Animated hammer cycle + glowing hot iron + flying sparks!
        const cycle = (this.blinkTimer * 3.6) % 1;
        const strike = cycle < 0.22;
        if (riverPct >= 0.2) {
          ctx.fillStyle = strike ? '#fef08a' : '#f97316';
          ctx.fillRect(ax + 2, ay - 1, 3, 1);
        }
        // Bruno shadow & body
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(Math.round(npc.x - 3), Math.round(npc.y + 1), 6, 2);
        ctx.fillStyle = npc.hairColor;
        ctx.fillRect(nx + 1, ny, 6, 3);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(nx + 2, ny + 2, 4, 3);
        ctx.fillStyle = npc.shirtColor;
        ctx.fillRect(nx + 1, ny + 5, 6, 4);
        ctx.fillStyle = '#451a03'; // leather blacksmith apron
        ctx.fillRect(nx + 2, ny + 5, 4, 4);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(nx + 2, ny + 9, 2, 2);
        ctx.fillRect(nx + 4, ny + 9, 2, 2);

        // Swinging hammer arm
        const hammerY = strike ? ay - 3 : cycle < 0.65 ? ny + 1 : ny + 3;
        const hammerX = strike ? ax + 2 : nx - 2;
        ctx.fillStyle = '#78350f'; // wooden handle
        ctx.fillRect(hammerX + 1, hammerY + 2, 3, 1);
        ctx.fillStyle = '#cbd5e1'; // iron hammer head
        ctx.fillRect(hammerX - 1, hammerY, 3, 3);

        // Sparks on anvil impact
        if (strike) {
          const spShift = Math.floor(cycle * 20);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(ax - 1 - (spShift % 3), ay - 2 - (spShift % 2), 1, 1);
          ctx.fillRect(ax + 5 + (spShift % 2), ay - 3, 1, 1);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(ax + 1, ay - 4, 1, 1);
          ctx.fillRect(ax + 6, ay - 1, 1, 1);
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(Math.round(npc.x - 3), Math.round(npc.y + 1), 6, 2);

        if (npc.id === 'rosa') {
          // Tall white baker toque
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(nx + 1, ny - 2, 6, 3);
          ctx.fillStyle = npc.hairColor;
          ctx.fillRect(nx + 1, ny + 1, 6, 1);
        } else if (npc.id === 'mateo') {
          // Wide straw farmer hat
          ctx.fillStyle = '#eab308';
          ctx.fillRect(nx, ny + 1, 8, 1);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(nx + 1, ny - 1, 6, 2);
        } else {
          ctx.fillStyle = npc.hairColor;
          ctx.fillRect(nx + 1, ny, 6, 3);
        }

        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(nx + 2, ny + 2, 4, 3);
        ctx.fillStyle = npc.shirtColor;
        ctx.fillRect(nx + 1, ny + 5, 6, 4);

        if (npc.id === 'rosa') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(nx + 2, ny + 6, 4, 3);
        } else if (npc.id === 'sofia') {
          ctx.fillStyle = '#15803d';
          ctx.fillRect(nx + 2, ny + 6, 4, 3);
        } else if (npc.id === 'mateo') {
          ctx.fillStyle = '#78350f'; // wooden garden hoe held beside Mateo
          ctx.fillRect(nx + 7, ny + 3, 1, 8);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(nx + 6, ny + 10, 3, 1);
        }

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(nx + 2, ny + 9, 2, 2);
        ctx.fillRect(nx + 4, ny + 9, 2, 2);
      }

      // Small facial and clothing details shared by the stationary villagers.
      // Keep the existing feet, tools and dialogue anchor untouched.
      ctx.fillStyle = '#181e28';
      ctx.fillRect(nx + 3, ny + 3, 1, 1);
      ctx.fillRect(nx + 5, ny + 3, 1, 1);
      ctx.fillStyle = '#d89a82';
      ctx.fillRect(nx + 4, ny + 4, 1, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(nx + 1, ny + 5, 1, 3);
      ctx.fillStyle = '#111827';
      ctx.fillRect(nx + 2, ny + 10, 2, 1);
      ctx.fillRect(nx + 4, ny + 10, 2, 1);
      if (npc.id === 'bruno') {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(nx + 3, ny + 7, 2, 1);
      } else if (npc.id === 'rosa' || npc.id === 'sofia') {
        ctx.fillStyle = '#e7d6be';
        ctx.fillRect(nx + 3, ny + 8, 2, 1);
      }

      } // original villager fallback
      if (!nearbyNpc || nearbyNpc.id !== npc.id) {
        const bob = Math.round(Math.sin(this.blinkTimer * 4 + npc.y * 0.05) * 1) - (illustratedNpc ? 15 : 0);
        ctx.fillStyle = 'rgba(13, 17, 23, 0.85)';
        ctx.fillRect(Math.round(npc.x - 4), ny - 8 + bob, 9, 6);
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(Math.round(npc.x - 2), ny - 6 + bob, 1, 1);
        ctx.fillRect(Math.round(npc.x), ny - 6 + bob, 1, 1);
        ctx.fillRect(Math.round(npc.x + 2), ny - 6 + bob, 1, 1);
      }
    }

    // Dynamic Don Paco during his Guided Tour Cutscene
    if (pacoTour?.active) {
      const px = Math.round(pacoTour.pacoX - 4);
      const stride = pacoTour.pacoWalking ? Math.round(Math.sin(pacoTour.walkTime * 11) * 1) : 0;
      const bob = pacoTour.pacoWalking
        ? -Math.round(Math.abs(Math.sin(pacoTour.walkTime * 11)) * 1)
        : Math.round(Math.sin(this.blinkTimer * 3) * 0.5);
      const py = Math.round(pacoTour.pacoY - 10 + bob);

      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(Math.round(pacoTour.pacoX - 3), Math.round(pacoTour.pacoY + 1), 6, 2);
      if (!this.conceptArt.paco(ctx, pacoTour.pacoX, pacoTour.pacoY + 1, pacoTour.pacoFacing,
        pacoTour.pacoWalking ? 'walk' : pacoTour.speechText ? 'talk' : 'idle',
        pacoTour.pacoWalking ? pacoTour.walkTime : this.blinkTimer)) {
        // Gray hair & fisherman cap brim
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px + 1, py, 6, 3);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(pacoTour.pacoFacing === 'right' ? px + 2 : px, py + 1, 6, 1);
        // Face & eye
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(px + 2, py + 2, 4, 3);
        ctx.fillStyle = '#181e28';
        ctx.fillRect(pacoTour.pacoFacing === 'right' ? px + 5 : px + 2, py + 3, 1, 1);
        // Sky-blue fisherman shirt & vest
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 1, py + 5, 6, 4);
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(px + 2, py + 6, 4, 3);
        // Walking legs
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px + 2 + stride, py + 9, 2, 2);
        ctx.fillRect(px + 4 - stride, py + 9, 2, 2);
      }
    }

    // Salaried Water Hauler NPCs (`tankLevel` 1..6): Crawl -> Walk -> Run -> Jump
    for (const h of haulers) {
      const tank = state.plots[h.plotId]?.tankLevel ?? 0;
      if (tank <= 0) continue;
      if (this.conceptArt.hauler(ctx, h, tank, riverPct > 0)) continue;
      const hx = Math.round(h.x);
      const hy = Math.round(h.y);
      const dir = h.facing === 'right' ? 1 : -1;
      const carrying = h.carriedLiters > 0.1;

      if (tank <= 1) {
        // Lv.1: Gateando (crawling horizontally along the path)
        const crawlShift = Math.round(Math.sin(h.animTime * 9) * 1.2);
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(hx - 5, hy + 1, 10, 2);
        // Horizontal body
        ctx.fillStyle = '#64748b';
        ctx.fillRect(hx - 4, hy - 3, 7, 3);
        // Arms & knees alternating
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(hx - 4 + crawlShift, hy, 2, 1);
        ctx.fillRect(hx + 1 - crawlShift, hy, 2, 1);
        // Head facing direction
        const headX = dir > 0 ? hx + 2 : hx - 5;
        ctx.fillStyle = '#3a261e';
        ctx.fillRect(headX, hy - 5, 3, 2);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(headX, hy - 3, 3, 2);
        if (carrying) {
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(hx - 2, hy - 5, 3, 2);
        }
      } else {
        const isJump = tank >= 6;
        const isRun = tank === 4 || tank === 5;
        const strideFreq = isJump ? 10 : isRun ? 16 : 9;
        const stride = Math.round(Math.sin(h.animTime * strideFreq) * (isRun ? 1.5 : 1));
        const jumpLift = isJump ? Math.round(Math.abs(Math.sin(h.animTime * 8.5)) * 6) : isRun ? Math.abs(stride) : 0;
        const py = hy - 10 - jumpLift;

        ctx.fillStyle = isJump ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.4)';
        ctx.fillRect(hx - 3, hy + 1, isJump && jumpLift > 3 ? 4 : 6, 2);

        // Speed streaks when running or jumping
        if ((isRun || isJump) && h.phase !== 'scooping') {
          ctx.fillStyle = isJump ? 'rgba(115,239,247,0.65)' : 'rgba(252,211,77,0.55)';
          ctx.fillRect(hx - dir * 6, py + 4, 2, 1);
          ctx.fillRect(hx - dir * 8, py + 6, 2, 1);
        }

        // Hair & Head
        ctx.fillStyle = tank >= 6 ? '#0f172a' : '#3a261e';
        ctx.fillRect(hx - 3, py, 6, 2);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(hx - 2, py + 2, 4, 3);
        // Uniform shirt
        ctx.fillStyle = isJump ? '#34d399' : isRun ? '#f59e0b' : '#38bdf8';
        ctx.fillRect(hx - 3, py + 5, 6, 3);
        // Legs
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(hx - 2 + (isJump ? 0 : stride), py + 8, 2, 2);
        ctx.fillRect(hx + 1 - (isJump ? 0 : stride), py + 8, 2, 2);

        // Water bucket/jug carried in front
        if (carrying) {
          const bx = dir > 0 ? hx + 3 : hx - 6;
          ctx.fillStyle = isJump ? '#e2e8f0' : isRun ? '#cbd5e1' : '#7a444a';
          ctx.fillRect(bx, py + 5, 3, 4);
          ctx.fillStyle = isJump ? '#73eff7' : '#22d3ee';
          ctx.fillRect(bx, py + 5, 3, 2);
        }
      }

      if (h.phase === 'scooping' && riverPct > 0 && Math.floor(this.blinkTimer * 10) % 2 === 0) {
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(hx - 1, hy - 14, 2, 2);
      }
    }

    // Protesters
    const protestTargets = protesters.length ? SERVER_PLOTS.filter(cfg => state.plots[cfg.id]?.built) : [];
    for (const pr of protesters) {
      if (this.conceptArt.protester(ctx, pr, this.blinkTimer, protestTargets,state.publicOpinion)) {
        if (pr.attacking && !pr.retreating && Math.floor(this.blinkTimer * 10 + pr.phase) % 2 === 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(Math.round(pr.x - 1), Math.round(pr.y - 35), 2, 4);
          ctx.fillRect(Math.round(pr.x - 1), Math.round(pr.y - 30), 2, 1);
        }
        continue;
      }
      const stride = Math.round(Math.sin(this.blinkTimer * 12 + pr.phase) * 1);
      const px = Math.round(pr.x - 4);
      const py = Math.round(pr.y - 10 + (pr.attacking ? Math.abs(stride) * -1 : stride * 0.5));
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(Math.round(pr.x - 3), Math.round(pr.y + 1), 6, 2);

      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : '#1e293b';
      ctx.fillRect(px + 1, py, 6, 3);
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : '#f4ccb8';
      ctx.fillRect(px + 2, py + 2, 4, 3);
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : pr.shirtColor;
      ctx.fillRect(px + 1, py + 5, 6, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 2, py + 9, 2, 2);
      ctx.fillRect(px + 4, py + 9, 2, 2);

      if (!pr.retreating) {
        const signBob = pr.attacking ? Math.round(Math.sin(this.blinkTimer * 18 + pr.phase) * 1.5) : 0;
        const sx = px + 6;
        const sy = py - 5 + signBob;
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(sx + 1, sy + 4, 1, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx - 1, sy, 5, 4);
        ctx.fillStyle = '#f4f4f4';
        ctx.fillRect(sx, sy + 1, 3, 2);
      }

      if (pr.attacking) {
        if (Math.floor(this.blinkTimer * 10 + pr.phase) % 2 === 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(Math.round(pr.x - 1), py - 11, 2, 4);
          ctx.fillRect(Math.round(pr.x - 1), py - 6, 2, 1);
        }
        if (pr.attackTimer < 0.25) {
          ctx.fillStyle = '#feae34';
          ctx.fillRect(Math.round(pr.x - 4), py - 2, 2, 2);
          ctx.fillRect(Math.round(pr.x + 3), py - 4, 2, 2);
        }
      }
    }

    // Visual-only projectile synchronized to the existing protest attack cycle.
    for(const pr of protesters){
      const fx=getRockEffect(pr,protestTargets,state.publicOpinion);
      if(!fx)continue;
      ctx.save();ctx.globalAlpha=fx.impact?fx.fade:1;
      if(fx.impact){
        ctx.fillStyle='#c3b29b';
        for(let i=0;i<5;i++){
          const a=i*Math.PI*2/5,r=2+(1-fx.fade)*7;
          ctx.fillRect(Math.round(fx.tx+Math.cos(a)*r),Math.round(fx.ty+Math.sin(a)*r),2,2);
        }
      }else{
        ctx.fillStyle='#3d3936';ctx.fillRect(Math.round(fx.x),Math.round(fx.y),4,3);
        ctx.fillStyle='#aaa29a';ctx.fillRect(Math.round(fx.x),Math.round(fx.y)-1,3,2);
      }
      ctx.restore();
    }

    // Playable Avatar
    if(this.hideCelebratingHero){ctx.save();ctx.globalAlpha=0}
    const walkFrame = avatar.walking ? Math.floor(avatar.walkTime * 10) % 2 : -1;
    let sprite: string[];
    if (avatar.working && Math.floor(this.blinkTimer * 8) % 2 === 0) {
      sprite = avatar.facing === 'right' ? AVATAR_WORK_R : AVATAR_WORK_L;
    } else if (walkFrame === 0) {
      sprite = avatar.facing === 'right' ? AVATAR_WALK1_R : AVATAR_WALK1_L;
    } else if (walkFrame === 1) {
      sprite = avatar.facing === 'right' ? AVATAR_WALK2_R : AVATAR_WALK2_L;
    } else {
      sprite = avatar.facing === 'right' ? AVATAR_IDLE_R : AVATAR_IDLE_L;
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(Math.round(avatar.x), Math.round(avatar.y + 1), 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const hLvl = Math.max(1, u.harvest || 1);
    const carryFrac = stats.carryCapacity > 0 ? Math.min(1, state.carriedWater / stats.carryCapacity) : 0;
    const hasWater = state.carriedWater > 0.05;
    const isAtPump = Math.hypot(avatar.x - 206, (avatar.y - 274) * 1.25) <= 32 * stats.zoneRadiusMult;
    const showTool = hasWater || isAtPump || u.pipe === 0;
    const tool=this.toolFX;
    const water=this.waterFX&&Math.hypot(avatar.x-this.waterFX.x,avatar.y-this.waterFX.y)<6?this.waterFX:null;
    let direction=avatar.visualFacing??avatar.facing;
    if(tool)direction=directionFromDelta(tool.x-avatar.x,tool.y-avatar.y,direction);
    else if(water)direction=directionFromDelta(water.tx-avatar.x,water.ty-avatar.y,direction);
    const pet=this.pet;
    const pose=pet?petPose(pet.species,pet.elapsed,pet.animal.x-avatar.x,pet.animal.y-avatar.y):getHeroPose(direction,avatar.walking,avatar.walkTime,hLvl,carryFrac,showTool,tool??undefined,water?.kind);
    const drawnPose=this.conceptArt.heroPose(ctx,avatar.x,avatar.y,pose);
    const illustratedHero = drawnPose || this.conceptArt.hero(ctx, avatar.x, avatar.y, avatar.facing, avatar.walking, avatar.walkTime, avatar.working);
    const bakedWater=drawnPose&&pose.kind==='water';
    const bakedTool=drawnPose&&pose.kind==='tool';
    const drawAx = Math.round(avatar.x - (illustratedHero ? 8 : 5));
    const drawAy = Math.round(
      avatar.y - 11 - (avatar.walking ? Math.abs(Math.sin(avatar.walkTime * 10)) * 1 : 0)
    );
    if (!illustratedHero) drawMatrix(ctx, sprite, drawAx, drawAy);

    if (u.boots > 0) {
      ctx.fillStyle =
        u.boots >= 5 ? '#ffcd75' : u.boots >= 4 ? '#a7f070' : u.boots >= 3 ? '#73eff7' : u.boots >= 2 ? '#22d3ee' : '#38bdf8';
      ctx.fillRect(drawAx + 2, drawAy + 11, 2, 1);
      ctx.fillRect(drawAx + (illustratedHero ? 11 : 6), drawAy + 11, 2, 1);
    }

    if (u.gloves > 0) {
      const gloveCol =
        u.gloves >= 5 ? '#ffcd75' : u.gloves >= 4 ? '#a7f070' : u.gloves >= 3 ? '#73eff7' : u.gloves >= 2 ? '#22d3ee' : '#38bdf8';
      ctx.fillStyle = gloveCol;
      const handY = (avatar.working ? drawAy + 6 : drawAy + 7) - (illustratedHero ? 5 : 0);
      ctx.fillRect(drawAx + 1, handY, 2, 2);
      ctx.fillRect(drawAx + (illustratedHero ? 13 : 7), handY, 2, 2);
    }

    // Fallback equipment is retained for partial loads and unavailable atlas poses.
    const dirSign = avatar.facing === 'right' ? 1 : -1;
    if (!bakedWater && !bakedTool && !pet) {
    if (hLvl === 1) {
      if (isAtPump && (avatar.working || this.pumpFlash > 0)) {
        const splashStep = Math.floor(this.blinkTimer * 10) % 3;
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(Math.round(avatar.x + dirSign * (4 + splashStep)), drawAy + 5 - splashStep, 2, 2);
        ctx.fillRect(Math.round(avatar.x + dirSign * (6 - splashStep)), drawAy + 3 + splashStep, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(avatar.x + dirSign * 5), drawAy + 4 - (splashStep % 2), 1, 1);
      }
      if (hasWater) {
        const hx = avatar.facing === 'right' ? drawAx + (illustratedHero ? 15 : 8) : drawAx - 1;
        const hy = drawAy + (illustratedHero ? 2 : 6);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(hx, hy, 3, 3);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(hx + 1, hy, 2, 1);
        if (avatar.walking && Math.floor(this.blinkTimer * 8) % 2 === 0) {
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(hx + 1, hy + 4, 1, 1);
        }
      }
    } else if ((hLvl === 2 || hLvl === 3) && showTool) {
      const bkCol = hLvl >= 3 ? '#cbd5e1' : '#7a444a';
      const frontX = avatar.facing === 'right' ? drawAx + (illustratedHero ? 15 : 8) : drawAx - 2;
      const bkY = drawAy + 7;
      ctx.fillStyle = bkCol;
      ctx.fillRect(frontX, bkY, 4, 4);
      ctx.fillStyle = hasWater ? (carryFrac > 0.6 ? '#73eff7' : '#22d3ee') : '#0f172a';
      ctx.fillRect(frontX + 1, bkY + (hasWater ? 0 : 1), 2, 2);
      if (hLvl >= 3) {
        const backX = avatar.facing === 'right' ? drawAx - 2 : drawAx + (illustratedHero ? 15 : 8);
        ctx.fillStyle = bkCol;
        ctx.fillRect(backX, bkY, 4, 4);
        ctx.fillStyle = hasWater ? (carryFrac > 0.4 ? '#73eff7' : '#22d3ee') : '#0f172a';
        ctx.fillRect(backX + 1, bkY + (hasWater ? 0 : 1), 2, 2);
      }
    } else if (hLvl >= 4 && showTool) {
      const wx = avatar.facing === 'right' ? drawAx + (illustratedHero ? 16 : 9) : drawAx - 10;
      const wy = drawAy + 5;
      const roll = avatar.walking ? Math.floor(avatar.walkTime * 12) % 2 : 0;
      ctx.fillStyle = hLvl >= 5 ? '#94a3b8' : '#7a444a';
      ctx.fillRect(avatar.facing === 'right' ? wx - 2 : wx + 8, wy + 2, 3, 1);
      ctx.fillStyle = hLvl >= 5 ? '#64748b' : '#7a444a';
      ctx.fillRect(wx, wy + 1, 9, 4);
      if (hasWater) {
        const fillW = Math.max(2, Math.round(7 * carryFrac));
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(wx + 1, wy - 1, fillW, 3);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(wx + 1 + roll, wy - 1, Math.min(3, fillW), 1);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(wx + 1, wy + 1, 7, 1);
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(avatar.facing === 'right' ? wx + 6 : wx + 1, wy + 5, 3, 3);
      ctx.fillStyle = hLvl >= 5 ? '#ffcd75' : '#cbd5e1';
      ctx.fillRect(avatar.facing === 'right' ? wx + 7 : wx + 2, wy + 6, 1, 1);
    }

    }
    if(!bakedTool&&!pet)this.renderToolSwing(ctx,avatar);
    this.renderHeroCanopy(ctx,state,avatar,riverPct);

    if (hasWater) {
      const gx = Math.round(avatar.x - 7);
      const gy = drawAy - (illustratedHero ? 22 : 5);
      const gw = Math.max(1, Math.round(12 * carryFrac));
      ctx.fillStyle = '#090c10';
      ctx.fillRect(gx, gy, 14, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gx + 1, gy + 1, 12, 2);
      ctx.fillStyle = carryFrac >= 0.99 ? '#a7f070' : '#73eff7';
      ctx.fillRect(gx + 1, gy + 1, gw, 2);
    }

    if (u.aura >= 3) {
      const count = u.aura >= 5 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const ang = this.blinkTimer * 3.2 + (i * Math.PI * 2) / count;
        const ox = Math.round(avatar.x + Math.cos(ang) * (10 + u.aura * 1.5));
        const oy = Math.round(avatar.y - 4 + Math.sin(ang) * 4);
        ctx.fillStyle = u.aura >= 5 ? '#ffcd75' : '#73eff7';
        ctx.fillRect(ox, oy, 2, 2);
      }
    }

    if(this.hideCelebratingHero)ctx.restore();
    if (hoverTarget?.kind === 'operator') {
      this.drawCornerBrackets(ctx, drawAx - 3, drawAy - (illustratedHero ? 19 : 2), illustratedHero ? 23 : 16, illustratedHero ? 33 : 16, '#73eff7', 'OPERADOR');
    }

    this.renderSeagulls(ctx,riverPct);

    for (const p of this.steam) {
      const progress = p.life / p.maxLife;
      const baseAlpha = p.alpha ?? 0.85;
      ctx.globalAlpha = Math.max(0.05, baseAlpha * (1 - progress * 0.88));
      let tint: string | undefined = p.tint;
      if (!tint) {
        if (state.overheated && progress < 0.4) {
          tint = progress < 0.2 ? '#feae34' : '#f77622';
        } else if (progress > 0.68) {
          tint = '#8b9bb4';
        } else if (progress > 0.42) {
          tint = '#c0cbdc';
        }
      }
      if (p.kind === 'lg') {
        drawMatrix(ctx, SPRITE_STEAM_LG, p.x - 5, p.y - 3, tint);
      } else if (p.kind === 'md') {
        drawMatrix(ctx, SPRITE_STEAM_MD, p.x - 3, p.y - 2, tint);
      } else {
        ctx.fillStyle = tint ?? '#f4f4f4';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    }
    ctx.globalAlpha = 1;

    for (const fx of upgradeEffects) {
      const p = fx.life / fx.maxLife;
      const radius = 5 + p * 22;
      const alpha = Math.max(0, 1 - p);

      ctx.globalAlpha = alpha;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16 + p * 1.8;
        const sx = Math.round(fx.x + Math.cos(a) * radius);
        const sy = Math.round(fx.y + Math.sin(a) * radius * 0.72);
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : fx.color;
        ctx.fillRect(sx, sy, 2, 2);
      }
      if (p < 0.32) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(fx.x - 6), Math.round(fx.y - 6), 12, 12);
      }
      ctx.globalAlpha = 1;
    }

    ctx.font = 'bold 10px "IBM Plex Mono", Consolas, monospace';
    for (const pop of popups) {
      const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
      ctx.globalAlpha = alpha;
      // Short deterministic reward burst; no extra persistent particle objects.
      const progress = 1 - alpha;
      if (progress < 0.55 && pop.text.startsWith('+')) {
        ctx.fillStyle = pop.color;
        for (let i = 0; i < 6; i++) {
          const angle = i * Math.PI / 3;
          const radius = 3 + progress * 22;
          ctx.fillRect(Math.round(pop.x + Math.cos(angle) * radius), Math.round(pop.y - 4 + Math.sin(angle) * radius), 1, 1);
        }
      }
      ctx.fillStyle = '#090c10';
      ctx.fillText(pop.text, Math.round(pop.x) - 1, Math.round(pop.y));
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y) - 1);
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.globalAlpha = 1;
  }

  private renderSeagulls(ctx: CanvasRenderingContext2D,riverPct:number): void {
    for (const [index,g] of this.seagulls.entries()) {
      const gx = Math.round(g.x);
      const gy = Math.round(g.y);
      const drawY = Math.round(g.y - g.alt);

      if (g.mode === 'fallen') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(gx - 3, gy + 1, 7, 2);
        this.drawDroughtCorpse(ctx,'gull',index,riverPct,gx,gy,.13,true);
        continue;
      }

      if (g.mode === 'perch' && g.alt <= 1) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(gx - 2, gy + 1, 5, 2);
        const hop = Math.sin(this.blinkTimer * 5 + g.phase) > 0.92 ? -1 : 0;
        if(this.conceptArt.wildlife(ctx,'wildlife-water',3,0,gx,gy+hop,.14,g.facing==='left'))continue;
        drawMatrix(
          ctx,
          g.facing === 'right' ? SPRITE_GULL_PERCH_R : SPRITE_GULL_PERCH_L,
          gx - 3,
          gy - 4 + hop
        );
        continue;
      }

      // Ground altitude shadow underneath flying or falling gull
      if (g.alt > 2) {
        ctx.fillStyle = 'rgba(9, 13, 20, 0.26)';
        ctx.fillRect(gx - 2, gy + 1, 5, 2);
      }

      if (g.mode === 'falling') {
        const flutter = Math.floor(this.blinkTimer * 14 + g.phase) % 2 === 0;
        drawMatrix(ctx, flutter ? SPRITE_GULL_FLY1 : SPRITE_GULL_FLY2, gx - 4, drawY - 3);
        continue;
      }

      const cycle = (this.blinkTimer * 6 + g.phase) % 6;
      if(this.conceptArt.wildlife(ctx,'wildlife-water',3,g.modeTimer<.5?5:1+Math.floor(cycle)%4,gx,drawY,.14,g.facing==='left'))continue;
      const sprite =
        cycle < 2.2 ? SPRITE_GULL_GLIDE : Math.floor(cycle * 2) % 2 === 0 ? SPRITE_GULL_FLY1 : SPRITE_GULL_FLY2;
      drawMatrix(ctx, sprite, gx - 4, drawY - 3);
    }
  }

  private renderPacoBoatAndNet(ctx: CanvasRenderingContext2D, riverPct: number): void {
    const pt = this.pacoTrip;
    const bob = riverPct >= 0.18 ? Math.round(Math.sin(this.blinkTimer * 3.2) * 0.8) : 0;
    const bx = Math.round(pt.boatX);
    const by = Math.round(pt.boatY + bob);
    const sailing = pt.phase === 'sail_out' || pt.phase === 'sail_back';
    const aboard =
      pt.phase === 'boarding' ||
      pt.phase === 'sail_out' ||
      pt.phase === 'cast_net' ||
      pt.phase === 'fishing_wait' ||
      pt.phase === 'haul_net' ||
      pt.phase === 'sail_back' ||
      pt.phase === 'disembark';

    // Water wake ripples when sailing
    if (sailing && riverPct >= 0.18) {
      const wakeDir = pt.boatFacing === 'left' ? 1 : -1;
      const wStep = Math.floor(this.blinkTimer * 10) % 4;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.fillRect(bx + wakeDir * (9 + wStep), by - 3, 3, 1);
      ctx.fillRect(bx + wakeDir * (9 + wStep), by + 3, 3, 1);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(bx + wakeDir * (12 + ((wStep + 2) % 4)), by - 1, 4, 2);
    }

    // Mooring rope from pier bollard (150, 104) to boat bow when docked
    if (
      pt.phase === 'idle' ||
      pt.phase === 'to_pier' ||
      pt.phase === 'to_home'
    ) {
      const rx0 = bx + 7;
      const ry0 = by;
      const rx1 = 150;
      const ry1 = 104;
      ctx.fillStyle = '#fde68a';
      const steps = Math.max(4, Math.abs(rx1 - rx0));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(rx0 + (rx1 - rx0) * t);
        const py = Math.round(ry0 + (ry1 - ry0) * t + Math.sin(t * Math.PI) * 1.5);
        ctx.fillRect(px, py, 1, 1);
      }
    }

    // Wooden skiff shadow/ripple ring
    ctx.fillStyle = riverPct >= 0.18 ? 'rgba(15, 23, 42, 0.38)' : 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(bx - 8, by + 2, 16, 4);
    if (riverPct >= 0.18 && Math.floor(this.blinkTimer * 3) % 2 === 0) {
      ctx.fillStyle = 'rgba(115, 239, 247, 0.45)';
      ctx.fillRect(bx - 9, by + 3, 2, 1);
      ctx.fillRect(bx + 8, by + 3, 2, 1);
    }

    // Boat hull (point toward boatFacing)
    const dir = pt.boatFacing === 'left' ? -1 : 1;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx - 7, by - 3, 14, 7);
    ctx.fillRect(bx + dir * 8 - (dir < 0 ? 1 : 0), by - 2, 2, 5);
    ctx.fillRect(bx + dir * 9 - (dir < 0 ? 0 : 0), by - 1, 1, 3);
    // Inner plank deck
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx - 6, by - 2, 12, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx - 4, by - 1, 8, 3);
    // Cross thwart bench & coiled rope at bow
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx - 1, by - 2, 2, 5);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(bx + dir * 5, by - 1, 2, 2);

    // Caught fish glinting inside boat crate on return
    if (pt.caughtFish > 0 && (pt.phase === 'haul_net' || pt.phase === 'sail_back' || pt.phase === 'disembark')) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx - dir * 5, by - 2, 3, 3);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(bx - dir * 5, by - 2, 2, 2);
      ctx.fillStyle = '#ffffff';
      if (Math.floor(this.blinkTimer * 8) % 2 === 0) {
        ctx.fillRect(bx - dir * 4, by - 2, 1, 1);
      }
    }

    // Animated rowing oars when sailing
    if (sailing) {
      const rowWave = Math.round(Math.sin(this.blinkTimer * 10) * 2);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bx - 1 + rowWave, by - 6, 1, 4);
      ctx.fillRect(bx - 1 + rowWave, by + 3, 1, 4);
      ctx.fillStyle = '#73eff7';
      if (Math.abs(rowWave) >= 1) {
        ctx.fillRect(bx - 2 + rowWave, by - 7, 3, 1);
        ctx.fillRect(bx - 2 + rowWave, by + 7, 3, 1);
      }
    }

    // Cast Fishing Net (when netProgress > 0)
    if (pt.netProgress > 0.02) {
      const p = pt.netProgress;
      const arcLift = pt.phase === 'cast_net' ? Math.sin(p * Math.PI) * 11 : 0;
      const nx = Math.round(bx + (pt.netTargetX - bx) * p);
      const ny = Math.round(by + (pt.netTargetY - by) * p - arcLift);

      // Tow line from Don Paco's hands to the net
      ctx.fillStyle = '#e2e8f0';
      const lineSteps = Math.max(6, Math.round(Math.hypot(nx - bx, ny - by)));
      for (let i = 1; i < lineSteps; i++) {
        const t = i / lineSteps;
        ctx.fillRect(
          Math.round(bx + (nx - bx) * t),
          Math.round(by - 4 + (ny - (by - 4)) * t - Math.sin(t * Math.PI) * (arcLift * 0.35)),
          1,
          1
        );
      }

      // Splash ripples once net lands in river
      if (p >= 0.85) {
        const rippleTick = Math.floor(this.blinkTimer * 8) % 3;
        const rad = 6 + rippleTick * 2;
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(nx - rad, ny, 2, 1);
        ctx.fillRect(nx + rad - 1, ny, 2, 1);
        ctx.fillRect(nx, ny - Math.round(rad * 0.6), 2, 1);
        ctx.fillRect(nx, ny + Math.round(rad * 0.6), 2, 1);
      }

      // Pixel diamond/grid mesh net with orange cork floats
      const nSize = Math.max(3, Math.round(3 + 6 * p));
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      for (let dy = -nSize + 2; dy <= nSize - 2; dy += 2) {
        for (let dx = -nSize + 2; dx <= nSize - 2; dx += 2) {
          if (Math.abs(dx) + Math.abs(dy) <= nSize + 1) {
            ctx.fillRect(nx + dx, ny + dy, 1, 1);
          }
        }
      }
      // Cork floats on net perimeter
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(nx - nSize + 1, ny, 2, 2);
      ctx.fillRect(nx + nSize - 2, ny, 2, 2);
      ctx.fillRect(nx, ny - nSize + 2, 2, 2);
      ctx.fillRect(nx, ny + nSize - 2, 2, 2);

      // Fish glinting inside net during wait & haul
      if (pt.phase === 'fishing_wait' || pt.phase === 'haul_net') {
        const twinkle = Math.floor(this.blinkTimer * 9) % 3;
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(nx - 2 + twinkle, ny - 1, 2, 1);
        if (pt.caughtFish >= 2 || twinkle !== 1) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(nx + 1 - twinkle, ny + 1, 2, 1);
        }
      }
    }

    // Draw Don Paco himself when walking on pier or seated in boat
    if (pt.phase !== 'idle') {
      const px = Math.round(pt.pacoX);
      const py = Math.round(aboard ? by - 7 : pt.pacoY - 10);
      const feetY = aboard ? by + 1 : pt.pacoY + 1;
      const pose = pt.phase === 'cast_net' ? 'cast' : pt.phase === 'haul_net' ? 'haul' : aboard ? 'boat' : 'walk';
      const illustrated = this.conceptArt.paco(ctx, px, feetY, pt.pacoFacing, pose, pt.phaseTime);
      if (!illustrated) {
        if (!aboard) {
          const stride = Math.round(Math.sin(this.blinkTimer * 10) * 1);
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.fillRect(px - 3, Math.round(pt.pacoY + 1), 6, 2);
          // Legs walking
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(px - 2 + stride, py + 9, 2, 2);
          ctx.fillRect(px + 1 - stride, py + 9, 2, 2);
        }
        // Hair + Fisherman cap brim + Head + Shirt
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px - 3, py, 6, 3);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(px - 2, py + 2, 4, 3);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px - 3, py + 5, 6, aboard ? 3 : 4);
      }
      // Animated arms casting/hauling net
      if (!illustrated && (pt.phase === 'cast_net' || pt.phase === 'haul_net')) {
        const armUp = Math.floor(this.blinkTimer * 8) % 2 === 0;
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(px - 4, py + (armUp ? 2 : 5), 2, 2);
      }
    }
  }

  private renderScreenHUDLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    stats: DerivedStats,
    upgradeEffects: UpgradeEffect[],
    protesters: ProtesterEntity[],
    avatar: PlayerAvatarState,
    inspectedPlotId: PlotId | null,
    camX: number,
    camY: number,
    insets: HudInsets,
    displayOpts: RenderDisplayOptions
  ): void {
    const anyAttacking = protesters.some((p) => p.attacking);
    const pad = Math.max(4, insets.edgePad ?? 6);
    const leftBound = insets.left + 6;
    const rightBound = Math.max(leftBound + 40, this.viewW - insets.right - 6);
    const topBound = insets.top + 4;
    const bottomBound = Math.max(topBound + 40, this.viewH - insets.bottom - 6);
    const safeW = rightBound - leftBound;
    const safeH = bottomBound - topBound;
    const cx = leftBound + safeW / 2;
    const cy = topBound + safeH / 2;

    // Pre-calculate collision-free Minimap coordinates from displayOpts.minimapPosition
    const mmW = 92;
    const mmH = 54;
    const showMinimap =
      displayOpts.minimapPosition !== 'hidden' &&
      this.viewW >= mmW + pad * 2 + 24 &&
      this.viewH >= mmH + insets.top + pad + 24;

    let mmX = 0;
    let mmY = 0;
    if (showMinimap) {
      switch (displayOpts.minimapPosition) {
        case 'top_left':
          mmX = Math.round(pad);
          mmY = Math.round(topBound);
          break;
        case 'bottom_right':
          mmX = Math.round(this.viewW - pad - mmW);
          mmY = Math.round(this.viewH - pad - mmH);
          break;
        case 'bottom_left':
          mmX = Math.round(pad);
          mmY = Math.round(this.viewH - pad - mmH);
          break;
        case 'top_right':
        default:
          mmX = Math.round(this.viewW - pad - mmW);
          mmY = Math.round(topBound);
          break;
      }
    }

    const nudgeAroundMinimap = (bx: number, by: number, bw: number, bh: number): { bx: number; by: number } => {
      if (!showMinimap) return { bx, by };
      const rx = mmX - 3;
      const ry = mmY - 3;
      const rw = mmW + 6;
      const rh = mmH + 6;
      const boxTop = by - bh + 2;
      const overlaps =
        bx < rx + rw && bx + bw > rx && boxTop < ry + rh && boxTop + bh > ry;
      if (!overlaps) return { bx, by };

      const isTopMm =
        displayOpts.minimapPosition === 'top_right' || displayOpts.minimapPosition === 'top_left';
      const nextBy = isTopMm ? ry + rh + bh : ry - 4;
      return {
        bx,
        by: Math.max(topBound + bh, Math.min(this.viewH - pad - 2, nextBy)),
      };
    };

    // 1. Off-screen directional indicators (when showMapHints enabled)
    ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
    for (const st of displayOpts.showMapHints ? STATIONS : []) {
      if (st.plotId) {
        const plot = state.plots[st.plotId];
        if (!plot.built) continue;
        const isPrimaryUrgent = st.plotId === stats.mostUrgentPlotId && state.carriedWater > 0;
        const isCritical = st.plotId===stats.mostUrgentPlotId && (plot.water <= 8 || plot.heat >= 95);
        if (!isPrimaryUrgent && !isCritical && st.plotId !== inspectedPlotId) continue;
      }

      const sx = st.x - camX;
      const sy = st.y - camY;
      const inView =
        sx >= 0 && sx < this.viewW && sy >= 0 && sy < this.viewH;
      if (inView) continue;

      const dx = sx - cx;
      const dy = sy - cy;
      const halfX = Math.max(20, safeW / 2 - 20);
      const halfY = Math.max(16, safeH / 2 - 12);
      const scaleX = dx !== 0 ? halfX / Math.abs(dx) : 999;
      const scaleY = dy !== 0 ? halfY / Math.abs(dy) : 999;
      const t = Math.min(scaleX, scaleY);

      const ix = Math.round(cx + dx * t);
      const iy = Math.round(cy + dy * t);

      const isUrgentSrv =
        Boolean(st.plotId) &&
        (state.plots[st.plotId!].water <= 18 ||
          state.plots[st.plotId!].heat >= 80 ||
          (state.carriedWater > 0 && st.plotId === stats.mostUrgentPlotId));

      const urgent =
        (st.zone === 'server' && (state.overheated || anyAttacking || isUrgentSrv)) ||
        (st.zone === 'pump' && state.carriedWater <= 0 && state.tankWater <= 25);
      const badgeColor =
        urgent && Math.floor(this.blinkTimer * 8) % 2 === 0
          ? state.carriedWater > 0 && st.plotId === stats.mostUrgentPlotId
            ? '#73eff7'
            : '#ef4444'
          : st.color;

      const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '→' : '←') : (dy > 0 ? '↓' : '↑');
      const labelText = direction + ' ' + (
        st.zone === 'server' && anyAttacking && Math.floor(this.blinkTimer * 4) % 2 === 0
          ? 'ATAQUE'
          : isUrgentSrv
          ? `${st.shortLabel}!`
          : st.shortLabel);
      const labelW = labelText.length * 5 + 6;
      const rawBx = Math.max(leftBound, Math.min(rightBound - labelW, ix - Math.floor(labelW / 2)));
      const rawBy = Math.max(topBound + 8, Math.min(bottomBound - 2, iy));
      const { bx, by } = nudgeAroundMinimap(rawBx, rawBy, labelW, 9);

      ctx.fillStyle = interfacePilot ? '#203a3b' : 'rgba(13, 17, 23, 0.9)';
      ctx.fillRect(bx, by - 7, labelW, 9);
      ctx.fillStyle = badgeColor;
      ctx.fillRect(bx, by - 7, labelW, 1);
      ctx.fillRect(bx, by + 1, labelW, 1);
      ctx.fillText(labelText, bx + 3, by);

      const ax = Math.max(leftBound, Math.min(rightBound - 3, bx + Math.floor(labelW / 2) + Math.sign(dx) * 4));
      const ay = Math.max(topBound, Math.min(bottomBound - 3, by + Math.sign(dy) * 3));
      ctx.fillStyle = badgeColor;
      ctx.fillRect(ax - 1, ay - 1, 3, 3);
    }

    // 2. Off-screen Upgrade Flash Indicator
    for (const fx of upgradeEffects) {
      const sx = fx.x - camX;
      const sy = fx.y - camY;
      const inView =
        sx >= leftBound + 6 &&
        sx <= rightBound - 6 &&
        sy >= topBound + 6 &&
        sy <= bottomBound - 6;
      if (inView) continue;

      const dx = sx - cx;
      const dy = sy - cy;
      const halfX = Math.max(20, safeW / 2 - 24);
      const halfY = Math.max(16, safeH / 2 - 14);
      const scaleX = dx !== 0 ? halfX / Math.abs(dx) : 999;
      const scaleY = dy !== 0 ? halfY / Math.abs(dy) : 999;
      const t = Math.min(scaleX, scaleY);
      const ix = Math.round(cx + dx * t);
      const iy = Math.round(cy + dy * t);

      const flashCol = Math.floor(this.blinkTimer * 12) % 2 === 0 ? '#ffffff' : fx.color;
      const text = `+${fx.label}`;
      const lw = text.length * 5 + 8;
      const rawBx = Math.max(leftBound, Math.min(rightBound - lw, ix - Math.floor(lw / 2)));
      const rawBy = Math.max(topBound + 9, Math.min(bottomBound - 2, iy));
      const { bx, by } = nudgeAroundMinimap(rawBx, rawBy, lw, 10);

      ctx.fillStyle = interfacePilot ? '#203a3b' : 'rgba(10, 14, 19, 0.94)';
      ctx.fillRect(bx, by - 8, lw, 10);
      ctx.fillStyle = flashCol;
      ctx.fillRect(bx, by - 8, lw, 1);
      ctx.fillRect(bx, by + 1, lw, 1);
      ctx.fillText(text, bx + 4, by - 1);
    }

    // 2.5 Animated Río Churupitono Waterfall Plaque Popup
    if (this.waterfallSignTimer > 0) {
      this.renderWaterfallSignPopup(ctx, camX, camY, leftBound, rightBound, topBound, bottomBound);
    }

    // 3. Compact Top-Down Minimap placed in selected non-overlapping HUD corner
    if (!showMinimap) return;

    const sx = mmW / WORLD_W;
    const sy = mmH / WORLD_H;

    ctx.fillStyle = displayOpts.conceptualHud ? (stats.riverHealthPct<35?'#ad9063':'#869b65') : 'rgba(10, 14, 19, 0.88)';
    ctx.fillRect(mmX, mmY, mmW, mmH);
    if(displayOpts.conceptualHud){
      const roads=[[192,152,28,204],[192,152,606,24],[192,332,606,24],[500,152,24,204],[774,152,24,204],[176,98,44,54]];
      ctx.fillStyle='#d9c18d';
      for(const [x,y,w,h] of roads) ctx.fillRect(mmX+Math.round(x*sx),mmY+Math.round(y*sy),Math.max(1,Math.round(w*sx)),Math.max(1,Math.round(h*sy)));
      for(let y=3;y<mmH-3;y+=5) for(let x=3;x<mmW-3;x+=5){if((x*13+y*7)%11<3){ctx.fillStyle=stats.riverHealthPct<35?'#8b6844':'#536c47';ctx.fillRect(mmX+x,mmY+y,1,1)}}
    }
    ctx.fillStyle = displayOpts.conceptualHud?'#634b32':stats.riverHealthPct<35?'#d4a16d':'#73eff7';
    ctx.fillRect(mmX, mmY, mmW, 1);
    ctx.fillRect(mmX, mmY + mmH - 1, mmW, 1);
    ctx.fillRect(mmX, mmY, 1, mmH);
    ctx.fillRect(mmX + mmW - 1, mmY, 1, mmH);

    // Match the live river health; the exposed bed remains visible at zero.
    const riverHealth = Math.max(0, Math.min(1, stats.riverHealthPct / 100));
    for (let row = 1; row < mmH - 1; row++) {
      const y = Math.max(46, row / sy);
      const bed = riverBounds(y, 1);
      const left = Math.round(bed.left * sx), right = Math.round(bed.right * sx);
      ctx.fillStyle = '#9b7046';
      ctx.fillRect(mmX + left, mmY + row, Math.max(1, right - left), 1);
      if (riverHealth > .02) {
        const wet = riverBounds(y, riverHealth);
        const wl = Math.round(wet.left * sx), wr = Math.round(wet.right * sx);
        ctx.fillStyle = row <= Math.round(46 * sy) ? '#73eff7' : '#2992b4';
        ctx.fillRect(mmX + wl, mmY + row, Math.max(1, wr - wl), 1);
      }
    }

    // Conceptual cartography: actual miniature buildings, not coloured station dots.
    const cartographic = displayOpts.conceptualHud === true;
    const miniHouse = (x:number,y:number,roof:string,scale=1) => {
      const px=mmX+Math.round(x*sx), py=mmY+Math.round(y*sy);
      const r=(dx:number,dy:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(px+dx*scale,py+dy*scale,w*scale,h*scale)};
      r(-2,-1,5,4,'#493c2c');r(-1,0,3,2,'#dfc89b');
      r(-2,-2,5,2,roof);r(-1,-3,3,1,roof);r(0,1,1,2,'#765d3f');r(-1,0,1,1,'#fff1be');
    };
    if(cartographic){
      miniHouse(454,430,'#65676a');miniHouse(512,432,'#a66542');miniHouse(582,472,'#a34f40');
      miniHouse(696,430,'#65574b');miniHouse(752,432,'#81924d');miniHouse(804,424,'#8d4f39');
      miniHouse(206,274,'#537f87');miniHouse(785,164,'#98633d');
      if(state.upgrades.turbine>0)miniHouse(268,260,'#617a85',.8);
    }else{
    if (state.upgrades.turbine > 0) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(mmX + Math.round(268 * sx) - 1, mmY + Math.round(260 * sy) - 1, 2, 2);
    }

    // Poblado buildings on minimap (Herreria, Panaderia, Carmen, Bar, Fruteria, Granja de Mateo)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(mmX + Math.round(454 * sx), mmY + Math.round(430 * sy), 4, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(mmX + Math.round(512 * sx), mmY + Math.round(432 * sy), 3, 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(mmX + Math.round(582 * sx), mmY + Math.round(472 * sy), 3, 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(mmX + Math.round(696 * sx), mmY + Math.round(430 * sy), 3, 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(mmX + Math.round(752 * sx), mmY + Math.round(432 * sy), 3, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(mmX + Math.round(804 * sx), mmY + Math.round(424 * sy), 5, 3);

    }

    // 10 Plots on minimap
    for (const cfg of SERVER_PLOTS) {
      const plot = state.plots[cfg.id];
      const mx = mmX + Math.round((cfg.x + cfg.w / 2) * sx) - 1;
      const my = mmY + Math.round((cfg.y + cfg.h / 2) * sy) - 1;
      if(cartographic){
        const cx=mmX+Math.round((cfg.x+cfg.w/2)*sx), cy=mmY+Math.round((cfg.y+cfg.h/2)*sy);
        const rect=(x:number,y:number,w:number,h:number,color:string)=>{ctx.fillStyle=color;ctx.fillRect(cx+x,cy+y,w,h)};
        if(!plot.built){
          // A small vacant plot with a wooden sign rather than a coloured marker.
          rect(-2,-1,4,3,'#a89868');rect(-2,-1,4,.5,'#c4b17d');
          rect(-.5,0,1,2,'#6b4d30');rect(-1.5,-1,3,1.5,'#78583b');rect(-1,-.75,2,.5,'#d4b37b');
          continue;
        }
        // Real hardware level determines the footprint and number of roof sections.
        const tier=plot.hardwareLevel<=2?1:plot.hardwareLevel<=4?2:3;
        const w=tier===1?3.5:tier===2?4.5:6;
        const h=tier===1?2.5:tier===2?3.5:4.5;
        rect(-w/2-.5,-h/2+.5,w+1,h+1,'#b9aa8b');
        rect(-w/2,-h/2,w,h,'#463c30');
        rect(-w/2+.5,-h/2+.5,w-1,h-1,'#65767a');
        rect(-w/2+.5,-h/2+.5,w-1,.5,'#c0c7b4');
        rect(-w/2+.5,h/2-.75,w-1,.5,'#344748');
        for(let i=0;i<tier;i++)rect(-w/2+1+i*1.5,-h/2+1,.75,Math.max(.75,h-2),'#a9b7b1');
        if(plot.coolingLevel>0){rect(w/2-1,-h/2-.75,1.5,1.5,'#314a4a');rect(w/2-.75,-h/2-.5,1,1,'#c4d6ce')}
        if(plot.tankLevel>0){rect(-w/2-1,h/2-1,1.5,1.5,'#365c67');rect(-w/2-.75,h/2-.75,1,.5,'#76b2bb')}
        if(plot.heat>=82||plot.water<=16){rect(-.5,-h/2-1.5,1,1,'#a53d30')}
        if(cfg.id===inspectedPlotId){ctx.strokeStyle='#fff0c3';ctx.lineWidth=.5;ctx.strokeRect(cx-w/2-.75,cy-h/2-.75,w+1.5,h+1.5)}
        continue;
      }
      if (!plot.built) {
        ctx.fillStyle = '#a38a56';
        ctx.fillRect(mx, my, 2, 2);
        continue;
      }
      const isUrgent =
        cfg.id === stats.mostUrgentPlotId &&
        (state.carriedWater > 0 || plotNeedsAttention(state.plots[cfg.id].water, state.plots[cfg.id].heat));
      ctx.fillStyle =
        cfg.id === inspectedPlotId
          ? '#ffffff'
          : isUrgent && Math.floor(this.blinkTimer * 8) % 2 === 0
          ? state.carriedWater > 0
            ? '#73eff7'
            : '#ef4444'
          : '#f59e0b';
      ctx.fillRect(mx, my, 3, 3);
    }

    // Pump & Tienda on minimap
    if(!cartographic){
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(mmX + Math.round(206 * sx) - 1, mmY + Math.round(274 * sy) - 1, 3, 3);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(mmX + Math.round(785 * sx) - 1, mmY + Math.round(164 * sy) - 1, 3, 3);
    }

    for (const pr of protesters) {
      if (!pr.retreating) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(mmX + Math.round(pr.x * sx) - 1, mmY + Math.round(pr.y * sy) - 1, 2, 2);
      }
    }

    for (const fx of upgradeEffects) {
      if (Math.floor(this.blinkTimer * 10) % 2 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mmX + Math.round(fx.x * sx) - 1, mmY + Math.round(fx.y * sy) - 1, 3, 3);
      }
    }

    const vx0 = Math.max(0, Math.round(camX * sx));
    const vy0 = Math.max(0, Math.round(camY * sy));
    const vx1 = Math.min(mmW, Math.round((camX + this.viewW) * sx));
    const vy1 = Math.min(mmH, Math.round((camY + this.viewH) * sy));
    if (vx1 > vx0 && vy1 > vy0) {
      if(cartographic){ctx.strokeStyle='#f7e6b4';ctx.lineWidth=.5;ctx.strokeRect(mmX+vx0+.25,mmY+vy0+.25,Math.max(0,vx1-vx0-.5),Math.max(0,vy1-vy0-.5));}
      else{ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';ctx.fillRect(mmX + vx0, mmY + vy0, vx1 - vx0, vy1 - vy0);}
    }

    if(displayOpts.conceptualHud){
      ctx.fillStyle='#382c20';ctx.fillRect(mmX+Math.round(avatar.x*sx)-2,mmY+Math.round(avatar.y*sy)-2,4,4);
      ctx.fillStyle='#fff2cf';ctx.fillRect(mmX+Math.round(avatar.x*sx)-1,mmY+Math.round(avatar.y*sy)-1,2,2);
      ctx.strokeStyle='#5f4b33';ctx.lineWidth=1;ctx.strokeRect(mmX+.5,mmY+.5,mmW-1,mmH-1);
    }else{
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mmX + Math.round(avatar.x * sx) - 1, mmY + Math.round(avatar.y * sy) - 1, 2, 2);
    }
  }

  private renderWaterfallSignPopup(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    leftBound: number,
    rightBound: number,
    topBound: number,
    bottomBound: number
  ): void {
    const elapsed = this.waterfallSignDuration - this.waterfallSignTimer;
    const fadeIn = Math.min(1, elapsed / 0.25);
    const fadeOut = Math.min(1, this.waterfallSignTimer / 0.65);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    const title = 'RÍO CHURUPITONO';
    const line1 = '¡De los ríos más grandes del país!';
    const line2 = '(50.000 L cúbicos de agua)';

    const totalChars = title.length + line1.length + line2.length;
    const revealed = Math.min(totalChars, Math.floor(elapsed * 42));
    const tStr = title.slice(0, revealed);
    const l1Str = revealed > title.length ? line1.slice(0, revealed - title.length) : '';
    const l2Str =
      revealed > title.length + line1.length
        ? line2.slice(0, revealed - title.length - line1.length)
        : '';

    const bw = 186;
    const bh = 42;
    const signScreenX = Math.round(171 - camX);
    const signScreenY = Math.round(42 - camY);
    const bob = Math.round(Math.sin(elapsed * 4.2) * 1.5);
    const slideY = Math.round((1 - fadeIn) * 6);

    const bx = Math.max(leftBound, Math.min(rightBound - bw, signScreenX + 8));
    const by = Math.max(topBound, Math.min(bottomBound - bh, signScreenY - 12 + bob + slideY));

    ctx.save();
    ctx.globalAlpha = alpha;

    // Drop shadow & dark ocean panel
    ctx.fillStyle = 'rgba(4, 9, 17, 0.94)';
    ctx.fillRect(bx + 2, by + 2, bw, bh);
    ctx.fillStyle = 'rgba(10, 22, 38, 0.96)';
    ctx.fillRect(bx, by, bw, bh);

    // Animated shimmer cyan border
    const shimmer = Math.floor(elapsed * 12) % 2 === 0;
    ctx.fillStyle = shimmer ? '#73eff7' : '#22d3ee';
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by + bh - 1, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillRect(bx + bw - 1, by, 1, bh);

    // Animated water-wave strip along the bottom
    for (let wx = 2; wx < bw - 2; wx += 3) {
      const waveH = Math.sin(elapsed * 7 + wx * 0.35) > 0 ? 2 : 1;
      ctx.fillStyle = (wx + Math.floor(elapsed * 10)) % 6 === 0 ? '#73eff7' : '#1f6fb2';
      ctx.fillRect(bx + wx, by + bh - 2 - waveH, 2, waveH);
    }

    // Little animated droplet icon next to title
    const dropBob = Math.floor(elapsed * 6) % 2;
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(bx + 7, by + 6 + dropBob, 2, 4);
    ctx.fillRect(bx + 6, by + 8 + dropBob, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 7, by + 7 + dropBob, 1, 1);

    ctx.font = 'bold 7px "IBM Plex Mono", Consolas, monospace';
    ctx.fillStyle = '#73eff7';
    ctx.fillText(tStr, bx + 14, by + 11);

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(l1Str, bx + 7, by + 22);

    ctx.fillStyle = '#ffcd75';
    ctx.fillText(l2Str, bx + 7, by + 32);

    // Blinking cursor while typing
    if (revealed < totalChars && Math.floor(elapsed * 14) % 2 === 0) {
      const curStr = l2Str ? l2Str : l1Str ? l1Str : tStr;
      const curY = l2Str ? by + 27 : l1Str ? by + 17 : by + 6;
      const curX = (l2Str || l1Str ? bx + 7 : bx + 14) + curStr.length * 5 + 1;
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(Math.min(bx + bw - 6, curX), curY, 3, 5);
    }

    ctx.restore();
  }
}
