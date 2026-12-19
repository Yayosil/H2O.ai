import {callMood,firstJobMoods,visitMoods,rainyVisitMoods,upgradeMood,type Mood} from './game/expressions';
import {waterReceipt,deliveryMilestone,deliveryPercent,quantity} from './game/incremental';
import {crossesFootfall} from './game/render/gait';
import {Finale} from './components/Finale';
import {exchange,remark,visitors,visitProgress} from './game/visits';
import {Phone} from './components/Phone';
import {queueCalls,isSolis,type Topic} from './game/phone';
import { translator,type Language } from './game/i18n';
import { FrameGate, setFrameLimit, startFrameLoop } from './game/frameClock';
import {village,resizeTanks} from './game/types';
import {recordActiveTime,restoreCourse,flightReady,readyForLucas,course,limits,allowed,advance,workerShare,stageList,flight,RIVER} from './game/entry';
import {Journal,RewardView,cue,effect,warmEntry,type Reward} from './components/Entry';
import { availableRiverWater, takeRiverWater, riverAfterStep } from './game/riverBudget';
import { hudIconPath } from './game/hudArt';
import { resolveRasterViewport, visualPolish } from './game/render/rasterSampling';
import { interfacePilot } from './game/interfacePilot';
import { directionFromDelta } from './game/heroVisual';
import { advanceHaulerDeliveryVisual, hasHaulerArt, markHaulerDelivery } from './game/haulerVisual';
import { detectTallGrassOverlap, moveWithSlide } from './game/worldCollision';
import { CSSProperties, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Cloud,
  CloudRain,
  Download,
  Droplets,
  Eye,
  Flame,
  Footprints,
  Home,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  RefreshCw,
  Rocket,
  RotateCcw,
  Settings,
  Sliders,
  Sun,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ExitScreenOverlay,
  MainMenuOverlay,
  NewGameConfirmModal,
  SavedGameSummary,
} from './components/MainMenuOverlay';
import { CrayonTodoList } from './components/CrayonTodoList';
import { IntroComicModal } from './components/IntroComicModal';
import { TownEntranceScene } from './components/TownEntranceScene';
import {
  BULLETIN_COOLDOWN_MS,
  BULLETIN_FADE_MS,
  BULLETIN_VISIBLE_MS,
  NewsBulletinBar,
} from './components/NewsBulletinBar';
import { corporateAction, corporateRemaining, corporateTick, CORPORATE_COOLDOWN, cooldownLabel, retiredTurbineRefund, courseWeatherDuration, courseRainLitres, riverDepleted } from './game/progressionBalance';
import { Deck } from './components/Onda';
import { touchesFare, workOnReport } from './game/closeout';
import { riverLabel,savedRiverPct } from './game/riverBudget';
import { changeOnda,restoreOnda,type Action as OndaAction } from './game/onda';
import { UpgradeHubModal } from './components/UpgradeHubModal';
import { retroAudio } from './game/audio';
import { ambientProfile, localProductionBoost, newServerMonitor, updateServerMonitor, SEVERITY, serverNoticeLabel, type ServerNotice } from './game/serverOperations';
import {
  buildBulletinContext,
  BulletinItem,
  NEWS_BULLETINS,
  pickNextBulletin,
} from './game/newsBulletins';
import { HudInsets, PixelSceneRenderer, RenderDisplayOptions } from './game/pixelRenderer';
import {
  ActiveNpcDialogue,
  ActiveZone,
  computeDerivedStats,
  createInitialPlots,
  createInitialState,
  DEFAULT_GAME_SETTINGS,
  DerivedStats,
  detectRecommendedResolution,
  FloatingPopup,
  GameSettings,
  GameState,
  getDayPhase,
  getHaulerSpecs,
  npcLine,
  getObstacleToolId,
  restoreMacheteLevel,
  getPlotCoolingCost,
  getPlotHardwareCost,
  getPlotTankCost,
  getUpgradeCost,
  getUpgradeVisualAnchor,
  HaulerEntity,
  HudStyle,
  isPlotBuyUnlocked,
  isUpgradeUnlocked,
  loadGameSettings,
  MAX_PLOT_COOLING,
  MAX_PLOT_HARDWARE,
  MAX_PLOT_TANK,
  MinimapPosition,
  NPCS,
  PacoTourGuideState,
  PlayerAvatarState,
  PLOT_CONFIG_MAP,
  PLOT_IDS,
  PlotId,
  PlotState,
  PlotUpgradeKind,
  PRESTIGE_LITERS_GOAL,
  ProtesterEntity,
  RAIN_RECHARGE_PCT_PER_SEC,
  RESOLUTION_PRESETS,
  ResolutionPresetId,
  resolveTargetResolution,
  SAVE_STORAGE_KEY,
  saveGameSettings,
  ScaleMode,
  SERVER_PLOTS,
  getActiveSolidRects,
  getRemovedObstacleSet,
  getPlotNatureRemaining,
  STATIONS,
  UpgradeEffect,
  UpgradeHubContext,
  UpgradeId,
  UPGRADES,
  WEATHER_PHASE_DURATION_SEC,
  WeatherState,
  WORLD_H,
  WORLD_OBSTACLE_MAP,
  WORLD_OBSTACLES,
  WORLD_W,
  WorldHoverTarget,
  WorldObstacleDef,
} from './game/types';

type PacoTourStep =
  | {
      kind: 'say';
      durationSec: number;
      text: string;
      pacoFacing?: 'left' | 'right';
      avatarFacing?: 'left' | 'right';
    }
  | {
      kind: 'walk';
      waypoints: Array<{ x: number; y: number }>;
      speed: number;
      pacoOnly?: boolean;
    };

const makePacoTour=(tr:ReturnType<typeof translator>): PacoTourStep[] => [
  {
    kind: 'say',
    durationSec: 4.4,
    text: tr('paco.172'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 204, y: 120 },
      { x: 204, y: 164 },
      { x: 204, y: 268 },
    ],
    speed: 108,
  },
  {
    kind: 'say',
    durationSec: 4.6,
    text: tr('paco.173'),
    pacoFacing: 'left',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 204, y: 164 },
      { x: 395, y: 164 },
    ],
    speed: 112,
  },
  {
    kind: 'say',
    durationSec: 6.4,
    text: tr('paco.174'),
    pacoFacing: 'right',
    avatarFacing: 'right',
  },
  {
    kind: 'walk',
    waypoints: [{ x: 758, y: 164 }],
    speed: 120,
  },
  {
    kind: 'say',
    durationSec: 6.2,
    text: tr('paco.175'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 786, y: 164 },
      { x: 786, y: 344 },
      { x: 618, y: 344 },
    ],
    speed: 120,
  },
  {
    kind: 'say',
    durationSec: 6.4,
    text: tr('paco.176'),
    pacoFacing: 'left',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 688, y: 344 },
      { x: 688, y: 478 },
      { x: 656, y: 478 },
    ],
    speed: 112,
  },
  {
    kind: 'say',
    durationSec: 5.0,
    text: tr('paco.177'),
    pacoFacing: 'left',
    avatarFacing: 'right',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 688, y: 478 },
      { x: 688, y: 344 },
      { x: 204, y: 344 },
      { x: 204, y: 164 },
      { x: 348, y: 164 },
    ],
    speed: 132,
  },
  {
    kind: 'say',
    durationSec: 6.5,
    text: tr('paco.178'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'say',
    durationSec: 6.5,
    text: tr('paco.179'),
    pacoFacing: 'right',
    avatarFacing: 'left',
  },
  {
    kind: 'walk',
    waypoints: [
      { x: 204, y: 164 },
      { x: 204, y: 152 },
      { x: 184, y: 112 },
    ],
    speed: 124,
    pacoOnly: true,
  },
];
const tours={es:makePacoTour(translator('es')),en:makePacoTour(translator('en'))};


function formatAmount(value:number,language:Language):string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return Math.floor(value).toLocaleString(language==='en'?'en-US':'es-ES');
}

// A single, non-blocking accent on a completed action; never pulse per frame.
function accentReadout(el:HTMLElement|null, fps:30|60) {
  if(!el?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.animate([{transform:'scale(1)'},{transform:'scale(1.095)',offset:.32},{transform:'scale(1)'}],
    {duration:260,easing:fps===30?'steps(8, end)':'ease-out'});
}

function getPlotShortName(id: PlotId): string {
  return PLOT_CONFIG_MAP[id]?.shortLabel ?? 'S1';
}

type AppScreen = 'MAIN_MENU' | 'INTRO_COMIC' | 'TOWN_ENTRANCE' | 'PLAYING' | 'EXITED';

function readSavedGameSummary(): SavedGameSummary | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.liters !== 'number' ||
      !Number.isFinite(parsed.liters) ||
      typeof parsed.money !== 'number' ||
      !Number.isFinite(parsed.money) ||
      !parsed.plots ||
      typeof parsed.plots !== 'object'
    ) {
      return null;
    }

    const builtPlots = PLOT_IDS.filter(
      (pid) => Boolean(parsed.plots?.[pid]?.built)
    ).length;
    const riverHealthPct=savedRiverPct(parsed,PRESTIGE_LITERS_GOAL);
    return {
      courseLevel: parsed.course?.level,
      iaVersion:
        (typeof parsed.prestigeCount === 'number' && Number.isFinite(parsed.prestigeCount)
          ? Math.max(0, Math.floor(parsed.prestigeCount))
          : 0) + 1,
      liters: Math.max(0, parsed.liters),
      money: Math.max(0, parsed.money),
      builtPlots,
      riverHealthPct,
      lastSavedAt:
        typeof parsed.lastSavedAt === 'number' && Number.isFinite(parsed.lastSavedAt)
          ? parsed.lastSavedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

function createMenuPreviewState(): GameState {
  const base = createInitialState();
  const plots = { ...base.plots };
  plots.plot_1 = { id: 'plot_1', built: true, water: 82, heat: 34, hardwareLevel: 5, coolingLevel: 3, tankLevel: 2 };
  plots.plot_2 = { id: 'plot_2', built: true, water: 70, heat: 48, hardwareLevel: 4, coolingLevel: 2, tankLevel: 1 };
  plots.plot_3 = { id: 'plot_3', built: true, water: 76, heat: 42, hardwareLevel: 3, coolingLevel: 2, tankLevel: 1 };
  plots.plot_4 = { id: 'plot_4', built: true, water: 84, heat: 28, hardwareLevel: 3, coolingLevel: 1, tankLevel: 0 };
  plots.plot_5 = { id: 'plot_5', built: true, water: 64, heat: 55, hardwareLevel: 4, coolingLevel: 2, tankLevel: 1 };
  plots.plot_6 = { id: 'plot_6', built: true, water: 79, heat: 36, hardwareLevel: 2, coolingLevel: 1, tankLevel: 1 };
  plots.plot_7 = { id: 'plot_7', built: true, water: 74, heat: 44, hardwareLevel: 2, coolingLevel: 1, tankLevel: 0 };
  return {
    ...base,
    liters: 12450,
    money: 3840,
    riverWaterPct: 86,
    dayTime: 0.30,
    plots,
    upgrades: {
      ...base.upgrades,
      harvest: 4,
      pipe: 1,
      turbine: 0,
      greenwash: 3,
    },
  };
}

const MENU_PANORAMA_WAYPOINTS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 245, y: 150 }, // Grand opening: Waterfall, Río Churupitono & West Data Center
  { x: 475, y: 158 }, // North Data Center Hall (Plots 1-5 steaming racks)
  { x: 690, y: 185 }, // East Wing + Corporate Store
  { x: 645, y: 340 }, // South Data Center Hall + Mateo's Farm
  { x: 425, y: 360 }, // Villa Cuenca Fountain, Blacksmith & Bakery + Plots 6-7
  { x: 235, y: 305 }, // Don Paco's Fishery + Intake & Pipe Bridge
];

function getMenuPanoramicFocus(t: number): { x: number; y: number } {
  const pts = MENU_PANORAMA_WAYPOINTS;
  const n = pts.length;
  const cycleSec = 36;
  const u = (((t % cycleSec) + cycleSec) % cycleSec) / cycleSec;
  const scaled = u * n;
  const i1 = Math.floor(scaled) % n;
  const s = scaled - Math.floor(scaled);
  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;

  const p0 = pts[i0];
  const p1 = pts[i1];
  const p2 = pts[i2];
  const p3 = pts[i3];
  const s2 = s * s;
  const s3 = s2 * s;

  const catmull = (v0: number, v1: number, v2: number, v3: number) =>
    0.5 *
    (2 * v1 +
      (-v0 + v2) * s +
      (2 * v0 - 5 * v1 + 4 * v2 - v3) * s2 +
      (-v0 + 3 * v1 - 3 * v2 + v3) * s3);

  return {
    x: catmull(p0.x, p1.x, p2.x, p3.x),
    y: catmull(p0.y, p1.y, p2.y, p3.y),
  };
}

function loadSavedState(): GameState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    parsed.course=restoreCourse(parsed.course);
    const {fastnav:retiredGps,...savedUpgrades}=parsed.upgrades as (Partial<Record<UpgradeId,number>>&{fastnav?:number})??{};
    const migratedHarvest =
      typeof savedUpgrades.harvest === 'number'
        ? Math.max(1, savedUpgrades.harvest)
        : (savedUpgrades.pipe ?? 0) > 0
        ? 5
        : 1;

    const basePlots = createInitialPlots();
    const savedPlots = (parsed.plots ?? {}) as Partial<Record<PlotId, Partial<PlotState>>>;
    const plots = {} as Record<PlotId, PlotState>;
    for (const pid of PLOT_IDS) {
      const sp = savedPlots[pid];
      const def = basePlots[pid];
      plots[pid] = {
        id: pid,
        built: Boolean(sp?.built ?? def.built),
        earned: typeof sp?.earned==='number'&&Number.isFinite(sp.earned)?Math.max(0,sp.earned):0,
        water: typeof sp?.water === 'number' ? Math.max(0, Math.min(100, sp.water)) : def.water,
        heat: typeof sp?.heat === 'number' ? Math.max(0, Math.min(100, sp.heat)) : def.heat,
        hardwareLevel:
          typeof sp?.hardwareLevel === 'number'
            ? Math.max(1, Math.min(MAX_PLOT_HARDWARE, sp.hardwareLevel))
            : def.hardwareLevel,
        coolingLevel:
          typeof sp?.coolingLevel === 'number'
            ? Math.max(0, Math.min(MAX_PLOT_COOLING, sp.coolingLevel))
            : def.coolingLevel,
        tankLevel:
          typeof sp?.tankLevel === 'number'
            ? Math.max(0, Math.min(MAX_PLOT_TANK, sp.tankLevel))
            : def.tankLevel,
      };
    }

    const riverWaterPct=savedRiverPct(parsed,PRESTIGE_LITERS_GOAL);

    const rawW = parsed.weather as Partial<WeatherState> | undefined;
    const validWeatherKind =
      rawW?.kind === 'clear' || rawW?.kind === 'cloudy' || rawW?.kind === 'rain'
        ? rawW.kind
        : fallback.weather.kind;
    const weatherDuration = parsed.course?courseWeatherDuration(parsed.course.level,validWeatherKind):WEATHER_PHASE_DURATION_SEC;
    const rawWTimer =
      typeof rawW?.timer === 'number' && rawW.timer > 0 ? rawW.timer : weatherDuration;
    const weatherTimer =
      typeof rawW?.duration === 'number' && rawW.duration > 1 && rawW.duration < weatherDuration
        ? Math.min(weatherDuration, Math.max(1, (rawWTimer / rawW.duration) * weatherDuration))
        : Math.min(weatherDuration, rawWTimer);

    const removedObstacles = Array.isArray(parsed.removedObstacles)
      ? parsed.removedObstacles.filter((id): id is string => typeof id === 'string')
      : [];
    const dayTime =
      typeof parsed.dayTime === 'number' && Number.isFinite(parsed.dayTime)
        ? ((parsed.dayTime % 1) + 1) % 1
        : fallback.dayTime;

    const rawMission = parsed.mission as Partial<GameState['mission']> | undefined;
    const mission =
      rawMission && typeof rawMission === 'object'
        ? {
            step1Suit: typeof rawMission.step1Suit === 'boolean' ? rawMission.step1Suit : true,
            step2River: Boolean(rawMission.step2River),
            step3PacoTour: Boolean(rawMission.step3PacoTour),
            enteredTown:
              typeof rawMission.enteredTown === 'boolean'
                ? rawMission.enteredTown
                : Boolean(rawMission.step2River),
            enteredMainMap:
              typeof rawMission.enteredMainMap === 'boolean'
                ? rawMission.enteredMainMap
                : Boolean(rawMission.step2River || rawMission.enteredTown),
          }
        : {
            step1Suit: true,
            step2River: true,
            step3PacoTour: true,
            enteredTown: true,
            enteredMainMap: true,
          };

    return resizeTanks({
      ...fallback,
      ...parsed,
      onda:restoreOnda(parsed.onda),
      money:(typeof parsed.money==='number'?parsed.money:fallback.money)+retiredTurbineRefund(savedUpgrades.turbine)+(retiredGps===1?1400:0),
      carriedWater: typeof parsed.carriedWater === 'number' ? Math.max(0, parsed.carriedWater) : 0,
      riverWaterPct,
      weather: {
        kind: validWeatherKind,
        timer: weatherTimer,
        duration: weatherDuration,
      },
      dayTime,
      removedObstacles,
      mission,
      plots,
      publicOpinion:
        typeof parsed.publicOpinion === 'number' ? parsed.publicOpinion : fallback.publicOpinion,
      upgrades: {
        ...fallback.upgrades,
        ...savedUpgrades,
        turbine:0,
        harvest: migratedHarvest,
        // El préstamo pertenece al paseo y sigue disponible en las parcelas posteriores.
        scythe: restoreMacheteLevel(savedUpgrades.scythe, mission.step3PacoTour),
      },
    });
  } catch {
    return fallback;
  }
}

function detectActiveStation(
  x: number,
  y: number,
  radiusMult: number,
  plots: Record<PlotId, PlotState>
): { zone: ActiveZone; plotId: PlotId | null } {
  let closest: (typeof STATIONS)[number] | undefined;
  let best=Infinity;
  for (const st of STATIONS) {
    if (st.plotId && !plots[st.plotId]?.built) continue;
    const dx = x - st.x;
    const dy = (y - st.y) * 1.25;
    const distance=Math.hypot(dx,dy);
    if(distance<=st.radius*radiusMult && distance<best){
      best=distance;closest=st;
    }
  }
  if(closest)return {zone:closest.zone,plotId:closest.plotId??null};
  return { zone: 'none', plotId: null };
}

// DEV: controles de sesión, no forman parte de GameState ni del guardado.
type DevControls = { freezeRiver: boolean; noProtests: boolean; fps: boolean; collisions: boolean };
const DEFAULT_DEV_CONTROLS: DevControls = {freezeRiver:false,noProtests:false,fps:false,collisions:false};

// Diagnóstico sobre el Canvas después del render normal. Usa los mismos
// rectángulos y márgenes que isBlocked y detectTallGrassOverlap.
function drawDevDiagnostics(ctx: CanvasRenderingContext2D, renderer: PixelSceneRenderer,
  state: GameState, avatar: PlayerAvatarState, insets: HudInsets, dev: DevControls, fps: number): void {
  if(!dev.fps&&!dev.collisions)return;
  ctx.save();
  const scale=renderer.renderScale;
  ctx.setTransform(scale,0,0,scale,0,0);
  if(dev.collisions){
    ctx.save();
    ctx.translate(-Math.round(renderer.camera.x*scale)/scale,-Math.round(renderer.camera.y*scale)/scale);
    ctx.lineWidth=1;
    const box=(x:number,y:number,w:number,h:number,color:string)=>{
      ctx.strokeStyle=color;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    };
    for(const rect of getActiveSolidRects(state.plots))box(rect.x,rect.y,rect.w,rect.h,'#ff7171');
    const removed=getRemovedObstacleSet(state);
    for(const obs of WORLD_OBSTACLES){
      if(removed.has(obs.id))continue;
      if(obs.kind==='tall_grass')box(obs.x,obs.y,obs.w,obs.h,'#a7f070');
      else box(obs.x+2,obs.y+2,obs.w-4,obs.h-4,'#ff7171');
    }
    box(20,22,WORLD_W-40,WORLD_H-42,'#fcd34d');
    box(avatar.x-6,avatar.y-6,12,12,'#73eff7');
    ctx.restore();
  }
  const x=insets.left+8,y=insets.top+34;
  ctx.font='bold 8px monospace';
  const lines:string[]=[];
  if(dev.fps)lines.push('DEV · '+Math.round(fps)+' FPS (RAF)');
  if(dev.collisions)lines.push('ROJO: sólido / VERDE: hierba / CIAN: jugador');
  if(lines.length){
    const w=Math.max(...lines.map(t=>ctx.measureText(t).width))+10;
    ctx.fillStyle='rgba(8,14,22,.90)';ctx.fillRect(x,y,w,lines.length*11+6);
    ctx.fillStyle='#a7f0f5';
    lines.forEach((t,i)=>ctx.fillText(t,x+5,y+10+i*11));
  }
  ctx.restore();
}

function detectNearbyNpc(
  x: number,
  y: number,
  state: GameState,
  stats: DerivedStats,language:Language
): ActiveNpcDialogue | null {
  let best: ActiveNpcDialogue | null = null;
  let bestDist = 34;
  for (const npc of village[language]) {
    const d = Math.hypot(x - npc.x, y - npc.y);
    if (d <= bestDist) {
      bestDist = d;
      best = {
        id: npc.id,
        name: npc.name,
        role: npc.role,
        ...npcLine(npc, state, stats,language),
      };
    }
  }
  return best;
}

const conceptualHudEnabled = import.meta.env?.MODE==='demo' || typeof window === "undefined" || new URLSearchParams(window.location.search).get("hud") !== "clasico";
const instrumentPixels: Record<string,string[]> = {
 hands:['............','...gg.ggg...','..gggbgggg..','..gggbgggg..','.ggggbggggg.','.ggggbggggg.','..gggbgggg..','..gggbgggg..','...gbbggg...','...bbb.bb...','............','............'],
 bucket:['...bbbbbb...','..b......b..','..bbbbbbbb..','..bwwccccb..','..bwwccccb..','...bccccb...','...bacccb...','...bacccb...','....bbbb....','............','............','............'],
 cart:['............','...bbbbbb...','...bccccb...','...bccccb...','..bbbbbbbbb.','.gggggggggb.','..bbbbbbbb..','...b..b.....','..bwb.bwb...','...b...b....','............','............'],
 machete:['..........ww','.........wwb','........wwb.','.......wwb..','......wwb...','.....wwb....','....wwb.....','...wwb......','..gbb.......','.ggb........','ggb.........','bb..........'],
 pick:['..wwwwwwww..','.wwbbbbbbww.','ww...gb...ww','.....gb.....','.....gb.....','.....gb.....','.....gb.....','.....gb.....','.....gb.....','.....gb.....','.....bb.....','............'],
 axe:['..wwww......','.wwwwwgb....','.wwwwwgb....','..wwwwgb....','......gb....','......gb....','......gb....','......gb....','......gb....','......bb....','............','............'],

 water:['...bbbbb....','..bwwwwbb...','..bwwwwbb...','..bbbbbbb...','.bcccccccb..','.bcaaaaacb..','.bcaaaaacb..','.bcacaaacb..','.bcaaaaacb..','.bcaaaaacb..','..bbbbbbb...','...bbbbb....'],
 coin:['....bbbb....','..bbggggbb..','.bggggggggb.','.bgwwwwgggb.','bggwggwggggb','bggwwwwggggb','bggwggwggggb','bggwwwwggggb','.bggggggggb.','.bgggggggbb.','..bbbbbbb...','....bbbb....'],
 heat:['....bbbb....','...bwwb.....','...bwgb.....','...bwgb.....','...bwgb.....','...bwgb.....','...bwgb.....','...brgb.....','..brrrgb....','..brrrrb....','...bbbb.....','............'],
 river:['............','...cc.......','..cacc......','.caaacc.....','caaaccc..cc.','ccaaaccccaac','.cccaaaaaaac','...ccccccccc','ccaaaaaac...','.cccccc.....','............','............'],
 happy:['...bbbbbb...','..bggggggb..','.bggggggggb.','.bgwggwgggb.','.bgbggbgggb.','.bggggggggb.','.bgbgggbggb.','.bggbbbgggb.','..bggggggb..','...bbbbbb...','............','............'],
 angry:['...bbbbbb...','..brrrrrrb..','.brrrrrrrrb.','.bbrgrgbrb..','.brbrrbrrrb.','.brrrrrrrrb.','.brrbbbrrrb.','.brbrrrbrrb.','..brrrrrrb..','...bbbbbb...','............','............'],
};
function PixelInstrument({kind}:{kind:string}) {
 const path=hudIconPath(kind);
 const [failed,setFailed]=useState<string|undefined>();
 if(path && failed!==path)return <img className="reboot-pixel-icon reboot-art-icon" src={import.meta.env.BASE_URL+path} alt="" aria-hidden="true" onError={()=>setFailed(path)}/>;
 const palette:Record<string,string>={b:'#42352a',w:'#fff0b7',c:'#60b9ba',a:'#27778b',g:'#e5b953',r:'#d96b49'};
 return <svg className="reboot-pixel-icon" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">{instrumentPixels[kind].flatMap((row,y)=>[...row].map((c,x)=>c==='.'?null:<rect key={y*12+x} x={x} y={y} width="1" height="1" fill={palette[c]}/>))}</svg>;
}
export default function App() {
  const [screen, setScreen] = useState<AppScreen>('MAIN_MENU');
  const [pilotArrival,setPilotArrival] = useState(false);
  const [savedSummary, setSavedSummary] = useState<SavedGameSummary | null>(() =>
    readSavedGameSummary()
  );
  const [showNewGameConfirm, setShowNewGameConfirm] = useState(false);
  const [saveFailed,setSaveFailed]=useState(false);
  // A failed write must not abort the simulation loop. Retry on autosave.
  const persist=useCallback((state:GameState)=>{
    try {
      localStorage.setItem(SAVE_STORAGE_KEY,JSON.stringify({...state,lastSavedAt:Date.now()}));
      setSaveFailed(false);
      return true;
    } catch {
      setSaveFailed(true);
      return false;
    }
  },[]);
  const [gameState, setGameState] = useState<GameState>(() => loadSavedState());
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const [hubContext, setHubContext] = useState<UpgradeHubContext | null>(null);
  const [isHoverInteractive, setIsHoverInteractive] = useState(false);
  const [activeZone, setActiveZone] = useState<ActiveZone>('none');
  const [activePlotId, setActivePlotId] = useState<PlotId | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [prCooldown, setPrCooldown] = useState(0);
  const [attackingCount, setAttackingCount] = useState(0);
  const attackedPlotsRef=useRef(new Set<PlotId>());
  const serverMonitorRef=useRef(newServerMonitor());
  const [serverNotice,setServerNotice]=useState<ServerNotice|null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [reward,setReward]=useState<Reward|null>(null);
  const pendingGift=useRef<Reward[]>([]);
  const activeGift=useRef(false);
  const burst=useRef<{id:string,x:number,y:number,start:number}|null>(null);

  const [contract,setContract]=useState<{id:PlotId,page:number}|null>(null);
  const [visit,setVisit]=useState<0|1|null>(null);
  const comments=useRef<{text:string; mood:Mood}[]>([]);
  const [call,setCall]=useState<Topic|null>(null);
  const [page,setPage]=useState(0);
  const dismissCall=()=>{
    setPage(0);
    const cur=stateRef.current;
    if(!cur.course||cur.course.phone?.[0]!==call){setCall(null);return}
    const updated={...cur,course:{...cur.course,phone:cur.course.phone.slice(1)}};
    stateRef.current=updated;setGameState(updated);setCall(null);
    persist(updated);
  };
  const visitLucas=useRef(false);
  const lucas=NPCS.find(n=>n.id==='lucas')!;
  const walkToLucas=useCallback(()=>{
    setHubContext(null);
    pendingObstacleIdRef.current=null;
    visitLucas.current=true;
    avatarRef.current.targetX=lucas.x-20;
    avatarRef.current.targetY=lucas.y;
  },[lucas]);
  const simulationPaused = useRef(false);
  simulationPaused.current = visit!==null || !!call || !!contract || showOptionsModal || showResetModal || !!reward || !!gameState.course?.finished;
  const [optionsTab, setOptionsTab] = useState<'audio' | 'display' | 'hud'>('audio');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [resizeNotice, setResizeNotice] = useState<string | null>(null);
  const [minimapSizePx, setMinimapSizePx] = useState({ w: 200, h: 118, topOffsetPx: 84 });
  const [canvasDiag, setCanvasDiag] = useState(() => ({
    viewW: 640,
    viewH: 360,
    backingW: 1920,
    backingH: 1080,
    scale: 3,
    cssW: typeof window !== 'undefined' ? window.innerWidth : 1920,
    cssH: typeof window !== 'undefined' ? window.innerHeight : 1080,
    dpr: typeof window !== 'undefined' ? Number((window.devicePixelRatio || 1).toFixed(2)) : 1,
  }));
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [tourActive, setTourActive] = useState(false);
  const [todoOpen, setTodoOpen] = useState<boolean>(() => !gameState.mission?.step3PacoTour);
  const [activeBulletin, setActiveBulletin] = useState<BulletinItem>(() => NEWS_BULLETINS[0]);
  const [bulletinCycleKey, setBulletinCycleKey] = useState(0);
  const [bulletinPhase, setBulletinPhase] = useState<'visible' | 'cooldown'>('visible');
  const [bulletinRemainingMs, setBulletinRemainingMs] = useState<number>(BULLETIN_VISIBLE_MS);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const topHudRef = useRef<HTMLElement | null>(null);
  const bottomDockRef = useRef<HTMLDivElement | null>(null);
  const bulletinDockRef = useRef<HTMLDivElement | null>(null);

  const screenRef = useRef<AppScreen>(screen);
  const [menuPreview] = useState(createMenuPreviewState);
  const volumeEl = useRef<HTMLElement>(null);
  const capitalEl = useRef<HTMLElement>(null);
  const progressEl = useRef<HTMLSpanElement>(null);
  const menuPreviewHaulersRef = useRef<HaulerEntity[]>([]);
  const menuPreviewClockRef = useRef<number>(0);
  const stateRef = useRef<GameState>(gameState);
  const confirmExpense=(s:GameState,cost:number)=>!touchesFare(s,cost)||
    window.confirm(translator(settingsRef.current.language)('action.252'));
  const handleOnda=(action:OndaAction)=>{
    const next=changeOnda(stateRef.current,action);
    if(next===stateRef.current||!confirmExpense(stateRef.current,stateRef.current.money-next.money))return;
    const updated={...next,lastSavedAt:Date.now()};
    stateRef.current=updated;
    setGameState(updated);
    persist(updated);
    if(action==='buy')comments.current.push({text:remark(settingsRef.current.language,'onda',1)!,mood:'happy'});
    if(action==='equip')setHubContext(null);
  };
  const devRef = useRef<DevControls>({...DEFAULT_DEV_CONTROLS});
  const [devControls,setDevControls] = useState<DevControls>({...DEFAULT_DEV_CONTROLS});
  const changeDev = (key:keyof DevControls) => {
    if(!import.meta.env.DEV)return;
    const next={...devRef.current,[key]:!devRef.current[key]};
    devRef.current=next;setDevControls(next);
  };
  // Los cambios de recursos son reales y se guardan; los interruptores no.
  const applyDev = (change:(current:GameState)=>GameState, close=false) => {
    if(!import.meta.env.DEV||screenRef.current!=='PLAYING')return;
    const updated={...change(stateRef.current),lastSavedAt:Date.now()};
    stateRef.current=updated;setGameState(updated);
    persist(updated);
    if(close)setShowOptionsModal(false);
  };
  const settingsRef = useRef<GameSettings>(settings);
  const hubContextRef = useRef<UpgradeHubContext | null>(hubContext);
  const hoverTargetRef = useRef<WorldHoverTarget | null>(null);
  const [renderer] = useState(() => new PixelSceneRenderer());
  useEffect(()=>{warmEntry();renderer.warmActions()},[renderer]);
  const hudInsetsRef = useRef<HudInsets>({ top: 24, right: 6, bottom: 42, left: 6, edgePad: 6 });
  const popupsRef = useRef<FloatingPopup[]>([]);
  const upgradeEffectsRef = useRef<UpgradeEffect[]>([]);
  const protestersRef = useRef<ProtesterEntity[]>([]);
  const haulersRef = useRef<HaulerEntity[]>([]);
  const popupIdRef = useRef(1);
  const prCooldownRef = useRef(0);
  const protesterSpawnAccumRef = useRef(0);
  const officeFxAccumRef = useRef(0);
  const rainPopupAccumRef = useRef(0);
  const attackingCountRef = useRef(0);
  const recentBulletinsRef = useRef<string[]>([NEWS_BULLETINS[0].id]);
  const bulletinPhaseRef = useRef<'visible' | 'cooldown'>('visible');
  const bulletinPhaseEndAtRef = useRef<number>(Date.now() + BULLETIN_VISIBLE_MS);
  const todoDoneTimerRef = useRef<number | null>(null);
  const playerSpeechRef = useRef<{ mood?: Mood; text: string; timer: number } | null>(null);
  const pacoTourRuntimeRef = useRef<{
    active: boolean;
    stepIdx: number;
    waypointIdx: number;
    timer: number;
    lastVoicedStep: number;
    pacoX: number;
    pacoY: number;
    pacoFacing: 'left' | 'right';
    pacoWalking: boolean;
    walkTime: number;
    speechText: string | null;
  }>({
    active: false,
    stepIdx: 0,
    waypointIdx: 0,
    timer: 0,
    lastVoicedStep: -1,
    pacoX: 184,
    pacoY: 112,
    pacoFacing: 'left',
    pacoWalking: false,
    walkTime: 0,
    speechText: null,
  });

  const keysRef = useRef<{
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;
    space: boolean;
  }>({ up: false, down: false, left: false, right: false, space: false });

  const avatarRef = useRef<PlayerAvatarState>({
    x: 264,
    y: 266,
    targetX: null,
    targetY: null,
    facing: 'right',
    walking: false,
    working: false,
    walkTime: 0,
  });

  const pumpPulseAccumRef = useRef(0);
  const actualPassiveRateRef = useRef<number | null>(null);
  const deliverPulseAccumRef = useRef(0);
  const serverFxAccumRef = useRef(0);
  const fullNoticeAccumRef = useRef(0);
  const fullReceipt = useRef(false);
  const grassNoticeAccumRef = useRef(0);
  const pendingObstacleIdRef = useRef<string | null>(null);
  const prevZoneRef = useRef<ActiveZone>('none');
  const prevPlotRef = useRef<PlotId | null>(null);

  screenRef.current = screen;
  // Simulation owns the live state between UI snapshots. Do not roll it back on an unrelated render.
  settingsRef.current = settings;
  useLayoutEffect(() => setFrameLimit(settings.frameLimit), [settings.frameLimit]);
  const t = translator(settings.language);
  const formatNum=(value:number)=>formatAmount(value,settings.language);
  useEffect(()=>{document.documentElement.lang=settings.language},[settings.language]);
  hubContextRef.current = hubContext;

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      settingsRef.current = next;
      saveGameSettings(next);
      return next;
    });
  }, []);

  const syncViewportAndInsets = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const curSettings = settingsRef.current;
    const targetRes = resolveTargetResolution(curSettings.resolutionPreset);

    const cssW = Math.max(320, window.innerWidth);
    const cssH = Math.max(240, window.innerHeight);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const {viewW,viewH,backingW,backingH,scale:renderScale,smooth} =
      resolveRasterViewport(cssW,cssH,dpr,targetRes.height,curSettings.resolutionPreset==='recommended',curSettings.scaleMode,visualPolish);
    canvas.dataset.rasterSampling=smooth?'smooth':'strict';

    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }
    renderer.setViewportSize(viewW, viewH, renderScale, smooth);

    const topRect = topHudRef.current?.getBoundingClientRect();
    const bottomRect = bottomDockRef.current?.getBoundingClientRect();
    const bulletinRect = bulletinDockRef.current?.getBoundingClientRect();

    const topPx = topRect ? topRect.bottom + 8 : 78;
    const dockBottomPx = bottomRect ? Math.max(24, cssH - bottomRect.top + 8) : 96;
    const bulletinBottomPx = bulletinRect ? Math.max(24, cssH - bulletinRect.top + 8) : 0;
    const bottomPx = Math.max(dockBottomPx, bulletinBottomPx);
    const toVirtX = viewW / cssW;
    const toVirtY = viewH / cssH;

    // Reservar espacio de conversación entre los HUD inferiores reales.
    // Los límites se recalculan con ResizeObserver, no por cada fotograma.
    const mmWidth=92+Math.ceil(12*toVirtX);
    const leftDock=Math.max(12,bottomRect?.right??12)*toVirtX;
    const rightDock=(bulletinRect?.left??cssW-12)*toVirtX;
    const laneLeft=Math.ceil(Math.max(leftDock,curSettings.minimapPosition==='bottom_left'?mmWidth:0))+6;
    const laneRight=Math.floor(Math.min(rightDock,curSettings.minimapPosition==='bottom_right'?viewW-mmWidth:viewW))-6;
    hudInsetsRef.current = {
      dialogueLane:{left:laneLeft,right:laneRight,bottom:viewH-8},
      top: Math.ceil(topPx * toVirtY),
      right: Math.ceil(12 * toVirtX),
      bottom: Math.ceil(bottomPx * toVirtY),
      left: Math.ceil(12 * toVirtX),
      edgePad: Math.ceil(12 * toVirtY),
    };

    const mmCssW = Math.ceil(92 * (cssW / viewW));
    const mmCssH = Math.ceil(54 * (cssH / viewH));
    setMinimapSizePx({
      w: mmCssW,
      h: mmCssH,
      topOffsetPx: Math.ceil(topPx + 2),
    });

    setCanvasDiag({
      viewW,
      viewH,
      backingW,
      backingH,
      scale: renderScale,
      cssW: Math.round(cssW),
      cssH: Math.round(cssH),
      dpr: Number(dpr.toFixed(2)),
    });
  }, []);

  const handleForceResize = useCallback(() => {
    syncViewportAndInsets();
    renderer.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
    const target = resolveTargetResolution(settingsRef.current.resolutionPreset);
    setResizeNotice(translator(settingsRef.current.language)('action.193', {v0:target.label,v1:Math.round(window.innerWidth),v2:Math.round(window.innerHeight)}));
    window.setTimeout(() => setResizeNotice(null), 2600);
  }, [syncViewportAndInsets]);

  useEffect(() => {
    syncViewportAndInsets();
    window.addEventListener('resize', syncViewportAndInsets);

    const observer = new ResizeObserver(() => {
      syncViewportAndInsets();
    });
    if (topHudRef.current) observer.observe(topHudRef.current);
    if (bottomDockRef.current) observer.observe(bottomDockRef.current);
    if (bulletinDockRef.current) observer.observe(bulletinDockRef.current);

    return () => {
      window.removeEventListener('resize', syncViewportAndInsets);
      observer.disconnect();
    };
  }, [
    syncViewportAndInsets,
    screen,
    settings.resolutionPreset,
    settings.scaleMode,
    settings.hudStyle,
    settings.minimapPosition,
    settings.showMapHints,
    gameState.plots.plot_1.built, gameState.mission.step3PacoTour,gameState.course?.level,
    canvasDiag.cssW,
    bulletinPhase,
  ]);

  useEffect(() => {
    retroAudio.setAudioConfig({
      muted: settings.muted,
      masterVolume: settings.masterVolume,
      sfxVolume: settings.sfxVolume,
      ambientVolume: settings.ambientVolume,
    });
  }, [settings.muted, settings.masterVolume, settings.sfxVolume, settings.ambientVolume]);

  useEffect(() => {
    const unlock = () => {
      if (screenRef.current !== 'EXITED') {
        retroAudio.unlockOnGesture();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => {
        syncViewportAndInsets();
        renderer.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
      }, 60);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [syncViewportAndInsets]);

  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const saveSnapshot = () => {
      persist(stateRef.current);
    };
    const saveInterval = window.setInterval(saveSnapshot, 3000);
    window.addEventListener('pagehide', saveSnapshot);
    return () => {
      window.clearInterval(saveInterval);
      window.removeEventListener('pagehide', saveSnapshot);
    };
  }, [screen]);

  const spawnPopup = useCallback((x: number, y: number, text: string, color: string) => {
    popupsRef.current.push({
      id: popupIdRef.current++,
      x,
      y,
      vy: -18,
      text,
      color,
      life: 0,
      maxLife: 1.0,
    });
  }, []);

  const triggerWorldUpgradeFx = useCallback(
    (key: string, x: number, y: number, color: string, label: string, followAvatar = false) => {
      upgradeEffectsRef.current.push({
        id: popupIdRef.current++,
        key,
        x,
        y,
        color,
        label,
        life: 0,
        maxLife: 2.0,
        followAvatar,
      });
      spawnPopup(x - 16, y - 16, label, color);

      const cam = renderer.camera;
      const ins = hudInsetsRef.current;
      const sx = x - cam.x;
      const sy = y - cam.y;
      if (
        sx < ins.left + 10 ||
        sx > renderer.viewW - ins.right - 10 ||
        sy < ins.top + 10 ||
        sy > renderer.viewH - ins.bottom - 10
      ) {
        spawnPopup(avatarRef.current.x - 22, avatarRef.current.y - 22, translator(settingsRef.current.language)('action.196', {v0:label}), '#ffcd75');
      }
    },
    [spawnPopup]
  );

  const performClearObstacle = useCallback(
    (obs: WorldObstacleDef, baseState: GameState): { updated: GameState; count: number } => {
      const toolId = getObstacleToolId(obs.kind);
      const toolLvl = baseState.upgrades[toolId] || 0;
      if (toolLvl < 1) return { updated: baseState, count: 0 };

      const removedSet = getRemovedObstacleSet(baseState);
      if (removedSet.has(obs.id)) return { updated: baseState, count: 0 };

      const aoeRadius =
        obs.kind === 'tall_grass'
          ? toolLvl >= 3
            ? 54
            : toolLvl === 2
            ? 36
            : 0
          : toolLvl >= 3
          ? 44
          : toolLvl === 2
          ? 28
          : 0;

      const cx = obs.x + obs.w / 2;
      const cy = obs.y + obs.h / 2;
      const toRemove: WorldObstacleDef[] = [obs];
      if (aoeRadius > 0) {
        for (const other of WORLD_OBSTACLES) {
          if (other.id === obs.id || other.kind !== obs.kind || removedSet.has(other.id)) continue;
          const ox = other.x + other.w / 2;
          const oy = other.y + other.h / 2;
          if (Math.hypot(ox - cx, oy - cy) <= aoeRadius) {
            toRemove.push(other);
          }
        }
      }

      const nextRemoved = [...(baseState.removedObstacles || [])];
      let salvageBonus = 0;
      const perBonus =
        obs.kind === 'rock'
          ? toolLvl >= 3
            ? 6
            : toolLvl === 2
            ? 3
            : 0
          : obs.kind === 'tree'
          ? toolLvl >= 3
            ? 10
            : toolLvl === 2
            ? 5
            : 0
          : toolLvl >= 3
          ? 1
          : 0;

      // Feedback visual de herramienta: una sola animación de golpe para
      // la acción principal, y fragmentos por cada obstáculo retirado.
      // La economía, alcance y IDs guardados conservan su lógica original.
      const health = Math.max(0, Math.min(1, computeDerivedStats(baseState).riverHealthPct / 100));
      renderer.triggerToolSwing(cx, cy, obs.kind, toolLvl);
      for (const item of toRemove) {
        nextRemoved.push(item.id);
        salvageBonus += perBonus;
        renderer.spawnObstacleDebris(
          item.x + item.w / 2,
          item.y + item.h / 2,
          item.kind,
          health
        );
      }

      if (obs.kind === 'tall_grass') retroAudio.playGrassSlash();
      else if (obs.kind === 'rock') retroAudio.playRockBreak();
      else retroAudio.playTreeChop();

      const label =
        obs.kind === 'tall_grass'
          ? toRemove.length > 1
            ? translator(settingsRef.current.language)('action.197', {v0:toRemove.length})
            : translator(settingsRef.current.language)('action.198')
          : obs.kind === 'rock'
          ? toRemove.length > 1
            ? translator(settingsRef.current.language)('action.199', {v0:toRemove.length})
            : translator(settingsRef.current.language)('action.200')
          : toRemove.length > 1
          ? translator(settingsRef.current.language)('action.201', {v0:toRemove.length})
          : translator(settingsRef.current.language)('action.202');

      spawnPopup(
        cx - 18,
        cy - 12,
        salvageBonus > 0 ? `${label} +$${salvageBonus}` : label,
        obs.kind === 'tall_grass' ? '#a3e635' : obs.kind === 'rock' ? '#cbd5e1' : '#fcd34d'
      );

      const updated: GameState = {
        ...baseState,
        carriedWater: toolId==='scythe'?0:baseState.carriedWater,
        money: baseState.money + salvageBonus,
        removedObstacles: nextRemoved,
        lastSavedAt: Date.now(),
      };
      if(toolId==='scythe'&&baseState.carriedWater>0)
        spawnPopup(cx,cy-15,translator(settingsRef.current.language)('arrival.spill'),'#73eff7');
      // Diálogo de progreso: solo se dispara al completar la limpieza de un
      // lote, no por cada tallo ni por cada fotograma. Funciona con herramientas de área.
      const touchedPlots = new Set(toRemove.flatMap(item=>item.plotId?[item.plotId]:[]));
      for(const pid of touchedPlots){
        if(!updated.plots[pid].built && getPlotNatureRemaining(pid,baseState).length>0 &&
            getPlotNatureRemaining(pid,updated).length===0){
          playerSpeechRef.current={mood:'skeptical',text:pid==='plot_1'
            ? translator(settingsRef.current.language)('action.204')
            : PLOT_CONFIG_MAP[pid].shortLabel+translator(settingsRef.current.language)('action.205'),timer:6.5};
          break;
        }
      }
      return { updated, count: toRemove.length };
    },
    [spawnPopup]
  );

  const handleBuyUpgrade = useCallback(
    (id: UpgradeId) => {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const cur = stateRef.current;
      const level = cur.upgrades[id];
      if (level >= def.maxLevel || !allowed(cur,id)) return;
      if (!isUpgradeUnlocked(def, cur.upgrades)||corporateAction(id)&&corporateRemaining(cur,id)>0) return;

      const cost = getUpgradeCost(def, level);
      if (cur.money < cost || !confirmExpense(cur,cost)) return;

      const newLevel = level + 1;
      const updated: GameState = {
        ...cur,
        money: cur.money - cost,
        corporateCooldowns: corporateAction(id)?{...cur.corporateCooldowns,[id]:CORPORATE_COOLDOWN}:cur.corporateCooldowns,
        upgrades: {
          ...cur.upgrades,
          [id]: newLevel,
        },
        lastSavedAt: Date.now(),
      };
      const comment=remark(settingsRef.current.language,id,newLevel);
      if(comment)comments.current.push({text:comment,mood:upgradeMood(id,newLevel)});
      updated.course=queueCalls(cur,updated);
      stateRef.current = updated;
      setGameState(updated);
      persist(updated);

      const discovery=cur.course && (id==='harvest'&&[2,4].includes(newLevel)||['pickaxe','axe'].includes(id)&&newLevel===1);
      if(discovery){
        const sprite=id==='axe'?'hacha':id==='pickaxe'?'pico':newLevel===2?'cubeta':'carretilla';
        pendingGift.current.push({sprite,title:settingsRef.current.language==='en'?({pico:'Pickaxe',hacha:'Axe',machete:'Machete',cubeta:'Bucket',carretilla:'Cart'} as Record<string,string>)[sprite]??'Upgrade':sprite[0].toUpperCase()+sprite.slice(1)});
        setHubContext(null);
      }else if(cur.course)cue('mejora',settingsRef.current);
      else if (interfacePilot) retroAudio.playPanelAction('purchase'); else retroAudio.playUpgradeFanfare();
      const anchor = getUpgradeVisualAnchor(id, newLevel, avatarRef.current,settingsRef.current.language);
      triggerWorldUpgradeFx(
        id,
        anchor.x,
        anchor.y,
        anchor.color,
        translator(settingsRef.current.language)('action.206', {v0:anchor.shortTag,v1:newLevel}),
        anchor.followAvatar
      );
    },
    [triggerWorldUpgradeFx]
  );

  const handleBuildPlot = useCallback(
    (plotId: PlotId) => {
      const cfg = PLOT_CONFIG_MAP[plotId];
      const cur = stateRef.current;
      const plot = cur.plots[plotId];
      if (!cfg || !plot || plot.built) return;
      if (!isPlotBuyUnlocked(plotId, cur.plots)|| (cur.course&&cfg.index>limits(cur.course.level).lots)) return;
      if(cur.course){
        if(readyForLucas(cur)?.id!==plotId)return;
        if(contract?.id!==plotId || contract.page<(cfg.index===1?3:0)){
          walkToLucas();return;
        }
        if(Math.hypot(avatarRef.current.x-lucas.x,avatarRef.current.y-lucas.y)>35)return;
      }
      if (cur.money < cfg.buildCost || !confirmExpense(cur,cfg.buildCost)) return;
      setContract(null);
      if (!cur.mission?.step3PacoTour || getPlotNatureRemaining(plotId,cur).length>0) return;
      // Si construye desde dentro del lote, salir al camino para no quedar atrapado.
      const av=avatarRef.current;
      if(av.x>cfg.x-6&&av.x<cfg.x+cfg.w+6&&av.y>cfg.y-6&&av.y<cfg.y+cfg.h+6){
        av.x=cfg.stationX;av.y=cfg.stationY;av.targetX=null;av.targetY=null;av.walking=false;
      }

      const updated = resizeTanks({
        ...cur,
        money: cur.money - cfg.buildCost,
        plots: {
          ...cur.plots,
          [plotId]: {
            ...plot,
            built: true,
            water: cur.course?0:76,
            heat: 6,
            hardwareLevel: 1,
            coolingLevel: 0,
            tankLevel: 0,
          },
        },
        lastSavedAt: Date.now(),
      });
      stateRef.current = updated;
      setGameState(updated);
      persist(updated);

      // Mostrar el comentario tras construir, fuera del menú que taparía
      // el globo. La concesión secuencial conserva su coste y requisitos.
      setHubContext(null);
      playerSpeechRef.current={mood:plotId==='plot_6'?'shocked':plotId==='plot_1'?'happy':'skeptical',text:plotId==='plot_6'?translator(settingsRef.current.language)('story.six'):plotId==='plot_1'
        ? translator(settingsRef.current.language)('action.207')
        : translator(settingsRef.current.language)('action.208'),timer:7};
      if(cur.course){
        cue('obra',settingsRef.current);burst.current={id:'obra',x:cfg.stationX,y:cfg.y+cfg.h,start:performance.now()};
      }else if (interfacePilot) retroAudio.playPanelAction('construction'); else retroAudio.playUpgradeFanfare();
      triggerWorldUpgradeFx(
        plotId,
        cfg.x + cfg.w / 2,
        cfg.y + cfg.h / 2,
        '#f59e0b',
        translator(settingsRef.current.language)('action.209', {v0:cfg.index})
      );
    },
    [triggerWorldUpgradeFx,contract,walkToLucas,lucas]
  );

  const handleUpgradePlot = useCallback(
    (plotId: PlotId, kind: PlotUpgradeKind) => {
      const cfg = PLOT_CONFIG_MAP[plotId];
      const cur = stateRef.current;
      const plot = cur.plots[plotId];
      if (!cfg || !plot || !plot.built) return;

      if(cur.course){
        const cap=limits(cur.course.level);
        if(plot[kind==='tank'?'tankLevel':kind==='cooling'?'coolingLevel':'hardwareLevel']>=cap[kind])return;
      }
      let cost = 0;
      let nextPlot: PlotState = plot;
      let tag = '';
      let color = '#f59e0b';

      if (kind === 'hardware') {
        if (plot.hardwareLevel >= MAX_PLOT_HARDWARE) return;
        cost = getPlotHardwareCost(plot);
        if (cur.money < cost) return;
        const nl = plot.hardwareLevel + 1;
        nextPlot = { ...plot, hardwareLevel: nl, water:cur.course?plot.water*(26+5*(nl-2))/(26+5*(nl-1)):plot.water };
        tag = translator(settingsRef.current.language)('action.213', {v0:cfg.shortLabel,v1:nl});
        color = '#f59e0b';
      } else if (kind === 'cooling') {
        if (plot.coolingLevel >= MAX_PLOT_COOLING) return;
        cost = getPlotCoolingCost(plot);
        if (cur.money < cost) return;
        const nl = plot.coolingLevel + 1;
        nextPlot = { ...plot, coolingLevel: nl };
        tag = translator(settingsRef.current.language)('action.214', {v0:cfg.shortLabel,v1:nl});
        color = '#73eff7';
      } else {
        if (plot.tankLevel >= MAX_PLOT_TANK) return;
        cost = getPlotTankCost(plot);
        if (cur.money < cost) return;
        const nl = plot.tankLevel + 1;
        nextPlot = { ...plot, tankLevel: nl };
        tag = translator(settingsRef.current.language)('action.215', {v0:cfg.shortLabel,v1:nl});
        color = '#22d3ee';
      }

      if(!confirmExpense(cur,cost))return;
      const updated: GameState = {
        ...cur,
        money: cur.money - cost,
        plots: {
          ...cur.plots,
          [plotId]: nextPlot,
        },
        lastSavedAt: Date.now(),
      };
      stateRef.current = updated;
      setGameState(updated);
      persist(updated);

      if(cur.course){cue('mejora',settingsRef.current);burst.current={id:'mejora',x:cfg.stationX,y:cfg.y,start:performance.now()}}
      else if (interfacePilot) retroAudio.playPanelAction(kind); else retroAudio.playUpgradeFanfare();
      triggerWorldUpgradeFx(plotId, cfg.x + cfg.w / 2, cfg.y + cfg.h / 2, color, tag);
    },
    [triggerWorldUpgradeFx]
  );

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if(activeGift.current||call||visit!==null||stateRef.current.course?.finished)return;
      if(contract){
        if(e.key==='Escape')setContract(null);
        return;
      }
      const key = e.key.toLowerCase();
      if (screenRef.current === 'PLAYING' && pacoTourRuntimeRef.current.active) {
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'escape'].includes(key)) {
          e.preventDefault();
        }
        return;
      }

      if (key === 'escape') {
        if (e.repeat) return;
        if (showOptionsModal) {
          setShowOptionsModal(false);
          return;
        }
        if (showNewGameConfirm) {
          setShowNewGameConfirm(false);
          return;
        }
        if (showResetModal) {
          setShowResetModal(false);
          return;
        }
        if (screenRef.current === 'PLAYING' && hubContextRef.current) {
          setHubContext(null);
        } else if (screenRef.current === 'PLAYING') {
          setShowOptionsModal(true);
        }
        return;
      }

      if (
        screenRef.current !== 'PLAYING' ||
        showResetModal ||
        showOptionsModal ||
        showNewGameConfirm
      ) {
        return;
      }

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'w' || key === 'arrowup') keysRef.current.up = true;
      if (key === 's' || key === 'arrowdown') keysRef.current.down = true;
      if (key === 'a' || key === 'arrowleft') keysRef.current.left = true;
      if (key === 'd' || key === 'arrowright') keysRef.current.right = true;
      if (e.code === 'Space') {
        keysRef.current.space = true;
        setSpaceHeld(true);
      }

      const activeHub = hubContextRef.current;
      if (activeHub && !e.repeat && ['1', '2', '3'].includes(key)) {
        if (activeHub.mode === 'operator') {
          const map: UpgradeId[] = ['boots', 'aura', 'gloves'];
          const id = map[Number(key) - 1];
          if (id) handleBuyUpgrade(id);
        } else if (activeHub.mode === 'extraction') {
          const map: UpgradeId[] = ['harvest', 'pipe', 'aquifer'];
          const id = map[Number(key) - 1];
          if (id) handleBuyUpgrade(id);
        } else if (activeHub.mode === 'corporate') {
          const map: UpgradeId[] = ['tears', 'greenwash', 'subsidy'];
          const id = map[Number(key) - 1];
          if (id) handleBuyUpgrade(id);
        } else if (activeHub.mode === 'utilities') {
          const map: UpgradeId[] = ['scythe', 'pickaxe', 'axe'];
          const id = map[Number(key) - 1];
          if (id) handleBuyUpgrade(id);
        } else if (activeHub.mode === 'plot') {
          const p = stateRef.current.plots[activeHub.plotId];
          if (p?.built) {
            if (key === '1') handleUpgradePlot(activeHub.plotId, 'hardware');
            if (key === '2') handleUpgradePlot(activeHub.plotId, 'cooling');
            if (key === '3') handleUpgradePlot(activeHub.plotId, 'tank');
          } else if (key === '1') {
            handleBuildPlot(activeHub.plotId);
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') keysRef.current.up = false;
      if (key === 's' || key === 'arrowdown') keysRef.current.down = false;
      if (key === 'a' || key === 'arrowleft') keysRef.current.left = false;
      if (key === 'd' || key === 'arrowright') keysRef.current.right = false;
      if (e.code === 'Space') {
        keysRef.current.space = false;
        setSpaceHeld(false);
      }
    };

    const onBlur = () => {
      keysRef.current = { up: false, down: false, left: false, right: false, space: false };
      setSpaceHeld(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    visit,call,contract,handleBuyUpgrade,
    handleBuildPlot,
    handleUpgradePlot,
    showResetModal,
    showOptionsModal,
    showNewGameConfirm,
  ]);

  // Main 60fps simulation + top-down movement + smooth camera + layered render loop
  useEffect(() => {
    if (screen === 'EXITED' || screen === 'INTRO_COMIC' || screen === 'TOWN_ENTRANCE') {
      return;
    }

    const renderGate = new FrameGate();
    let lastDraw = 0;
    let lastTime = performance.now();
    function walk(distance:number,grass=false){
      const avatar=avatarRef.current;
      const previous=avatar.walkTime;
      avatar.walkTime+=distance/94;
      if(crossesFootfall(previous,avatar.walkTime))retroAudio.footstep(grass);
    }
    let uiSyncAccum = 0;
    let devFrameMs = 1000/60;

    if (screen === 'MAIN_MENU') {
      const menuInsets: HudInsets = { top: 8, right: 8, bottom: 8, left: 8, edgePad: 8 };
      const menuDisplayOpts: RenderDisplayOptions = {
        showMapLabels: false,
        showMapHints: false,
        minimapPosition: 'hidden',
      };
      const menuAvatar: PlayerAvatarState = {
        x: 264,
        y: 266,
        targetX: null,
        targetY: null,
        facing: 'right',
        walking: false,
        working: false,
        walkTime: 0,
      };
      const openingFocus = getMenuPanoramicFocus(menuPreviewClockRef.current);
      renderer.snapCameraFocus(openingFocus.x, openingFocus.y, menuInsets);

      const hasValidSave = Boolean(readSavedGameSummary());
      const tickMenu = (now: number) => {
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;
        menuPreviewClockRef.current += dt;
        const t = menuPreviewClockRef.current;

        const basePreview = hasValidSave ? stateRef.current : menuPreview;
        const previewState: GameState = hasValidSave
          ? basePreview
          : {
              ...basePreview,
              dayTime: 0.29 + Math.sin(t * 0.05) * 0.06,
            };
        const previewStats = computeDerivedStats(previewState);

        // Sync and animate preview haulers along the infrastructure lanes (read-only visual)
        menuPreviewHaulersRef.current = menuPreviewHaulersRef.current.filter((h) => {
          const p = previewState.plots[h.plotId];
          return Boolean(p?.built && p.tankLevel >= 1);
        });
        for (const cfg of SERVER_PLOTS) {
          const p = previewState.plots[cfg.id];
          if (!p?.built || p.tankLevel < 1) continue;
          if (!menuPreviewHaulersRef.current.some((h) => h.plotId === cfg.id)) {
            menuPreviewHaulersRef.current.push({
              plotId: cfg.id,
              x: cfg.stationX,
              y: cfg.stationY,
              facing: 'left',
              phase: 'to_river',
              scoopTimer: 0,
              carriedLiters: 0,
              animTime: Math.random() * 4,
            });
          }
        }
        for (const h of menuPreviewHaulersRef.current) {
          const cfg = PLOT_CONFIG_MAP[h.plotId];
          const p = previewState.plots[h.plotId];
          if (!cfg || !p) continue;
          const specs = getHaulerSpecs(p.tankLevel);
          advanceHaulerDeliveryVisual(h, dt);
          const lane = ((cfg.index % 3) - 1) * 4;
          const riverPtX = 206 + lane;
          const riverPtY = 274 + lane;
          const cornerPtX = 206 + lane;
          const cornerPtY = cfg.stationY + lane;
          const plotPtX = cfg.stationX;
          const plotPtY = cfg.stationY + lane;
          const stepToward = (tx: number, ty: number): boolean => {
            const dx = tx - h.x;
            const dy = ty - h.y;
            const dist = Math.hypot(dx, dy);
            const step = specs.speed * dt;
            if (dist <= Math.max(2, step)) {
              h.x = tx;
              h.y = ty;
              return true;
            }
            h.x += (dx / dist) * step;
            h.y += (dy / dist) * step;
            if (Math.abs(dx) > 0.25) h.facing = dx > 0 ? 'right' : 'left';
            return false;
          };
          if (h.phase === 'to_river') {
            h.animTime += dt;
            if (Math.abs(h.y - cornerPtY) <= 8 && h.x > cornerPtX + 3) {
              stepToward(cornerPtX, cornerPtY);
            } else if (stepToward(riverPtX, riverPtY)) {
              h.phase = 'scooping';
              h.scoopTimer = 0.45;
            }
          } else if (h.phase === 'scooping') {
            h.facing = 'left';
            h.scoopTimer -= dt;
            if (h.scoopTimer <= 0) {
              const available = availableRiverWater(previewStats.riverHealthPct,previewState.course?RIVER:PRESTIGE_LITERS_GOAL);
              const scooped = Math.min(specs.carryLiters, Math.max(0, available));
              if (scooped > 0.1) {
                h.carriedLiters = scooped;
                h.phase = 'to_plot';
              } else {
                h.scoopTimer = 0.45;
              }
            }
          } else {
            h.animTime += dt;
            if (h.x < cornerPtX + 5 && Math.abs(h.y - cornerPtY) > 4) {
              stepToward(cornerPtX, cornerPtY);
            } else if (stepToward(plotPtX, plotPtY)) {
              if (hasHaulerArt(p.tankLevel)) markHaulerDelivery(h, p.tankLevel);
              h.carriedLiters = 0;
              h.phase = 'to_river';
            }
          }
        }

        const focus = getMenuPanoramicFocus(t);

        renderer.update(
          dt,
          previewState,
          previewStats,
          menuAvatar,
          false,
          menuInsets,
          previewState.weather,
          focus
        );
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = false;
            renderer.render(
              ctx,
              previewState,
              previewStats,
              [],
              [],
              menuAvatar,
              'none',
              null,
              [],
              false,
              null,
              menuInsets,
              menuDisplayOpts,
              null,
              previewState.weather,
              menuPreviewHaulersRef.current
            );
          }
        }
      };

      return startFrameLoop(tickMenu);
    }

    const tick = (now: number) => {
      if (simulationPaused.current || activeGift.current || document.hidden) {
        lastTime = now;
        return;
      }
      const rawMs=now-lastTime;
      const dt = Math.max(0,Math.min(0.1, rawMs / 1000));
      lastTime = now;
      // Simulation stays at up to 60 Hz independently of the graphics setting.
      const drawFrame = renderGate.ready(now, settingsRef.current.frameLimit);
      if (drawFrame) {
        if (lastDraw && now-lastDraw<1000) devFrameMs+=.12*(now-lastDraw-devFrameMs);
        lastDraw=now;
      }

      const cur = stateRef.current;
      const stats = computeDerivedStats(cur);
      const av = avatarRef.current;
      const k = keysRef.current;
      const PACO_TOUR_STEPS=tours[settingsRef.current.language];
      const tour = pacoTourRuntimeRef.current;

      // 0. Automated Don Paco Guided Tour Cutscene (locks player input & freezes plot drain/heat)
      if (tour.active) {
        av.targetX = null;
        av.targetY = null;
        av.working = false;
        pendingObstacleIdRef.current = null;
        hoverTargetRef.current = null;

        const step = PACO_TOUR_STEPS[tour.stepIdx];
        if (step) {
          if (step.kind === 'say') {
            tour.pacoWalking = false;
            av.walking = false;
            if(tour.stepIdx===0){
              const dx=207-av.x,dy=112-av.y,gap=Math.hypot(dx,dy);
              if(gap>.1){
                const travel=Math.min(gap,94*dt);
                av.x+=dx/gap*travel;av.y+=dy/gap*travel;
                av.walking=true;walk(travel);
              }
            }
            tour.speechText = step.text;
            if (step.pacoFacing) tour.pacoFacing = step.pacoFacing;
            if (step.avatarFacing) av.visualFacing = av.facing = step.avatarFacing;
            if (tour.lastVoicedStep !== tour.stepIdx) {
              tour.lastVoicedStep = tour.stepIdx;
              retroAudio.playComicVoice('paco');
            }
            tour.timer -= dt;
            if (tour.timer <= 0) {
              tour.stepIdx += 1;
              tour.waypointIdx = 0;
              const nextStep = PACO_TOUR_STEPS[tour.stepIdx];
              tour.timer = nextStep?.kind === 'say' ? nextStep.durationSec : 0;
            }
          } else {
            tour.speechText = null;
            const wp = step.waypoints[tour.waypointIdx];
            if (!wp) {
              tour.stepIdx += 1;
              tour.waypointIdx = 0;
              const nextStep = PACO_TOUR_STEPS[tour.stepIdx];
              tour.timer = nextStep?.kind === 'say' ? nextStep.durationSec : 0;
            } else {
              const dx = wp.x - tour.pacoX;
              const dy = wp.y - tour.pacoY;
              const dist = Math.hypot(dx, dy);
              const moveAmt = step.speed * 1.2 * dt;
              if (Math.abs(dx) > 0.3) tour.pacoFacing = dx >= 0 ? 'right' : 'left';
              if (dist <= Math.max(1.5, moveAmt)) {
                tour.pacoX = wp.x;
                tour.pacoY = wp.y;
                tour.waypointIdx += 1;
                if (tour.waypointIdx >= step.waypoints.length) {
                  tour.stepIdx += 1;
                  tour.waypointIdx = 0;
                  const nextStep = PACO_TOUR_STEPS[tour.stepIdx];
                  tour.timer = nextStep?.kind === 'say' ? nextStep.durationSec : 0;
                }
              } else {
                tour.pacoX += (dx / dist) * moveAmt;
                tour.pacoY += (dy / dist) * moveAmt;
                tour.pacoWalking = true;
                tour.walkTime += 1.2*dt;
              }

              if (!step.pacoOnly) {
                // Keep separate lanes through vertical runs and reversals.
                const dxHero=tour.pacoX+23-av.x,dyHero=tour.pacoY-av.y;
                const gap=Math.hypot(dxHero,dyHero);
                av.walking=gap>.05;
                if(av.walking){
                  const travel=Math.min(gap,moveAmt*1.25);
                  av.x+=dxHero/gap*travel;av.y+=dyHero/gap*travel;
                  av.visualFacing=directionFromDelta(dxHero,dyHero,av.visualFacing??av.facing);
                  if(Math.abs(dxHero)>.3)av.facing=dxHero>0?'right':'left';
                  walk(travel);
                }
              } else {
                av.walking = false;
              }
            }
          }
        }

        if (tour.stepIdx >= PACO_TOUR_STEPS.length) {
          tour.active = false;
          tour.speechText = null;
          tour.pacoWalking = false;
          av.walking = false;
          const completedState: GameState = {
            ...cur,
            // Préstamo inicial de Don Paco: evita un bloqueo sin dinero ni servidores.
            upgrades: {...cur.upgrades,scythe:Math.max(1,cur.upgrades.scythe||0)},
            mission: {
              step1Suit: true,
              step2River: true,
              step3PacoTour: true,
              enteredTown: true,
              enteredMainMap: true,
            },
            lastSavedAt: Date.now(),
          };
          stateRef.current = completedState;
          setGameState(completedState);
          persist(completedState);
          retroAudio.playCrayonCrossOff();
          retroAudio.playUpgradeFanfare();
          spawnPopup(av.x - 28, av.y - 22, translator(settingsRef.current.language)('action.227'), '#34d399');
          if(!cur.plots.plot_1.built){
            spawnPopup(av.x-35,av.y-34,translator(settingsRef.current.language)('action.228'),'#a7f070');
            playerSpeechRef.current={mood:'happy',text:translator(settingsRef.current.language)('action.229'),timer:6};
          }
          setTourActive(false);
          if(cur.course)pendingGift.current.push({sprite:'machete',title:translator(settingsRef.current.language)('action.230')});
          setTodoOpen(true);
          if (todoDoneTimerRef.current !== null) {
            window.clearTimeout(todoDoneTimerRef.current);
          }
          todoDoneTimerRef.current = window.setTimeout(() => {
            if(!cur.course)setTodoOpen(false);
            todoDoneTimerRef.current = null;
          }, 4500);
        }

        for (let i = popupsRef.current.length - 1; i >= 0; i--) {
          const p = popupsRef.current[i];
          p.life += dt;
          p.y += p.vy * dt;
          if (p.life >= p.maxLife) popupsRef.current.splice(i, 1);
        }

        const pacoRenderState: PacoTourGuideState | null = tour.active
          ? {
              active: true,
              pacoX: tour.pacoX,
              pacoY: tour.pacoY,
              pacoFacing: tour.pacoFacing,
              pacoWalking: tour.pacoWalking,
              walkTime: tour.walkTime,
              speechText: tour.speechText,
            }
          : null;

        const insets = hudInsetsRef.current;
        const curSet = settingsRef.current;
        const displayOpts: RenderDisplayOptions = {
          language:curSet.language,showMapLabels: !cur.course&&curSet.showMapLabels,
          showMapHints: !cur.course&&curSet.showMapHints,
          minimapPosition: cur.course?'hidden':curSet.minimapPosition,
        conceptualHud: conceptualHudEnabled,
        };
        renderer.update(dt, stateRef.current, stats, av, false, insets, stateRef.current.weather, undefined, true);
        const canvas = canvasRef.current;
        if (canvas && drawFrame) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = false;
            renderer.render(
              ctx,
              stateRef.current,
              stats,
              popupsRef.current,
              upgradeEffectsRef.current,
              av,
              'none',
              null,
              protestersRef.current,
              false,
              null,
              insets,
              displayOpts,
              null,
              stateRef.current.weather,
              haulersRef.current,
              pacoRenderState
            );
          }
        }
        return;
      }

      // 1. 2D Top-Down Character Movement (slowed & hindered in tall grass)
      const removedSet = getRemovedObstacleSet(cur);
      const inTallGrass = detectTallGrassOverlap(av.x, av.y, removedSet);
      const speed = 94 * stats.avatarSpeedMult * (inTallGrass ? 0.36 : 1);
      let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      let my = (k.down ? 1 : 0) - (k.up ? 1 : 0);

      if (mx !== 0 || my !== 0) {
        visitLucas.current=false;
        av.targetX = null;
        av.targetY = null;
        pendingObstacleIdRef.current = null;
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        const prevX = av.x;
        const prevY = av.y;
        moveWithSlide(av, av.x + mx * speed * dt, av.y + my * speed * dt, removedSet, cur.plots);
        const moved = Math.hypot(av.x - prevX, av.y - prevY);
        av.visualFacing = directionFromDelta(av.x-prevX,av.y-prevY,av.visualFacing??av.facing);
        if (mx < 0) av.facing = 'left';
        if (mx > 0) av.facing = 'right';
        av.walking = moved > 0.001;
        if (av.walking) walk(moved,inTallGrass);
      } else if (av.targetX !== null && av.targetY !== null) {
        const dx = av.targetX - av.x;
        const dy = av.targetY - av.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 3) {
          av.targetX = null;
          av.targetY = null;
          av.walking = false;
        } else {
          const prevX = av.x;
          const prevY = av.y;
          const step = Math.min(dist, speed * dt);
          moveWithSlide(
            av,
            av.x + (dx / dist) * step,
            av.y + (dy / dist) * step,
            removedSet, cur.plots
          );
          const moved = Math.hypot(av.x - prevX, av.y - prevY);
        av.visualFacing = directionFromDelta(av.x-prevX,av.y-prevY,av.visualFacing??av.facing);
          if (moved < 0.001 && step > 0.001) {
            av.targetX = null;
            av.targetY = null;
            av.walking = false;
          } else {
            if (av.x - prevX < -0.01) av.facing = 'left';
            if (av.x - prevX > 0.01) av.facing = 'right';
            av.walking = moved > 0.001;
            if (av.walking) walk(moved,inTallGrass);
          }
        }
      } else {
        av.walking = false;
      }

      // A blocked/cancelled approach must not suppress subsequent calls and visits.
      if(av.targetX===null && Math.hypot(av.x-lucas.x,av.y-lucas.y)>32)visitLucas.current=false;
      let openingContract=false;
      if(visitLucas.current && Math.hypot(av.x-lucas.x,av.y-lucas.y)<=32){
        visitLucas.current=false;
        const site=readyForLucas(cur);
        if(site){
          av.targetX=av.targetY=null;av.walking=false;
          keysRef.current={up:false,down:false,left:false,right:false,space:false};
          openingContract=true;playerSpeechRef.current=null;
          setSpaceHeld(false);setContract({id:site.id,page:0});
        }
      }
      if (inTallGrass && av.walking) {
        grassNoticeAccumRef.current += dt;
        if (grassNoticeAccumRef.current >= 2.8) {
          grassNoticeAccumRef.current = 0;
          spawnPopup(av.x - 16, av.y - 18, translator(settingsRef.current.language)('action.231'), '#a3e635');
        }
      } else {
        grassNoticeAccumRef.current = Math.max(0, grassNoticeAccumRef.current - dt);
      }

      let curAfterObstacle = cur;
      if (pendingObstacleIdRef.current) {
        const pendingObs = WORLD_OBSTACLE_MAP[pendingObstacleIdRef.current];
        if (!pendingObs || removedSet.has(pendingObs.id)) {
          pendingObstacleIdRef.current = null;
        } else {
          const ocx = pendingObs.x + pendingObs.w / 2;
          const ocy = pendingObs.y + pendingObs.h / 2;
          const reach = Math.max(pendingObs.w, pendingObs.h) / 2 + 24;
          if (Math.hypot(av.x - ocx, av.y - ocy) <= reach) {
            const cleared = performClearObstacle(pendingObs, curAfterObstacle);
            if (cleared.count > 0) {
              curAfterObstacle = cleared.updated;
              persist(curAfterObstacle);
            }
            pendingObstacleIdRef.current = null;
            av.targetX = null;
            av.targetY = null;
            av.walking = false;
          }
        }
      }

      // 2. Detect active station
      const detected = detectActiveStation(av.x, av.y, stats.zoneRadiusMult, cur.plots);
      const zone = detected.zone;
      const plotAtFeet = detected.plotId;
      if (zone !== prevZoneRef.current || plotAtFeet !== prevPlotRef.current) {
        prevZoneRef.current = zone;
        prevPlotRef.current = plotAtFeet;
        setActiveZone(zone);
        setActivePlotId(plotAtFeet);
      }

      // 3. Physical River-to-Server Water Hauling Loop
      let manualPumping = false;
      let extraLiters = 0;
      const volume=cur.course?RIVER:PRESTIGE_LITERS_GOAL;
      let progress=cur.course;
      let remainingRiverLiters = availableRiverWater(stats.riverHealthPct, volume);
      let nextCarried = Math.min(stats.carryCapacity, curAfterObstacle.carriedWater);
      let deliveryMoneyBonus = 0;
      let manualOpinionDelta = 0;
      let serverTokenMult = 1;
      const plotWaterDeliveries: Partial<Record<PlotId, number>> = {};
      const plotHeatCoolings: Partial<Record<PlotId, number>> = {};
      av.working = false;

      // 3A. At River: scoop into carriedWater
      if (zone === 'pump' && (!progress||cur.plots.plot_1.built) && cur===curAfterObstacle) {
        if (remainingRiverLiters <= 0 && nextCarried < stats.carryCapacity) {
          pumpPulseAccumRef.current = 0;
          fullNoticeAccumRef.current += dt;
          if (fullNoticeAccumRef.current >= 1.25) {
            fullNoticeAccumRef.current=0;
            spawnPopup(av.x-22,av.y-18,translator(settingsRef.current.language)('action.232'),'#d6ad72');
          }
        } else if (nextCarried < stats.carryCapacity) {
          fullReceipt.current=false;
          manualPumping = true;
          av.working = true;
          const interval = (k.space ? 0.25 : 0.48)/(progress?stats.manualPowerMult:1);
          pumpPulseAccumRef.current += dt;
          if (pumpPulseAccumRef.current >= interval) {
            pumpPulseAccumRef.current = progress?pumpPulseAccumRef.current%interval:0;
            const spaceLeft = stats.carryCapacity - nextCarried;
            const scooped = takeRiverWater(remainingRiverLiters,Math.min(spaceLeft, stats.pumpPerClick));
            if (scooped > 0) {
              remainingRiverLiters -= scooped;
              nextCarried += scooped;
              extraLiters += scooped;
              const full=nextCarried>=stats.carryCapacity;
              retroAudio.playWaterBubble(nextCarried/stats.carryCapacity);
              renderer.triggerPumpEffect(interval);
              renderer.triggerHeroWaterAction('scoop',av.x,av.y,206,264,interval);
              waterReceipt(popupsRef.current,popupIdRef.current++,av.x+20,av.y-12,
                {key:'scoop',litres:scooped,bonus:0,done:full},settingsRef.current.language,
                full?getPlotShortName(stats.mostUrgentPlotId):undefined);
              fullReceipt.current=full;
              if(full)accentReadout(volumeEl.current,settingsRef.current.frameLimit);
            }
          }
          fullNoticeAccumRef.current = 0.8;
        } else {
          pumpPulseAccumRef.current = 0.2;
          fullNoticeAccumRef.current += dt;
          if (!fullReceipt.current && fullNoticeAccumRef.current >= 1.25) {
            fullReceipt.current=true;
            spawnPopup(
              av.x + 20,
              av.y - 10,
              translator(settingsRef.current.language)('action.234', {v0:getPlotShortName(stats.mostUrgentPlotId)}),
              '#a7f070'
            );
          }
        }
      } else {
        pumpPulseAccumRef.current = 0.2;
        fullNoticeAccumRef.current = 0.8;
        fullReceipt.current=false;
      }

      // 3B. At a Built Data Center Plot: deliver carriedWater specifically to THIS plot
      if (zone === 'server' && plotAtFeet && cur.plots[plotAtFeet]?.built) {
        av.working = true;
        const targetPlot = cur.plots[plotAtFeet];
        const targetStats = stats.plotStats[plotAtFeet];
        if (nextCarried > (progress?1e-8:.05)) {
          const deliverInterval = (k.space ? 0.16 : 0.26)/(progress?stats.manualPowerMult:1);
          deliverPulseAccumRef.current += dt;
          if (deliverPulseAccumRef.current >= deliverInterval) {
            deliverPulseAccumRef.current = progress?deliverPulseAccumRef.current%deliverInterval:0;
            const stepChunk = progress?Math.ceil(stats.carryCapacity*.34):Math.max(3, Math.ceil(stats.carryCapacity * 0.34 * stats.manualPowerMult));
            const delivered = Math.min(nextCarried, stepChunk,progress?Math.max(0,(100-targetPlot.water)*targetStats.tankCapacityLiters/100):Infinity);
            if(delivered>1e-8 && (!progress||delivered>=.5||nextCarried<.5)){
            if(progress)progress=advance(progress,plotAtFeet,delivered);
            nextCarried -= delivered;
            renderer.triggerHeroWaterAction('pour',av.x,av.y,PLOT_CONFIG_MAP[plotAtFeet].x+PLOT_CONFIG_MAP[plotAtFeet].w/2,PLOT_CONFIG_MAP[plotAtFeet].y+PLOT_CONFIG_MAP[plotAtFeet].h/2,deliverInterval);
            if (nextCarried < 1e-8) nextCarried = 0;

            const tankCap = targetStats.tankCapacityLiters;
            const waterPctGain = (delivered / tankCap) * 100;
            const heatCoolPct = (delivered / tankCap) * (progress&&progress.level>=2&&progress.level<=6?14:76 * stats.manualPowerMult);
            const tokenBonus =
              delivered * (0.2 + targetPlot.hardwareLevel * 0.1) * stats.prestigeMultiplier;

            plotWaterDeliveries[plotAtFeet] = (plotWaterDeliveries[plotAtFeet] ?? 0) + waterPctGain;
            plotHeatCoolings[plotAtFeet] = (plotHeatCoolings[plotAtFeet] ?? 0) + heatCoolPct;
            deliveryMoneyBonus += tokenBonus;
            serverTokenMult = k.space ? 1.8 : 1.45;

            retroAudio.playSteamCool();
            waterReceipt(popupsRef.current,popupIdRef.current++,av.x+20,av.y-10,
              {key:'pour',litres:delivered,bonus:tokenBonus,done:!nextCarried},settingsRef.current.language);
          }
          }
        } else {
          if(progress&&!progress.cooled&&targetPlot.heat>0)progress={...progress,cooled:true};
          deliverPulseAccumRef.current = 0.16;
          const fanCool = (k.space ? 12 : 6) * stats.manualPowerMult * dt;
          plotHeatCoolings[plotAtFeet] = (plotHeatCoolings[plotAtFeet] ?? 0) + fanCool;
          serverTokenMult = k.space ? 1.5 : 1.25;
          serverFxAccumRef.current += dt;
          if (serverFxAccumRef.current >= 3.0) {
            serverFxAccumRef.current = 0;
            if (targetPlot.water > 20 && targetPlot.heat > 10) {
              spawnPopup(av.x - 14, av.y - 18, translator(settingsRef.current.language)('action.236'), '#a7f070');
            }
          }
        }
      } else {
        deliverPulseAccumRef.current = 0.16;
        serverFxAccumRef.current = 0;
      }

      if (zone === 'office') {
        const prRate = (k.space ? 6.5 : 3.5) * stats.manualPowerMult * (progress?1-.9*Math.max(0,1-stats.riverHealthPct/75)**2:1);
        manualOpinionDelta += prRate * dt;
        officeFxAccumRef.current += dt;
        if (officeFxAccumRef.current >= 0.85) {
          officeFxAccumRef.current = 0;
          if (cur.publicOpinion < 99) {
            spawnPopup(av.x - 12, av.y - 18, k.space ? translator(settingsRef.current.language)('action.237') : translator(settingsRef.current.language)('action.238'), '#34d399');
          }
        }
      } else {
        officeFxAccumRef.current = 0;
      }

      // 3C. Salaried Water Hauler NPCs per plot (`tankLevel` >= 1)
      haulersRef.current = haulersRef.current.filter((h) => {
        const p = cur.plots[h.plotId];
        return Boolean(p?.built && p.tankLevel >= 1);
      });
      for (const cfg of SERVER_PLOTS) {
        const p = cur.plots[cfg.id];
        if (!p?.built || p.tankLevel < 1) continue;
        if (!haulersRef.current.some((h) => h.plotId === cfg.id)) {
          haulersRef.current.push({
            plotId: cfg.id,
            x: cfg.stationX,
            y: cfg.stationY,
            facing: 'left',
            phase: progress?.assigned[cfg.id]?'to_plot':'to_river',
            scoopTimer: 0,
            carriedLiters: progress?.assigned[cfg.id]??0,
            animTime: Math.random() * 4,
          });
        }
      }


      const stepHaulerToward = (
        h: HaulerEntity,
        tx: number,
        ty: number,
        hSpeed: number
      ): boolean => {
        const dx = tx - h.x;
        const dy = ty - h.y;
        const dist = Math.hypot(dx, dy);
        const step = hSpeed * dt;
        if (dist <= Math.max(2, step)) {
          h.x = tx;
          h.y = ty;
          return true;
        }
        h.x += (dx / dist) * step;
        h.y += (dy / dist) * step;
        if (Math.abs(dx) > 0.25) h.facing = dx > 0 ? 'right' : 'left';
        return false;
      };

      for (const h of haulersRef.current) {
        const cfg = PLOT_CONFIG_MAP[h.plotId];
        const p = cur.plots[h.plotId];
        if (!cfg || !p) continue;
        const specs = getHaulerSpecs(p.tankLevel,!!progress);
        advanceHaulerDeliveryVisual(h, dt);
        const psLocal=stats.plotStats[cfg.id];
        if(progress)h.credit=Math.min(specs.carryLiters,(h.credit??0)+dt*psLocal.drainPerSec*psLocal.tankCapacityLiters/100*workerShare(Math.max(5,progress.level),p.tankLevel));
        const lane = ((cfg.index % 3) - 1) * 4;
        const riverPtX = 206 + lane;
        const riverPtY = 274 + lane;
        const cornerPtX = 206 + lane;
        const cornerPtY = cfg.stationY + lane;
        const plotPtX = cfg.stationX;
        const plotPtY = cfg.stationY + lane;

        if (h.phase === 'to_river') {
          h.animTime += dt;
          if (Math.abs(h.y - cornerPtY) <= 8 && h.x > cornerPtX + 3) {
            stepHaulerToward(h, cornerPtX, cornerPtY, specs.speed);
          } else if (stepHaulerToward(h, riverPtX, riverPtY, specs.speed)) {
            h.phase = 'scooping';
            h.scoopTimer = 0.45;
          }
        } else if (h.phase === 'scooping') {
          h.facing = 'left';
          h.scoopTimer -= dt;
          if (h.scoopTimer <= 0) {
            const request=progress?Math.min(h.credit??0,(100-p.water)*psLocal.tankCapacityLiters/100):specs.carryLiters;
            const scooped = request>=Math.min(3,remainingRiverLiters)?takeRiverWater(remainingRiverLiters,request):0;
            if (scooped > 0) {
              remainingRiverLiters -= scooped;
              if(progress){
                h.credit=Math.max(0,(h.credit??0)-scooped);
                progress={...progress,workerExtracted:(progress.workerExtracted??0)+scooped,assigned:{...progress.assigned,[cfg.id]:scooped}};
              }
              h.carriedLiters = scooped;
              extraLiters += scooped;
              h.phase = 'to_plot';
            } else {
              h.scoopTimer = 0.45;
            }
          }
        } else {
          h.animTime += dt;
          if (h.x < cornerPtX + 5 && Math.abs(h.y - cornerPtY) > 4) {
            stepHaulerToward(h, cornerPtX, cornerPtY, specs.speed);
          } else if (stepHaulerToward(h, plotPtX, plotPtY, specs.speed)) {
            const free=Math.max(0,100-p.water-(plotWaterDeliveries[cfg.id]??0))*psLocal.tankCapacityLiters/100;
            const delivered = progress?Math.min(h.carriedLiters,free):h.carriedLiters;
            if(progress&&delivered<Math.min(.5,h.carriedLiters))continue;
            const ps = stats.plotStats[cfg.id];
            const tankCap = ps.tankCapacityLiters;
            const waterPctGain = (delivered / tankCap) * 100;
            const heatCoolPct = (delivered / tankCap) * 28;
            plotWaterDeliveries[cfg.id] = (plotWaterDeliveries[cfg.id] ?? 0) + waterPctGain;
            plotHeatCoolings[cfg.id] = (plotHeatCoolings[cfg.id] ?? 0) + heatCoolPct;
            waterReceipt(popupsRef.current,popupIdRef.current++,cfg.stationX-13,cfg.stationY+18,
              {key:cfg.id,litres:delivered,bonus:0,done:delivered>=h.carriedLiters},settingsRef.current.language);
            if (hasHaulerArt(p.tankLevel)) markHaulerDelivery(h, p.tankLevel);
            h.carriedLiters = Math.max(0,h.carriedLiters-delivered);
            if(progress)progress={...advance(progress,cfg.id,delivered,true),assigned:{...progress.assigned,[cfg.id]:h.carriedLiters}};
            if(!h.carriedLiters)h.phase = 'to_river';
          }
        }
      }

      // 4. Protesters targeting currently BUILT plots
      const builtPlotConfigs = SERVER_PLOTS.filter((cfg) => cur.plots[cfg.id]?.built);
      const SHIRT_COLORS = ['#ef4444', '#f59e0b', '#fb7185', '#f97316'];
      const devNoProtests=import.meta.env.DEV&&devRef.current.noProtests;
      if(devNoProtests){protestersRef.current=[];protesterSpawnAccumRef.current=0;}
      const desiredProtesters =
        devNoProtests || cur.publicOpinion >= 0
          ? 0
          : cur.publicOpinion > -35
          ? 2
          : cur.publicOpinion > -70
          ? 3
          : 5;

      const activeProtesters = protestersRef.current.filter((p) => !p.retreating);
      if (activeProtesters.length < desiredProtesters && builtPlotConfigs.length > 0) {
        protesterSpawnAccumRef.current += dt;
        if (protesterSpawnAccumRef.current >= 1.8) {
          protesterSpawnAccumRef.current = 0;
          const idx = popupIdRef.current++;
          protestersRef.current.push({
            id: idx,
            x: 662 + (Math.random() * 24 - 12),
            y: 470 + (Math.random() * 10 - 5),
            targetPlotIndex: idx % builtPlotConfigs.length,
            attacking: false,
            retreating: false,
            attackTimer: 0.6,
            hitFlash: 0,
            shirtColor: SHIRT_COLORS[idx % SHIRT_COLORS.length],
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else {
        protesterSpawnAccumRef.current = 0;
      }

      let attackingNow = 0;
      const plotAttackers: Partial<Record<PlotId, number>> = {};
      const disperseRadius = (k.space ? 30 : 22) * stats.zoneRadiusMult;

      for (let i = protestersRef.current.length - 1; i >= 0; i--) {
        const pr = protestersRef.current[i];
        if (pr.hitFlash > 0) pr.hitFlash = Math.max(0, pr.hitFlash - dt);

        if (cur.publicOpinion >= 12 && !pr.retreating) {
          pr.retreating = true;
          pr.attacking = false;
        }

        if (pr.retreating) {
          const rx = 662 - pr.x;
          const ry = 470 - pr.y;
          const rDist = Math.hypot(rx, ry);
          if (rDist <= 10) {
            protestersRef.current.splice(i, 1);
            continue;
          }
          pr.x += (rx / rDist) * 68 * dt;
          pr.y += (ry / rDist) * 68 * dt;
          continue;
        }

        if (Math.hypot(av.x - pr.x, av.y - pr.y) <= disperseRadius) {
          pr.retreating = true;
          pr.attacking = false;
          pr.hitFlash = 0.25;
          const bonusOp = k.space ? 7 : 5;
          manualOpinionDelta += bonusOp;
          retroAudio.playPrChime();
          spawnPopup(pr.x - 18, pr.y - 16, translator(settingsRef.current.language)('action.240', {v0:bonusOp}), '#34d399');
          continue;
        }

        const tgtCfg = builtPlotConfigs[pr.targetPlotIndex % builtPlotConfigs.length];
        if (!tgtCfg) continue;
        const slotOffsetX = ((pr.id % 3) - 1) * 12;
        const dx = tgtCfg.stationX + slotOffsetX - pr.x;
        const dy = tgtCfg.y + tgtCfg.h + 12 - pr.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 8) {
          pr.attacking = false;
          pr.x += (dx / dist) * 38 * dt;
          pr.y += (dy / dist) * 38 * dt;
        } else {
          pr.attacking = true;
          attackingNow++;
          plotAttackers[tgtCfg.id] = (plotAttackers[tgtCfg.id] ?? 0) + 1;
          pr.attackTimer -= dt;
          if (pr.attackTimer <= 0) {
            pr.attackTimer = 1.1;
            // The local monitor emits a single quiet notification on attack transitions.
            if (Math.random() < 0.45) {
              spawnPopup(pr.x - 14, pr.y - 16, translator(settingsRef.current.language)('action.241'), '#ef4444');
            }
          }
        }
      }

      // 5. Update all 10 Plots independently (with slow early heating & per-plot upgrades)
      const passiveLiters = takeRiverWater(remainingRiverLiters,stats.litersPerSec * dt);
      remainingRiverLiters -= passiveLiters;
      actualPassiveRateRef.current = dt>0 ? passiveLiters/dt : 0;
      const totalLitersGained = passiveLiters + extraLiters;
      const attackPenaltyMult = Math.max(0.35, 1 - attackingNow * 0.14);
      const moneyGained =
        localProductionBoost(stats.effectiveMoneyPerSec,plotAtFeet?stats.plotStats[plotAtFeet].moneyPerSec:0,serverTokenMult) * attackPenaltyMult * dt +
        deliveryMoneyBonus;

      // 5B. Simple Weather Cycle (Clear -> Cloudy -> Rain, 10 min each change) & River Recharge
      let nextWeather: WeatherState = {
        kind: cur.weather?.kind ?? 'clear',
        timer: (cur.weather?.timer ?? WEATHER_PHASE_DURATION_SEC) - dt,
        duration: cur.weather?.duration ?? WEATHER_PHASE_DURATION_SEC,
      };
      if(progress&&progress.level>=6){const duration=courseWeatherDuration(progress.level,nextWeather.kind);nextWeather={...nextWeather,duration,timer:Math.min(nextWeather.timer,duration)};}
      if (nextWeather.timer <= 0) {
        if (nextWeather.kind === 'clear') {
          nextWeather = {
            kind: 'cloudy',
            timer: progress?courseWeatherDuration(progress.level,'cloudy'):WEATHER_PHASE_DURATION_SEC,
            duration: progress?courseWeatherDuration(progress.level,'cloudy'):WEATHER_PHASE_DURATION_SEC,
          };
        } else if (nextWeather.kind === 'cloudy') {
          nextWeather = {
            kind: 'rain',
            timer: progress?courseWeatherDuration(progress.level,'rain'):WEATHER_PHASE_DURATION_SEC,
            duration: progress?courseWeatherDuration(progress.level,'rain'):WEATHER_PHASE_DURATION_SEC,
          };
          rainPopupAccumRef.current = 2.6;
        } else {
          nextWeather = {
            kind: 'clear',
            timer: progress?courseWeatherDuration(progress.level,'clear'):WEATHER_PHASE_DURATION_SEC,
            duration: progress?courseWeatherDuration(progress.level,'clear'):WEATHER_PHASE_DURATION_SEC,
          };
        }
      }

      const riverRainGainPct =
        nextWeather.kind === 'rain' ? (progress?100*courseRainLitres(progress.level)/RIVER:RAIN_RECHARGE_PCT_PER_SEC) * dt : 0;
      // Congelar solo el caudal, no la producción, ni el clima ni el reloj.
      const nextRiverPct = import.meta.env.DEV&&devRef.current.freezeRiver
        ? (cur.riverWaterPct ?? stats.riverHealthPct)
        : riverAfterStep(remainingRiverLiters,riverRainGainPct,volume);

      if (nextWeather.kind === 'rain' && nextRiverPct < 99.8 && !(import.meta.env.DEV&&devRef.current.freezeRiver)) {
        rainPopupAccumRef.current += dt;
        if (rainPopupAccumRef.current >= 3.5) {
          rainPopupAccumRef.current = 0;
          spawnPopup(84 + Math.random() * 24, 210 + Math.random() * 60, translator(settingsRef.current.language)('action.242'), '#73eff7');
        }
      } else {
        rainPopupAccumRef.current = 0;
      }

      const builtCount = Math.max(1, stats.builtPlotCount);

      const nextPlots = { ...cur.plots };
      let sumWater = 0;
      let maxHeat = 0;
      let activeCount = 0;

      for (const cfg of SERVER_PLOTS) {
        const oldPlot = cur.plots[cfg.id];
        if (!oldPlot.built) continue;
        activeCount++;
        const ps = stats.plotStats[cfg.id];
        const passivePerPlotPct =
          cur.upgrades.pipe > 0
            ? ((passiveLiters / builtCount) / ps.tankCapacityLiters) * 35
            : 0;
        const wGain = passivePerPlotPct + (plotWaterDeliveries[cfg.id] ?? 0);
        const hCool = plotHeatCoolings[cfg.id] ?? 0;
        const atkHeat = (plotAttackers[cfg.id] ?? 0) * 1.1;

        const nextWater = Math.max(
          0,
          Math.min(100, oldPlot.water + wGain - ps.drainPerSec * dt)
        );
        const nextHeatVal = Math.max(
          0,
          Math.min(100, oldPlot.heat + (ps.heatPerSec + atkHeat) * dt - hCool)
        );

        nextPlots[cfg.id] = {
          ...oldPlot,
          earned:(oldPlot.earned??0)+ps.moneyPerSec*(cfg.id===plotAtFeet?serverTokenMult:1)*attackPenaltyMult*dt,
          water: nextWater,
          heat: nextHeatVal,
        };
        sumWater += nextWater;
        if (nextHeatVal > maxHeat) maxHeat = nextHeatVal;
      }

      const nextTank = activeCount > 0 ? sumWater / activeCount : 0;
      let nextHeat = maxHeat;
      let nextOverheated = cur.overheated;
      if (nextHeat >= 100) {
        nextHeat = 100;
        nextOverheated = true;
        // Local monitor handles critical alerts once, not every simulation tick.
      } else if (nextOverheated && nextHeat < 80) {
        nextOverheated = false;
      }

      const nextOpinion = Math.max(
        -100,
        Math.min(100, curAfterObstacle.publicOpinion + stats.netOpinionPerSec * dt + manualOpinionDelta)
      );
      const nextDayTime = ((curAfterObstacle.dayTime ?? 0.28) + dt / 180) % 1;

      // 5C. Mission To-Do List Progress (Paso 2: find river from top-left arrival, Paso 3: Don Paco Guided Tour)
      let nextMission = curAfterObstacle.mission ?? {
        step1Suit: true,
        step2River: true,
        step3PacoTour: true,
        enteredTown: true,
        enteredMainMap: true,
      };
      let missionChanged = false;
      let step2JustDone = false;
      if (!nextMission.enteredTown) {
        nextMission = { ...nextMission, enteredTown: true, enteredMainMap: true };
        missionChanged = true;
      }
      const byPaco=Math.hypot(av.x-184,av.y-112)<=36;
      if(progress&&byPaco&&!nextMission.step3PacoTour&&av.targetX===184&&av.targetY===114){
        // Stop on the approach instead of walking through Paco during the river line.
        av.targetX=null;av.targetY=null;av.walking=false;
      }
      if (!nextMission.step2River && (byPaco || av.x <= 198 || (av.x <= 214 && av.y >= 245))) {
        nextMission = { ...nextMission, step2River: true };
        missionChanged = true;
        step2JustDone = true;
        if(progress)playerSpeechRef.current={mood:'skeptical',text:translator(settingsRef.current.language)('arrival.river'),timer:4};
        retroAudio.playCrayonCrossOff();
        spawnPopup(av.x - 28, av.y - 22, translator(settingsRef.current.language)('action.243'), '#38bdf8');
      }

      if(progress){
        const revised=visitProgress(progress,cur.riverWaterPct,Math.min(nextRiverPct,remainingRiverLiters/volume*100));
        if(progress!==revised)missionChanged=true;
        progress=revised;
      }
      const story=translator(settingsRef.current.language);
      if(progress?.level===4&&cur.course?.level!==4)playerSpeechRef.current={mood:'skeptical',text:story('arrival.four'),timer:6};
      if(progress&&!progress.rainSeen&&nextWeather.kind==='rain'&&!playerSpeechRef.current&&!hubContextRef.current){
        progress={...progress,rainSeen:true};missionChanged=true;
        playerSpeechRef.current={mood:'shocked',text:story('arrival.rain'),timer:6};
      }
      let nextState: GameState = {
        ...curAfterObstacle,
        corporateCooldowns:corporateTick(curAfterObstacle,dt),
        course: progress&&!progress.dry&&riverDepleted(remainingRiverLiters,stats.riverHealthPct,import.meta.env.DEV&&devRef.current.freezeRiver)?{...progress,dry:true}:progress,
        liters: curAfterObstacle.liters + totalLitersGained,
        totalLitersAllTime: curAfterObstacle.totalLitersAllTime + totalLitersGained,
        money: curAfterObstacle.money + moneyGained,
        tankWater: nextTank,
        carriedWater: nextCarried,
        riverWaterPct: nextRiverPct,
        weather: nextWeather,
        dayTime: nextDayTime,
        mission: nextMission,
        plots: nextPlots,
        heat: nextHeat,
        publicOpinion: nextOpinion,
        overheated: nextOverheated,
      };
      if(progress?.dry && k.space && !hubContextRef.current && !openingContract && !av.walking){
        const before=nextState;
        nextState=workOnReport(before,zone==='office'?'office':zone==='server'?plotAtFeet:null,dt);
        if(nextState.money>before.money){
          spawnPopup(av.x-14,av.y-18,translator(settingsRef.current.language)('goal.paid',
            {amount:Math.ceil(nextState.money-before.money)}),'#73eff7');
          retroAudio.playPrChime();
          missionChanged=true;
        }
        progress=nextState.course;
      }
      nextState.course=queueCalls(cur,nextState);
      if(nextState.course!==progress)missionChanged=true;
      // Local simulation time (not wall time); never trigger a save per frame.
      if(cur.course && nextState.course){
        nextState.course=recordActiveTime(nextState.course,cur.course.level,dt);
      }
      stateRef.current = nextState;

      // One sound per update even when the operator and several workers arrive together.
      // Leave the fanfare alone when the same delivery unlocks a level.
      const mark=cur.course&&progress?deliveryMilestone(cur.course,progress):0;
      if((deliveryMoneyBonus>0||mark)&&progress?.level===cur.course?.level&&!pendingGift.current.length){
        retroAudio.playDeposit(!nextCarried,mark);
        if(mark)accentReadout(progressEl.current,settingsRef.current.frameLimit);
        if(deliveryMoneyBonus>0&&!nextCarried)accentReadout(capitalEl.current,settingsRef.current.frameLimit);
      }
      if(progress&&progress.level!==cur.course?.level){
        pendingGift.current.push({sprite:'baile',level:progress.level,title:stageList(settingsRef.current.language)[progress.level-1][0]});
        setTodoOpen(true);setHubContext(null);missionChanged=true;
      }
      if (missionChanged || (nextState.course?.dry&&!cur.course?.dry)) {
        setGameState(nextState);
        if (step2JustDone || (nextState.course?.dry&&!cur.course?.dry)) {
          setTodoOpen(true);
        }
        persist(nextState);
      }

      // Start Don Paco's Guided Tour when approaching him before Step 3 is completed
      if (!nextMission.step3PacoTour && (!progress||!playerSpeechRef.current) && byPaco) {
        const firstStep = PACO_TOUR_STEPS[0];
        pacoTourRuntimeRef.current = {
          active: true,
          stepIdx: 0,
          waypointIdx: 0,
          timer: firstStep.kind === 'say' ? firstStep.durationSec : 0,
          lastVoicedStep: -1,
          pacoX: 184,
          pacoY: 112,
          pacoFacing: 'right',
          pacoWalking: false,
          walkTime: 0,
          speechText: firstStep.kind === 'say' ? firstStep.text : null,
        };
        av.targetX = null;
        av.targetY = null;
        av.walking = false;
        av.working = false;
        av.visualFacing = av.facing = 'left';
        keysRef.current = { up: false, down: false, left: false, right: false, space: false };
        pendingObstacleIdRef.current = null;
        hoverTargetRef.current = null;
        setSpaceHeld(false);
        setHubContext(null);
        setShowOptionsModal(false);
        setShowResetModal(false);
        setGameState(nextState);
        setTourActive(true);
      }

      prCooldownRef.current = corporateRemaining(nextState,'campaign');

      for (let i = popupsRef.current.length - 1; i >= 0; i--) {
        const p = popupsRef.current[i];
        p.life += dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          popupsRef.current.splice(i, 1);
        }
      }

      for (let i = upgradeEffectsRef.current.length - 1; i >= 0; i--) {
        const fx = upgradeEffectsRef.current[i];
        fx.life += dt;
        if (fx.followAvatar) {
          fx.x = av.x;
          fx.y = av.y;
        }
        if (fx.life >= fx.maxLife) {
          upgradeEffectsRef.current.splice(i, 1);
        }
      }

      const nearby=detectNearbyNpc(av.x,av.y,nextState,stats,settingsRef.current.language);
      const npcDialog=openingContract||progress&&(!nextMission.step2River||nearby?.id==='lucas'&&readyForLucas(nextState))?null:nearby;

      const insets = hudInsetsRef.current;
      const curSet = settingsRef.current;
      const displayOpts: RenderDisplayOptions = {
        language:curSet.language,showMapLabels: (!progress||nextMission.step3PacoTour)&&curSet.showMapLabels,
        showMapHints: (!progress||progress.level>=2)&&curSet.showMapHints,
        minimapPosition: progress&&progress.level<2?'hidden':curSet.minimapPosition,
        conceptualHud: conceptualHudEnabled,
      };
      const selectedPlotId =
        hubContextRef.current?.mode === 'plot' ? hubContextRef.current.plotId : null;
      const lockPacoIdle = !nextState.mission?.step3PacoTour;
      const renderStats = {...stats, riverHealthPct: nextRiverPct, litersPerSec: dt>0 ? passiveLiters/dt : 0};
      renderer.update(
        dt,
        nextState,
        renderStats,
        av,
        manualPumping,
        insets,
        nextWeather,
        undefined,
        lockPacoIdle
      );
      let activePlayerSpeech: string | null = null;
      if (playerSpeechRef.current&&!openingContract) {
        playerSpeechRef.current.timer -= dt;
        if (playerSpeechRef.current.timer <= 0) {
          playerSpeechRef.current = null;
        } else {
          activePlayerSpeech = playerSpeechRef.current.text;
        }
      }

      const canvas = canvasRef.current;
      if (canvas && (drawFrame||openingContract)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const gift=pendingGift.current.shift();
          renderer.hideCelebratingHero=!!gift;
          renderer.render(
            ctx,
            nextState,
            renderStats,
            gift?[]:popupsRef.current,
            gift?[]:upgradeEffectsRef.current,
            av,
            zone,
            npcDialog,
            protestersRef.current,
            manualPumping,
            selectedPlotId,
            insets,
            displayOpts,
            hoverTargetRef.current,
            nextWeather,
            haulersRef.current,
            null,
            activePlayerSpeech, playerSpeechRef.current?.mood
          );
          renderer.hideCelebratingHero=false;
          if(gift){
            activeGift.current=true;setReward(gift);setGameState(nextState);
            keysRef.current={up:false,down:false,left:false,right:false,space:false};
            setSpaceHeld(false);av.targetX=null;av.targetY=null;visitLucas.current=false;
          }
          const waiting=nextState.course?.phone?.[0];
          const free=!gift&&!pendingGift.current.length&&!openingContract&&!tour.active&&!hubContextRef.current&&!playerSpeechRef.current&&!visitLucas.current&&!nextState.course?.finished;
          if(free&&!waiting&&comments.current.length)playerSpeechRef.current={...comments.current.shift()!,timer:4.5};
          if(free&&!waiting&&!playerSpeechRef.current&&progress&&(progress.due??0)>(progress.visited??0)&&renderer.visitReady){
            keysRef.current={up:false,down:false,left:false,right:false,space:false};
            setSpaceHeld(false);setVisit(0);setGameState(nextState);
          }
          if(waiting&&!gift&&!pendingGift.current.length&&!openingContract&&!tour.active&&!hubContextRef.current&&!playerSpeechRef.current&&!visitLucas.current&&!nextState.course?.finished){
            keysRef.current={up:false,down:false,left:false,right:false,space:false};
            setSpaceHeld(false);setCall(waiting);setGameState(nextState);
          }
          if(!openingContract&&!gift&&progress&&!tour.active&&settingsRef.current.showMapHints&&nextMission.step2River&&progress.level<3){
            const needSecond=progress.level===2&&!progress.served.includes('plot_2')&&(nextPlots.plot_2.built||nextState.money>=PLOT_CONFIG_MAP.plot_2.buildCost);
            const target=needSecond?PLOT_CONFIG_MAP.plot_2:PLOT_CONFIG_MAP.plot_1;
            const request=readyForLucas(nextState);
            const goal=request&&request.buildCost<=nextState.money?[lucas.x,lucas.y]:!nextMission.step3PacoTour?[184,108]:!nextPlots[target.id].built?[target.stationX,target.y+4]:nextCarried>0?[target.stationX,target.stationY-18]:[206,274];
            const scale=renderer.renderScale;
            effect(ctx,'guia',Math.floor(now/85)%12,Math.max(20,Math.min(canvas.width-20,(goal[0]-renderer.camera.x)*scale)),Math.max(32,Math.min(canvas.height-32,(goal[1]-renderer.camera.y-20)*scale)),scale/2);
          }
          const fx=burst.current;
          if(fx){
            const index=Math.floor((now-fx.start)/(fx.id==='obra'?85:60));
            if(index>=12)burst.current=null;
            else if(index>=0&&index<12)effect(ctx,fx.id,index,(fx.x-renderer.camera.x)*renderer.renderScale,(fx.y-renderer.camera.y)*renderer.renderScale,renderer.renderScale/3)
          }
          if(import.meta.env.DEV)drawDevDiagnostics(ctx,renderer,nextState,av,insets,devRef.current,1000/devFrameMs);
        }
      }

      attackingCountRef.current = attackingNow;
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.066) {
        uiSyncAccum = 0;
        setGameState(nextState);
        setPrCooldown(prCooldownRef.current);
        setAttackingCount(attackingNow);
        attackedPlotsRef.current=new Set((Object.keys(plotAttackers) as PlotId[]).filter(id=>(plotAttackers[id]??0)>0));
      }

    };

    return startFrameLoop(tick, () => 60);
  }, [screen, spawnPopup, performClearObstacle]);

  const stats = useMemo(() => computeDerivedStats(gameState), [gameState]);
  const displayedPassiveRate = Math.min(stats.litersPerSec, actualPassiveRateRef.current ?? stats.litersPerSec);
  useEffect(()=>{
    const playing=!reward&&!gameState.course?.finished&&screen==='PLAYING'&&!showOptionsModal&&!showResetModal&&!tourActive&&!pilotArrival;
    retroAudio.setAmbientProfile(playing?ambientProfile(activeZone,gameState.weather?.kind==='rain',stats.riverHealthPct,activePlotId?gameState.plots[activePlotId]:undefined):{kind:'quiet',frequency:130,volume:0});
    if(!playing)return;
    const next=updateServerMonitor(serverMonitorRef.current,gameState.plots,attackedPlotsRef.current,performance.now());
    serverMonitorRef.current=next.monitor;
    setServerNotice(next.monitor.latest);
    if(next.sound)retroAudio.playServerNotice();
  },[reward,screen,showOptionsModal,showResetModal,tourActive,pilotArrival,activeZone,activePlotId,gameState,stats.riverHealthPct]);


  const detectHoverTarget = useCallback((worldX: number, worldY: number): WorldHoverTarget | null => {
    const av = avatarRef.current;
    // 1. Operator avatar (check first so clicking the character opens Operator upgrades even near stations)
    if (Math.hypot(worldX - av.x, worldY - (av.y - 5)) <= 15) {
      return { kind: 'operator' };
    }

    // 1.5 Tiny waterfall plaque beside Río Churupitono cascade (x: 167, y: 42)
    if (worldX >= 156 && worldX <= 186 && worldY >= 32 && worldY <= 62) {
      return { kind: 'waterfall_sign' };
    }

    // Naturaleza dentro de un lote: primero herramienta, luego menú de obra.
    const current=stateRef.current;
    const naturalRemoved=getRemovedObstacleSet(current);
    for(const obs of WORLD_OBSTACLES){
      if(!obs.plotId||naturalRemoved.has(obs.id))continue;
      if(worldX>=obs.x-3&&worldX<=obs.x+obs.w+3&&worldY>=obs.y-4&&worldY<=obs.y+obs.h+3)
        return {kind:'obstacle',obstacleId:obs.id};
    }

    // 2. Any of the 10 individual Data Center plots (buildings/pads; proximity remains independent of artwork)
    for (const cfg of SERVER_PLOTS) {
      if (
        worldX >= cfg.x - 3 &&
        worldX <= cfg.x + cfg.w + 3 &&
        worldY >= cfg.y - 6 &&
        worldY <= cfg.y + cfg.h + 3
      ) {
        return { kind: 'plot', plotId: cfg.id };
      }
    }

    // 3. Tienda Kiosk / Sovereign Vault / Eco Billboard -> Corporate & PR hub
    const u = stateRef.current.upgrades;
    if (
      (worldX >= 754 && worldX <= 816 && worldY >= 80 && worldY <= 140) ||
      (u.subsidy >= 1 && worldX >= 830 && worldX <= 874 && worldY >= 82 && worldY <= 126) ||
      (u.greenwash >= 2 && worldX >= 360 && worldX <= 398 && worldY >= 198 && worldY <= 226)
    ) {
      return { kind: 'corporate' };
    }

    // 4. Riverbank Extraction pier/gear, Turbine pad, or Aquifer rig -> Extraction hub
    if (
      (worldX >= 184 && worldX <= 224 && worldY >= 236 && worldY <= 264) ||
      (u.aquifer >= 1 && worldX >= 164 && worldX <= 190 && worldY >= 344 && worldY <= 390)
    ) {
      return { kind: 'extraction' };
    }

    // 5. Green-zone Obstacles (tall grass, rocks, trees)
    const removedSet = getRemovedObstacleSet(stateRef.current);
    for (const obs of WORLD_OBSTACLES) {
      if (removedSet.has(obs.id)) continue;
      if (
        worldX >= obs.x - 3 &&
        worldX <= obs.x + obs.w + 3 &&
        worldY >= obs.y - 4 &&
        worldY <= obs.y + obs.h + 3
      ) {
        return { kind: 'obstacle', obstacleId: obs.id };
      }
    }

    return null;
  }, []);

  const toWorldCoords = (clientX: number, clientY: number): { worldX: number; worldY: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const vx = ((clientX - rect.left) / rect.width) * renderer.viewW;
    const vy = ((clientY - rect.top) / rect.height) * renderer.viewH;
    return {
      worldX: vx + (visualPolish?Math.round(renderer.camera.x*renderer.renderScale)/renderer.renderScale:renderer.camera.x),
      worldY: vy + (visualPolish?Math.round(renderer.camera.y*renderer.renderScale)/renderer.renderScale:renderer.camera.y),
    };
  };

  const canClickLucas=(x:number,y:number)=>Math.abs(x-lucas.x)<=17&&y>=lucas.y-35&&y<=lucas.y+6&&!!readyForLucas(stateRef.current);
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (screenRef.current !== 'PLAYING' || pacoTourRuntimeRef.current.active) return;
    const coords = toWorldCoords(e.clientX, e.clientY);
    if (!coords) return;
    const target = detectHoverTarget(coords.worldX, coords.worldY);
    hoverTargetRef.current = target;
    const petInteractive=renderer.canPet(coords.worldX,coords.worldY,avatarRef.current,stateRef.current,computeDerivedStats(stateRef.current).riverHealthPct/100);
    const interactive=canClickLucas(coords.worldX,coords.worldY)||Boolean(target)||petInteractive;
    if (interactive !== isHoverInteractive) {
      setIsHoverInteractive(interactive);
    }
  };

  const handleCanvasMouseLeave = () => {
    renderer.clearPetHover();
    hoverTargetRef.current = null;
    if (isHoverInteractive) setIsHoverInteractive(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (screenRef.current !== 'PLAYING' || pacoTourRuntimeRef.current.active) return;
    const coords = toWorldCoords(e.clientX, e.clientY);
    if (!coords) return;
    const { worldX, worldY } = coords;
    visitLucas.current=false;
    if(canClickLucas(worldX,worldY)){
      walkToLucas();return;
    }
    if(renderer.startPet(worldX,worldY,avatarRef.current,stateRef.current,computeDerivedStats(stateRef.current).riverHealthPct/100)){pendingObstacleIdRef.current=null;return;}
    renderer.cancelPet();

    if (!stateRef.current.mission?.step3PacoTour && Math.hypot(worldX - 184, worldY - 108) <= 20) {
      pendingObstacleIdRef.current = null;
      // El lado oeste de la pescadería queda libre incluso con el radio de colisión.
      avatarRef.current.targetX = 184;
      avatarRef.current.targetY = 114;
      return;
    }

    // 1. Open contextual radial Pixel-Art Upgrade Hub, clear green-zone obstacle, or show plaque
    const target = detectHoverTarget(worldX, worldY);
    if (target) {
      if(stateRef.current.course&&target.kind==='plot'&&PLOT_CONFIG_MAP[target.plotId].index>limits(stateRef.current.course.level).lots)return;
      if (target.kind === 'waterfall_sign') {
        renderer.triggerWaterfallSign();
        return;
      }
      if (target.kind === 'obstacle') {
        const obs = WORLD_OBSTACLE_MAP[target.obstacleId];
        if (!obs) return;
        const cur = stateRef.current;
        const toolId = getObstacleToolId(obs.kind);
        if (toolId === 'scythe' && !cur.mission.step3PacoTour && !cur.upgrades.scythe) {
          spawnPopup(obs.x, obs.y - 6, translator(settingsRef.current.language)('action.247'), '#fcd34d');
          return;
        }
        if(cur.course&&!limits(cur.course.level).global[toolId]){
          spawnPopup(obs.x,obs.y-6,translator(settingsRef.current.language)('action.248'),'#fcd34d');return;
        }
        if ((cur.upgrades[toolId] || 0) < 1) {
          setHubContext({ mode: 'utilities' });
          const reqLabel =
            obs.kind === 'tall_grass'
              ? translator(settingsRef.current.language)('action.249')
              : obs.kind === 'rock'
              ? translator(settingsRef.current.language)('action.250')
              : translator(settingsRef.current.language)('action.251');
          spawnPopup(obs.x, obs.y - 6, reqLabel, '#fcd34d');
          return;
        }
        const ocx = obs.x + obs.w / 2;
        const ocy = obs.y + obs.h / 2;
        const reach = Math.max(obs.w, obs.h) / 2 + 24;
        if (Math.hypot(avatarRef.current.x - ocx, avatarRef.current.y - ocy) <= reach) {
          const cleared = performClearObstacle(obs, cur);
          if (cleared.count > 0) {
            stateRef.current = cleared.updated;
            setGameState(cleared.updated);
            persist(cleared.updated);
          }
          pendingObstacleIdRef.current = null;
        } else {
          pendingObstacleIdRef.current = obs.id;
          avatarRef.current.targetX = ocx;
          avatarRef.current.targetY = ocy;
        }
        return;
      }
      if(stateRef.current.course&&!stateRef.current.plots.plot_1.built&&target.kind!=='operator'&&target.kind!=='corporate'){
        if(target.kind==='plot'&&readyForLucas(stateRef.current)?.id===target.plotId){walkToLucas();return}
        avatarRef.current.targetX=target.kind==='extraction'?206:worldX;
        avatarRef.current.targetY=target.kind==='extraction'?274:worldY;
        return;
      }
      if (target.kind === 'operator') {
        setHubContext({ mode: 'operator' });
      } else if (target.kind === 'plot') {
        setHubContext({ mode: 'plot', plotId: target.plotId });
      } else if (target.kind === 'extraction') {
        setHubContext({ mode: 'extraction' });
      } else {
        setHubContext({ mode: 'corporate' });
      }
      return;
    }

    // 2. Otherwise walk avatar to nearest station or clicked coordinate
    pendingObstacleIdRef.current = null;
    let tx = Math.max(20, Math.min(WORLD_W - 20, worldX));
    let ty = Math.max(22, Math.min(WORLD_H - 20, worldY));

    for (const st of STATIONS) {
      if (st.plotId && !stateRef.current.plots[st.plotId]?.built) continue;
      if (Math.hypot(worldX - st.x, worldY - st.y) < 30) {
        tx = st.x;
        ty = st.y;
        break;
      }
    }
    avatarRef.current.targetX = tx;
    avatarRef.current.targetY = ty;
  };

  const walkToStationId = (stationId: string) => {
    const st = STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    avatarRef.current.targetX = st.x;
    avatarRef.current.targetY = st.y;
  };

  const walkToPlotId = (plotId: PlotId) => {
    const cfg = PLOT_CONFIG_MAP[plotId];
    if (!cfg) return;
    avatarRef.current.targetX = cfg.stationX;
    avatarRef.current.targetY = cfg.stationY;
  };


  const handlePrCampaign = () => {
    const cur = stateRef.current;
    if((cur.course&&cur.course.level<2)||corporateRemaining(cur,'campaign')>0)return;
    const derived = computeDerivedStats(cur);
    if (cur.money < derived.prCampaignCost) return;

    if(!confirmExpense(cur,derived.prCampaignCost))return;
    const nextOp = Math.min(100, cur.publicOpinion + derived.prCampaignBoost);
    const updated: GameState = {
      ...cur,
      money: cur.money - derived.prCampaignCost,
      publicOpinion: nextOp,
      corporateCooldowns:{...cur.corporateCooldowns,campaign:CORPORATE_COOLDOWN},
    };
    stateRef.current = updated;
    setGameState(updated);

    persist(updated);
    prCooldownRef.current = CORPORATE_COOLDOWN;
    setPrCooldown(prCooldownRef.current);
    retroAudio.playPrChime();
    spawnPopup(avatarRef.current.x - 16, avatarRef.current.y - 20, translator(settingsRef.current.language)('action.253', {v0:derived.prCampaignBoost}), '#34d399');
  };

  const handlePrestige = () => {
    const cur = stateRef.current;
    if(cur.course){
      const updated=flight(cur);
      if(updated===cur||!window.confirm(translator(settingsRef.current.language)('action.254')))return;
      if(!persist(updated)){setHubContext(null);return;}
      stateRef.current=updated;setGameState(updated);setHubContext(null);cue('nivel',settingsRef.current);
      return;
    }
    if (cur.liters < PRESTIGE_LITERS_GOAL) return;

    const nextPrestige = cur.prestigeCount + 1;
    const resetBase = createInitialState();
    const updated: GameState = {
      ...resetBase,
      onda:cur.onda,
      prestigeCount: nextPrestige,
      totalLitersAllTime: cur.totalLitersAllTime,
      muted: cur.muted,
      lastSavedAt: Date.now(),
    };

    stateRef.current = updated;
    setGameState(updated);
    setHubContext(null);
    pendingObstacleIdRef.current = null;
    upgradeEffectsRef.current = [];
    protestersRef.current = [];
    haulersRef.current = [];
    persist(updated);

    retroAudio.playPrestigeFanfare();
    renderer.triggerShake();
    spawnPopup(avatarRef.current.x - 12, avatarRef.current.y - 22, translator(settingsRef.current.language)('action.255', {v0:nextPrestige + 1}), '#73eff7');
    setSaveNotice(translator(settingsRef.current.language)('action.256', {v0:nextPrestige + 1,v1:Math.pow(2, nextPrestige)}));
    window.setTimeout(() => setSaveNotice(null), 4000);
  };

  const handleToggleMute = () => {
    updateSettings({ muted: !settingsRef.current.muted });
  };

  const handleToggleFullscreen = async () => {
    setFullscreenError(null);
    try {
      if (!document.fullscreenEnabled) {
        setFullscreenError(translator(settingsRef.current.language)('action.257'));
        return;
      }
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setFullscreenError(translator(settingsRef.current.language)('action.258'));
    }
  };

  const handleResetSettings = () => {
    const freshSettings = { ...DEFAULT_GAME_SETTINGS };
    settingsRef.current = freshSettings;
    setSettings(freshSettings);
    saveGameSettings(freshSettings);
    setResizeNotice(translator(settingsRef.current.language)('action.259'));
    window.setTimeout(() => setResizeNotice(null), 2400);
  };

  const resetSessionWorld = useCallback((nextState: GameState) => {
    devRef.current={...DEFAULT_DEV_CONTROLS};setDevControls({...DEFAULT_DEV_CONTROLS});
    visitLucas.current=false;setContract(null);setPage(0);setCall(null);setVisit(null);comments.current=[];renderer.visitAge=0;
    activeGift.current=false;pendingGift.current=[];burst.current=null;setReward(null);
    stateRef.current = nextState;
    setGameState(nextState);
    setHubContext(null);
    setShowResetModal(false);
    setShowOptionsModal(false);
    setShowNewGameConfirm(false);
    pacoTourRuntimeRef.current.active = false;
    pacoTourRuntimeRef.current.speechText = null;
    pacoTourRuntimeRef.current.pacoWalking = false;
    setTourActive(false);
    setTodoOpen(!!nextState.course||!nextState.mission?.step3PacoTour);
    if (todoDoneTimerRef.current !== null) {
      window.clearTimeout(todoDoneTimerRef.current);
      todoDoneTimerRef.current = null;
    }
    keysRef.current = { up: false, down: false, left: false, right: false, space: false };
    setSpaceHeld(false);
    hoverTargetRef.current = null;
    setIsHoverInteractive(false);
    pendingObstacleIdRef.current = null;
    popupsRef.current = [];
    fullReceipt.current=false;
    upgradeEffectsRef.current = [];
    protestersRef.current = [];
    haulersRef.current = [];
    prCooldownRef.current = 0;
    setPrCooldown(0);
    attackingCountRef.current = 0;
    setAttackingCount(0);
    attackedPlotsRef.current=new Set();
    serverMonitorRef.current=newServerMonitor();
    setServerNotice(null);
    prevZoneRef.current = 'none';
    prevPlotRef.current = null;
    setActiveZone('none');
    setActivePlotId(null);
    playerSpeechRef.current = null;
    const startAtTopLeftEntry = !nextState.mission?.step2River;
    avatarRef.current = {
      x: startAtTopLeftEntry ? 252 : 264,
      y: startAtTopLeftEntry ? 62 : 266,
      targetX: null,
      targetY: null,
      facing: startAtTopLeftEntry ? 'left' : 'right',
      walking: false,
      working: false,
      walkTime: 0,
    };
    renderer.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
  }, []);

  const handleCompleteIntroComic = useCallback((arrived:boolean) => {
    setPilotArrival(arrived);
    retroAudio.unlockOnGesture();
    retroAudio.resumeAudio();
    setScreen('TOWN_ENTRANCE');
  }, []);

  const handleEnterMainMapFromTown = useCallback(() => {
    retroAudio.unlockOnGesture();
    retroAudio.resumeAudio();
    const cur = stateRef.current;
    const enteredState: GameState = {
      ...cur,
      mission: {
        step1Suit: cur.mission?.step1Suit ?? true,
        step2River: cur.mission?.step2River ?? false,
        step3PacoTour: cur.mission?.step3PacoTour ?? false,
        enteredTown: true,
        enteredMainMap: true,
      },
      lastSavedAt: Date.now(),
    };
    resetSessionWorld(enteredState);
    avatarRef.current = {
      x: 252,
      y: 62,
      targetX: null,
      targetY: null,
      facing: 'left',
      walking: false,
      working: false,
      walkTime: 0,
    };
    renderer.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
    persist(enteredState);
    setSavedSummary(readSavedGameSummary());
    if(!enteredState.course){
      playerSpeechRef.current = { text: translator(settingsRef.current.language)('action.261'), timer: 4.2 };
      retroAudio.playComicVoice('villain');
    }
    setScreen('PLAYING');
    setSaveNotice(translator(settingsRef.current.language)('action.263'));
    window.setTimeout(() => setSaveNotice(null), 3000);
  }, [resetSessionWorld]);

  const startNewGameImmediate = useCallback(() => {
    const fresh = createInitialState();
    fresh.course=course();
    fresh.muted = settingsRef.current.muted;
    fresh.lastSavedAt = Date.now();
    persist(fresh);
    setShowNewGameConfirm(false);
    setSavedSummary(readSavedGameSummary());
    resetSessionWorld(fresh);
    retroAudio.unlockOnGesture();
    setScreen('INTRO_COMIC');
  }, [resetSessionWorld]);

  const handleRequestNewGame = useCallback(() => {
    const latest = readSavedGameSummary();
    setSavedSummary(latest);
    if (latest) {
      setShowNewGameConfirm(true);
    } else {
      startNewGameImmediate();
    }
  }, [startNewGameImmediate]);

  const handleContinueGame = useCallback(() => {
    const latest = readSavedGameSummary();
    if (!latest) {
      setSavedSummary(null);
      return;
    }
    const loaded = loadSavedState();
    resetSessionWorld(loaded);
    setPilotArrival(false);
    if (!loaded.mission?.enteredMainMap) {
      setScreen('TOWN_ENTRANCE');
    } else {
      setScreen('PLAYING');
    }
  }, [resetSessionWorld]);

  const handleReturnToMenu = useCallback(() => {
    if (screenRef.current === 'PLAYING') {
      if(!persist(stateRef.current)&&!window.confirm(translator(settingsRef.current.language)('save.leave')))return;
    }
    setSavedSummary(readSavedGameSummary());
    setHubContext(null);
    setShowResetModal(false);
    setShowOptionsModal(false);
    setShowNewGameConfirm(false);
    keysRef.current = { up: false, down: false, left: false, right: false, space: false };
    setSpaceHeld(false);
    hoverTargetRef.current = null;
    setIsHoverInteractive(false);
    menuPreviewClockRef.current = 0;
    menuPreviewHaulersRef.current = [];
    retroAudio.resumeAudio();
    setScreen('MAIN_MENU');
  }, []);

  const handleExitGame = useCallback(() => {
    if (screenRef.current === 'PLAYING') {
      if(!persist(stateRef.current)&&!window.confirm(translator(settingsRef.current.language)('save.leave')))return;
      setSavedSummary(readSavedGameSummary());
    }
    setHubContext(null);
    setShowResetModal(false);
    setShowOptionsModal(false);
    setShowNewGameConfirm(false);
    keysRef.current = { up: false, down: false, left: false, right: false, space: false };
    setSpaceHeld(false);
    hoverTargetRef.current = null;
    setIsHoverInteractive(false);
    retroAudio.suspendAudio();
    setScreen('EXITED');
    try {
      window.close();
    } catch {
      // Browser blocked automatic tab close; ExitScreenOverlay handles fallback UI
    }
  }, []);

  const handleConfirmReset = () => {
    const fresh = createInitialState();
    fresh.course=course();
    fresh.muted = settingsRef.current.muted;
    fresh.mission = {
      ...fresh.mission,
      enteredTown: true,
      enteredMainMap: true,
    };
    fresh.lastSavedAt = Date.now();
    resetSessionWorld(fresh);
    persist(fresh);
    setSavedSummary(readSavedGameSummary());
    setSaveNotice(translator(settingsRef.current.language)('action.271'));
    window.setTimeout(() => setSaveNotice(null), 3000);
  };

  const canPrestige = gameState.course?flightReady(gameState):gameState.liters >= PRESTIGE_LITERS_GOAL;
  const iaVersionLabel = gameState.course?t('hud.272')+gameState.course.level:t('hud.273', {v0:gameState.prestigeCount + 1});
  const attackPenaltyMult = Math.max(0.35, 1 - attackingCount * 0.14);
  // A deposit's one-tick boost is not a sustained rate when just holding a bucket.
  const displayServerMultiplier=activeZone==='server'&&gameState.carriedWater<=(gameState.course?1e-8:.05)?(spaceHeld?1.5:1.25):1;
  const effectiveDisplayMps=localProductionBoost(stats.effectiveMoneyPerSec,activePlotId?stats.plotStats[activePlotId].moneyPerSec:0,displayServerMultiplier)*attackPenaltyMult;

  const netOpinion=Number(stats.netOpinionPerSec.toFixed(2));
  const capital=gameState.money<100?quantity(Math.floor(gameState.money*10)/10,settings.language):formatNum(gameState.money);
  const opinionRounded = Math.round(gameState.publicOpinion);
  const opinionStatusLabel =
    attackingCount > 0
      ? t('hud.274', {v0:attackingCount})
      : opinionRounded < 0
      ? t('hud.275')
      : opinionRounded < 30
      ? t('hud.276')
      : t('hud.277');

  const early=!!gameState.course&&!gameState.plots.plot_1.built;
  const rank=gameState.course?.level??10;
  const visitIndex=gameState.course?.visited??0;
  const endVisit=()=>{
    const cur=stateRef.current;
    if(!cur.course)return;
    const next={...cur,course:{...cur.course,visited:visitIndex+1}};
    renderer.visitAge=0;renderer.visitReady=false;stateRef.current=next;setGameState(next);setVisit(null);
    persist(next);
  };
  const job=contract&&PLOT_CONFIG_MAP[contract.id];
  const firstJob=job?.index===1;
  const lines=firstJob?[t('arrival.first'),t('arrival.answer'),t('arrival.hugs'),t('arrival.end')]:
    [t('arrival.price',{site:job?.shortLabel??'',cost:job?.buildCost??0})];
  const heatStatusLabel = gameState.overheated
    ? t('hud.278')
    : activeZone === 'server'
    ? t('hud.279')
    : gameState.heat >= 80
    ? t('hud.280')
    : gameState.heat >= 50
    ? t('hud.281')
    : t('hud.282');

  const weatherKind = gameState.weather?.kind ?? 'clear';
  const dayPhase = getDayPhase(gameState.dayTime ?? 0.28);
  const weatherShortLabel =
    weatherKind === 'rain'
      ? t('hud.283')
      : weatherKind === 'cloudy'
      ? t('hud.284')
      : dayPhase === 'night'
      ? t('hud.285')
      : dayPhase === 'dusk'
      ? t('hud.286')
      : dayPhase === 'dawn'
      ? t('hud.287')
      : t('hud.288');
  const waterStatusLabel =
    weatherKind === 'rain'
      ? t('hud.289')
      : activeZone === 'pump'
      ? t('hud.290')
      : stats.riverHealthPct < 20
      ? t('hud.291')
      : weatherShortLabel;

  const hLvl = Math.max(1, gameState.upgrades.harvest || 1);
  const manualToolShort = hLvl === 1 ? t('hud.292') : hLvl <= 3 ? t('hud.293') : t('hud.294');
  const carryPct = Math.min(100, (gameState.carriedWater / Math.max(1, stats.carryCapacity)) * 100);


  const currentProblems=SERVER_PLOTS.filter(cfg=>gameState.plots[cfg.id].built&&SEVERITY[serverMonitorRef.current.conditions[cfg.id]??'stable']>0)
    .sort((a,b)=>SEVERITY[serverMonitorRef.current.conditions[b.id]??'stable']-SEVERITY[serverMonitorRef.current.conditions[a.id]??'stable']);
  const primary=currentProblems[0]?.id;
  const noticeId=serverNotice&&(!primary||SEVERITY[serverNotice.condition]>=SEVERITY[serverMonitorRef.current.conditions[primary]??'stable'])?serverNotice.id:primary;
  const noticeCondition=noticeId===serverNotice?.id?serverNotice?.condition:noticeId?serverMonitorRef.current.conditions[noticeId]:undefined;
  let serverAlertText=stats.builtPlotCount===0?t('hud.295'):t('hud.296');
  let serverAlertColor='#cbd5e1';
  if(noticeId&&noticeCondition){
    serverAlertText=getPlotShortName(noticeId)+' · '+serverNoticeLabel(noticeCondition,settings.language);
    if(currentProblems.length>1)serverAlertText+=' · +'+(currentProblems.length-1);
    serverAlertColor=noticeCondition==='stable'?'#a7f070':SEVERITY[noticeCondition]>=3?'#fca5a5':'#fcd34d';
  }
  // Environmental/social information retains its existing dock; server alarms stay in one line.
  const hasAlert=stats.envPenaltyPct>2||attackingCount>0||opinionRounded<0;

  const todoDoneCount =
    (gameState.mission.step1Suit ? 1 : 0) +
    (gameState.mission.step2River ? 1 : 0) +
    (gameState.mission.step3PacoTour ? 1 : 0);
  const todoAllDone = gameState.course?gameState.course.finished:gameState.mission.step3PacoTour;

  const handleToggleTodoDropdown = useCallback(() => {
    if (tourActive || pacoTourRuntimeRef.current.active) return;
    if (todoDoneTimerRef.current !== null) {
      window.clearTimeout(todoDoneTimerRef.current);
      todoDoneTimerRef.current = null;
    }
    retroAudio.playUiClick();
    setTodoOpen((prev) => !prev);
  }, [tourActive]);

  const recommendedDevice = useMemo(
    () => detectRecommendedResolution(settings.language),
    [settings.language,canvasDiag.cssW, canvasDiag.cssH, canvasDiag.dpr]
  );

  const hudAlphaNum = settings.hudOpacity / 100;
  // La interfaz acompaña la degradación ambiental sin cambiar colores de alerta.
  const hudDrought = Math.max(0,Math.min(1,(75-stats.riverHealthPct)/75));
  const hudMix = (a:number[],b:number[]) => 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*hudDrought)).join(',')+')';
  const hudCssVars = {
    '--hud-accent': hudMix([115,239,247],[234,172,106]),
    '--hud-frame': hudMix([56,115,133],[147,96,59]),
    '--hud-alpha': hudAlphaNum.toFixed(2),
    '--hud-panel-alpha': Math.min(0.98, hudAlphaNum + 0.06 * hudAlphaNum).toFixed(2),
    '--hud-blur': `${settings.hudBlur}px`,
    '--hud-border-color':
      settings.hudStyle === 'high_contrast'
        ? `rgba(115, 239, 247, ${(0.22 + 0.55 * hudAlphaNum).toFixed(2)})`
        : `rgba(34, 211, 238, ${(0.28 * hudAlphaNum).toFixed(2)})`,
  } as CSSProperties;

  const isCompactHud = settings.hudStyle === 'compact';

  const showNextBulletin = useCallback(() => {
    const cur = stateRef.current;
    const curStats = computeDerivedStats(cur);
    const ctx = buildBulletinContext(cur, curStats, attackingCountRef.current);
    const next = pickNextBulletin(ctx, recentBulletinsRef.current);
    recentBulletinsRef.current = [...recentBulletinsRef.current.slice(-14), next.id];
    setActiveBulletin(next);
    setBulletinCycleKey((k) => k + 1);
    bulletinPhaseRef.current = 'visible';
    bulletinPhaseEndAtRef.current = Date.now() + BULLETIN_VISIBLE_MS;
    setBulletinPhase('visible');
    setBulletinRemainingMs(BULLETIN_VISIBLE_MS);
  }, []);

  useEffect(() => {
    if (screen !== 'PLAYING') return;
    showNextBulletin();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const rem = Math.max(0, bulletinPhaseEndAtRef.current - now);
      if (bulletinPhaseRef.current === 'visible') {
        setBulletinRemainingMs(rem);
        if (rem <= 0) {
          bulletinPhaseRef.current = 'cooldown';
          bulletinPhaseEndAtRef.current = now + BULLETIN_COOLDOWN_MS;
          setBulletinPhase('cooldown');
          setBulletinRemainingMs(0);
        }
      } else if (now >= bulletinPhaseEndAtRef.current) {
        showNextBulletin();
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [screen, showNextBulletin]);

  // Collision-free coordinates for floating alerts & bottom docks based on minimapPosition
  const mmPos = rank<2?'hidden':settings.minimapPosition;
  const isNarrowScreen = canvasDiag.cssW < 680;
  const isWideBulletin = canvasDiag.cssW >= 880;
  const alertsTopPx =
    (mmPos === 'top_left' || mmPos === 'top_right') && isNarrowScreen
      ? minimapSizePx.topOffsetPx + minimapSizePx.h + 10
      : minimapSizePx.topOffsetPx;
  const alertsLeftPx = mmPos === 'top_left' && !isNarrowScreen ? minimapSizePx.w + 24 : 12;
  const alertsRightPx = mmPos === 'top_right' && !isNarrowScreen ? minimapSizePx.w + 24 : 12;
  const besideMap = gameState.onda?.equipped && mmPos === 'bottom_left' && canvasDiag.cssW >= 1200;
  const bottomDockBottomPx = mmPos === 'bottom_left' && !besideMap ? minimapSizePx.h + 22 : 12;
  const bottomDockMaxW = isWideBulletin
    ? 360
    : mmPos === 'bottom_right'
    ? Math.max(180, canvasDiag.cssW - minimapSizePx.w - 32)
    : Math.min(540, Math.max(220, canvasDiag.cssW - 24));
  const bulletinRightPx = mmPos === 'bottom_right' ? minimapSizePx.w + 24 : 12;
  const bulletinMaxW = Math.min(
    540,
    Math.max(240, canvasDiag.cssW - bulletinRightPx - 388)
  );

  return (
    <div
      style={hudCssVars}
      data-h2o-screen={screen}
      data-h2o-hud={conceptualHudEnabled?"reboot":undefined}
      className={`relative w-screen h-screen overflow-hidden bg-[#0d1117] text-[#e6edf3] select-none hud-style-${settings.hudStyle}`}
    >
      {/* Fullscreen 100vw x 100vh Top-Down Pixel Art Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', display: 'block' }}
        className={`pixel-canvas z-0 ${
          tourActive ? 'cursor-default' : isHoverInteractive ? 'cursor-pointer' : 'cursor-crosshair'
        }`}
      />

      {reward&&canvasRef.current&&<RewardView onda={gameState.onda?.equipped} gift={reward} scene={canvasRef.current} settings={settings}
        x={(avatarRef.current.x-renderer.camera.x)*renderer.renderScale/canvasRef.current.width}
        y={(avatarRef.current.y-renderer.camera.y)*renderer.renderScale/canvasRef.current.height}
        close={()=>{activeGift.current=false;setReward(null)}}/>}
      {screen==='PLAYING'&&gameState.course?.finished&&<Finale settings={settings} exit={handleReturnToMenu}/>}
      {/* Non-blocking Floating HUD Root (PLAYING only) */}
      {screen === 'PLAYING' && (
      <div className="fixed inset-0 pointer-events-none z-10">
        {/* 1. TOP HUD BAR */}
        <header
          ref={topHudRef} style={rank<2?{display:'none'}:undefined}
          className={`pointer-events-auto fixed top-3 left-3 right-3 z-30 hud-glass main-metrics-hud ${
            isCompactHud ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
          }`}
        >
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-2">
            {/* Top-Left: Discrete Menu & Options Buttons + Brand Title */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={tourActive}
                onClick={() => {
                  if (tourActive || pacoTourRuntimeRef.current.active) return;
                  retroAudio.playUiClick();
                  handleReturnToMenu();
                }}
                title={t('hud.303')}
                aria-label={t('hud.304')}
                className={`pixel-btn bg-[#162332] text-[#e6edf3] px-2 py-1 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap shrink-0 ${tourActive ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              >
                <Home className="w-3.5 h-3.5 text-[#fcd34d] shrink-0" />
                <span className="hidden sm:inline">{t('hud.305')}</span>
              </button>

              <button
                type="button"
                disabled={tourActive}
                onClick={() => {
                  if (tourActive || pacoTourRuntimeRef.current.active) return;
                  retroAudio.playUiClick();
                  setFullscreenError(null);
                  setShowOptionsModal(true);
                }}
                title={t('hud.306')}
                aria-label={t('hud.307')}
                className={`pixel-btn bg-[#162332] text-[#73eff7] px-2 py-1 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap shrink-0 ${tourActive ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              >
                <Settings className="w-3.5 h-3.5 shrink-0" />
                <span>{t('hud.308')}</span>
              </button>

              <div className="flex items-baseline gap-2 shrink-0">
                <span className="font-pixel-title text-xs sm:text-sm text-[#22d3ee] tracking-tight whitespace-nowrap">
                  H2O.AI
                </span>
                <span className="text-base sm:text-lg text-[#9fb0c7] whitespace-nowrap tabular-nums">
                  {iaVersionLabel}
                  <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                  {!gameState.course?<><span className="text-[#34d399]">x{stats.prestigeMultiplier}</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span></>
                    :rank<10&&!gameState.course.dry&&<>
                      <span ref={progressEl} className="inline-block text-[#34d399]">
                        {t('inc.progress',{n:deliveryPercent(gameState.course)})}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                    </>}
                  <span className="text-[#fcd34d]">{stats.builtPlotCount}/10</span>
                </span>
              </div>
            </div>

            {/* Isolated conceptual HUD candidate: real values, no changes to game rules. */}
            <div className="reboot-instruments">
              <section className="reboot-resources" aria-label={t('hud.310')}>
                <div className="reboot-resource"><PixelInstrument kind="water"/><div><small>{gameState.course?t('hud.311'):t('hud.312')}</small><strong ref={volumeEl}>{formatNum(gameState.liters)} <em>L</em></strong><span>{gameState.course?(rank>=5 || gameState.course.workerExtracted?t('arrival.workers')+' '+formatNum(gameState.course.workerExtracted??0)+' L':''):'+'+formatNum(displayedPassiveRate)+' L/s'}</span></div></div>
                <div className="reboot-resource"><PixelInstrument kind="coin"/><div><small>{t('hud.313')}</small><strong ref={capitalEl}>${capital}</strong><span>+${quantity(effectiveDisplayMps,settings.language)}/s</span></div></div>
              </section>
              {rank>=2&&<section className="reboot-field" aria-label={t('hud.314')}>
                <div className="reboot-dial" data-danger={stats.riverHealthPct<25}><PixelInstrument kind="river"/><div><small>{t('hud.315')}</small><strong>{riverLabel(stats.riverHealthPct)}</strong><div className="reboot-segments">{Array.from({length:10},(_,i)=><i key={i} data-lit={stats.riverHealthPct>i*10}/>)}</div><span>{waterStatusLabel}</span></div></div>
                <div className="reboot-dial" data-danger={opinionRounded<0}><PixelInstrument kind={opinionRounded<0?'angry':'happy'}/><div><small>VILLA CUENCA</small><strong>{opinionRounded>0?'+':''}{opinionRounded}</strong><div className="reboot-social"><i style={{left:Math.max(0,Math.min(100,(opinionRounded+100)/2))+'%'}}/></div><span>{opinionStatusLabel} · {netOpinion>=0?'+':''}{quantity(netOpinion||0,settings.language)}/s</span></div></div>
              </section>}
            </div>
            {/* Center: 5 Compact Live Metrics */}
            <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-[820px] grid grid-cols-2 sm:grid-cols-5 gap-1.5 min-w-0 reboot-original-metrics">
              <div className="hud-card-bg border px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>{t('hud.318')}</span>
                  <Droplets className="w-3.5 h-3.5 text-[#22d3ee] shrink-0" />
                </div>
                <div className="font-pixel-title text-[10px] sm:text-[11px] text-[#73eff7] mt-1 tabular-nums truncate">
                  {formatNum(gameState.liters)} L
                </div>
                <div className="text-xs text-[#7b8fa8] tabular-nums leading-none mt-0.5 truncate">
                  +{formatNum(displayedPassiveRate)} L/s
                </div>
              </div>

              <div className="hud-card-bg border px-2.5 py-1 min-w-0">
                <div className="text-xs text-[#9fb0c7] leading-none">Tokens ($)</div>
                <div className="font-pixel-title text-[10px] sm:text-[11px] text-[#34d399] mt-1 tabular-nums truncate">
                  ${formatNum(gameState.money)}
                </div>
                <div className="text-xs text-[#7b8fa8] tabular-nums leading-none mt-0.5 truncate">
                  +${effectiveDisplayMps.toFixed(1)}/s
                </div>
              </div>

              <div className="hud-card-bg border px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>{t('hud.322')}</span>
                  <Flame
                    className={`w-3.5 h-3.5 shrink-0 ${
                      gameState.heat >= 80 ? 'text-[#ef4444]' : 'text-[#f59e0b]'
                    }`}
                  />
                </div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    gameState.overheated
                      ? 'text-[#ef4444]'
                      : gameState.heat >= 75
                      ? 'text-[#f59e0b]'
                      : 'text-[#a7f070]'
                  }`}
                >
                  {Math.round(gameState.heat)}%
                </div>
                <div className="text-xs text-[#9fb0c7] leading-none mt-0.5 truncate">
                  {heatStatusLabel}
                </div>
              </div>

              <div className="hud-card-bg border px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>{t('hud.324')}</span>
                  {weatherKind === 'rain' ? (
                    <CloudRain className="w-3.5 h-3.5 text-[#73eff7] shrink-0" />
                  ) : weatherKind === 'cloudy' ? (
                    <Cloud className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
                  ) : dayPhase === 'night' || dayPhase === 'dusk' ? (
                    <Moon className="w-3.5 h-3.5 text-[#a5b4fc] shrink-0" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-[#fcd34d] shrink-0" />
                  )}
                </div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    weatherKind === 'rain'
                      ? 'text-[#73eff7]'
                      : stats.riverHealthPct < 25
                      ? 'text-[#f59e0b]'
                      : 'text-[#22d3ee]'
                  }`}
                >
                  {riverLabel(stats.riverHealthPct)}
                </div>
                <div
                  className={`text-xs leading-none mt-0.5 truncate ${
                    weatherKind === 'rain' ? 'text-[#73eff7]' : 'text-[#7b8fa8]'
                  }`}
                >
                  {waterStatusLabel}
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 hud-card-bg border px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>{t('hud.325')}</span>
                  <Users
                    className={`w-3.5 h-3.5 shrink-0 ${
                      opinionRounded < 0 ? 'text-[#ef4444]' : 'text-[#34d399]'
                    }`}
                  />
                </div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    opinionRounded < -35
                      ? 'text-[#ef4444]'
                      : opinionRounded < 0
                      ? 'text-[#f59e0b]'
                      : opinionRounded < 30
                      ? 'text-[#fcd34d]'
                      : 'text-[#34d399]'
                  }`}
                >
                  {opinionRounded > 0 ? `+${opinionRounded}` : opinionRounded}
                </div>
                <div
                  className={`text-xs leading-none mt-0.5 truncate tabular-nums ${
                    attackingCount > 0 || opinionRounded < 0 ? 'text-[#fca5a5]' : 'text-[#7b8fa8]'
                  }`}
                >
                  {opinionStatusLabel} ({stats.netOpinionPerSec >= 0 ? '+' : ''}
                  {stats.netOpinionPerSec.toFixed(1)}/s)
                </div>
              </div>
            </div>

            {/* Right: Utility Buttons */}
            <div style={rank<3?{display:"none"}:undefined} className="order-2 lg:order-3 flex items-center gap-1.5 shrink-0">
              {import.meta.env?.MODE!=='demo'&&<a
                href={import.meta.env.BASE_URL + 'datacenter_h2o.html'}
                download="datacenter_h2o.html"
                aria-disabled={tourActive}
                onClick={(e) => {
                  if (tourActive || pacoTourRuntimeRef.current.active) e.preventDefault();
                }}
                title={t('hud.327')}
                className={`pixel-btn bg-[#162332] text-[#73eff7] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0 ${tourActive ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{t('hud.328')}</span>
                <span className="xl:hidden">HTML</span>
              </a>}

              <button
                type="button"
                disabled={tourActive}
                onClick={() => {
                  if (tourActive || pacoTourRuntimeRef.current.active) return;
                  handleToggleMute();
                }}
                className={`pixel-btn bg-[#1f2937] text-[#e6edf3] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0 ${tourActive ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
                aria-label={settings.muted ? t('hud.330') : t('hud.331')}
              >
                {settings.muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#f87171] shrink-0" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
                )}
                <span>{settings.muted ? 'OFF' : 'ON'}</span>
              </button>

              <button
                type="button"
                disabled={tourActive}
                onClick={() => {
                  if (tourActive || pacoTourRuntimeRef.current.active) return;
                  setShowResetModal(true);
                }}
                className={`pixel-btn bg-[#3b1d24] text-[#fca5a5] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0 ${tourActive ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('hud.334')}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Top-Left TO-DO Dropdown Button + Floating Alerts, Save Notice & Prestige Banner */}
        <div
          style={{
            top: rank<2?'10px':`${alertsTopPx}px`,
            left: rank<2?'10px':`${alertsLeftPx}px`,
            right: `${alertsRightPx}px`,
          }}
          className="pointer-events-none fixed z-20 flex flex-col items-start gap-1.5 max-w-[600px]"
        >
          <div className="pointer-events-none flex flex-col items-start">
            <button
              type="button"
              style={early?{display:'none'}:undefined}
              disabled={tourActive}
              aria-expanded={todoOpen}
              onClick={handleToggleTodoDropdown}
              className={`pointer-events-auto pixel-btn px-2 py-0.5 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                todoAllDone
                  ? 'bg-[#14532d] text-[#bbf7d0]'
                  : 'bg-[#78350f] text-[#fef3c7]'
              } ${tourActive ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
              title={t('hud.338')}
            >
              <ClipboardList className="w-3 h-3 shrink-0" />
              <span className="font-bold tracking-wide">{t('hud.339')}</span><span className="reboot-journal">{t('hud.340')}</span>
              <span className="inline-flex items-center gap-0.5 px-1 py-0 bg-[#090c10]/45 border border-[#090c10]/70 text-[11px] tabular-nums">
                {todoAllDone && <Check className="w-2.5 h-2.5 text-[#4ade80]" />}
                {gameState.course?t('hud.341')+gameState.course.level+'/10':todoDoneCount+'/3'}
              </span>
              {todoOpen ? (
                <ChevronUp className="w-3 h-3 shrink-0" />
              ) : (
                <ChevronDown className="w-3 h-3 shrink-0" />
              )}
            </button>

            {(early||todoOpen) && !tourActive && (
              <div className="pt-2.5 pl-2.5 pr-2 pb-1">
                {gameState.course?<Journal state={gameState} settings={settings} onLucas={walkToLucas}/>:<CrayonTodoList language={settings.language} progress={gameState.mission} variant="hud"
                  firstPlotHint={gameState.plots.plot_1.built ? t('hud.342')
                    : getPlotNatureRemaining('plot_1', gameState).length
                    ? t('hud.343')
                    : t('hud.344')} />}
              </div>
            )}
          </div>

            {(saveFailed || (!early && saveNotice)) && (
              <div className="pointer-events-none hud-glass border-[#34d399]/60 bg-[#0d241c]/88 px-3 py-1.5 text-base text-[#a7f070]">
                {saveFailed?t('save.failed'):saveNotice}
              </div>
            )}

            {canPrestige && (
              <div className="pointer-events-auto hud-glass border-[#73eff7]/75 bg-[#0b2332]/90 px-3 py-1.5 flex items-center justify-between gap-2 text-base">
                <div className="flex items-center gap-2 text-[#73eff7] min-w-0">
                  <Rocket className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {gameState.course?t('hud.345'):t('hud.346')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setHubContext({ mode: 'corporate' })}
                  className="pixel-btn bg-[#0891b2] hover:bg-[#06b6d4] text-white px-2.5 py-0.5 text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {gameState.course?t('hud.347'):t('hud.348')+(gameState.prestigeCount+2)+'.0'}
                </button>
              </div>
            )}

            {!early && hasAlert && (
              <div className="pointer-events-auto hud-glass border-[#ef4444]/60 bg-[#281118]/85 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#fca5a5] min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#ef4444]" />
                  <span className="leading-tight">
                    {attackingCount > 0
                      ? t('hud.349', {v0:attackingCount,v1:Math.round((1 - attackPenaltyMult) * 100)})
                      : opinionRounded < 0
                      ? t('hud.350')
                      : t('hud.351', {v0:Math.round(stats.envPenaltyPct)})}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {rank>=2 && (opinionRounded < 0 || attackingCount > 0) && (
                    <button
                      type="button"
                      onClick={handlePrCampaign}
                      disabled={prCooldown > 0 || gameState.money < stats.prCampaignCost}
                      className="pixel-btn bg-[#7c2d12] hover:bg-[#9a3412] text-[#fde68a] px-2 py-0.5 text-sm whitespace-nowrap cursor-pointer"
                    >
                      {prCooldown > 0
                        ? `PR ${cooldownLabel(prCooldown)}`
                        : `PR +${stats.prCampaignBoost} ($${formatNum(stats.prCampaignCost)})`}
                    </button>
                  )}
                  <span className="text-sm text-[#fcd34d] tabular-nums whitespace-nowrap">
                    {t('hud.354')} {Math.round(gameState.tankWater)}%
                  </span>
                </div>
              </div>
            )}

          </div>

        {/* 2. MINIMAL BOTTOM-LEFT HUD (Text only, no background) + Late-Game Fast Nav */}
        <div
          ref={bottomDockRef}
          style={{
            display:early&&!gameState.mission.step3PacoTour&&!gameState.onda?.equipped?'none':undefined,
            bottom: `${bottomDockBottomPx}px`,
            left: besideMap ? minimapSizePx.w+24 : 12,
            maxWidth: `${bottomDockMaxW}px`,
          }}
          className="pointer-events-none fixed z-20 flex flex-col items-start gap-1 ground-status-hud"
        >
          {(!early||gameState.mission.step3PacoTour)&&<>


          <div className="reboot-equipment" aria-label={t('hud.357')}>
            <div className="reboot-equipment-title">{t('hud.358')} <span>{t('hud.359')}</span></div>
            <div className="reboot-equipment-row">
              {!early&&<div className="reboot-carry"><PixelInstrument kind={hLvl===1?'hands':hLvl<=3?'bucket':'cart'}/><div><small>{manualToolShort.toUpperCase()}</small><strong>{quantity(gameState.carriedWater,settings.language)} / {quantity(stats.carryCapacity,settings.language)} L</strong><div className="reboot-carry-meter"><i style={{width:carryPct+'%'}}/></div></div></div>}
              {([{id:'scythe',kind:'machete',label:t('hud.360')},{id:'pickaxe',kind:'pick',label:t('hud.361')},{id:'axe',kind:'axe',label:t('hud.362')}] as const).filter(tool=>!gameState.course||(tool.id==='scythe'?gameState.mission.step3PacoTour:limits(gameState.course.level).global[tool.id]>0)).map(tool=><div className="reboot-tool" key={tool.id} data-owned={(gameState.upgrades[tool.id]||0)>0} title={tool.label+((gameState.upgrades[tool.id]||0)>0?t('hud.363')+gameState.upgrades[tool.id]:t('hud.364'))}><PixelInstrument kind={tool.kind}/><small>{tool.label}</small><b>{(gameState.upgrades[tool.id]||0)>0?(settings.language==='en'?'L':'N')+gameState.upgrades[tool.id]:'—'}</b></div>)}
            </div>
          </div>
          <div
            className="font-pixel-title text-xs sm:text-sm leading-snug tabular-nums reboot-old-carry"
            style={{
              color: carryPct >= 99 ? '#a7f070' : '#73eff7',
              textShadow: '0 2px 0 #05080d, 0 0 6px rgba(0, 0, 0, 0.95)',
            }}
          >
            {t('hud.365')}{manualToolShort}): {quantity(gameState.carriedWater,settings.language)} / {quantity(stats.carryCapacity,settings.language)} L
          </div>

          <button type="button" hidden={early} disabled={!noticeId||tourActive}
            onClick={()=>{if(noticeId&&!tourActive)walkToPlotId(noticeId)}}
            title={noticeId?t('hud.366')+getPlotShortName(noticeId)+' · '+(noticeCondition==='hot'?t('hud.367'):noticeCondition==='dry'?t('hud.368'):t('hud.369')):t('hud.370')}
            className="pointer-events-auto text-left text-xs leading-tight font-medium tabular-nums disabled:cursor-default enabled:cursor-pointer enabled:hover:underline"
            style={conceptualHudEnabled?{color:!noticeId?'#41382a':serverAlertColor==='#fca5a5'?'#982d20':serverAlertColor==='#fcd34d'?'#784012':'#235d43'}:{color:serverAlertColor,textShadow:'0 2px 0 #05080d'}}>
            {serverAlertText}
          </button>

          {rank>=3 && !tourActive && settings.showMapHints && bulletinPhase === 'visible' && !isWideBulletin && (
            <div className="mt-1 w-full">
              <NewsBulletinBar language={settings.language}
                bulletin={activeBulletin}
                cycleKey={bulletinCycleKey}
                remainingMs={bulletinRemainingMs}
                totalDurationMs={BULLETIN_VISIBLE_MS}
                fadeOutMs={BULLETIN_FADE_MS}
                compact
                onNext={showNextBulletin}
              />
            </div>
          )}
          </>}
          {!gameState.course?.finished&&gameState.onda?.equipped&&<Deck player={gameState.onda} settings={settings} act={handleOnda} onVolume={musicVolume=>updateSettings({musicVolume})}/>}
        </div>

        {/* 3. BOTTOM-RIGHT ANIMATED SATIRICAL & FARÁNDULA NEWS BULLETIN (Wide viewports) */}
        {rank>=3 && !tourActive && settings.showMapHints && bulletinPhase === 'visible' && isWideBulletin && (
          <div
            ref={bulletinDockRef}
            style={{
              bottom: '12px',
              right: `${bulletinRightPx}px`,
              maxWidth: `${bulletinMaxW}px`,
            }}
            className="pointer-events-none fixed z-20"
          >
            <NewsBulletinBar language={settings.language}
              bulletin={activeBulletin}
              cycleKey={bulletinCycleKey}
              remainingMs={bulletinRemainingMs}
              totalDurationMs={BULLETIN_VISIBLE_MS}
              fadeOutMs={BULLETIN_FADE_MS}
              onNext={showNextBulletin}
            />
          </div>
        )}
      </div>
      )}

      {visit!==null&&visitIndex<10&&<Phone key={'visit'+visitIndex+visit} language={settings.language}
        speaker={visit===0?visitors[visitIndex]:'hero'} site={'Villa Cuenca · '+(90-visitIndex*10)+'%'}
        mood={(gameState.weather.kind==='rain'?rainyVisitMoods:visitMoods)[visitIndex][visit]}
        text={exchange(settings.language,visitIndex,gameState.weather.kind==='rain')[visit]} close={endVisit}
        advance={()=>visit===0?setVisit(1):endVisit()} label={t('arrival.next')}/>}
      {call&&<Phone mood={callMood(call,page)} key={call+page} silent={page>0} speaker={page===1?'hero':isSolis(call)?'solis':'lucas'} language={settings.language}
        text={page===1?t('story.order'):page===2?'O_O':call==='escape'&&gameState.riverWaterPct<19.5?t('story.late'):t(`phone.${call}`)} close={dismissCall}
        advance={call==='escape'&&page<2?()=>setPage(page+1):dismissCall}/>}
      {contract&&job&&<Phone mood={firstJob?firstJobMoods[contract.page]:'neutral'} key={job.id+contract.page} language={settings.language} site={job.shortLabel}
        speaker={firstJob&&contract.page%2===0?'hero':'lucas'} text={lines[contract.page]}
        close={()=>setContract(null)} disabled={contract.page===lines.length-1&&gameState.money<job.buildCost}
        advance={()=>contract.page<lines.length-1?setContract({...contract,page:contract.page+1}):handleBuildPlot(job.id)}
        label={contract.page<lines.length-1?t('arrival.next'):gameState.money<job.buildCost?t('arrival.short',{cost:Math.ceil(job.buildCost-gameState.money)}):firstJob?t('arrival.yes'):t('arrival.pay',{site:job.shortLabel,cost:job.buildCost})}/>}
      {/* Contextual Orbital Pixel-Art Upgrade Hub (opened by clicking plots, operator, river or tienda) */}
      {screen === 'PLAYING' && !tourActive && hubContext && (
        <UpgradeHubModal
          context={hubContext}
          gameState={gameState}
          stats={stats}
          prCooldown={corporateRemaining(gameState,'campaign')}
          onChangeContext={setHubContext}
          onClose={() => setHubContext(null)}
          onOnda={handleOnda}
          onBuyUpgrade={handleBuyUpgrade}
          language={settings.language}
          onBuildPlot={handleBuildPlot}
          onUpgradePlot={handleUpgradePlot}
          onPrCampaign={handlePrCampaign}
          onPrestige={handlePrestige}
          onWalkToPlot={walkToPlotId}
          onWalkToStation={(stationId) => walkToStationId(stationId)}
        />
      )}

      {/* Satirical Main Menu Screen */}
      {screen === 'MAIN_MENU' && (
        <MainMenuOverlay
          language={settings.language}
          savedSummary={savedSummary}
          muted={settings.muted}
          onContinue={handleContinueGame}
          onRequestNewGame={handleRequestNewGame}
          onOpenOptions={() => {
            setFullscreenError(null);
            setShowOptionsModal(true);
          }}
          onExitGame={handleExitGame}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Satirical Comic Origin Intro on New Game */}
      {screen === 'INTRO_COMIC' && (
        <IntroComicModal onComplete={handleCompleteIntroComic} onSkip={handleEnterMainMapFromTown} language={settings.language} />
      )}

      {/* Temporary Bus Arrival & Left-Walking Town Entrance Scene (One-way) */}
      {screen === 'TOWN_ENTRANCE' && (
        <TownEntranceScene language={settings.language} onEnterMainMap={handleEnterMainMapFromTown} alreadyArrived={pilotArrival} />
      )}

      {screen === 'PLAYING' && pilotArrival && (
        <div aria-hidden="true" className="arrival-map-fade pointer-events-none fixed inset-0 z-40" onAnimationEnd={() => setPilotArrival(false)} />
      )}

      {/* Satirical Exit / Disconnected Screen */}
      {screen === 'EXITED' && (
        <ExitScreenOverlay language={settings.language} onReturnToMenu={handleReturnToMenu} />
      )}

      {/* Options Modal */}
      {showOptionsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="options-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowOptionsModal(false);
          }}
        >
          <div className="modal-glass max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#243346] bg-[#0a1019]/90">
              <div className="flex items-center gap-2 min-w-0">
                <Settings className="w-4 h-4 text-[#73eff7] shrink-0" />
                <h3
                  id="options-dialog-title"
                  className="font-pixel-title text-xs sm:text-sm text-[#73eff7] truncate"
                >
                  {t(screen === 'PLAYING' ? 'options.paused' : 'options.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOptionsModal(false)}
                title={t('settings.383')}
                aria-label={t('options.close')}
                className="pixel-btn bg-[#1f2937] text-[#e6edf3] px-2.5 py-1 text-base flex items-center gap-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Esc</span>
              </button>
            </div>

            {/* Section Tabs */}
            <div className="shrink-0 grid grid-cols-3 gap-1.5 p-2 bg-[#080c12]/90 border-b border-[#243346]">
              <button
                type="button"
                onClick={() => setOptionsTab('audio')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'audio'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{t('options.audio')}</span>
              </button>
              <button
                type="button"
                onClick={() => setOptionsTab('display')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'display'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Monitor className="w-4 h-4 shrink-0" />
                <span>{t('options.display')}</span>
              </button>
              <button
                type="button"
                onClick={() => setOptionsTab('hud')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'hud'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Sliders className="w-4 h-4 shrink-0" />
                <span>{t('options.hud')}</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-4 flex flex-col gap-4">
              {optionsTab === 'audio' && (
                <>
                  {/* Global Mute Switch */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-pixel-title text-[10px] text-[#f4f4f4]">
                        {t('settings.385')} </div>
                      <p className="text-base text-[#9fb0c7] mt-0.5 leading-tight">
                        {t('settings.386')} </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={`pixel-btn px-3 py-1.5 text-base flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        settings.muted ? 'bg-[#7f1d1d] text-[#fecaca]' : 'bg-[#15803d] text-white'
                      }`}
                    >
                      {settings.muted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                      <span>{settings.muted ? t('settings.387') : t('settings.388')}</span>
                    </button>
                  </div>

                  {/* Sliders */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3.5">
                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-master-vol" className="text-[#e6edf3]">
                          {t('settings.389')} </label>
                        <span className="font-pixel-title text-[10px] text-[#73eff7] tabular-nums">
                          {settings.masterVolume}%
                        </span>
                      </div>
                      <input
                        id="opt-master-vol"
                        type="range"
                        min={0}
                        max={100}
                        value={settings.masterVolume}
                        onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-sfx-vol" className="text-[#e6edf3]">
                          {t('settings.390')} </label>
                        <span className="font-pixel-title text-[10px] text-[#34d399] tabular-nums">
                          {settings.sfxVolume}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          id="opt-sfx-vol"
                          type="range"
                          min={0}
                          max={100}
                          value={settings.sfxVolume}
                          onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
                          className="pixel-range flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            retroAudio.unlockOnGesture();
                            retroAudio.playTestBeep();
                          }}
                          className="pixel-btn bg-[#1e293b] text-[#73eff7] px-2.5 py-1 text-sm whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t('settings.391')} </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-amb-vol" className="text-[#e6edf3]">
                          {translator(settings.language)('options.ambient')}
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#fcd34d] tabular-nums">
                          {settings.ambientVolume}%
                        </span>
                      </div>
                      <input
                        id="opt-amb-vol"
                        type="range"
                        min={0}
                        max={100}
                        value={settings.ambientVolume}
                        onChange={(e) => updateSettings({ ambientVolume: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                      <p className="text-sm text-[#9fb0c7] mt-1 leading-tight">
                        {t('settings.392')} </p>
                    </div>
                  </div>
                </>
              )}

              {optionsTab === 'display' && (
                <>
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-2">
                    <label htmlFor="opt-fps" className="font-pixel-title text-[10px] text-[#f4f4f4]">{t('options.fps')}</label>
                    <select id="opt-fps" value={settings.frameLimit} onChange={e=>updateSettings({frameLimit:e.target.value==='30'?30:60})}
                      className="border border-[#253244] bg-[#090f17] text-[#e6edf3] px-3 py-2">
                      <option value={30}>{t('options.fps.value',{fps:30})}</option>
                      <option value={60}>{t('options.fps.value',{fps:60})}</option>
                    </select>
                    <p className="text-sm text-[#9fb0c7]">{t('options.fps.description')}</p>
                    <label htmlFor="opt-language" className="font-pixel-title text-[10px] text-[#f4f4f4]">{t('options.language')}</label>
                    <select id="opt-language" value={settings.language} onChange={e=>updateSettings({language:e.target.value==='en'?'en':'es'})}
                      className="border border-[#253244] bg-[#090f17] text-[#e6edf3] px-3 py-2">
                      <option value="es">{t('options.language.es')}</option>
                      <option value="en">{t('options.language.en')}</option>
                    </select>
                    <p className="text-sm text-[#9fb0c7]">{t('options.language.note')}</p>
                  </div>
                  {/* Auto-Detected Device Recommendation */}
                  <div className="border border-[#22d3ee]/55 bg-[#0d1f2d]/85 p-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="font-pixel-title text-[10px] text-[#73eff7]">
                          {t('settings.393')} </div>
                        <p className="text-base text-[#cbd5e1] mt-1 leading-tight">
                          {t('settings.394')} <strong className="text-white">{recommendedDevice.deviceLabel}</strong> {t('settings.395')} {recommendedDevice.viewportW}×{recommendedDevice.viewportH} {t('settings.396')} {recommendedDevice.dpr}x
                        </p>
                        <p className="text-sm text-[#34d399] mt-0.5 tabular-nums">
                          {t('settings.397')} {recommendedDevice.preset.label} ({recommendedDevice.preset.tag})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ resolutionPreset: 'recommended' })}
                        className={`pixel-btn px-3 py-1.5 text-sm whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.resolutionPreset === 'recommended'
                            ? 'bg-[#0891b2] text-white'
                            : 'bg-[#1e293b] text-[#73eff7]'
                        }`}
                      >
                        {settings.resolutionPreset === 'recommended' ? t('settings.398') : t('settings.399')}
                      </button>
                    </div>
                  </div>

                  {/* 6 Selectable Resolution Options */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-pixel-title text-[10px] text-[#f4f4f4]">
                        {t('settings.400')} </span>
                      <span className="text-sm text-[#9fb0c7] tabular-nums">
                        {t('settings.401')} {canvasDiag.backingW}×{canvasDiag.backingH} ({canvasDiag.scale}x)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {RESOLUTION_PRESETS.map((res) => {
                        const selected = settings.resolutionPreset === res.id;
                        const isRec = recommendedDevice.preset.id === res.id;
                        return (
                          <button
                            key={res.id}
                            type="button"
                            onClick={() => updateSettings({ resolutionPreset: res.id })}
                            className={`border p-2 text-left cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#22d3ee] bg-[#10293a] text-white'
                                : 'border-[#253244] bg-[#090f17] text-[#cbd5e1] hover:border-[#475569]'
                            }`}
                          >
                            <div className="font-pixel-title text-[10px] tabular-nums">
                              {res.label}
                            </div>
                            <div className="text-sm text-[#9fb0c7] mt-0.5 flex items-center justify-between gap-1">
                              <span>{res.tag}</span>
                              {isRec && <span className="text-[#34d399]">{t('settings.402')}</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Resize / Scaling Mode & Actions */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3">
                    <div className="font-pixel-title text-[10px] text-[#f4f4f4]">
                      {t('settings.403')} </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'auto',
                            title: t('settings.404'),
                            desc: visualPolish ? t('settings.405') : t('settings.406'),
                          },
                          {
                            id: 'pixel_crisp',
                            title: t('settings.407'),
                            desc: t('settings.408'),
                          },
                          {
                            id: 'wide_view',
                            title: t('settings.409'),
                            desc: t('settings.410'),
                          },
                        ] as Array<{ id: ScaleMode; title: string; desc: string }>
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => updateSettings({ scaleMode: mode.id })}
                          className={`border p-2 text-left cursor-pointer ${
                            settings.scaleMode === mode.id
                              ? 'border-[#34d399] bg-[#0f241d] text-white'
                              : 'border-[#253244] bg-[#090f17] text-[#cbd5e1] hover:border-[#475569]'
                          }`}
                        >
                          <div className="font-pixel-title text-[9px]">{mode.title}</div>
                          <div className="text-sm text-[#9fb0c7] mt-1 leading-tight">
                            {mode.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleForceResize}
                        className="pixel-btn bg-[#0e7490] text-white px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" />
                        <span>{t('settings.411')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleFullscreen()}
                        className="pixel-btn bg-[#1e293b] text-[#73eff7] px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
                      >
                        {isFullscreen ? (
                          <Minimize2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <Maximize2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>{isFullscreen ? t('settings.412') : t('settings.413')}</span>
                      </button>
                    </div>

                    {resizeNotice && (
                      <div className="text-sm text-[#34d399]">{resizeNotice}</div>
                    )}
                    {fullscreenError && (
                      <div className="text-sm text-[#fca5a5]">{fullscreenError}</div>
                    )}
                  </div>
                </>
              )}

              {optionsTab === 'hud' && (
                <>
                  {/* Minimap Position Selector */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <MapIcon className="w-4 h-4 text-[#73eff7] shrink-0" />
                      <span className="font-pixel-title text-[10px] text-[#f4f4f4]">
                        {t('settings.414')} </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {(
                        [
                          { id: 'top_right', label: t('settings.415') },
                          { id: 'top_left', label: t('settings.416') },
                          { id: 'bottom_right', label: t('settings.417') },
                          { id: 'bottom_left', label: t('settings.418') },
                          { id: 'hidden', label: t('settings.419') },
                        ] as Array<{ id: MinimapPosition; label: string }>
                      ).map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => updateSettings({ minimapPosition: pos.id })}
                          className={`border px-2 py-1.5 text-sm sm:text-base cursor-pointer whitespace-nowrap ${
                            settings.minimapPosition === pos.id
                              ? 'border-[#22d3ee] bg-[#10293a] text-[#73eff7]'
                              : 'border-[#253244] bg-[#090f17] text-[#9fb0c7] hover:text-white'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-[#9fb0c7] leading-tight">
                      {t('settings.420')} </p>
                  </div>

                  {/* HUD Opacity & Blur */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3.5">
                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-hud-opacity" className="text-[#e6edf3]">
                          {t('settings.421')} </label>
                        <span className="font-pixel-title text-[10px] text-[#73eff7] tabular-nums">
                          {settings.hudOpacity}%
                        </span>
                      </div>
                      <input
                        id="opt-hud-opacity"
                        type="range"
                        min={0}
                        max={100}
                        value={settings.hudOpacity}
                        onChange={(e) => updateSettings({ hudOpacity: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-hud-blur" className="text-[#e6edf3]">
                          {t('settings.422')} </label>
                        <span className="font-pixel-title text-[10px] text-[#22d3ee] tabular-nums">
                          {settings.hudBlur} px
                        </span>
                      </div>
                      <input
                        id="opt-hud-blur"
                        type="range"
                        min={0}
                        max={20}
                        value={settings.hudBlur}
                        onChange={(e) => updateSettings({ hudBlur: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="text-base text-[#e6edf3] mb-1.5">{t('settings.423')}</div>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'standard', label: t('settings.424') },
                            { id: 'compact', label: t('settings.425') },
                            { id: 'high_contrast', label: t('settings.426') },
                          ] as Array<{ id: HudStyle; label: string }>
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => updateSettings({ hudStyle: st.id })}
                            className={`border px-2.5 py-1.5 text-base cursor-pointer ${
                              settings.hudStyle === st.id
                                ? 'border-[#22d3ee] bg-[#10293a] text-white'
                                : 'border-[#253244] bg-[#090f17] text-[#9fb0c7] hover:text-white'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Map Visibility Toggles */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <Eye className="w-4 h-4 text-[#73eff7] shrink-0 mt-1" />
                        <div>
                          <div className="text-base text-[#f4f4f4] leading-tight">
                            {t('settings.427')} </div>
                          <div className="text-sm text-[#9fb0c7] leading-tight">
                            {t('settings.428')} </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showMapLabels: !settings.showMapLabels })}
                        className={`pixel-btn px-3 py-1 text-sm shrink-0 cursor-pointer ${
                          settings.showMapLabels ? 'bg-[#15803d] text-white' : 'bg-[#1e293b] text-[#94a3b8]'
                        }`}
                      >
                        {settings.showMapLabels ? t('settings.429') : t('settings.430')}
                      </button>
                    </div>

                    <div className="border-t border-[#1e293b] pt-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <Footprints className="w-4 h-4 text-[#fcd34d] shrink-0 mt-1" />
                        <div>
                          <div className="text-base text-[#f4f4f4] leading-tight">
                            {t('settings.431')} </div>
                          <div className="text-sm text-[#9fb0c7] leading-tight">
                            {t('settings.432')} </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showMapHints: !settings.showMapHints })}
                        className={`pixel-btn px-3 py-1 text-sm shrink-0 cursor-pointer ${
                          settings.showMapHints ? 'bg-[#15803d] text-white' : 'bg-[#1e293b] text-[#94a3b8]'
                        }`}
                      >
                        {settings.showMapHints ? t('settings.433') : t('settings.434')}
                      </button>
                    </div>
                  </div>
                </>
              )}
              {/* DEV: dentro del área con scroll. Vite elimina esta sección en producción. */}
              {import.meta.env.DEV && screen === 'PLAYING' && (
                <section className="shrink-0 border border-[#243346] bg-[#0b131e] p-3 flex flex-col gap-3">
                  <div className="font-pixel-title text-[10px] text-[#fcd34d]">DEV · H2O.AI</div>
                  <p className="text-xs text-[#9fb0c7]">Recursos, herramientas, clima y río modifican la partida real y se guardan. Los interruptores son temporales.</p>
                  <div className="text-sm text-[#e6edf3]">Nivel del río</div>
                  <div className="flex flex-wrap gap-2">
                    {[100,75,50,25,10,0].map(level=>(
                      <button key={level} type="button" className="pixel-btn bg-[#162332] text-[#73eff7] px-3 py-1 text-sm cursor-pointer"
                        onClick={()=>applyDev(cur=>({...cur,riverWaterPct:level}),true)}>
                        {level===0?'Vaciar (0%)':level+'%'}
                      </button>
                    ))}
                  </div>
                  <div className="text-sm text-[#e6edf3]">Recursos</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="pixel-btn bg-[#162332] text-[#a7f070] px-3 py-1 text-sm cursor-pointer" onClick={()=>applyDev(cur=>({...cur,money:cur.money+1000}))}>+$1.000</button>
                    <button type="button" className="pixel-btn bg-[#162332] text-[#73eff7] px-3 py-1 text-sm cursor-pointer" onClick={()=>applyDev(cur=>({...cur,liters:cur.liters+1000,totalLitersAllTime:cur.totalLitersAllTime+1000}))}>+1.000 L</button>
                    <button type="button" className="pixel-btn bg-[#162332] text-[#73eff7] px-3 py-1 text-sm cursor-pointer" onClick={()=>applyDev(cur=>({...cur,carriedWater:computeDerivedStats(cur).carryCapacity}))}>Carga máxima</button>
                  </div>
                  <div className="text-sm text-[#e6edf3]">Herramientas</div>
                  <div className="flex flex-wrap gap-2">
                    {([{id:'scythe',label:'Machete'},{id:'pickaxe',label:'Pico'},{id:'axe',label:'Hacha'}] as const).map(tool=>(
                      <button key={tool.id} type="button" className="pixel-btn bg-[#162332] text-[#a7f070] px-3 py-1 text-sm cursor-pointer"
                        onClick={()=>applyDev(cur=>({...cur,upgrades:{...cur.upgrades,[tool.id]:Math.max(3,cur.upgrades[tool.id]||0)}}))}>
                        {tool.label} Nv. 3
                      </button>
                    ))}
                    <button type="button" className="pixel-btn bg-[#162332] text-[#a7f070] px-3 py-1 text-sm cursor-pointer"
                      onClick={()=>applyDev(cur=>({...cur,upgrades:{...cur.upgrades,scythe:Math.max(3,cur.upgrades.scythe||0),pickaxe:Math.max(3,cur.upgrades.pickaxe||0),axe:Math.max(3,cur.upgrades.axe||0)}}))}>Todas Nv. 3</button>
                  </div>
                  <div className="text-sm text-[#e6edf3]">Clima y ambiente</div>
                  <div className="flex flex-wrap gap-2">
                    {([{label:'Día',time:.42},{label:'Noche',time:.92}] as const).map(item=>(
                      <button key={item.label} type="button" className="pixel-btn bg-[#162332] text-[#fcd34d] px-3 py-1 text-sm cursor-pointer" onClick={()=>applyDev(cur=>({...cur,dayTime:item.time}),true)}>{item.label}</button>
                    ))}
                    {([{label:'Sol',kind:'clear'},{label:'Nublado',kind:'cloudy'},{label:'Lluvia',kind:'rain'}] as const).map(item=>(
                      <button key={item.kind} type="button" className="pixel-btn bg-[#162332] text-[#73eff7] px-3 py-1 text-sm cursor-pointer"
                        onClick={()=>applyDev(cur=>({...cur,weather:{kind:item.kind,timer:WEATHER_PHASE_DURATION_SEC,duration:WEATHER_PHASE_DURATION_SEC}}),true)}>{item.label}</button>
                    ))}
                  </div>
                  <div className="text-sm text-[#e6edf3]">Diagnóstico y pruebas</div>
                  <div className="flex flex-col gap-2">
                    {([{key:'freezeRiver',label:'Congelar nivel del río'},{key:'noProtests',label:'Desactivar manifestantes'},{key:'fps',label:'Mostrar FPS'},{key:'collisions',label:'Mostrar colisiones y hierba'}] as const).map(item=>(
                      <label key={item.key} className="flex items-center gap-2 text-sm text-[#e6edf3] cursor-pointer">
                        <input type="checkbox" checked={devControls[item.key]} onChange={()=>changeDev(item.key)}/>
                        {item.label}
                      </label>
                    ))}
                    <button type="button" className="pixel-btn self-start bg-[#162332] text-[#a7f070] px-3 py-1 text-sm cursor-pointer"
                      onClick={()=>applyDev(cur=>({...cur,removedObstacles:cur.removedObstacles.filter(id=>WORLD_OBSTACLE_MAP[id]?.kind!=='tall_grass')}),true)}>Restaurar hierba podada</button>
                  </div>
                </section>
              )}
            </div>

            {/* Modal Footer */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#243346] bg-[#0a1019]/90">
              <button
                type="button"
                onClick={handleResetSettings}
                className="pixel-btn bg-[#273244] text-[#fcd34d] px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{t('options.defaults')}</span>
              </button>
              <div className="flex items-center gap-2">
                {screen === 'PLAYING' && (
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.playUiClick();
                      handleReturnToMenu();
                    }}
                    className="pixel-btn bg-[#162332] text-[#e6edf3] px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
                  >
                    <Home className="w-4 h-4 text-[#fcd34d] shrink-0" />
                    <span>{t('settings.463')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowOptionsModal(false)}
                  className="pixel-btn bg-[#0e7490] text-white px-4 py-1.5 text-base cursor-pointer"
                >
                  {t('settings.464')} </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="modal-glass max-w-md w-full p-5">
            <h3 id="reset-dialog-title" className="font-pixel-title text-sm text-[#fca5a5]">
              {t('settings.466')} </h3>
            <p className="text-xl text-[#cbd5e1] mt-3 leading-snug">
              {t('settings.467')} </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="pixel-btn bg-[#26303d] text-[#e6edf3] px-4 py-2 text-lg cursor-pointer"
              >
                {t('settings.468')} </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="pixel-btn bg-[#b91c1c] text-white px-4 py-2 text-lg cursor-pointer"
              >
                {t('settings.469')} </button>
            </div>
          </div>
        </div>
      )}

      {/* New Game Overwrite Confirmation Modal */}
      {showNewGameConfirm && savedSummary && (
        <NewGameConfirmModal
          language={settings.language}
          savedSummary={savedSummary}
          onCancel={() => setShowNewGameConfirm(false)}
          onConfirm={startNewGameImmediate}
        />
      )}
    </div>
  );
}
