export type UpgradeTab = 'operator' | 'extraction' | 'greenwashing';

export type UpgradeId =
  | 'boots'
  | 'aura'
  | 'gloves'
  | 'fastnav'
  | 'harvest'
  | 'pipe'
  | 'aquifer'
  | 'turbine'
  | 'tears'
  | 'greenwash'
  | 'subsidy';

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

export interface GameState {
  liters: number;
  totalLitersAllTime: number;
  money: number;
  heat: number;
  tankWater: number;
  carriedWater: number;
  riverWaterPct: number;
  weather: WeatherState;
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
  plotId: PlotId;
  x: number;
  y: number;
  facing: 'left' | 'right';
  phase: 'to_river' | 'scooping' | 'to_plot';
  scoopTimer: number;
  carriedLiters: number;
  animTime: number;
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
  const x = 318 + col * 82;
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

export function getPlotStageLabel(plot: PlotState): string {
  if (!plot.built) return 'Parcela en Venta';
  const hw = plot.hardwareLevel;
  if (hw <= 1) return 'Nv.1: 20 "if/else"';
  if (hw === 2) return 'Nv.2: Espagueti "if"';
  if (hw === 3) return 'Nv.3: Copy-Paste SO';
  if (hw === 4) return 'Nv.4: Prompt Mágico';
  if (hw === 5) return 'Nv.5: 400 "if" Anidados';
  if (hw === 6) return 'Nv.6: IA con Memes';
  if (hw === 7) return 'Nv.7: Try/Catch Gigante';
  return 'Nv.8: Singularidad "if" 8K';
}

export function getPlotBlowerStageLabel(coolingLevel: number): string {
  if (coolingLevel <= 0) return 'Sin soplador';
  if (coolingLevel === 1) return 'Soplando con la boca';
  if (coolingLevel === 2) return 'Cachetes turbo';
  if (coolingLevel === 3) return 'Abanico de papel';
  if (coolingLevel === 4) return 'Abanico doble';
  if (coolingLevel === 5) return 'Ventilador USB';
  return 'Ventilador recargable';
}

export interface HaulerSpecs {
  speed: number;
  carryLiters: number;
  modeLabel: string;
  gait: 'none' | 'crawl' | 'walk' | 'run' | 'jump';
}

export function getHaulerSpecs(tankLevel: number): HaulerSpecs {
  if (tankLevel <= 0) {
    return { speed: 0, carryLiters: 0, modeLabel: 'Sin asalariado', gait: 'none' };
  }
  if (tankLevel === 1) {
    return { speed: 32, carryLiters: 7, modeLabel: 'Gateando (7L)', gait: 'crawl' };
  }
  if (tankLevel === 2) {
    return { speed: 52, carryLiters: 10, modeLabel: 'Caminando (10L)', gait: 'walk' };
  }
  if (tankLevel === 3) {
    return { speed: 66, carryLiters: 13, modeLabel: 'Paso rápido (13L)', gait: 'walk' };
  }
  if (tankLevel === 4) {
    return { speed: 92, carryLiters: 17, modeLabel: 'Corriendo (17L)', gait: 'run' };
  }
  if (tankLevel === 5) {
    return { speed: 114, carryLiters: 22, modeLabel: 'Sprint hídrico (22L)', gait: 'run' };
  }
  return { speed: 142, carryLiters: 30, modeLabel: 'Saltando (30L)', gait: 'jump' };
}

export function getExtractionStageLabel(level: number): string {
  if (level <= 1) return 'Nv.1: A Mano';
  if (level === 2) return 'Nv.2: Cubeta';
  if (level === 3) return 'Nv.3: Doble Balde';
  if (level === 4) return 'Nv.4: Carretilla';
  return 'Nv.5: Carretilla Reforzada';
}

export function getUpgradeStageBadge(id: UpgradeId, level: number): string | null {
  switch (id) {
    case 'harvest':
      return getExtractionStageLabel(level);
    case 'boots':
      if (level === 0) return 'Suela básica';
      if (level <= 2) return 'Suela neón';
      if (level <= 4) return 'Estela cian';
      return 'Propulsión oro';
    case 'aura':
      if (level === 0) return 'Alcance base';
      if (level <= 2) return 'Anillo táctil';
      if (level <= 4) return 'Órbita ego';
      return 'Aura ejecutiva';
    case 'gloves':
      if (level === 0) return 'Sin guantes';
      if (level <= 2) return 'Guante obra';
      if (level <= 4) return 'Chispa hidráulica';
      return 'Titanio oro';
    case 'fastnav':
      return level >= 1 ? 'HUD Activo' : 'Late Game';
    case 'tears':
      if (level === 0) return 'Sin colector';
      if (level <= 2) return 'Frasco de mesa';
      if (level <= 4) return 'Crio-depósito';
      return 'Doble reservorio';
    case 'greenwash':
      if (level === 0) return 'Sin fachada';
      if (level === 1) return 'Brote plástico';
      if (level === 2) return 'Valla ECO*';
      if (level <= 4) return 'Césped falso';
      return 'Campaña total';
    default:
      return null;
  }
}

export function getUpgradeVisualAnchor(
  id: UpgradeId,
  newLevel: number,
  avatar: Pick<PlayerAvatarState, 'x' | 'y'>
): { x: number; y: number; color: string; shortTag: string; followAvatar?: boolean } {
  switch (id) {
    case 'boots':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: 'BOTAS', followAvatar: true };
    case 'aura':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: 'AURA', followAvatar: true };
    case 'gloves':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: 'GUANTES', followAvatar: true };
    case 'fastnav':
      return { x: avatar.x, y: avatar.y, color: '#73eff7', shortTag: 'GPS HUD', followAvatar: true };
    case 'harvest':
      if (newLevel >= 4) return { x: 204, y: 254, color: '#73eff7', shortTag: 'CARRETILLA' };
      if (newLevel >= 2) return { x: 204, y: 254, color: '#22d3ee', shortTag: 'CUBETAS' };
      return { x: 188, y: 260, color: '#22d3ee', shortTag: 'MANOS' };
    case 'pipe':
      if (newLevel >= 6) return { x: 252, y: 200, color: '#22d3ee', shortTag: 'TUBO+' };
      if (newLevel >= 3) return { x: 220, y: 344, color: '#22d3ee', shortTag: 'TUBO SUR' };
      return { x: 220, y: 164, color: '#22d3ee', shortTag: 'TUBO' };
    case 'aquifer':
      return { x: 176, y: 374, color: '#22d3ee', shortTag: 'ACUÍFERO' };
    case 'turbine':
      return { x: 266, y: 260, color: '#22d3ee', shortTag: 'TURBINA' };
    case 'tears':
      if (newLevel >= 6) return { x: 292, y: 292, color: '#34d399', shortTag: 'CRIO-DEV' };
      return { x: 292, y: 112, color: '#34d399', shortTag: 'LÁGRIMAS' };
    case 'greenwash':
      if (newLevel >= 2 && newLevel <= 3) return { x: 375, y: 214, color: '#34d399', shortTag: 'CARTEL ECO' };
      return { x: 740, y: 102, color: '#34d399', shortTag: 'STICKERS' };
    case 'subsidy':
      if (newLevel >= 4) return { x: 850, y: 205, color: '#34d399', shortTag: 'HELIPUERTO' };
      return { x: 852, y: 104, color: '#34d399', shortTag: 'NUBE VIP' };
  }
}

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Permanent map obstacles (River, Tienda, Fisherman Shack, Poblado)
export const BASE_SOLID_RECTS: WorldRect[] = [
  { x: 42, y: 48, w: 120, h: 426 }, // River basin water/mud boundary
  { x: 758, y: 86, w: 54, h: 50 },  // Tienda Kiosk
  { x: 204, y: 74, w: 30, h: 26 },  // Fisherman Shack NW
  { x: 574, y: 432, w: 44, h: 36 }, // Poblado: Casa de Carmen
  { x: 650, y: 442, w: 24, h: 22 }, // Poblado: Fuente del Pueblo
  { x: 704, y: 430, w: 50, h: 38 }, // Poblado: Bar "El Grifo Seco"
  { x: 784, y: 432, w: 44, h: 36 }, // Poblado: Casa de Mateo
];

export const SOLID_RECTS: WorldRect[] = [
  ...BASE_SOLID_RECTS,
  ...SERVER_PLOTS.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h })),
];

export type NpcId = 'carmen' | 'paco' | 'lucas' | 'inspectora' | 'mateo';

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

export const NPCS: NpcDef[] = [
  { id: 'carmen', name: 'Doña Carmen', role: 'Vecina de Villa Cuenca', x: 634, y: 462, shirtColor: '#f59e0b', hairColor: '#cbd5e1' },
  { id: 'paco', name: 'Don Paco', role: 'Ex-Pescador del Río', x: 184, y: 112, shirtColor: '#38bdf8', hairColor: '#94a3b8' },
  { id: 'lucas', name: 'Becario Lucas', role: 'Dev Senior (Sin Sueldo)', x: 304, y: 180, shirtColor: '#a78bfa', hairColor: '#451a03' },
  { id: 'inspectora', name: 'Inspectora Solís', role: 'Auditora "Ecológica"', x: 738, y: 158, shirtColor: '#34d399', hairColor: '#1e293b' },
  { id: 'mateo', name: 'Abuelo Mateo', role: 'Hortelano Local', x: 770, y: 466, shirtColor: '#fb7185', hairColor: '#e2e8f0' },
];

export function getNpcDialogue(
  npc: NpcDef,
  state: GameState,
  stats: DerivedStats
): string {
  const r = stats.riverHealthPct;
  const u = state.upgrades;
  const op = state.publicOpinion;
  const built = stats.builtPlotCount;

  switch (npc.id) {
    case 'carmen':
      if (op < -30) return '¡Basta de excusas! ¡Los vecinos marchan hacia las parcelas!';
      if (r < 25) return '¡Secaron todo el río para llenar 10 parcelas de gatos en 8K!';
      if (u.greenwash >= 1) return 'Nos regalaron un sticker verde mientras nos cortaban el agua.';
      if (r < 55) return 'La fuente de la plaza ya solo escupe polvo y aire caliente.';
      if (u.pipe === 0 && built <= 3) return 'Qué tranquilo el campus nuevo; apenas usan unas cubetas del río.';
      return 'Antes lavábamos en el río. Ahora el agua huele a silicio.';
    case 'paco':
      if (op < -10) return 'Todo el pueblo está furioso; hasta mis viejos amigos protestan.';
      if (r < 40) return 'Ya no queda ni un pez... solo espinas secas en el lodo.';
      if (u.aquifer >= 1) return 'Ese taladro del acuífero hace temblar hasta mis cañas.';
      if (u.pipe === 0 && u.harvest <= 1) return '¿Cogiendo agua con las manos? Así las truchas ni se enteran.';
      if (u.pipe === 0 && u.harvest >= 4) return 'Esa carretilla ya mueve buenos litros; cuidado si llenas las 10 parcelas.';
      if (r < 65) return 'Los patos se largaron ayer. Algo no va bien en la presa.';
      return 'Las truchas siguen aquí, aunque brillan un poco de noche.';
    case 'lucas':
      if (op < -20) return '¡Manifestantes afuera golpeando los racks! ¡Haz una campaña PR!';
      if (state.overheated) return '¡Alerta térmica al 100%! ¡Haz clic en el servidor caliente y enfríalo!';
      if (u.tears >= 1) return 'Ese frasco azul recicla mis lágrimas de los viernes.';
      if (built >= 6) return 'Ya van varias parcelas activas; contrata más sopladores o no daré abasto.';
      if (built <= 2) return 'Empezamos con parcelas humildes; haz clic en un servidor para mejorarlo por dentro.';
      return 'Me pagan en experiencia y promesas de acciones de la Nube.';
    case 'inspectora':
      if (op < 0) return 'Su opinión pública es negativa. Sin PR habrá disturbios.';
      if (u.subsidy >= 1) return 'Su nube soberana tiene exención total. ¡Sigan construyendo!';
      if (u.greenwash >= 1) return 'Con esas plantas de plástico ya cuentan como 100% verdes.';
      if (built <= 3 && u.pipe === 0) return 'Operación artesanal discreta: impacto público prácticamente nulo.';
      if (r < 40) return 'El río agoniza... aunque una donación lo arreglaría.';
      return 'Vengo a auditar sus parcelas hídricas... salvo que negociemos.';
    case 'mateo':
      if (op < -25) return 'Si no cuidan la cuenca ni la opinión pública, perderán el campus.';
      if (state.prestigeCount >= 1) return '¿Ahora traen glaciares del Ártico? Ya nada me sorprende.';
      if (r < 35) return 'Se murieron los conejos y mis tomates parecen cartón seco.';
      if (r < 60) return 'Las ranas callaron y la huerta se está resquebrajando.';
      return 'Mis tomates aguantan, aunque la tierra está cada vez más tibia.';
  }
}

export const PRESTIGE_LITERS_GOAL = 50_000;
export const SAVE_STORAGE_KEY = 'h2o_ai_datacenter_save_v2';

export const UPGRADE_TABS: TabDef[] = [
  { id: 'operator', label: 'Operador', accentColor: '#73eff7' },
  { id: 'extraction', label: 'Extracción', accentColor: '#22d3ee' },
  { id: 'greenwashing', label: 'Greenwashing', accentColor: '#34d399' },
];

export const UPGRADES: UpgradeDef[] = [
  // 1. Operador (Personaje - Nv. 1..5)
  {
    id: 'boots',
    tab: 'operator',
    name: 'Zapatillas "Crunch" Ergonómicas',
    exactEffect: '+14% velocidad de acarreo / nv',
    description: 'Cruza el campus de 10 parcelas más rápido del río al rack con suela evolutiva.',
    baseCost: 14,
    costGrowth: 1.58,
    maxLevel: 5,
  },
  {
    id: 'aura',
    tab: 'operator',
    name: 'Ego Corporativo Expansivo',
    exactEffect: '+16% radio de carga y entrega / nv',
    description: 'Amplía tu círculo de recogida en el río y descarga en cada parcela.',
    baseCost: 26,
    costGrowth: 1.65,
    maxLevel: 5,
    requires: { id: 'boots', level: 1 },
  },
  {
    id: 'gloves',
    tab: 'operator',
    name: 'Guantes de Obra a Titanio',
    exactEffect: '+25% velocidad de carga/entrega y +10% capacidad / nv',
    description: 'Del guante de tela al titanio: llenas y vacías más rápido en cada viaje.',
    baseCost: 34,
    costGrowth: 1.72,
    maxLevel: 5,
    requires: { id: 'aura', level: 1 },
  },
  {
    id: 'fastnav',
    tab: 'operator',
    name: 'GPS Corporativo · Navegación Rápida',
    exactEffect: 'Desbloquea botones de navegación rápida en el HUD',
    description: 'Mejora de late game: habilita atajos directos a Río, Servidor Urgente, Tienda y Poblado.',
    baseCost: 1400,
    costGrowth: 1,
    maxLevel: 1,
    requires: { id: 'gloves', level: 5 },
  },

  // 2. Extracción (Nv. 1-5 manual -> luego automatización)
  {
    id: 'harvest',
    tab: 'extraction',
    name: 'Acarreo Manual del Río',
    exactEffect: 'Capacidad: 6L (Manos) → 14-24L (Cubetas) → 40-60L (Carretilla)',
    description: 'Sin tuberías automáticas: recoge en el río y lleva agua físicamente al rack más urgente.',
    baseCost: 12,
    costGrowth: 1.72,
    maxLevel: 5,
  },
  {
    id: 'pipe',
    tab: 'extraction',
    name: 'Tubería Clandestina al Río',
    exactEffect: '+10 L/s pasivos repartidos a parcelas (inicia automatización)',
    description: 'Tras dominar la carretilla Nv.5, automatiza el flujo desde el río hacia tus parcelas.',
    baseCost: 180,
    costGrowth: 1.48,
    maxLevel: 15,
    requires: { id: 'harvest', level: 5 },
  },
  {
    id: 'aquifer',
    tab: 'extraction',
    name: 'Exprimir Acuífero Subterráneo',
    exactEffect: 'x1.6 bombeo y presión hídrica',
    description: 'Taladra hasta el manto freático fósil del Pleistoceno.',
    baseCost: 420,
    costGrowth: 1.78,
    maxLevel: 8,
    requires: { id: 'pipe', level: 1 },
  },
  {
    id: 'turbine',
    tab: 'extraction',
    name: 'Turbina Hidroeléctrica Inversa',
    exactEffect: '+85 L/s y -0.25% calor/s global',
    description: 'Usa la presión del propio río agonizante para refrigerar toda la red.',
    baseCost: 1100,
    costGrowth: 1.65,
    maxLevel: 10,
    requires: { id: 'aquifer', level: 1 },
  },

  // 3. Greenwashing (Sátira / Mitigación global)
  {
    id: 'tears',
    tab: 'greenwashing',
    name: 'Colector de Lágrimas de Devs',
    exactEffect: '-0.04% calor/s global / nv (crio-tanque)',
    description: 'De un frasco en la mesa a un depósito criogénico que asiste al campus.',
    baseCost: 22,
    costGrowth: 1.56,
    maxLevel: 10,
  },
  {
    id: 'greenwash',
    tab: 'greenwashing',
    name: 'Stickers y Macetas Verdes',
    exactEffect: '-18% multa, +$0.5/s y +0.42 opinión/s / nv',
    description: 'Brote plástico, valla "100% ECO*" y césped sintético para calmar al pueblo.',
    baseCost: 34,
    costGrowth: 1.65,
    maxLevel: 6,
    requires: { id: 'tears', level: 1 },
  },
  {
    id: 'subsidy',
    tab: 'greenwashing',
    name: 'Micro-Beca → Nube Soberana',
    exactEffect: 'x1.32 ganancias ($/s) y +0.52 opinión/s',
    description: 'De exención municipal modesta a helipuerto y respaldo estatal.',
    baseCost: 180,
    costGrowth: 1.82,
    maxLevel: 6,
    requires: { id: 'greenwash', level: 1 },
  },
];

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
      built: cfg.index === 1, // Parcela #1 empieza lista para trabajar; 2..10 se compran de uno en uno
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
    weather: { kind: 'clear', timer: 38, duration: 38 },
    plots: createInitialPlots(),
    publicOpinion: 35,
    overheated: false,
    prestigeCount: 0,
    upgrades: {
      boots: 0,
      aura: 0,
      gloves: 0,
      fastnav: 0,
      harvest: 1, // Nv.1: A Mano
      pipe: 0,
      aquifer: 0,
      turbine: 0,
      tears: 0,
      greenwash: 0,
      subsidy: 0,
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
  const carryCapacity = Math.round((carryTable[hLvl] ?? 60) * (1 + 0.1 * u.gloves));
  const baseScoop = scoopTable[hLvl] ?? 20;

  const pumpPerClick = Math.round(baseScoop * manualPowerMult);

  // Lv 1-5 extraction is 100% manual: 0 passive water until `pipe >= 1` is purchased
  const basePassiveLiters = u.pipe > 0 ? u.pipe * 10 + u.turbine * 85 : 0;
  const litersPerSec = basePassiveLiters * aquiferMult * prestigeMultiplier;

  const fallbackRiverPct = Math.max(
    0,
    Math.min(100, 100 - (state.liters / PRESTIGE_LITERS_GOAL) * 100)
  );
  const riverHealthPct = Math.max(
    0,
    Math.min(100, typeof state.riverWaterPct === 'number' ? state.riverWaterPct : fallbackRiverPct)
  );

  let rawEnvPenalty = 0;
  if (riverHealthPct < 60) {
    rawEnvPenalty = ((60 - riverHealthPct) / 60) * 35;
  }
  const greenwashMitigationPct = Math.min(95, u.greenwash * 18);
  const envPenaltyPct = rawEnvPenalty * (1 - greenwashMitigationPct / 100);

  const subsidyMult = Math.pow(1.32, u.subsidy);
  const globalHeatAssist =
    Math.min(5, u.tears) * 0.035 + Math.max(0, u.tears - 5) * 0.14 + u.turbine * 0.22;

  const plotStats = {} as Record<PlotId, PlotComputedStats>;
  let mostUrgentPlotId: PlotId = 'plot_1';
  let bestNeed = -Infinity;
  let builtPlotCount = 0;
  let totalRawPlotMoney = 0;
  let totalActivePlotMoney = 0;
  let sumNetHeat = 0;
  let totalHardwareBeyondEarly = 0;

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
    const plotNetHeatPerSec = grossHeatRate * coolingMitigation + dryHeatBoost - activeFanCool;

    // Higher water consumption requiring manual hauling or salaried hauler NPCs
    const plotTierWaterFactor = 1 + (cfg.index - 1) * 0.08;
    const baseDrainL =
      (0.28 + (hw - 1) * 0.135 + (plot.heat / 100) * 0.19) * plotTierWaterFactor;
    const drainPctPerSec = (baseDrainL / tankCapacityLiters) * 100;

    const need = computePlotNeed(plot);
    const runningMult =
      !plot.built || plot.water <= 0.5 ? 0 : plot.heat >= 99.5 ? 0.5 : 1;
    const activeMps = plotRawMps * runningMult * (1 - envPenaltyPct / 100);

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
      if (need.score > bestNeed) {
        bestNeed = need.score;
        mostUrgentPlotId = cfg.id;
      }
    }
  }

  const greenwashPassive = u.greenwash * 0.5 * subsidyMult * prestigeMultiplier;
  const rawMoneyPerSec = totalRawPlotMoney + greenwashPassive;
  let effectiveMoneyPerSec =
    totalActivePlotMoney + greenwashPassive * (1 - envPenaltyPct / 100);
  if (state.overheated) {
    effectiveMoneyPerSec *= 0.85;
  }

  const avgNetHeatPerSec = builtPlotCount > 0 ? sumNetHeat / builtPlotCount : 0;

  // Public Opinion Index (-100..+100):
  // Early game (<=3 modest plots, no pipe) causes zero industrial opinion drain!
  const droughtDrain =
    riverHealthPct < 75
      ? ((75 - riverHealthPct) / 75) * 3.2 * (1 - greenwashMitigationPct / 135)
      : 0;
  const heatDrain = state.overheated ? 1.8 : state.heat >= 84 ? 0.7 : 0;
  const industrialDrain =
    Math.max(0, builtPlotCount - 3) * 0.08 +
    totalHardwareBeyondEarly * 0.04 +
    u.pipe * 0.1 +
    u.aquifer * 0.22;
  const prRecovery = 0.04 + u.greenwash * 0.42 + u.subsidy * 0.52;
  const netOpinionPerSec = prRecovery - (droughtDrain + heatDrain + industrialDrain);

  const prCampaignCost = Math.max(12, Math.round(rawMoneyPerSec * 4.5));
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
  | { mode: 'corporate' };

export type WorldHoverTarget =
  | { kind: 'operator' }
  | { kind: 'plot'; plotId: PlotId }
  | { kind: 'extraction' }
  | { kind: 'corporate' };

export interface ResolutionPreset {
  id: FixedResolutionId;
  width: number;
  height: number;
  label: string;
  tag: string;
}

export interface GameSettings {
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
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
  muted: false,
  masterVolume: 85,
  sfxVolume: 90,
  ambientVolume: 35,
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

export function detectRecommendedResolution(): RecommendedDeviceInfo {
  if (typeof window === 'undefined') {
    return {
      preset: RESOLUTION_PRESETS[4],
      deviceLabel: 'Escritorio estándar',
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
  let deviceLabel = 'Escritorio Full HD';

  if (vw < 768 || (Math.min(sw, sh) < 600 && dpr >= 1.5)) {
    preset = dpr >= 2 ? RESOLUTION_PRESETS[1] : RESOLUTION_PRESETS[0];
    deviceLabel = 'Móvil / Pantalla compacta';
  } else if (longSide >= 2300 && shortSide >= 1250) {
    preset = RESOLUTION_PRESETS[5]; // 2560x1440
    deviceLabel = dpr >= 1.5 ? 'Monitor Retina / HiDPI' : 'Monitor 2K / QHD';
  } else if (vw <= 1400 && vh <= 820 && dpr <= 1.25) {
    preset = RESOLUTION_PRESETS[2]; // 1366x768
    deviceLabel = 'Laptop estándar';
  } else if (vw < 1660 && dpr <= 1.25) {
    preset = RESOLUTION_PRESETS[3]; // 1600x900
    deviceLabel = 'Laptop HD+ / Ventana media';
  } else {
    preset = RESOLUTION_PRESETS[4]; // 1920x1080
    deviceLabel = dpr >= 1.5 ? 'Laptop / Escritorio HiDPI' : 'Escritorio Full HD';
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
