import { corporateRemaining } from './progressionBalance';
import { normalizeFrameLimit, type FrameLimit } from './frameClock';
import { translator, normalizeLanguage, type Language } from './i18n';
export type UpgradeTab = 'operator' | 'extraction' | 'greenwashing' | 'utilities';

export type UpgradeId =
  | 'boots'
  | 'aura'
  | 'gloves'
  | 'harvest'
  | 'pipe'
  | 'aquifer'
  | 'turbine'
  | 'tears'
  | 'greenwash'
  | 'subsidy'
  | 'scythe'
  | 'pickaxe'
  | 'axe';

export type PlotId =
  | 'plot_1'
  | 'plot_2'
  | 'plot_3'
  | 'plot_4'
  | 'plot_5'
  | 'plot_6'
  | 'plot_7'
  | 'plot_8'
  | 'plot_9'
  | 'plot_10';

export type PlotUpgradeKind = 'hardware' | 'cooling' | 'tank';

export interface PlotConfig {
  id: PlotId;
  index: number;
  name: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  stationX: number;
  stationY: number;
  buildCost: number;
}

export interface PlotState {
  earned?: number;
  id: PlotId;
  built: boolean;
  water: number; // 0..100 (%)
  heat: number; // 0..100 (%)
  hardwareLevel: number; // 1..8
  coolingLevel: number; // 0..6
  tankLevel: number; // 0..6
}

export interface UpgradeDef {
  id: UpgradeId;
  tab: UpgradeTab;
  name: string;
  exactEffect: string;
  description: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
  requires?: { id: UpgradeId; level: number };
}

export interface TabDef {
  id: UpgradeTab;
  label: string;
  accentColor: string;
}

export type WeatherKind = 'clear' | 'cloudy' | 'rain';

export interface WeatherState {
  kind: WeatherKind;
  timer: number;
  duration: number;
}

export const RAIN_RECHARGE_PCT_PER_SEC = 0.38;
export const WEATHER_PHASE_DURATION_SEC = 600; // 10 minutes per weather change

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

export function getDayPhase(dayTime: number): DayPhase {
  const t = ((dayTime % 1) + 1) % 1;
  if (t >= 0.08 && t < 0.22) return 'dawn';
  if (t >= 0.22 && t < 0.68) return 'day';
  if (t >= 0.68 && t < 0.82) return 'dusk';
  return 'night';
}

export interface MissionProgress {
  step1Suit: boolean;
  step2River: boolean;
  step3PacoTour: boolean;
  enteredTown: boolean;
  enteredMainMap?: boolean;
}

export interface PacoTourGuideState {
  active: boolean;
  pacoX: number;
  pacoY: number;
  pacoFacing: 'left' | 'right';
  pacoWalking: boolean;
  walkTime: number;
  speechText: string | null;
}

export interface GameState {
  corporateCooldowns?: Partial<Record<import('./progressionBalance').CorporateAction,number>>;
  onda?: import('./onda').Onda;
  course?: import('./entry').Course;
  liters: number;
  totalLitersAllTime: number;
  money: number;
  heat: number;
  tankWater: number;
  carriedWater: number;
  riverWaterPct: number;
  weather: WeatherState;
  dayTime: number; // 0..1 continuous diurnal clock (0.28 = morning)
  removedObstacles: string[];
  mission: MissionProgress;
  plots: Record<PlotId, PlotState>;
  publicOpinion: number;
  overheated: boolean;
  prestigeCount: number;
  upgrades: Record<UpgradeId, number>;
  lastSavedAt: number;
  muted: boolean;
}

export interface ProtesterEntity {
  id: number;
  x: number;
  y: number;
  targetPlotIndex: number;
  attacking: boolean;
  retreating: boolean;
  attackTimer: number;
  hitFlash: number;
  shirtColor: string;
  phase: number;
}

export interface HaulerEntity {
  credit?: number;
  plotId: PlotId;
  x: number;
  y: number;
  facing: 'left' | 'right';
  phase: 'to_river' | 'scooping' | 'to_plot';
  scoopTimer: number;
  carriedLiters: number;
  animTime: number;
  deliveryVisual?: { x: number; y: number; facing: 'left' | 'right'; remaining: number };
}

export interface PlotComputedStats {
  needScore: number;
  reason: string;
  moneyPerSec: number;
  heatPerSec: number;
  drainPerSec: number;
  tankCapacityLiters: number;
  overallLevel: number;
}

export interface DerivedStats {
  pumpPerClick: number;
  carryCapacity: number;
  litersPerSec: number;
  rawMoneyPerSec: number;
  effectiveMoneyPerSec: number;
  avgNetHeatPerSec: number;
  netOpinionPerSec: number;
  prCampaignCost: number;
  prCampaignBoost: number;
  riverHealthPct: number;
  envPenaltyPct: number;
  greenwashMitigationPct: number;
  prestigeMultiplier: number;
  avatarSpeedMult: number;
  zoneRadiusMult: number;
  manualPowerMult: number;
  extractionStageName: string;
  builtPlotCount: number;
  mostUrgentPlotId: PlotId;
  plotStats: Record<PlotId, PlotComputedStats>;
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface UpgradeEffect {
  id: number;
  key: string;
  x: number;
  y: number;
  color: string;
  label: string;
  life: number;
  maxLife: number;
  followAvatar?: boolean;
}

export type ActiveZone = 'none' | 'pump' | 'server' | 'office';

export interface PlayerAvatarState {
  visualFacing?: import('./heroVisual').HeroDirection;
  x: number;
  y: number;
  targetX: number | null;
  targetY: number | null;
  facing: 'left' | 'right';
  walking: boolean;
  working: boolean;
  walkTime: number;
}

export interface StationDef {
  id: string;
  zone: Exclude<ActiveZone, 'none'>;
  plotId?: PlotId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

export const WORLD_W = 920;
export const WORLD_H = 540;

export const PLOT_IDS: PlotId[] = [
  'plot_1',
  'plot_2',
  'plot_3',
  'plot_4',
  'plot_5',
  'plot_6',
  'plot_7',
  'plot_8',
  'plot_9',
  'plot_10',
];

const PLOT_BUILD_COSTS = [0, 22, 65, 150, 320, 680, 1400, 2800, 5600, 11000];

export const SERVER_PLOTS: PlotConfig[] = PLOT_IDS.map((id, idx) => {
  const row = idx < 5 ? 0 : 1;
  const col = idx % 5;
  // S8..S10 se desplazan al este del camino central (x=500..524).
  // Mantener IDs, orden, costes y estaciones derivadas de la parcela.
  const x = row === 1 && col >= 2 ? 542 + (col-2)*78 : 318 + col * 82;
  const y = row === 0 ? 86 : 266;
  const w = 60;
  const h = 50;
  return {
    id,
    index: idx + 1,
    name: `Servidor #${idx + 1}`,
    shortLabel: `S${idx + 1}`,
    x,
    y,
    w,
    h,
    stationX: x + Math.floor(w / 2),
    stationY: y + h + 28,
    buildCost: PLOT_BUILD_COSTS[idx] ?? 10000,
  };
});

export const PLOT_CONFIG_MAP: Record<PlotId, PlotConfig> = SERVER_PLOTS.reduce(
  (acc, cfg) => {
    acc[cfg.id] = cfg;
    return acc;
  },
  {} as Record<PlotId, PlotConfig>
);

export const STATIONS: StationDef[] = [
  {
    id: 'pump',
    zone: 'pump',
    label: 'RÍO · RECOGER',
    shortLabel: 'RÍO',
    x: 206,
    y: 274,
    radius: 28,
    color: '#22d3ee',
  },
  ...SERVER_PLOTS.map((p) => ({
    id: p.id,
    zone: 'server' as const,
    plotId: p.id,
    label: `SRV #${p.index}`,
    shortLabel: p.shortLabel,
    x: p.stationX,
    y: p.stationY,
    radius: 24,
    color: '#f59e0b',
  })),
  {
    id: 'office',
    zone: 'office',
    label: 'TIENDA',
    shortLabel: 'TIENDA',
    x: 785,
    y: 164,
    radius: 28,
    color: '#34d399',
  },
];

export const MAX_PLOT_HARDWARE = 8;
export const MAX_PLOT_COOLING = 6;
export const MAX_PLOT_TANK = 6;

export function getPlotHardwareCost(plot: PlotState): number {
  const cfg = PLOT_CONFIG_MAP[plot.id];
  const plotFactor = 1 + (cfg.index - 1) * 0.25;
  return Math.floor(14 * plotFactor * Math.pow(1.68, Math.max(0, plot.hardwareLevel - 1)));
}

export function getPlotCoolingCost(plot: PlotState): number {
  const cfg = PLOT_CONFIG_MAP[plot.id];
  const plotFactor = 1 + (cfg.index - 1) * 0.22;
  return Math.floor(16 * plotFactor * Math.pow(1.62, plot.coolingLevel));
}

export function getPlotTankCost(plot: PlotState): number {
  const cfg = PLOT_CONFIG_MAP[plot.id];
  const plotFactor = 1 + (cfg.index - 1) * 0.22;
  return Math.floor(15 * plotFactor * Math.pow(1.6, plot.tankLevel));
}

export function getPlotOverallLevel(plot: PlotState): number {
  if (!plot.built) return 0;
  return plot.hardwareLevel + plot.coolingLevel + plot.tankLevel;
}

export function getPlotStageLabel(plot: PlotState,language:Language='es'): string {
  const tr=translator(language);
  if (!plot.built) return tr('tier.613');
  const hw = plot.hardwareLevel;
  if (hw <= 1) return tr('tier.614');
  if (hw === 2) return tr('tier.615');
  if (hw === 3) return tr('tier.616');
  if (hw === 4) return tr('tier.617');
  if (hw === 5) return tr('tier.618');
  if (hw === 6) return tr('tier.619');
  if (hw === 7) return tr('tier.620');
  return tr('tier.621');
}

export function getPlotBlowerStageLabel(coolingLevel: number,language:Language='es'): string {
  const tr=translator(language);
  if (coolingLevel <= 0) return tr('tier.622');
  if (coolingLevel === 1) return tr('tier.623');
  if (coolingLevel === 2) return tr('tier.624');
  if (coolingLevel === 3) return tr('tier.625');
  if (coolingLevel === 4) return tr('tier.626');
  if (coolingLevel === 5) return tr('tier.627');
  return tr('tier.628');
}

export interface HaulerSpecs {
  speed: number;
  carryLiters: number;
  modeLabel: string;
  gait: 'none' | 'crawl' | 'walk' | 'run' | 'jump';
}

export function getHaulerSpecs(tankLevel: number, courseMode=false,language:Language='es'): HaulerSpecs {
  const tr=translator(language);
  const i=Math.min(6,Math.max(0,Math.floor(tankLevel)));
  const speed=(courseMode?[0,44,66,84,108,128,152]:[0,32,52,66,92,114,142])[i];
  const carryLiters=(courseMode?[0,14,24,36,54,80,110]:[0,7,10,13,17,22,30])[i];
  const gait=(['none','crawl','walk','walk','run','run','jump'] as const)[i];
  const label=[tr('tier.629'),tr('tier.630'),tr('tier.631'),tr('tier.632'),tr('tier.633'),tr('tier.634'),tr('tier.635')][i];
  return {speed,carryLiters,gait,modeLabel:i?label+' ('+carryLiters+'L)':label};
}

export function getExtractionStageLabel(level: number,language:Language='es'): string {
  const tr=translator(language);
  if (level <= 1) return tr('tier.636');
  if (level === 2) return tr('tier.637');
  if (level === 3) return tr('tier.638');
  if (level === 4) return tr('tier.639');
  return tr('tier.640');
}

export function getUpgradeStageBadge(id: UpgradeId, level: number,language:Language='es'): string | null {
  const tr=translator(language);
  switch (id) {
    case 'harvest':
      return getExtractionStageLabel(level,language);
    case 'boots':
      if (level === 0) return tr('tier.641');
      if (level <= 2) return tr('tier.642');
      if (level <= 4) return tr('tier.643');
      return tr('tier.644');
    case 'aura':
      if (level === 0) return tr('tier.645');
      if (level <= 2) return tr('tier.646');
      if (level <= 4) return tr('tier.647');
      return tr('tier.648');
    case 'gloves':
      if (level === 0) return tr('tier.649');
      if (level <= 2) return tr('tier.650');
      if (level <= 4) return tr('tier.651');
      return tr('tier.652');
    case 'tears':
      if (level === 0) return tr('tier.653');
      if (level <= 2) return tr('tier.654');
      if (level <= 4) return tr('tier.655');
      return tr('tier.656');
    case 'greenwash':
      if (level === 0) return tr('tier.657');
      if (level === 1) return tr('tier.658');
      if (level === 2) return tr('tier.659');
      if (level <= 4) return tr('tier.660');
      return tr('tier.661');
    case 'scythe':
      if (level === 0) return tr('tier.662');
      if (level === 1) return tr('tier.663');
      if (level === 2) return tr('tier.664');
      return tr('tier.665');
    case 'pickaxe':
      if (level === 0) return tr('tier.666');
      if (level === 1) return tr('tier.667');
      if (level === 2) return tr('tier.668');
      return tr('tier.669');
    case 'axe':
      if (level === 0) return tr('tier.670');
      if (level === 1) return tr('tier.671');
      if (level === 2) return tr('tier.672');
      return tr('tier.673');
    default:
      return null;
  }
}

export function getUpgradeVisualAnchor(
  id: UpgradeId,
  newLevel: number,
  avatar: Pick<PlayerAvatarState, 'x' | 'y'>,language:Language='es'
): { x: number; y: number; color: string; shortTag: string; followAvatar?: boolean } {
  const tr=translator(language);
  switch (id) {
    case 'boots':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: tr('fx.674'), followAvatar: true };
    case 'aura':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: tr('fx.675'), followAvatar: true };
    case 'gloves':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: tr('fx.676'), followAvatar: true };
    case 'harvest':
      if (newLevel >= 4) return { x: 204, y: 254, color: '#73eff7', shortTag: tr('fx.677') };
      if (newLevel >= 2) return { x: 204, y: 254, color: '#22d3ee', shortTag: tr('fx.678') };
      return { x: 188, y: 260, color: '#22d3ee', shortTag: tr('fx.679') };
    case 'pipe':
      if (newLevel >= 6) return { x: 252, y: 200, color: '#22d3ee', shortTag: tr('fx.680') };
      if (newLevel >= 3) return { x: 220, y: 344, color: '#22d3ee', shortTag: tr('fx.681') };
      return { x: 220, y: 164, color: '#22d3ee', shortTag: tr('fx.682') };
    case 'aquifer':
      return { x: 176, y: 374, color: '#22d3ee', shortTag: tr('fx.683') };
    case 'turbine': // Legacy save ID only; purchases are disabled.
      return { x: avatar.x, y: avatar.y, color: '#94a3b8', shortTag: '', followAvatar: true };
    case 'tears':
      if (newLevel >= 6) return { x: 292, y: 292, color: '#34d399', shortTag: tr('fx.684') };
      return { x: 292, y: 112, color: '#34d399', shortTag: tr('fx.685') };
    case 'greenwash':
      if (newLevel >= 2 && newLevel <= 3) return { x: 375, y: 214, color: '#34d399', shortTag: tr('fx.686') };
      return { x: 740, y: 102, color: '#34d399', shortTag: tr('fx.687') };
    case 'subsidy':
      if (newLevel >= 4) return { x: 850, y: 205, color: '#34d399', shortTag: tr('fx.688') };
      return { x: 852, y: 104, color: '#34d399', shortTag: tr('fx.689') };
    case 'scythe':
      return { x: avatar.x, y: avatar.y, color: '#a3e635', shortTag: tr('fx.690'), followAvatar: true };
    case 'pickaxe':
      return { x: avatar.x, y: avatar.y, color: '#cbd5e1', shortTag: tr('fx.691'), followAvatar: true };
    case 'axe':
      return { x: avatar.x, y: avatar.y, color: '#fbbf24', shortTag: tr('fx.692'), followAvatar: true };
  }
}

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ObstacleKind = 'tall_grass' | 'rock' | 'tree';

export interface WorldObstacleDef {
  id: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
  plotId?: PlotId; // Obstáculo del terreno natural, desaparece si ya hay edificio.
}

const ROCK_AND_TREE_OBSTACLES: WorldObstacleDef[] = [
  // Rocks (solid obstacles in green areas, cleared with Pico)
  { id: 'rock_n1', kind: 'rock', x: 348, y: 34, w: 20, h: 16 },
  { id: 'rock_n2', kind: 'rock', x: 506, y: 38, w: 20, h: 16 },
  { id: 'rock_n3', kind: 'rock', x: 654, y: 42, w: 20, h: 16 },
  { id: 'rock_c1', kind: 'rock', x: 462, y: 204, w: 20, h: 16 },
  { id: 'rock_c2', kind: 'rock', x: 650, y: 214, w: 20, h: 16 },
  { id: 'rock_sw1', kind: 'rock', x: 214, y: 406, w: 20, h: 16 },
  { id: 'rock_sw2', kind: 'rock', x: 332, y: 428, w: 20, h: 16 },
  { id: 'rock_s1', kind: 'rock', x: 546, y: 378, w: 20, h: 16 },
  { id: 'rock_e1', kind: 'rock', x: 822, y: 294, w: 20, h: 16 },
  { id: 'rock_e2', kind: 'rock', x: 834, y: 366, w: 20, h: 16 },

  // Trees (solid obstacles in green areas, cleared with Hacha)
  { id: 'tree_n1', kind: 'tree', x: 280, y: 36, w: 22, h: 22 },
  { id: 'tree_n2', kind: 'tree', x: 424, y: 28, w: 22, h: 22 },
  { id: 'tree_n3', kind: 'tree', x: 586, y: 30, w: 22, h: 22 },
  { id: 'tree_n4', kind: 'tree', x: 716, y: 26, w: 22, h: 22 },
  { id: 'tree_w1', kind: 'tree', x: 174, y: 196, w: 22, h: 22 },
  { id: 'tree_c1', kind: 'tree', x: 568, y: 218, w: 22, h: 22 },
  { id: 'tree_sw1', kind: 'tree', x: 176, y: 468, w: 22, h: 22 },
  { id: 'tree_sw2', kind: 'tree', x: 256, y: 480, w: 22, h: 22 },
  { id: 'tree_sw3', kind: 'tree', x: 358, y: 472, w: 22, h: 22 },
  { id: 'tree_sw4', kind: 'tree', x: 296, y: 382, w: 22, h: 22 },
  { id: 'tree_e1', kind: 'tree', x: 868, y: 246, w: 22, h: 22 },
  { id: 'tree_e2', kind: 'tree', x: 864, y: 320, w: 22, h: 22 },
];

function buildGreenZoneTallGrass(): WorldObstacleDef[] {
  const minX = 163;
  const maxX = 907;
  const minY = 13;
  const maxY = 527;

  const exclude: WorldRect[] = [
    // Paved Campus Avenues & Villa Cuenca street
    { x: 192, y: 152, w: 28, h: 204 }, // West avenue
    { x: 192, y: 152, w: 606, h: 24 }, // North avenue
    { x: 192, y: 332, w: 606, h: 24 }, // South avenue
    { x: 500, y: 152, w: 24, h: 204 }, // Central spine
    { x: 774, y: 152, w: 24, h: 204 }, // East spine
    { x: 668, y: 356, w: 40, h: 64 },  // Villa Cuenca street
    // NW Riverbank landmarks (Sign, Glacier, Pescaderia, Dirt path, Pier, Don Paco)
    { x: 163, y: 14, w: 30, h: 46 },
    { x: 163, y: 72, w: 72, h: 80 },
    // NW Top-Left One-Way Entrance Corridor from Town Entrance path
    { x: 234, y: 13, w: 38, h: 140 },
    // Campus props & NPCs
    { x: 241, y: 237, w: 54, h: 48 }, // Turbine pad & initial spawn
    { x: 163, y: 327, w: 28, h: 80 }, // Aquifer drill (all levels)
    { x: 294, y: 176, w: 20, h: 16 }, // Becario Lucas
    { x: 361, y: 199, w: 36, h: 28 }, // ECO billboard
    { x: 281, y: 85, w: 26, h: 36 },  // Dev Tears collector #1
    { x: 281, y: 275, w: 24, h: 32 }, // Dev Tears collector #2
    // Tienda, doorway, Fake trees, VIP carpet, Subsidy Vault, Inspectora, Helipad
    { x: 733, y: 79, w: 142, h: 60 },
    { x: 756, y: 136, w: 58, h: 16 },
    { x: 729, y: 144, w: 20, h: 20 },
    { x: 825, y: 183, w: 50, h: 44 },
    // Poblado "Villa Cuenca" plaza & Mateo's Huerta
    { x: 443, y: 419, w: 474, h: 89 },
    // All 10 Server Plots + 16px front entrance aprons
    // Mantener las exclusiones históricas para que grass_gz_N no cambie
    // de identidad en partidas anteriores. Filtrar las nuevas huellas después.
    ...SERVER_PLOTS.map((p,i) => ({ x: 318+(i%5)*82, y: p.y, w: p.w, h: p.h + 16 })),
    // Existing Rocks & Trees (+1px margin)
    ...ROCK_AND_TREE_OBSTACLES.map((o) => ({
      x: o.x - 1,
      y: o.y - 1,
      w: o.w + 2,
      h: o.h + 2,
    })),
  ];

  const xsSet = new Set<number>([minX, maxX]);
  const ysSet = new Set<number>([minY, maxY]);
  for (const e of exclude) {
    if (e.x > minX && e.x < maxX) xsSet.add(e.x);
    if (e.x + e.w > minX && e.x + e.w < maxX) xsSet.add(e.x + e.w);
    if (e.y > minY && e.y < maxY) ysSet.add(e.y);
    if (e.y + e.h > minY && e.y + e.h < maxY) ysSet.add(e.y + e.h);
  }
  const X = Array.from(xsSet).sort((a, b) => a - b);
  const Y = Array.from(ysSet).sort((a, b) => a - b);
  const nx = X.length - 1;
  const ny = Y.length - 1;

  const free: boolean[][] = Array.from({ length: ny }, (_, iy) =>
    Array.from({ length: nx }, (_, ix) => {
      const cx = (X[ix] + X[ix + 1]) * 0.5;
      const cy = (Y[iy] + Y[iy + 1]) * 0.5;
      return !exclude.some(
        (e) => cx >= e.x && cx < e.x + e.w && cy >= e.y && cy < e.y + e.h
      );
    })
  );

  const rawRects: WorldRect[] = [];
  for (let iy = 0; iy < ny; iy++) {
    for (let ix = 0; ix < nx; ix++) {
      if (!free[iy][ix]) continue;
      let jx = ix;
      while (jx + 1 < nx && free[iy][jx + 1] && X[jx + 2] - X[ix] <= 120) {
        jx++;
      }
      let jy = iy;
      outer: while (jy + 1 < ny && Y[jy + 2] - Y[iy] <= 120) {
        for (let kx = ix; kx <= jx; kx++) {
          if (!free[jy + 1][kx]) break outer;
        }
        jy++;
      }
      for (let ky = iy; ky <= jy; ky++) {
        for (let kx = ix; kx <= jx; kx++) {
          free[ky][kx] = false;
        }
      }
      rawRects.push({
        x: X[ix],
        y: Y[iy],
        w: X[jx + 1] - X[ix],
        h: Y[jy + 1] - Y[iy],
      });
    }
  }

  const grass: WorldObstacleDef[] = [];
  let idx = 0;
  for (const r of rawRects) {
    if (r.w < 8 || r.h < 8) continue;
    const cols = Math.max(1, Math.round(r.w / 26));
    const rows = Math.max(1, Math.round(r.h / 22));
    for (let ry = 0; ry < rows; ry++) {
      const y0 = r.y + Math.floor((ry * r.h) / rows);
      const y1 = r.y + Math.floor(((ry + 1) * r.h) / rows);
      for (let rx = 0; rx < cols; rx++) {
        const x0 = r.x + Math.floor((rx * r.w) / cols);
        const x1 = r.x + Math.floor(((rx + 1) * r.w) / cols);
        grass.push({
          id: `grass_gz_${idx++}`,
          kind: 'tall_grass',
          x: x0,
          y: y0,
          w: x1 - x0,
          h: y1 - y0,
        });
      }
    }
  }
  return grass;
}

// Obstáculos de cada futura parcela. S1 solo requiere el machete gratuito,
// las demás introducen rocas y árboles sin bloquear las avenidas.
const PLOT_NATURE: WorldObstacleDef[] = SERVER_PLOTS.flatMap(p => {
  const items: WorldObstacleDef[] = [];
  const add=(kind:ObstacleKind,tag:string,x:number,y:number,w:number,h:number)=>{
    items.push({id:p.id+'_nature_'+tag,plotId:p.id,kind,x:p.x+x,y:p.y+y,w,h});
  };
  add('tall_grass','a',3,3,25,20);
  add('tall_grass','b',30,26,27,21);
  if(p.index>=3 && p.index%2===1)add('rock','rock',36,4,18,15);
  if(p.index>=4 && p.index%2===0)add('tree','tree',5,26,20,20);
  return items;
});
const overlaps=(a:WorldRect,b:WorldRect)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const WORLD_OBSTACLES: WorldObstacleDef[] = [
  ...buildGreenZoneTallGrass().filter(o=>!SERVER_PLOTS.some(p=>overlaps(o,{x:p.x,y:p.y,w:p.w,h:p.h+16}))),
  ...ROCK_AND_TREE_OBSTACLES,
  ...PLOT_NATURE,
];

// Fuente común de verdad: una parcela vacía no es un edificio sólido.
// En partidas anteriores, los servidores construidos ocultan automáticamente
// los nuevos obstáculos de su lote, incluso si sus IDs aún no existían.
export function getRemovedObstacleSet(state:GameState):Set<string>{
  const removed=new Set(state.removedObstacles||[]);
  for(const o of PLOT_NATURE)if(o.plotId&&state.plots[o.plotId]?.built)removed.add(o.id);
  return removed;
}
export function getPlotNatureRemaining(plotId:PlotId,state:GameState):WorldObstacleDef[]{
  if (state.plots[plotId]?.built) return [];
  return PLOT_NATURE.filter(o => o.plotId === plotId && !state.removedObstacles?.includes(o.id));
}
export function getActiveSolidRects(plots:Record<PlotId,PlotState>):WorldRect[]{
  return [...BASE_SOLID_RECTS,...SERVER_PLOTS.filter(p=>plots[p.id]?.built)];
}


export const WORLD_OBSTACLE_MAP: Record<string, WorldObstacleDef> = WORLD_OBSTACLES.reduce(
  (acc, obs) => {
    acc[obs.id] = obs;
    return acc;
  },
  {} as Record<string, WorldObstacleDef>
);

export function plotNeedsAttention(water: number, heat: number): boolean {
  return water <= 45 || heat >= 55;
}

export function restoreMacheteLevel(savedLevel: number | undefined, tourComplete: boolean): number {
  const level = Number.isFinite(savedLevel) ? Math.trunc(savedLevel!) : 0;
  return Math.max(tourComplete ? 1 : 0, Math.min(3, level));
}

export function getObstacleToolId(kind: ObstacleKind): 'scythe' | 'pickaxe' | 'axe' {
  if (kind === 'tall_grass') return 'scythe';
  if (kind === 'rock') return 'pickaxe';
  return 'axe';
}

// Permanent map obstacles (River, Tienda, Fisherman Shack, Poblado)
export const BASE_SOLID_RECTS: WorldRect[] = [
  { x: 42, y: 0, w: 120, h: WORLD_H }, // Waterfall & full river channel boundary
  { x: 758, y: 86, w: 54, h: 50 },  // Tienda Kiosk
  { x: 204, y: 74, w: 30, h: 26 },  // Fisherman Pescaderia NW
  { x: 454, y: 430, w: 48, h: 36 }, // Poblado: Herreria "El Yunque"
  { x: 512, y: 432, w: 46, h: 34 }, // Poblado: Panaderia "La Espiga"
  { x: 582, y: 472, w: 44, h: 34 }, // Poblado: Casa de Carmen, south plaza
  { x: 646, y: 438, w: 28, h: 24 }, // Poblado: Fuente del Pueblo
  { x: 696, y: 430, w: 46, h: 36 }, // Poblado: Bar "El Grifo Seco"
  { x: 752, y: 432, w: 40, h: 34 }, // Poblado: Fruteria del Valle
  { x: 804, y: 424, w: 58, h: 42 }, // Poblado: Granja de Granjero Mateo
];

export const SOLID_RECTS: WorldRect[] = [
  ...BASE_SOLID_RECTS,
  ...SERVER_PLOTS.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h })),
];

export type NpcId = 'carmen' | 'paco' | 'lucas' | 'inspectora' | 'mateo' | 'bruno' | 'rosa' | 'sofia';

export interface NpcDef {
  id: NpcId;
  name: string;
  role: string;
  x: number;
  y: number;
  shirtColor: string;
  hairColor: string;
}

export interface ActiveNpcDialogue {
  id: NpcId;
  name: string;
  role: string;
  text: string;
}

const makeVillagers=(tr:ReturnType<typeof translator>): NpcDef[] => [
  { id: 'carmen', name: tr('villager.693'), role: tr('villager.694'), x: 640, y: 489, shirtColor: '#f59e0b', hairColor: '#cbd5e1' },
  { id: 'paco', name: tr('villager.695'), role: tr('villager.696'), x: 184, y: 112, shirtColor: '#38bdf8', hairColor: '#94a3b8' },
  { id: 'lucas', name: tr('villager.697'), role: tr('villager.698'), x: 304, y: 180, shirtColor: '#a78bfa', hairColor: '#451a03' },
  { id: 'inspectora', name: tr('villager.699'), role: tr('villager.700'), x: 738, y: 158, shirtColor: '#34d399', hairColor: '#1e293b' },
  { id: 'bruno', name: tr('villager.701'), role: tr('villager.702'), x: 488, y: 474, shirtColor: '#f97316', hairColor: '#3a261e' },
  { id: 'rosa', name: tr('villager.703'), role: tr('villager.704'), x: 536, y: 474, shirtColor: '#fde68a', hairColor: '#7c2d12' },
  { id: 'sofia', name: tr('villager.705'), role: tr('villager.706'), x: 772, y: 474, shirtColor: '#4ade80', hairColor: '#451a03' },
  { id: 'mateo', name: tr('villager.707'), role: tr('villager.708'), x: 796, y: 486, shirtColor: '#fb7185', hairColor: '#e2e8f0' },
];
export const NPCS=makeVillagers(translator('es'));
export const village={es:NPCS,en:makeVillagers(translator('en'))};


export function getNpcDialogue(
  npc: NpcDef,
  state: GameState,
  stats: DerivedStats,language:Language='es'
): string {
  const tr=translator(language);
  const r = stats.riverHealthPct;
  const u = state.upgrades;
  const op = state.publicOpinion;
  const built = stats.builtPlotCount;

  switch (npc.id) {
    case 'carmen':
      if (op < -30) return tr('dialogue.709');
      if (r < 25) return tr('dialogue.710');
      if (u.greenwash >= 1 && r < 60) return tr('dialogue.711');
      if (r < 48) return tr('dialogue.712');
      if (r < 72) return tr('dialogue.713');
      return tr('dialogue.714');
    case 'paco':
      if (state.mission?.step3PacoTour && !state.plots.plot_1.built && r>=75) return getPlotNatureRemaining('plot_1',state).length
        ? tr('dialogue.715')
        : tr('dialogue.716');
      if (op < -10) return tr('dialogue.717');
      if (r < 32) return tr('dialogue.718');
      if (u.aquifer >= 1 && r < 70) return tr('dialogue.719');
      if (r < 55) return tr('dialogue.720');
      if (r < 75) return tr('dialogue.721');
      return tr('dialogue.722');
    case 'lucas':
      if (built===0) return tr('dialogue.723');
      if (op < -20) return tr('dialogue.724');
      if (state.overheated) return tr('dialogue.725');
      if (u.tears >= 1) return tr('dialogue.726');
      if (r < 48) return tr('dialogue.727');
      if (built >= 6) return tr('dialogue.728');
      if (r >= 75 && built <= 2) return tr('dialogue.729');
      return tr('dialogue.730');
    case 'inspectora':
      if (built===0 && r>=75) return tr('dialogue.731');
      if (op < 0) return tr('dialogue.732');
      if (u.subsidy >= 1) return tr('dialogue.733');
      if (u.greenwash >= 1) return tr('dialogue.734');
      if (r < 40) return tr('dialogue.735');
      if (r >= 75 && built<10) return tr('dialogue.736');
      if (r >= 75) return tr('dialogue.737');
      return tr('dialogue.738');
    case 'bruno':
      if (built<=2 && r>=75) return tr('dialogue.739');
      if (op < -25 || r < 22) return tr('dialogue.740');
      if (r < 48) return tr('dialogue.741');
      if (r < 72) return tr('dialogue.742');
      return tr('dialogue.743');
    case 'rosa':
      if (op < -25 || r < 22) return tr('dialogue.744');
      if (r < 48) return tr('dialogue.745');
      if (r < 72) return tr('dialogue.746');
      return tr('dialogue.747');
    case 'sofia':
      if (op < -25 || r < 22) return tr('dialogue.748');
      if (r < 48) return tr('dialogue.749');
      if (r < 72) return tr('dialogue.750');
      return tr('dialogue.751');
    case 'mateo':
      if (op < -25) return tr('dialogue.752');
      if (state.prestigeCount >= 1 && r >= 70) return tr('dialogue.753');
      if (r < 28) return tr('dialogue.754');
      if (r < 52) return tr('dialogue.755');
      if (r < 74) return tr('dialogue.756');
      return tr('dialogue.757');
  }
}

export const PRESTIGE_LITERS_GOAL = 50_000;
export const SAVE_STORAGE_KEY = 'h2o_ai_datacenter_save_v2';

export const UPGRADE_TABS: TabDef[] = [
  { id: 'operator', label: 'Operador', accentColor: '#73eff7' },
  { id: 'extraction', label: 'Extracción', accentColor: '#22d3ee' },
  { id: 'greenwashing', label: 'Greenwashing', accentColor: '#34d399' },
  { id: 'utilities', label: 'Utilidades', accentColor: '#a3e635' },
];

const makeEquipment=(tr:ReturnType<typeof translator>): UpgradeDef[] => [
  // 1. Operador (Personaje - Nv. 1..5)
  {
    id: 'boots',
    tab: 'operator',
    name: tr('upgrade.762'),
    exactEffect: tr('upgrade.763'),
    description: tr('upgrade.764'),
    baseCost: 14,
    costGrowth: 1.58,
    maxLevel: 5,
  },
  {
    id: 'aura',
    tab: 'operator',
    name: tr('upgrade.765'),
    exactEffect: tr('upgrade.766'),
    description: tr('upgrade.767'),
    baseCost: 26,
    costGrowth: 1.65,
    maxLevel: 5,
    requires: { id: 'boots', level: 1 },
  },
  {
    id: 'gloves',
    tab: 'operator',
    name: tr('upgrade.768'),
    exactEffect: tr('upgrade.769'),
    description: tr('upgrade.770'),
    baseCost: 34,
    costGrowth: 1.72,
    maxLevel: 5,
    requires: { id: 'aura', level: 1 },
  },


  // 2. Extracción (Nv. 1-5 manual -> luego automatización)
  {
    id: 'harvest',
    tab: 'extraction',
    name: tr('upgrade.771'),
    exactEffect: tr('upgrade.772'),
    description: tr('upgrade.773'),
    baseCost: 12,
    costGrowth: 1.72,
    maxLevel: 5,
  },
  {
    id: 'pipe',
    tab: 'extraction',
    name: tr('upgrade.774'),
    exactEffect: tr('upgrade.775'),
    description: tr('upgrade.776'),
    baseCost: 180,
    costGrowth: 1.48,
    maxLevel: 15,
    requires: { id: 'harvest', level: 5 },
  },
  {
    id: 'aquifer',
    tab: 'extraction',
    name: tr('upgrade.777'),
    exactEffect: tr('upgrade.778'),
    description: tr('upgrade.779'),
    baseCost: 420,
    costGrowth: 1.78,
    maxLevel: 8,
    requires: { id: 'pipe', level: 1 },
  },


  // 3. Greenwashing (Sátira / Mitigación global)
  {
    id: 'tears',
    tab: 'greenwashing',
    name: tr('upgrade.780'),
    exactEffect: tr('upgrade.781'),
    description: tr('upgrade.782'),
    baseCost: 220,
    costGrowth: 1.56,
    maxLevel: 10,
  },
  {
    id: 'greenwash',
    tab: 'greenwashing',
    name: tr('upgrade.783'),
    exactEffect: tr('upgrade.784'),
    description: tr('upgrade.785'),
    baseCost: 340,
    costGrowth: 1.65,
    maxLevel: 6,
    requires: { id: 'tears', level: 1 },
  },
  {
    id: 'subsidy',
    tab: 'greenwashing',
    name: tr('upgrade.786'),
    exactEffect: tr('upgrade.787'),
    description: tr('upgrade.788'),
    baseCost: 1800,
    costGrowth: 1.82,
    maxLevel: 6,
    requires: { id: 'greenwash', level: 1 },
  },

  // 4. Utilidades (Herramientas para limpiar zonas verdes)
  {
    id: 'scythe',
    tab: 'utilities',
    name: tr('upgrade.789'),
    exactEffect: tr('upgrade.790'),
    description: tr('upgrade.791'),
    baseCost: 16,
    costGrowth: 2.2,
    maxLevel: 3,
  },
  {
    id: 'pickaxe',
    tab: 'utilities',
    name: tr('upgrade.792'),
    exactEffect: tr('upgrade.793'),
    description: tr('upgrade.794'),
    baseCost: 28,
    costGrowth: 2.3,
    maxLevel: 3,
  },
  {
    id: 'axe',
    tab: 'utilities',
    name: tr('upgrade.795'),
    exactEffect: tr('upgrade.796'),
    description: tr('upgrade.797'),
    baseCost: 42,
    costGrowth: 2.4,
    maxLevel: 3,
  },
];
export const UPGRADES=makeEquipment(translator('es'));
export const equipment={es:UPGRADES,en:makeEquipment(translator('en'))};


export const SATIRICAL_HEADLINES = [
  'Comunicado interno: "La evaporación es solo agua ascendiendo a la Nube".',
  'Vecinos preguntan por el río; la empresa responde con un PDF generado por IA.',
  'Los peces locales firman un acuerdo de confidencialidad tras quedarse sin hábitat.',
  'Nuevo hito: 1,200 litros consumidos para resumir un correo de dos líneas.',
  'Premio "Empresa Verde del Año" patrocinado por el propio Centro de Datos.',
  'El departamento de RRHH instala ventiladores USB tras alcanzar 99% de calor.',
  'Estudio revela que el 80% de los tokens se usan para dibujar gatos con seis patas.',
  'Alcalde inaugura el "Valle Seco Tecnológico" con una botella de agua importada.',
];

export function createInitialPlots(): Record<PlotId, PlotState> {
  const plots = {} as Record<PlotId, PlotState>;
  for (const cfg of SERVER_PLOTS) {
    plots[cfg.id] = {
      id: cfg.id,
      built: false, // Llegada natural: S1 se construye gratis después de despejarlo.
      water: cfg.index === 1 ? 74 : 78,
      heat: cfg.index === 1 ? 6 : 0,
      hardwareLevel: 1,
      coolingLevel: 0,
      tankLevel: 0,
    };
  }
  return plots;
}

export function createInitialState(): GameState {
  return {
    liters: 0,
    totalLitersAllTime: 0,
    money: 0,
    heat: 6,
    tankWater: 74,
    carriedWater: 0,
    riverWaterPct: 100,
    weather: { kind: 'clear', timer: WEATHER_PHASE_DURATION_SEC, duration: WEATHER_PHASE_DURATION_SEC },
    dayTime: 0.28,
    removedObstacles: [],
    mission: {
      step1Suit: true,
      step2River: false,
      step3PacoTour: false,
      enteredTown: false,
      enteredMainMap: false,
    },
    plots: createInitialPlots(),
    publicOpinion: 35,
    overheated: false,
    prestigeCount: 0,
    upgrades: {
      boots: 0,
      aura: 0,
      gloves: 0,

      harvest: 1, // Nv.1: A Mano
      pipe: 0,
      aquifer: 0,
      turbine: 0,
      tears: 0,
      greenwash: 0,
      subsidy: 0,
      scythe: 0,
      pickaxe: 0,
      axe: 0,
    },
    lastSavedAt: Date.now(),
    muted: false,
  };
}

export function getUpgradeCost(def: UpgradeDef, level: number): number {
  const effectiveStep = def.id === 'harvest' ? Math.max(0, level - 1) : level;
  return Math.floor(def.baseCost * Math.pow(def.costGrowth, effectiveStep));
}

export function isUpgradeUnlocked(def: UpgradeDef, upgrades: Record<UpgradeId, number>): boolean {
  if (!def.requires) return true;
  return upgrades[def.requires.id] >= def.requires.level;
}

export function isPlotBuyUnlocked(plotId: PlotId, plots: Record<PlotId, PlotState>): boolean {
  const cfg = PLOT_CONFIG_MAP[plotId];
  if (cfg.index <= 1) return true;
  const prevId = PLOT_IDS[cfg.index - 2];
  return Boolean(plots[prevId]?.built);
}

export function computePlotNeed(plot: PlotState): { score: number; reason: string } {
  if (!plot.built) return { score: -1, reason: 'VACÍA' };
  const score =
    (100 - plot.water) * 1.15 +
    plot.heat * 0.9 +
    (plot.water <= 12 ? 44 : 0) +
    (plot.heat >= 85 ? 36 : 0);
  const reason =
    plot.water <= 8
      ? '¡SECO!'
      : plot.heat >= 82
      ? '¡CALOR!'
      : plot.water < 50
      ? 'BAJA AGUA'
      : 'ESTABLE';
  return { score, reason };
}

export function computeDerivedStats(state: GameState): DerivedStats {
  const u = state.upgrades;
  const prestigeMultiplier = Math.pow(2, state.prestigeCount);
  const aquiferMult = Math.pow(1.6, u.aquifer);

  const avatarSpeedMult = 1 + 0.14 * u.boots;
  const zoneRadiusMult = 1 + 0.16 * u.aura;
  const manualPowerMult = 1 + 0.25 * u.gloves;

  // Manual Carrying Lv 1..5: Manos (6L) -> Cubetas (14L, 24L) -> Carretillas (40L, 60L)
  const carryTable = [6, 6, 14, 24, 40, 60];
  const scoopTable = [3, 3, 5, 8, 14, 20];
  const hLvl = Math.max(1, Math.min(5, u.harvest || 1));
  const rank = state.course?.level ?? 0;
  const carryCapacity = Math.round(100 * (rank ? (carryTable[hLvl] ?? 60) * (1 + .1*u.gloves) : Math.round((carryTable[hLvl] ?? 60) * (1 + .1*u.gloves))) * (rank>=9?2.8:rank>=6?2:rank>=4?1.35:1)) / 100;
  const baseScoop = scoopTable[hLvl] ?? 20;

  const pumpPerClick = rank ? baseScoop*(1+.1*u.gloves) : Math.round(baseScoop * manualPowerMult);

  // Lv 1-5 extraction is 100% manual: 0 passive water until `pipe >= 1` is purchased
  const basePassiveLiters = !rank && u.pipe > 0 ? u.pipe * 10 : 0;
  const nominalLitersPerSec = basePassiveLiters * aquiferMult * prestigeMultiplier;

  const fallbackRiverPct = Math.max(
    0,
    Math.min(100, 100 - (state.liters / PRESTIGE_LITERS_GOAL) * 100)
  );
  const riverHealthPct = Math.max(
    0,
    Math.min(100, typeof state.riverWaterPct === 'number' ? state.riverWaterPct : fallbackRiverPct)
  );

  const litersPerSec = riverHealthPct > 0 ? nominalLitersPerSec : 0;

  let rawEnvPenalty = 0;
  if (riverHealthPct < 60) {
    rawEnvPenalty = ((60 - riverHealthPct) / 60) * 35;
  }
  const greenwashMitigationPct = rank ? u.greenwash*10 : Math.min(95, u.greenwash * 18);
  const envPenaltyPct = rawEnvPenalty * (1 - greenwashMitigationPct / 100);

  const subsidyMult = Math.pow(rank?1.09:1.32, u.subsidy);
  const globalHeatAssist = rank ? u.tears*.01 :
    Math.min(5, u.tears) * 0.035 + Math.max(0, u.tears - 5) * 0.14;

  const plotStats = {} as Record<PlotId, PlotComputedStats>;
  let mostUrgentPlotId: PlotId = 'plot_1';
  let bestNeed = -Infinity;
  let builtPlotCount = 0;
  let totalRawPlotMoney = 0;
  let totalActivePlotMoney = 0;
  let sumNetHeat = 0;
  let totalHardwareBeyondEarly = 0;
  let localHeatOpinionDrain = 0;

  for (const cfg of SERVER_PLOTS) {
    const plot = state.plots[cfg.id];
    const hw = Math.max(1, plot.hardwareLevel);
    const cool = Math.max(0, plot.coolingLevel);
    const tank = Math.max(0, plot.tankLevel);

    // Effective local reservoir volume in Liters (scales with code/hardware tier)
    const tankCapacityLiters = 26 + (hw - 1) * 5;

    // Individual server token production ($/s): scales cleanly per hardware level & plot tier
    const earlyHw = Math.min(4, hw);
    const highHw = Math.max(0, hw - 4);
    const plotTierMult = 1 + (cfg.index - 1) * 0.38;
    const basePlotMps = (0.45 * earlyHw + 2.4 * highHw) * plotTierMult;
    const plotRawMps = basePlotMps * subsidyMult * prestigeMultiplier;

    // Drastically slower, strategic heating rate mitigated by Soplador NPC (`coolingLevel`)
    const grossHeatRate = (0.11 + (hw - 1) * 0.065) * (1 + (cfg.index - 1) * 0.04);
    const coolingMitigation = Math.pow(0.84, cool);
    const activeFanCool = cool * 0.045 + (plot.water > 10 ? 0.03 : 0) + globalHeatAssist;
    const dryHeatBoost = plot.water <= 0.5 ? 0.55 + (hw - 1) * 0.08 : 0;
    // The bucket can cover two sites. Add load until the larger industrial tiers.
    const load = rank===2 ? .45 : rank===3 ? 1 : rank===4 ? .9 : rank===5 ? .55 : rank===6 ? .65 : rank===7 ? .55 : 0;
    const plotNetHeatPerSec = (grossHeatRate + load * (.93 + .12*(earlyHw-1))) * coolingMitigation + dryHeatBoost - activeFanCool;

    // Higher water consumption requiring manual hauling or salaried hauler NPCs
    const plotTierWaterFactor = 1 + (cfg.index - 1) * 0.08;
    const duty=rank ? .65+.35*Math.min(1,(cool+tank)/hw) : 1;
    const baseDrainL = duty * (1 + load * 1.9) *
      (0.28 + (hw - 1) * 0.135 + (plot.heat / 100) * 0.19) * plotTierWaterFactor;
    const drainPctPerSec = (baseDrainL / tankCapacityLiters) * 100;

    const need = computePlotNeed(plot);
    const runningMult =
      !plot.built || plot.water <= 0.5 || plot.heat >= 100 ? 0 : 1;
    const activeMps = duty * plotRawMps * runningMult * (1 - envPenaltyPct / 100);

    plotStats[cfg.id] = {
      needScore: need.score,
      reason: need.reason,
      moneyPerSec: plot.built ? activeMps : 0,
      heatPerSec: plot.built ? plotNetHeatPerSec : 0,
      drainPerSec: plot.built ? drainPctPerSec : 0,
      tankCapacityLiters,
      overallLevel: getPlotOverallLevel(plot),
    };

    if (plot.built) {
      builtPlotCount++;
      totalRawPlotMoney += plotRawMps;
      totalActivePlotMoney += activeMps;
      sumNetHeat += plotNetHeatPerSec;
      totalHardwareBeyondEarly += Math.max(0, hw - 3);
      localHeatOpinionDrain += plot.heat>=99.5?1.8:plot.heat>=84?0.7:0;
      if (need.score > bestNeed) {
        bestNeed = need.score;
        mostUrgentPlotId = cfg.id;
      }
    }
  }

  if(rank){
    let demand=0, staff=0;
    for(const id of PLOT_IDS)if(state.plots[id].built){
      const z=plotStats[id]; demand+=z.drainPerSec*z.tankCapacityLiters/100;staff+=state.plots[id].tankLevel;
    }
    const ratio=Math.min(1,Math.min(rank>=6?15:9.2,(rank>=7?10:rank===6?8:5)+.25*staff)/Math.max(.001,demand));
    for(const id of PLOT_IDS){plotStats[id].drainPerSec*=ratio;plotStats[id].moneyPerSec*=ratio}
    totalActivePlotMoney*=ratio;
    // Apply after the production cap: larger tanks require more real litres,
    // not more money per second or a multiplier on the extraction counter.
    const volume=tankScale(builtPlotCount);
    const pr=(['campaign','greenwash','tears','subsidy'] as const).some(id=>corporateRemaining(state,id)>0);
    for(const id of PLOT_IDS){
      plotStats[id].tankCapacityLiters*=volume;
      if(pr)plotStats[id].drainPerSec*=1.25;
    }
  }
  const greenwashPassive = rank ? 0 : u.greenwash * 0.5 * subsidyMult * prestigeMultiplier;
  const rawMoneyPerSec = totalRawPlotMoney + greenwashPassive;
  // The affected plot already carries its own production penalty. Do not penalize healthy plots again.
  const effectiveMoneyPerSec =
    totalActivePlotMoney + greenwashPassive * (1 - envPenaltyPct / 100);

  const avgNetHeatPerSec = builtPlotCount > 0 ? sumNetHeat / builtPlotCount : 0;

  // Public Opinion Index (-100..+100):
  // Early game (<=3 modest plots, no pipe) causes zero industrial opinion drain!
  const droughtDrain =
    riverHealthPct < 75
      ? ((75 - riverHealthPct) / 75) * 3.2 * (1 - greenwashMitigationPct / 135)
      : 0;
  const heatDrain = builtPlotCount>0 ? localHeatOpinionDrain/builtPlotCount : 0;
  const industrialDrain =
    Math.max(0, builtPlotCount - 3) * 0.08 +
    totalHardwareBeyondEarly * 0.04 +
    u.pipe * 0.1 +
    u.aquifer * 0.22;
  const prRecovery = 0.04 + u.greenwash * 0.42 + u.subsidy * 0.52;
  const drought=Math.max(0,1-riverHealthPct/75);
  const netOpinionPerSec = rank ? .04+(.04*u.greenwash+.02*u.subsidy)*(1-drought)-.08*industrialDrain-.25*heatDrain-.85*drought*drought*(1-.05*u.greenwash) : prRecovery - (droughtDrain + heatDrain + industrialDrain);

  const prCampaignCost = Math.max(150, Math.round(rawMoneyPerSec * (25+20*drought*drought)));
  const prCampaignBoost = Math.round(18 + u.greenwash * 4);

  return {
    pumpPerClick,
    carryCapacity,
    litersPerSec,
    rawMoneyPerSec,
    effectiveMoneyPerSec,
    avgNetHeatPerSec,
    netOpinionPerSec,
    prCampaignCost,
    prCampaignBoost,
    riverHealthPct,
    envPenaltyPct,
    greenwashMitigationPct,
    prestigeMultiplier,
    avatarSpeedMult,
    zoneRadiusMult,
    manualPowerMult,
    extractionStageName: getExtractionStageLabel(hLvl),
    builtPlotCount,
    mostUrgentPlotId,
    plotStats,
  };
}

export type ResolutionPresetId =
  | 'recommended'
  | '960x540'
  | '1280x720'
  | '1366x768'
  | '1600x900'
  | '1920x1080'
  | '2560x1440';

export type FixedResolutionId = Exclude<ResolutionPresetId, 'recommended'>;

export type ScaleMode = 'auto' | 'pixel_crisp' | 'wide_view';

export type HudStyle = 'standard' | 'compact' | 'high_contrast';

export type MinimapPosition =
  | 'top_right'
  | 'top_left'
  | 'bottom_right'
  | 'bottom_left'
  | 'hidden';

export type UpgradeHubContext =
  | { mode: 'operator' }
  | { mode: 'plot'; plotId: PlotId }
  | { mode: 'extraction' }
  | { mode: 'corporate' }
  | { mode: 'utilities' };

export type WorldHoverTarget =
  | { kind: 'operator' }
  | { kind: 'plot'; plotId: PlotId }
  | { kind: 'extraction' }
  | { kind: 'corporate' }
  | { kind: 'waterfall_sign' }
  | { kind: 'obstacle'; obstacleId: string };

export interface ResolutionPreset {
  id: FixedResolutionId;
  width: number;
  height: number;
  label: string;
  tag: string;
}

export interface GameSettings {
  frameLimit: FrameLimit;
  language: Language;
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  musicVolume: number;
  resolutionPreset: ResolutionPresetId;
  scaleMode: ScaleMode;
  hudOpacity: number;
  hudBlur: number;
  hudStyle: HudStyle;
  minimapPosition: MinimapPosition;
  showMapLabels: boolean;
  showMapHints: boolean;
}

export const SETTINGS_STORAGE_KEY = 'h2o_ai_settings_v1';

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { id: '960x540', width: 960, height: 540, label: '960×540', tag: 'qHD Retro' },
  { id: '1280x720', width: 1280, height: 720, label: '1280×720', tag: 'HD' },
  { id: '1366x768', width: 1366, height: 768, label: '1366×768', tag: 'Laptop' },
  { id: '1600x900', width: 1600, height: 900, label: '1600×900', tag: 'HD+' },
  { id: '1920x1080', width: 1920, height: 1080, label: '1920×1080', tag: 'Full HD' },
  { id: '2560x1440', width: 2560, height: 1440, label: '2560×1440', tag: '2K / QHD' },
];

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  frameLimit: 60,
  language: 'es',
  muted: false,
  masterVolume: 85,
  sfxVolume: 90,
  ambientVolume: 35,
  musicVolume: 35,
  resolutionPreset: 'recommended',
  scaleMode: 'auto',
  hudOpacity: 82,
  hudBlur: 10,
  hudStyle: 'standard',
  minimapPosition: 'top_right',
  showMapLabels: true,
  showMapHints: true,
};

export interface RecommendedDeviceInfo {
  preset: ResolutionPreset;
  deviceLabel: string;
  viewportW: number;
  viewportH: number;
  dpr: number;
  physicalW: number;
  physicalH: number;
}

export function detectRecommendedResolution(language:Language='es'): RecommendedDeviceInfo {
  const tr=translator(language);
  if (typeof window === 'undefined') {
    return {
      preset: RESOLUTION_PRESETS[4],
      deviceLabel: tr('device.0'),
      viewportW: 1920,
      viewportH: 1080,
      dpr: 1,
      physicalW: 1920,
      physicalH: 1080,
    };
  }

  const vw = Math.max(320, Math.round(window.innerWidth));
  const vh = Math.max(240, Math.round(window.innerHeight));
  const dpr = Math.max(1, Number((window.devicePixelRatio || 1).toFixed(2)));
  const sw = Math.max(vw, Math.round(window.screen?.width || vw));
  const sh = Math.max(vh, Math.round(window.screen?.height || vh));
  const longSide = Math.max(vw, vh) * Math.min(dpr, 2);
  const shortSide = Math.min(vw, vh) * Math.min(dpr, 2);

  let preset = RESOLUTION_PRESETS[4]; // 1920x1080
  let deviceLabel = tr('device.1');

  if (vw < 768 || (Math.min(sw, sh) < 600 && dpr >= 1.5)) {
    preset = dpr >= 2 ? RESOLUTION_PRESETS[1] : RESOLUTION_PRESETS[0];
    deviceLabel = tr('device.2');
  } else if (longSide >= 2300 && shortSide >= 1250) {
    preset = RESOLUTION_PRESETS[5]; // 2560x1440
    deviceLabel = dpr >= 1.5 ? 'Monitor Retina / HiDPI' : 'Monitor 2K / QHD';
  } else if (vw <= 1400 && vh <= 820 && dpr <= 1.25) {
    preset = RESOLUTION_PRESETS[2]; // 1366x768
    deviceLabel = tr('device.3');
  } else if (vw < 1660 && dpr <= 1.25) {
    preset = RESOLUTION_PRESETS[3]; // 1600x900
    deviceLabel = tr('device.4');
  } else {
    preset = RESOLUTION_PRESETS[4]; // 1920x1080
    deviceLabel = dpr >= 1.5 ? tr('device.5') : tr('device.1');
  }

  return {
    preset,
    deviceLabel,
    viewportW: vw,
    viewportH: vh,
    dpr,
    physicalW: Math.round(vw * dpr),
    physicalH: Math.round(vh * dpr),
  };
}

export function resolveTargetResolution(presetId: ResolutionPresetId): ResolutionPreset {
  if (presetId === 'recommended') {
    return detectRecommendedResolution().preset;
  }
  return RESOLUTION_PRESETS.find((r) => r.id === presetId) ?? RESOLUTION_PRESETS[4];
}

export function loadGameSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    let legacyMuted: boolean | undefined;
    try {
      const rawSave = localStorage.getItem(SAVE_STORAGE_KEY);
      if (rawSave) {
        const parsedSave = JSON.parse(rawSave) as Partial<GameState>;
        if (typeof parsedSave.muted === 'boolean') legacyMuted = parsedSave.muted;
      }
    } catch {
      // Ignore legacy save read error
    }

    if (!raw) {
      return {
        ...DEFAULT_GAME_SETTINGS,
        muted: legacyMuted ?? DEFAULT_GAME_SETTINGS.muted,
      };
    }

    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    // Preserve the previous listening level on first launch after the split.
    const musicVolume=parsed.musicVolume ?? parsed.ambientVolume;
    const validResIds: ResolutionPresetId[] = [
      'recommended',
      '960x540',
      '1280x720',
      '1366x768',
      '1600x900',
      '1920x1080',
      '2560x1440',
    ];
    const validScales: ScaleMode[] = ['auto', 'pixel_crisp', 'wide_view'];
    const validHudStyles: HudStyle[] = ['standard', 'compact', 'high_contrast'];
    const validMinimapPos: MinimapPosition[] = [
      'top_right',
      'top_left',
      'bottom_right',
      'bottom_left',
      'hidden',
    ];

    return {
      frameLimit: normalizeFrameLimit(parsed.frameLimit),
      language: normalizeLanguage(parsed.language),
      muted:
        typeof parsed.muted === 'boolean'
          ? parsed.muted
          : legacyMuted ?? DEFAULT_GAME_SETTINGS.muted,
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.masterVolume)))
          : DEFAULT_GAME_SETTINGS.masterVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.sfxVolume)))
          : DEFAULT_GAME_SETTINGS.sfxVolume,
      musicVolume: typeof musicVolume === 'number' && Number.isFinite(musicVolume)
        ? Math.max(0, Math.min(100, Math.round(musicVolume)))
        : DEFAULT_GAME_SETTINGS.musicVolume,
      ambientVolume:
        typeof parsed.ambientVolume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.ambientVolume)))
          : DEFAULT_GAME_SETTINGS.ambientVolume,
      resolutionPreset: validResIds.includes(parsed.resolutionPreset as ResolutionPresetId)
        ? (parsed.resolutionPreset as ResolutionPresetId)
        : DEFAULT_GAME_SETTINGS.resolutionPreset,
      scaleMode: validScales.includes(parsed.scaleMode as ScaleMode)
        ? (parsed.scaleMode as ScaleMode)
        : DEFAULT_GAME_SETTINGS.scaleMode,
      hudOpacity:
        typeof parsed.hudOpacity === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.hudOpacity)))
          : DEFAULT_GAME_SETTINGS.hudOpacity,
      hudBlur:
        typeof parsed.hudBlur === 'number'
          ? Math.max(0, Math.min(20, Math.round(parsed.hudBlur)))
          : DEFAULT_GAME_SETTINGS.hudBlur,
      hudStyle: validHudStyles.includes(parsed.hudStyle as HudStyle)
        ? (parsed.hudStyle as HudStyle)
        : DEFAULT_GAME_SETTINGS.hudStyle,
      minimapPosition: validMinimapPos.includes(parsed.minimapPosition as MinimapPosition)
        ? (parsed.minimapPosition as MinimapPosition)
        : DEFAULT_GAME_SETTINGS.minimapPosition,
      showMapLabels:
        typeof parsed.showMapLabels === 'boolean'
          ? parsed.showMapLabels
          : DEFAULT_GAME_SETTINGS.showMapLabels,
      showMapHints:
        typeof parsed.showMapHints === 'boolean'
          ? parsed.showMapHints
          : DEFAULT_GAME_SETTINGS.showMapHints,
    };
  } catch {
    return { ...DEFAULT_GAME_SETTINGS };
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function tankScale(count:number){
  return count<=6?1:count>=10?2:1.1*Math.pow(2/1.1,(count-7)/3);
}
// Percentages are persisted. Rebase them once on construction and old saves.
export function resizeTanks(s:GameState):GameState {
  if(!s.course)return s;
  const next=tankScale(PLOT_IDS.filter(id=>s.plots[id].built).length);
  const previous=s.course.tankScale??1;
  if(previous===next)return s;
  const plots={...s.plots};
  for(const id of PLOT_IDS)if(plots[id].built)
    plots[id]={...plots[id],water:Math.min(100,plots[id].water*previous/next)};
  return {...s,plots,course:{...s.course,tankScale:next}};
}
