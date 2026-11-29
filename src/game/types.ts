export type UpgradeTab = 'operator' | 'extraction' | 'servers' | 'greenwashing';

export type UpgradeId =
  | 'boots'
  | 'aura'
  | 'gloves'
  | 'harvest'
  | 'pipe'
  | 'aquifer'
  | 'turbine'
  | 'cats'
  | 'ecobot'
  | 'gpucluster'
  | 'tears'
  | 'greenwash'
  | 'subsidy';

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

export type ServerId = 'alpha' | 'beta' | 'east';

export interface ServerNodeState {
  water: number;
  heat: number;
  active: boolean;
}

export interface GameState {
  liters: number;
  totalLitersAllTime: number;
  money: number;
  heat: number;
  tankWater: number;
  carriedWater: number;
  servers: Record<ServerId, ServerNodeState>;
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
  targetServerIndex: number;
  attacking: boolean;
  retreating: boolean;
  attackTimer: number;
  hitFlash: number;
  shirtColor: string;
  phase: number;
}

export interface ServerNeedInfo {
  score: number;
  reason: string;
}

export interface DerivedStats {
  pumpPerClick: number;
  carryCapacity: number;
  tankPerManualPulse: number;
  litersPerSec: number;
  rawMoneyPerSec: number;
  effectiveMoneyPerSec: number;
  netHeatPerSec: number;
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
  serverStageName: string;
  mostUrgentServerId: ServerId;
  serverNeeds: Record<ServerId, ServerNeedInfo>;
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
  upgradeId: UpgradeId;
  x: number;
  y: number;
  color: string;
  label: string;
  life: number;
  maxLife: number;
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
  serverId?: ServerId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

export const WORLD_W = 760;
export const WORLD_H = 480;

export const STATIONS: StationDef[] = [
  { id: 'pump', zone: 'pump', label: 'RÍO · RECOGER', shortLabel: 'RÍO', x: 208, y: 242, radius: 28, color: '#22d3ee' },
  { id: 'server_alpha', zone: 'server', serverId: 'alpha', label: 'SRV ALFA', shortLabel: 'SRV A', x: 416, y: 162, radius: 28, color: '#f59e0b' },
  { id: 'server_beta', zone: 'server', serverId: 'beta', label: 'SRV BETA', shortLabel: 'SRV B', x: 436, y: 368, radius: 28, color: '#f59e0b' },
  { id: 'server_east', zone: 'server', serverId: 'east', label: 'SRV ESTE', shortLabel: 'SRV E', x: 622, y: 320, radius: 28, color: '#f59e0b' },
  { id: 'office', zone: 'office', label: 'TIENDA', shortLabel: 'TIENDA', x: 622, y: 152, radius: 28, color: '#34d399' },
];

export function getExtractionStageLabel(level: number): string {
  if (level <= 1) return 'Nv.1: A Mano';
  if (level === 2) return 'Nv.2: Cubeta';
  if (level === 3) return 'Nv.3: Doble Balde';
  if (level === 4) return 'Nv.4: Carretilla';
  return 'Nv.5: Carretilla Reforzada';
}

export function getServerStageLabel(level: number): string {
  if (level <= 1) return 'Nv.1: Mini-Rack Casero';
  if (level === 2) return 'Nv.2: Armario Doble';
  if (level === 3) return 'Nv.3: Garaje Servidor';
  if (level === 4) return 'Nv.4: Módulo Prefab';
  if (level === 5) return 'Nv.5: Centro Local';
  return `Nv.${level}: Data Center 8K`;
}

export function getUpgradeStageBadge(id: UpgradeId, level: number): string | null {
  switch (id) {
    case 'harvest':
      return getExtractionStageLabel(level);
    case 'cats':
      return getServerStageLabel(level);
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
    case 'harvest':
      if (newLevel >= 4) return { x: 204, y: 224, color: '#73eff7', shortTag: 'CARRETILLA' };
      if (newLevel >= 2) return { x: 204, y: 224, color: '#22d3ee', shortTag: 'CUBETAS' };
      return { x: 190, y: 232, color: '#22d3ee', shortTag: 'MANOS' };
    case 'pipe':
      if (newLevel >= 6) return { x: 252, y: 210, color: '#22d3ee', shortTag: 'TUBO+' };
      if (newLevel >= 3) return { x: 184, y: 330, color: '#22d3ee', shortTag: 'TUBO SUR' };
      return { x: 184, y: 140, color: '#22d3ee', shortTag: 'TUBO' };
    case 'aquifer':
      return { x: 181, y: 342, color: '#22d3ee', shortTag: 'ACUÍFERO' };
    case 'turbine':
      return { x: 296, y: 224, color: '#22d3ee', shortTag: 'TURBINA' };
    case 'cats':
      if (newLevel >= 6) return { x: 622, y: 276, color: '#f59e0b', shortTag: 'GATOS 8K' };
      if (newLevel >= 3) return { x: 416, y: 108, color: '#f59e0b', shortTag: 'RACK ALFA' };
      return { x: 436, y: 314, color: '#f59e0b', shortTag: 'MINI-RACK' };
    case 'ecobot':
      return { x: 529, y: 224, color: '#f59e0b', shortTag: 'ECOBOT' };
    case 'gpucluster':
      return { x: 299, y: 419, color: '#f59e0b', shortTag: 'GRANJA GPU' };
    case 'tears':
      if (newLevel >= 6) return { x: 374, y: 310, color: '#34d399', shortTag: 'CRIO-DEV' };
      return { x: 356, y: 102, color: '#34d399', shortTag: 'LÁGRIMAS' };
    case 'greenwash':
      if (newLevel >= 2 && newLevel <= 3) return { x: 356, y: 194, color: '#34d399', shortTag: 'CARTEL ECO' };
      return { x: 574, y: 100, color: '#34d399', shortTag: 'STICKERS' };
    case 'subsidy':
      if (newLevel >= 4) return { x: 698, y: 196, color: '#34d399', shortTag: 'HELIPUERTO' };
      return { x: 682, y: 102, color: '#34d399', shortTag: 'NUBE VIP' };
  }
}

export interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SOLID_RECTS: WorldRect[] = [
  { x: 44, y: 48, w: 124, h: 382 }, // River basin water/mud boundary
  { x: 374, y: 74, w: 84, h: 66 },  // Data Center Alfa plot
  { x: 394, y: 282, w: 84, h: 64 }, // Data Center Beta plot
  { x: 586, y: 248, w: 74, h: 58 }, // East Annex Server plot
  { x: 596, y: 78, w: 52, h: 50 },  // Greenwashing Office / Tienda Kiosk
  { x: 206, y: 82, w: 30, h: 26 },  // Fisherman Shack NW
  { x: 484, y: 394, w: 42, h: 36 }, // Poblado: Casa de Carmen
  { x: 556, y: 404, w: 22, h: 20 }, // Poblado: Fuente del Pueblo
  { x: 604, y: 392, w: 48, h: 38 }, // Poblado: Bar "El Grifo Seco"
  { x: 678, y: 394, w: 44, h: 36 }, // Poblado: Casa de Mateo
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
  { id: 'carmen', name: 'Doña Carmen', role: 'Vecina de Villa Cuenca', x: 542, y: 422, shirtColor: '#f59e0b', hairColor: '#cbd5e1' },
  { id: 'paco', name: 'Don Paco', role: 'Ex-Pescador del Río', x: 184, y: 114, shirtColor: '#38bdf8', hairColor: '#94a3b8' },
  { id: 'lucas', name: 'Becario Lucas', role: 'Dev Senior (Sin Sueldo)', x: 352, y: 144, shirtColor: '#a78bfa', hairColor: '#451a03' },
  { id: 'inspectora', name: 'Inspectora Solís', role: 'Auditora "Ecológica"', x: 566, y: 144, shirtColor: '#34d399', hairColor: '#1e293b' },
  { id: 'mateo', name: 'Abuelo Mateo', role: 'Hortelano Local', x: 666, y: 428, shirtColor: '#fb7185', hairColor: '#e2e8f0' },
];

export function getNpcDialogue(
  npc: NpcDef,
  state: GameState,
  stats: DerivedStats
): string {
  const r = stats.riverHealthPct;
  const u = state.upgrades;
  const op = state.publicOpinion;

  switch (npc.id) {
    case 'carmen':
      if (op < -30) return '¡Basta de excusas! ¡Los vecinos marchan hacia los servidores!';
      if (r < 25) return '¡Secaron todo el río para generar fotos de gatos en 8K!';
      if (u.greenwash >= 1) return 'Nos regalaron un sticker verde mientras nos cortaban el agua.';
      if (r < 55) return 'La fuente de la plaza ya solo escupe polvo y aire caliente.';
      if (u.pipe === 0 && u.cats <= 3) return 'Qué tranquilo el taller nuevo; apenas usan unas cubetas del río.';
      return 'Antes lavábamos en el río. Ahora el agua huele a silicio.';
    case 'paco':
      if (op < -10) return 'Todo el pueblo está furioso; hasta mis viejos amigos protestan.';
      if (r < 40) return 'Ya no queda ni un pez... solo espinas secas en el lodo.';
      if (u.aquifer >= 1) return 'Ese taladro del acuífero hace temblar hasta mis cañas.';
      if (u.pipe === 0 && u.harvest <= 1) return '¿Cogiendo agua con las manos? Así las truchas ni se enteran.';
      if (u.pipe === 0 && u.harvest >= 4) return 'Esa carretilla ya mueve buenos litros; cuidado si metes tuberías.';
      if (r < 65) return 'Los patos se largaron ayer. Algo no va bien en la presa.';
      return 'Las truchas siguen aquí, aunque brillan un poco de noche.';
    case 'lucas':
      if (op < -20) return '¡Manifestantes afuera golpeando el rack! ¡Haz una campaña PR!';
      if (state.overheated) return '¡Alerta al 100%! ¡Enfría los racks o nos fundimos!';
      if (u.tears >= 1) return 'Ese frasco azul recicla mis lágrimas de los viernes.';
      if (u.gpucluster >= 1) return '¿Otra granja de prompts? No dormí en 72 horas.';
      if (u.cats <= 2) return 'Empezamos con un mini-rack casero sobre una mesa; lento pero seguro.';
      return 'Me pagan en experiencia y promesas de acciones de la Nube.';
    case 'inspectora':
      if (op < 0) return 'Su opinión pública es negativa. Sin PR habrá disturbios.';
      if (u.subsidy >= 1) return 'Su nube soberana tiene exención total. ¡Sigan bombeando!';
      if (u.greenwash >= 1) return 'Con esas plantas de plástico ya cuentan como 100% verdes.';
      if (u.cats <= 5 && u.pipe === 0) return 'Operación artesanal discreta: impacto público prácticamente nulo.';
      if (r < 40) return 'El río agoniza... aunque una donación lo arreglaría.';
      return 'Vengo a auditar su consumo hídrico... salvo que negociemos.';
    case 'mateo':
      if (op < -25) return 'Si no cuidan la cuenca ni la opinión pública, perderán el campus.';
      if (state.prestigeCount >= 1) return '¿Ahora traen glaciares del Ártico? Ya nada me sorprende.';
      if (r < 35) return 'Se murieron los conejos y mis tomates parecen cartón seco.';
      if (r < 60) return 'Las ranas callaron y la huerta se está resquebrajando.';
      return 'Mis tomates aguantan, aunque la tierra está cada vez más tibia.';
  }
}

export const PRESTIGE_LITERS_GOAL = 50_000;
export const SAVE_STORAGE_KEY = 'h2o_ai_datacenter_save_v1';

export const UPGRADE_TABS: TabDef[] = [
  { id: 'operator', label: 'Operador', accentColor: '#73eff7' },
  { id: 'extraction', label: 'Extracción', accentColor: '#22d3ee' },
  { id: 'servers', label: 'Servidores IA', accentColor: '#f59e0b' },
  { id: 'greenwashing', label: 'Greenwashing', accentColor: '#34d399' },
];

export const UPGRADES: UpgradeDef[] = [
  // 1. Operador (Personaje - Nv. 1..5 early game tangible)
  {
    id: 'boots',
    tab: 'operator',
    name: 'Zapatillas "Crunch" Ergonómicas',
    exactEffect: '+14% velocidad de acarreo / nv',
    description: 'Cruza el mapa más rápido del río al rack con suela que evoluciona hasta Nv.5.',
    baseCost: 14,
    costGrowth: 1.58,
    maxLevel: 5,
  },
  {
    id: 'aura',
    tab: 'operator',
    name: 'Ego Corporativo Expansivo',
    exactEffect: '+16% radio de carga y entrega / nv',
    description: 'Amplía tu círculo de recogida en el río y descarga en servidores.',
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

  // 2. Extracción (Nv. 1-5 puramente manual: Manos -> Cubetas -> Carretillas; luego automatización)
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
    exactEffect: '+10 L/s pasivos directos a servidores (inicia automatización)',
    description: 'Tras dominar la carretilla Nv.5, automatiza el flujo desde el río.',
    baseCost: 140,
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
    baseCost: 380,
    costGrowth: 1.78,
    maxLevel: 8,
    requires: { id: 'pipe', level: 1 },
  },
  {
    id: 'turbine',
    tab: 'extraction',
    name: 'Turbina Hidroeléctrica Inversa',
    exactEffect: '+85 L/s y -2.2% calor/s',
    description: 'Usa la presión del propio río agonizante para enfriar racks.',
    baseCost: 950,
    costGrowth: 1.65,
    maxLevel: 10,
    requires: { id: 'aquifer', level: 1 },
  },

  // 3. Servidores IA (Nv. 1-5 mini-racks modestos sin impacto en opinión -> Nv.6+ gran escala)
  {
    id: 'cats',
    tab: 'servers',
    name: 'Mini-Clúster Lo-Fi → Gatos 8K',
    exactEffect: 'Nv.1–5: +$0.48/s y bajo calor (0 impacto opinión)',
    description: 'Inicia como mini-racks caseros; en Nv.3 abre Srv Este y desde Nv.6 escala a Data Center.',
    baseCost: 16,
    costGrowth: 1.68,
    maxLevel: 12,
  },
  {
    id: 'ecobot',
    tab: 'servers',
    name: 'Chatbot de "Sostenibilidad" con IA',
    exactEffect: '+$18/s, +2.4% calor/s y +0.4 opinión/s',
    description: 'Evapora agua dulce solo para responder "¡Cuida el planeta!".',
    baseCost: 340,
    costGrowth: 1.62,
    maxLevel: 10,
    requires: { id: 'cats', level: 5 },
  },
  {
    id: 'gpucluster',
    tab: 'servers',
    name: 'Granja de Prompts Inútiles',
    exactEffect: '+$58/s y +3.5% calor/s',
    description: 'Genera correos corporativos de 4 páginas que nadie leerá.',
    baseCost: 950,
    costGrowth: 1.68,
    maxLevel: 10,
    requires: { id: 'ecobot', level: 1 },
  },

  // 4. Greenwashing (Sátira / Control - Nv. 1..5 gradual)
  {
    id: 'tears',
    tab: 'greenwashing',
    name: 'Colector de Lágrimas de Devs',
    exactEffect: '-0.38% calor/s (Nv.1–5) · escala a crio-tanque',
    description: 'De un frasco en la mesa a un depósito criogénico junto al rack.',
    baseCost: 20,
    costGrowth: 1.56,
    maxLevel: 10,
  },
  {
    id: 'greenwash',
    tab: 'greenwashing',
    name: 'Stickers y Macetas Verdes',
    exactEffect: '-18% multa, +$0.6/s y +0.45 opinión/s / nv',
    description: 'Brote plástico, valla "100% ECO*" y césped sintético para calmar al pueblo.',
    baseCost: 32,
    costGrowth: 1.65,
    maxLevel: 6,
    requires: { id: 'tears', level: 1 },
  },
  {
    id: 'subsidy',
    tab: 'greenwashing',
    name: 'Micro-Beca → Nube Soberana',
    exactEffect: 'x1.35 ganancias ($/s) y +0.55 opinión/s',
    description: 'De exención municipal modesta a helipuerto y respaldo estatal.',
    baseCost: 160,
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

export function createInitialState(): GameState {
  return {
    liters: 0,
    totalLitersAllTime: 0,
    money: 0,
    heat: 12,
    tankWater: 55,
    carriedWater: 0,
    servers: {
      alpha: { water: 52, heat: 14, active: true },
      beta: { water: 74, heat: 6, active: true },
      east: { water: 100, heat: 0, active: false },
    },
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
      cats: 1, // Nv.1: Mini-Rack Casero
      ecobot: 0,
      gpucluster: 0,
      tears: 0,
      greenwash: 0,
      subsidy: 0,
    },
    lastSavedAt: Date.now(),
    muted: false,
  };
}

export function getUpgradeCost(def: UpgradeDef, level: number): number {
  const effectiveStep =
    def.id === 'harvest' || def.id === 'cats' ? Math.max(0, level - 1) : level;
  return Math.floor(def.baseCost * Math.pow(def.costGrowth, effectiveStep));
}

export function isUpgradeUnlocked(def: UpgradeDef, upgrades: Record<UpgradeId, number>): boolean {
  if (!def.requires) return true;
  return upgrades[def.requires.id] >= def.requires.level;
}

export function computeServerNeed(srv: ServerNodeState): ServerNeedInfo {
  if (!srv.active) return { score: -1, reason: 'INACTIVO' };
  const score =
    (100 - srv.water) * 1.15 +
    srv.heat * 0.95 +
    (srv.water <= 12 ? 42 : 0) +
    (srv.heat >= 85 ? 36 : 0);
  const reason =
    srv.water <= 8
      ? '¡SECO!'
      : srv.heat >= 82
      ? '¡CALOR!'
      : srv.water < 50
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
  const tankPerManualPulse = Math.round((scoopTable[hLvl] ?? 20) * (1 + 0.1 * u.gloves));

  // Lv 1-5 extraction is 100% manual: 0 passive water until `pipe >= 1` is explicitly purchased!
  const basePassiveLiters = u.pipe > 0 ? u.pipe * 10 + u.turbine * 85 : 0;
  const litersPerSec = basePassiveLiters * aquiferMult * prestigeMultiplier;

  // Servers Lv 1-5: small, slow, modest income; Lv 6+: scales up strongly
  const catsEarlyLvls = Math.min(5, u.cats);
  const catsIndustrialLvls = Math.max(0, u.cats - 5);
  const catsIncome = catsEarlyLvls * 0.48 + catsIndustrialLvls * 7.5;

  const baseMoneyPerSec =
    0.12 + catsIncome + u.greenwash * 0.6 + u.ecobot * 18 + u.gpucluster * 58;
  const subsidyMult = Math.pow(1.35, u.subsidy);
  const rawMoneyPerSec = baseMoneyPerSec * subsidyMult * prestigeMultiplier;

  const riverHealthPct = Math.max(
    0,
    Math.min(100, 100 - (state.liters / PRESTIGE_LITERS_GOAL) * 100)
  );

  let rawEnvPenalty = 0;
  if (riverHealthPct < 60) {
    rawEnvPenalty = ((60 - riverHealthPct) / 60) * 35;
  }
  const greenwashMitigationPct = Math.min(95, u.greenwash * 18);
  const envPenaltyPct = rawEnvPenalty * (1 - greenwashMitigationPct / 100);

  // Per-server urgency & effective active capacity
  const srvIds: ServerId[] = ['alpha', 'beta', 'east'];
  const serverNeeds: Record<ServerId, ServerNeedInfo> = {
    alpha: computeServerNeed(state.servers.alpha),
    beta: computeServerNeed(state.servers.beta),
    east: computeServerNeed(state.servers.east),
  };

  let mostUrgentServerId: ServerId = 'alpha';
  let bestNeed = -Infinity;
  let activeCount = 0;
  let runningPowerSum = 0;
  for (const sid of srvIds) {
    const srv = state.servers[sid];
    if (!srv.active) continue;
    activeCount++;
    if (serverNeeds[sid].score > bestNeed) {
      bestNeed = serverNeeds[sid].score;
      mostUrgentServerId = sid;
    }
    if (srv.water > 0.5) {
      runningPowerSum += srv.heat >= 99.5 ? 0.5 : 1;
    }
  }
  const serverActiveFraction = activeCount > 0 ? runningPowerSum / activeCount : 0;

  let effectiveMoneyPerSec = rawMoneyPerSec * (1 - envPenaltyPct / 100) * serverActiveFraction;
  if (state.overheated) {
    effectiveMoneyPerSec *= 0.85;
  }

  const catsHeat = catsEarlyLvls * 0.22 + catsIndustrialLvls * 1.85;
  const heatGen =
    0.06 +
    catsHeat +
    u.ecobot * 2.4 +
    u.gpucluster * 3.5 +
    (state.tankWater <= 0.5 ? 2.4 : 0);

  const tearsEarly = Math.min(5, u.tears) * 0.38;
  const tearsLate = Math.max(0, u.tears - 5) * 1.65;
  const heatCool = tearsEarly + tearsLate + u.turbine * 2.2 + (state.tankWater > 10 ? 0.12 : 0);
  const netHeatPerSec = heatGen - heatCool;

  // Public Opinion Index (-100..+100):
  // Early game (servers Lv 1-5 & manual carrying) causes zero industrial opinion drain!
  const droughtDrain =
    riverHealthPct < 75 ? ((75 - riverHealthPct) / 75) * 3.4 * (1 - greenwashMitigationPct / 135) : 0;
  const heatDrain = state.overheated ? 2.2 : state.heat >= 82 ? 0.9 : 0;
  const industrialDrain =
    catsIndustrialLvls * 0.12 +
    u.pipe * 0.1 +
    u.aquifer * 0.22 +
    u.gpucluster * 0.2;
  const prRecovery = 0.04 + u.greenwash * 0.45 + u.ecobot * 0.35 + u.subsidy * 0.55;
  const netOpinionPerSec = prRecovery - (droughtDrain + heatDrain + industrialDrain);

  const prCampaignCost = Math.max(12, Math.round(rawMoneyPerSec * 4.5));
  const prCampaignBoost = Math.round(18 + u.greenwash * 4);

  return {
    pumpPerClick,
    carryCapacity,
    tankPerManualPulse,
    litersPerSec,
    rawMoneyPerSec,
    effectiveMoneyPerSec,
    netHeatPerSec,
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
    serverStageName: getServerStageLabel(u.cats),
    mostUrgentServerId,
    serverNeeds,
  };
}
