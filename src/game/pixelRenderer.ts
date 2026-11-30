import {
  ActiveNpcDialogue,
  ActiveZone,
  DerivedStats,
  FloatingPopup,
  GameState,
  HaulerEntity,
  isPlotBuyUnlocked,
  MinimapPosition,
  NPCS,
  PlayerAvatarState,
  PLOT_CONFIG_MAP,
  PlotConfig,
  PlotId,
  ProtesterEntity,
  SERVER_PLOTS,
  STATIONS,
  UpgradeEffect,
  WeatherState,
  WORLD_H,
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
}

export interface RenderDisplayOptions {
  showMapLabels: boolean;
  showMapHints: boolean;
  minimapPosition: MinimapPosition;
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
};

const SPRITE_TREE_TOP_LUSH = [
  '..GGGGGG..',
  '.GGLLLLGG.',
  'GLLGGGGLLG',
  'GGGGGGGGGG',
  'GGGGDDDDGG',
  '.GGDDDDGG.',
  '..GGDDGG..',
  '....TT....',
];

const SPRITE_TREE_TOP_DRY = [
  '..TT..TT..',
  '.T..TT..T.',
  '..TTTTTT..',
  '.TT.TT.TT.',
  '....TT....',
  '....TK....',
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
const SPRITE_RABBIT = ['.WW.', 'WWWW', '.SS.'];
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

const AVATAR_IDLE_R = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHPPPPPH.',
  '.HHPPBPPB.',
  '..PPPPPP..',
  '..UUUNUU..',
  '.UUUUWUUU.',
  '.PUUUNUUP.',
  '..UUUUUU..',
  '..UU..UU..',
  '..UU..UU..',
  '..BB..BB..',
];
const AVATAR_WALK1_R = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHPPPPPH.',
  '.HHPPBPPB.',
  '..PPPPPP..',
  '..UUUNUU..',
  '.UUUUWUUU.',
  'PUUUUNUUU.',
  '..UUUUUUP.',
  '..UU..UU..',
  '.UU....UU.',
  '.BB....BB.',
];
const AVATAR_WALK2_R = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHPPPPPH.',
  '.HHPPBPPB.',
  '..PPPPPP..',
  '..UUUNUU..',
  '.UUUUWUUU.',
  '.UUUUNUUUP',
  '.PUUUUUU..',
  '...UUUU...',
  '..UU..UU..',
  '..BB..BB..',
];
const AVATAR_WORK_R = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HHPPPPPH.',
  '.HHPPBPPB.',
  '..PPPPPP..',
  '..UUUNUU..',
  '.UUUUWUUUP',
  '.UUUUUNUP.',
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

interface WildlifeEntity {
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

const TREE_SPOTS: [number, number][] = [
  [22, 34], [254, 34], [392, 36], [566, 36], [732, 34], [876, 38],
  [22, 224], [24, 412], [204, 488], [336, 486], [472, 488],
  [880, 290], [876, 434], [262, 384], [434, 212],
];

export class PixelSceneRenderer {
  public camera: CameraState = { x: 60, y: 60 };
  public viewW = CANVAS_W;
  public viewH = CANVAS_H;
  public renderScale = 3;
  private steam: SteamParticle[] = [];
  private lakeBubbles: LakeBubble[] = [];
  private trailParticles: TrailParticle[] = [];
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
  private birds: WildlifeEntity[] = [
    { x: 120, y: 110, vx: 22, vy: 6, phase: 0.0 },
    { x: 350, y: 190, vx: 18, vy: -8, phase: 1.3 },
    { x: 620, y: 120, vx: -20, vy: 7, phase: 2.6 },
    { x: 740, y: 390, vx: -17, vy: -6, phase: 3.9 },
    { x: 180, y: 370, vx: 19, vy: -5, phase: 5.1 },
  ];
  private pipeOffset = 0;
  private blinkTimer = 0;
  private pumpFlash = 0;
  private shakeTimer = 0;

  public setViewportSize(width: number, height: number, scale = 3): void {
    this.viewW = Math.max(200, Math.round(width));
    this.viewH = Math.max(150, Math.round(height));
    this.renderScale = Math.max(1, scale);
  }

  public snapCameraClamp(avatar: PlayerAvatarState, insets: HudInsets = DEFAULT_INSETS): void {
    const playW = Math.max(120, this.viewW - insets.left - insets.right);
    const playH = Math.max(100, this.viewH - insets.top - insets.bottom);
    const minCamX = -insets.left;
    const maxCamX = Math.max(minCamX, WORLD_W - insets.left - playW);
    const minCamY = -insets.top;
    const maxCamY = Math.max(minCamY, WORLD_H - insets.top - playH);
    this.camera.x =
      playW >= WORLD_W
        ? (WORLD_W - playW) / 2 - insets.left
        : Math.max(minCamX, Math.min(maxCamX, avatar.x - (insets.left + playW / 2)));
    this.camera.y =
      playH >= WORLD_H
        ? (WORLD_H - playH) / 2 - insets.top
        : Math.max(minCamY, Math.min(maxCamY, avatar.y - (insets.top + playH / 2)));
  }

  public triggerPumpEffect(): void {
    this.pumpFlash = 0.45;
  }

  public triggerShake(): void {
    this.shakeTimer = 0.25;
  }

  public update(
    dt: number,
    state: GameState,
    stats: DerivedStats,
    avatar: PlayerAvatarState,
    manualPumping: boolean,
    insets: HudInsets = DEFAULT_INSETS,
    weather: WeatherState = { kind: 'clear', timer: 30, duration: 30 }
  ): void {
    this.blinkTimer += dt;
    if (this.pumpFlash > 0) this.pumpFlash = Math.max(0, this.pumpFlash - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Smooth camera follow centered in the unobstructed HUD playfield
    const playW = Math.max(120, this.viewW - insets.left - insets.right);
    const playH = Math.max(100, this.viewH - insets.top - insets.bottom);
    const minCamX = -insets.left;
    const maxCamX = Math.max(minCamX, WORLD_W - insets.left - playW);
    const minCamY = -insets.top;
    const maxCamY = Math.max(minCamY, WORLD_H - insets.top - playH);

    const targetCamX =
      playW >= WORLD_W
        ? (WORLD_W - playW) / 2 - insets.left
        : Math.max(minCamX, Math.min(maxCamX, avatar.x - (insets.left + playW / 2)));
    const targetCamY =
      playH >= WORLD_H
        ? (WORLD_H - playH) / 2 - insets.top
        : Math.max(minCamY, Math.min(maxCamY, avatar.y - (insets.top + playH / 2)));

    const lerp = 1 - Math.exp(-9 * dt);
    this.camera.x += (targetCamX - this.camera.x) * lerp;
    this.camera.y += (targetCamY - this.camera.y) * lerp;

    const isActivelyPumping = this.pumpFlash > 0 || manualPumping || stats.litersPerSec > 0;
    const riverPct = stats.riverHealthPct / 100;

    if (isActivelyPumping) {
      const pumpSpeed =
        (this.pumpFlash > 0 || manualPumping ? 52 : 20) + Math.min(48, stats.litersPerSec / 6);
      this.pipeOffset = (this.pipeOffset + dt * pumpSpeed) % 1000;
    }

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
    const halfWaterW = Math.max(8, Math.round(50 * riverPct));
    const minFishX = 102 - halfWaterW + 4;
    const maxFishX = 102 + halfWaterW - 10;

    if (riverPct >= 0.4) {
      for (const f of this.fish) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < minFishX) {
          f.x = minFishX;
          f.vx = Math.abs(f.vx);
        } else if (f.x > maxFishX) {
          f.x = maxFishX;
          f.vx = -Math.abs(f.vx);
        }
        if (f.y < 72) {
          f.y = 72;
          f.vy = Math.abs(f.vy);
        } else if (f.y > 452) {
          f.y = 452;
          f.vy = -Math.abs(f.vy);
        }
      }
    }

    if (riverPct >= 0.65) {
      for (const d of this.ducks) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x < minFishX) { d.x = minFishX; d.vx = Math.abs(d.vx); }
        else if (d.x > maxFishX) { d.x = maxFishX; d.vx = -Math.abs(d.vx); }
        if (d.y < 85) { d.y = 85; d.vy = Math.abs(d.vy); }
        else if (d.y > 440) { d.y = 440; d.vy = -Math.abs(d.vy); }
      }
    }

    if (riverPct >= 0.45) {
      for (const rb of this.rabbits) {
        rb.phase += dt * 3.5;
        if (Math.sin(rb.phase) > 0.2) {
          rb.x += rb.vx * dt;
          rb.y += rb.vy * dt;
          if (rb.x < 236 || rb.x > 876) rb.vx *= -1;
          if (rb.y < 52 || rb.y > 420) rb.vy *= -1;
        }
      }
    }

    if (riverPct >= 0.65 && state.heat < 85) {
      for (const dr of this.deer) {
        dr.phase += dt;
        dr.x += Math.sin(dr.phase * 0.8) * 6 * dt;
      }
    }

    for (const b of this.birds) {
      b.phase += dt * 2;
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(b.phase) * 4 * dt;
      if (b.x < 36) { b.x = 36; b.vx = Math.abs(b.vx); }
      else if (b.x > WORLD_W - 36) { b.x = WORLD_W - 36; b.vx = -Math.abs(b.vx); }
      if (b.y < 32) { b.y = 32; b.vy = Math.abs(b.vy); }
      else if (b.y > WORLD_H - 36) { b.y = WORLD_H - 36; b.vy = -Math.abs(b.vy); }
    }

    // Lake bubbles (also boosted when rain hits the river)
    if (riverPct > 0.06) {
      const rainSplashes = weather.kind === 'rain' ? 14 : 0;
      const bubbleRate = (isActivelyPumping ? 16 : 6) * riverPct + rainSplashes;
      if (Math.random() < bubbleRate * dt) {
        const nearIntake = isActivelyPumping && Math.random() < 0.45;
        const bx = 102 + (Math.random() * 2 - 1) * Math.max(4, halfWaterW - 5);
        const by = nearIntake ? 256 + Math.random() * 28 : 70 + Math.random() * 380;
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
      if (b.y <= b.maxY || riverPct <= 0.05) {
        this.lakeBubbles.splice(i, 1);
      }
    }

    // Per-plot steam emission driven gently by built plots' individual heat
    const ventPositions: Array<{ x: number; y: number; heat: number; tint?: string }> = [];
    for (const cfg of SERVER_PLOTS) {
      const plot = state.plots[cfg.id];
      if (!plot.built) continue;
      if (plot.heat >= 14 || this.pumpFlash > 0) {
        ventPositions.push({
          x: cfg.x + Math.floor(cfg.w / 2),
          y: cfg.y + 8,
          heat: plot.heat,
        });
      }
    }
    if (state.upgrades.turbine >= 3) {
      ventPositions.push({ x: 268, y: 244, heat: 35, tint: '#73eff7' });
    }

    for (const vent of ventPositions) {
      const hNorm = vent.heat / 100;
      const emitRate = (vent.tint ? 2.5 : 0.7 + hNorm * 6.5) + (this.pumpFlash > 0 ? 1.5 : 0);
      if (Math.random() < emitRate * dt) {
        const kind: 'sm' | 'md' | 'lg' = vent.tint
          ? 'sm'
          : hNorm > 0.78
          ? Math.random() < 0.55
            ? 'lg'
            : 'md'
          : hNorm > 0.45
          ? 'md'
          : 'sm';
        this.steam.push({
          x: vent.x + Math.floor(Math.random() * 9) - 4,
          y: vent.y,
          vx: -4 + Math.random() * 10,
          vy: -10 - hNorm * 12 - Math.random() * 4,
          kind,
          life: 0,
          maxLife: 1.2 + hNorm * 0.9 + Math.random() * 0.4,
          tint: vent.tint,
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

    this.updateRain(dt, weather);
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
    weather: WeatherState = { kind: 'clear', timer: 30, duration: 30 },
    haulers: HaulerEntity[] = []
  ): void {
    const camX = Math.round(this.camera.x);
    const camY = Math.round(this.camera.y);
    const riverPct = stats.riverHealthPct / 100;
    const isActivelyPumping = this.pumpFlash > 0 || manualPumping || stats.litersPerSec > 0;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.scale(this.renderScale, this.renderScale);

    if (this.shakeTimer > 0 || (state.overheated && Math.sin(this.blinkTimer * 28) > 0.7)) {
      const mag = this.shakeTimer > 0 ? 2 : 1;
      ctx.translate(
        Math.round((Math.random() * 2 - 1) * mag),
        Math.round((Math.random() * 2 - 1) * mag)
      );
    }

    ctx.save();
    ctx.translate(-camX, -camY);

    // Layer 1: Terrain, avenues, expansion pads, Villa Cuenca plaza, trees
    this.renderTerrainLayer(ctx, state, riverPct);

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
      camX,
      camY,
      insets,
      hoverTarget
    );

    ctx.restore();

    // Weather atmospheric layer (clouds, rain tint & pixel raindrops)
    this.renderWeatherOverlay(ctx, weather);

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

    ctx.restore();
  }

  private renderWeatherOverlay(ctx: CanvasRenderingContext2D, weather: WeatherState): void {
    if (weather.kind === 'cloudy') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Slow drifting ground cloud shadows
      ctx.fillStyle = 'rgba(10, 15, 26, 0.14)';
      for (let i = 0; i < 3; i++) {
        const span = this.viewW + 160;
        const cx = ((Math.floor(this.blinkTimer * (12 + i * 3)) + i * 190) % span) - 110;
        const cy = 54 + i * Math.max(70, Math.floor(this.viewH * 0.26));
        ctx.fillRect(cx, cy, 96, 26);
        ctx.fillRect(cx + 18, cy - 8, 60, 42);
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
      ctx.font = 'bold 5px "Press Start 2P", monospace';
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
    riverPct: number
  ): void {
    const u = state.upgrades;

    // Base biome grass -> parched earth as river dries
    const grassBase = riverPct > 0.5 ? '#2d5a3c' : riverPct > 0.22 ? '#5d5836' : '#58402e';
    const grassAlt = riverPct > 0.5 ? '#356946' : riverPct > 0.22 ? '#6e663f' : '#684c36';
    ctx.fillStyle = grassBase;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle pixel turf speckles
    ctx.fillStyle = grassAlt;
    for (let gy = 24; gy < WORLD_H - 20; gy += 28) {
      for (let gx = 24; gx < WORLD_W - 20; gx += 34) {
        ctx.fillRect(gx + ((gy * 7) % 13), gy, 4, 2);
      }
    }

    // Greenwash Lv 4+: Fake bright-green astro-turf strips painted near river & courtyard
    if (u.greenwash >= 4) {
      ctx.fillStyle = '#38b764';
      ctx.fillRect(168, 200, 14, 42);
      ctx.fillRect(168, 290, 14, 38);
      ctx.fillStyle = '#a7f070';
      ctx.fillRect(170, 204, 10, 2);
      ctx.fillRect(170, 294, 10, 2);
    }

    // Perimeter industrial boundary walls
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, WORLD_W, 12);
    ctx.fillRect(0, WORLD_H - 12, WORLD_W, 12);
    ctx.fillRect(0, 0, 12, WORLD_H);
    ctx.fillRect(WORLD_W - 12, 0, 12, WORLD_H);

    ctx.fillStyle = '#475569';
    ctx.fillRect(10, 10, WORLD_W - 20, 2);
    ctx.fillRect(10, WORLD_H - 12, WORLD_W - 20, 2);
    ctx.fillRect(10, 10, 2, WORLD_H - 20);
    ctx.fillRect(WORLD_W - 12, 10, 2, WORLD_H - 20);

    // Paved Campus Avenues connecting River Pump <-> 10 Server Plots <-> Tienda <-> Villa Cuenca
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
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(152, 98, 36, 14);
    ctx.fillStyle = '#4d2b32';
    for (let px = 154; px < 186; px += 5) {
      ctx.fillRect(px, 98, 1, 14);
    }

    // Poblado "Villa Cuenca" Cobblestone Plaza & Connecting Street (SE)
    ctx.fillStyle = '#475569';
    ctx.fillRect(668, 356, 40, 66); // Street down from South Avenue
    ctx.fillStyle = '#3f4756';
    ctx.fillRect(560, 422, 288, 74);
    ctx.fillStyle = '#525e70';
    for (let cy = 426; cy < 492; cy += 8) {
      for (let cx = 566; cx < 842; cx += 12) {
        ctx.fillRect(cx + ((cy * 3) % 5), cy, 5, 3);
      }
    }

    // Village Vegetable Garden ("Huerta de Mateo")
    ctx.fillStyle = '#3f2a1d';
    ctx.fillRect(782, 472, 46, 20);
    for (let gx = 786; gx < 824; gx += 9) {
      for (let gy = 476; gy < 488; gy += 6) {
        ctx.fillStyle = riverPct > 0.55 ? '#38b764' : riverPct > 0.3 ? '#a16207' : '#573b2c';
        ctx.fillRect(gx, gy, 5, 4);
        if (riverPct > 0.65) {
          ctx.fillStyle = '#e43b44';
          ctx.fillRect(gx + 2, gy + 1, 2, 2);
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

    // Turbine pad east of Pump (242, 238, 52, 46)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(242, 238, 52, 46);
    if (u.turbine <= 0) {
      ctx.fillStyle = '#334155';
      for (let x = 242; x < 294; x += 6) {
        ctx.fillRect(x, 238, 3, 1);
        ctx.fillRect(x, 283, 3, 1);
      }
      for (let y = 238; y < 284; y += 6) {
        ctx.fillRect(242, y, 1, 3);
        ctx.fillRect(293, y, 1, 3);
      }
    } else {
      ctx.fillStyle = '#475569';
      ctx.fillRect(242, 238, 52, 2);
      ctx.fillRect(242, 282, 52, 2);
    }

    // Prestige glaciers in NW sector
    if (state.prestigeCount > 0) {
      drawMatrix(ctx, SPRITE_GLACIER, 54, 20);
      drawMatrix(ctx, SPRITE_GLACIER, 134, 22);
    }

    // Scattered top-down trees around outer campus
    for (const [tx, ty] of TREE_SPOTS) {
      if (riverPct > 0.36) {
        drawMatrix(ctx, SPRITE_TREE_TOP_LUSH, tx, ty);
      } else {
        drawMatrix(ctx, SPRITE_TREE_TOP_DRY, tx, ty);
      }
    }
  }

  private renderWaterLayer(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    riverPct: number
  ): void {
    const basinX = 46;
    const basinY = 54;
    const basinW = 112;
    const basinH = 416;

    // Sandy/muddy outer rim
    ctx.fillStyle = '#785a40';
    ctx.fillRect(basinX - 4, basinY - 4, basinW + 8, basinH + 8);
    // Dry riverbed mud
    ctx.fillStyle = '#523828';
    ctx.fillRect(basinX, basinY, basinW, basinH);
    ctx.fillStyle = '#3f2a1d';
    ctx.fillRect(basinX + 12, basinY + 12, basinW - 24, basinH - 24);

    // Cracked dry mud patterns
    ctx.fillStyle = '#24160e';
    for (let cy = basinY + 14; cy < basinY + basinH - 16; cy += 36) {
      const leftX = basinX + 8 + ((cy * 5) % 14);
      const rightX = basinX + basinW - 24 - ((cy * 3) % 10);
      ctx.fillRect(leftX, cy, 14, 1);
      ctx.fillRect(leftX + 5, cy + 1, 1, 5);
      ctx.fillRect(rightX, cy + 10, 12, 1);
      ctx.fillRect(rightX + 4, cy + 6, 1, 5);
    }

    // Shrinking water channel centered at x = 102
    const waterW = Math.round(basinW * riverPct);
    const waterH = Math.round(basinH * (0.35 + 0.65 * riverPct));
    const waterX = Math.round(102 - waterW / 2);
    const waterY = Math.round(basinY + (basinH - waterH) / 2);

    if (waterW > 4 && waterH > 8) {
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(waterX, waterY, waterW, waterH);
      ctx.fillStyle = '#2992d6';
      ctx.fillRect(waterX + 3, waterY + 3, Math.max(1, waterW - 6), Math.max(1, waterH - 6));

      ctx.fillStyle = '#73eff7';
      const wavePhase = Math.floor(this.blinkTimer * 5);
      for (let ry = waterY + 8; ry < waterY + waterH - 8; ry += 18) {
        const rx = waterX + 5 + ((ry + wavePhase * 3) % Math.max(4, waterW - 14));
        ctx.fillRect(rx, ry, Math.min(6, Math.max(2, waterW - 10)), 1);
      }

      if (riverPct >= 0.4 && waterW > 22) {
        for (const f of this.fish) {
          const clampedX = Math.max(waterX + 3, Math.min(waterX + waterW - 9, f.x));
          const clampedY = Math.max(waterY + 6, Math.min(waterY + waterH - 10, f.y));
          const goingRight = f.vx >= 0;
          const sprite = f.blue
            ? goingRight
              ? SPRITE_FISH_BR
              : SPRITE_FISH_BL
            : goingRight
            ? SPRITE_FISH_R
            : SPRITE_FISH_L;
          drawMatrix(ctx, sprite, clampedX, clampedY);
        }
      }

      if (riverPct >= 0.65 && waterW > 22) {
        for (const d of this.ducks) {
          const clampedX = Math.max(waterX + 3, Math.min(waterX + waterW - 8, d.x));
          const clampedY = Math.max(waterY + 8, Math.min(waterY + waterH - 10, d.y));
          drawMatrix(ctx, d.vx >= 0 ? SPRITE_DUCK_R : SPRITE_DUCK_L, clampedX, clampedY);
        }
      }

      for (const b of this.lakeBubbles) {
        if (b.x >= waterX && b.x <= waterX + waterW - 2 && b.y >= waterY && b.y <= waterY + waterH - 2) {
          ctx.fillStyle = b.size > 1 ? '#ffffff' : '#73eff7';
          ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
        }
      }
    }

    if (riverPct < 0.6) {
      drawMatrix(ctx, SPRITE_FEATHER, 64, 210);
      drawMatrix(ctx, SPRITE_FEATHER, 134, 366);
    }

    if (riverPct < 0.24) {
      drawMatrix(ctx, SPRITE_BONE, 72, 160);
      drawMatrix(ctx, SPRITE_BONE, 122, 314);
      drawMatrix(ctx, SPRITE_BONE, 84, 412);
    }

    for (const fr of this.frogs) {
      if (riverPct >= 0.55) {
        const hop = Math.max(0, Math.round(Math.sin(this.blinkTimer * 5 + fr.phase) * 2));
        drawMatrix(ctx, SPRITE_FROG, fr.x, fr.y - hop);
      } else if (riverPct < 0.45) {
        drawMatrix(ctx, SPRITE_SMALL_BONE, fr.x, fr.y);
      }
    }

    // Subterranean Aquifer Drill Rig (at 168, 366)
    const aqLvl = state.upgrades.aquifer;
    if (aqLvl > 0) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(166, 362, 22, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(167, 363, 20, 20);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(170, 359, 14, 12);

      const drillJitter = Math.floor(this.blinkTimer * (8 + aqLvl * 2)) % 2;
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(175 + drillJitter, 366, 4, 8);
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#22d3ee' : '#0e7490';
      ctx.fillRect(175, 371, 4, 4);

      if (aqLvl >= 2) {
        ctx.fillStyle = '#155e75';
        ctx.fillRect(165, 347, 12, 11);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(167, 349, 8, 2);
      }
      if (aqLvl >= 4) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(168, 391, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(172, 395, 6, 6);
      }
      if (aqLvl >= 6) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(168, 328, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8 + 1) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(172, 332, 6, 6);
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
    const waterFlow = isActivelyPumping && riverPct > 0.02;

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
      this.drawPipeSegment(ctx, 268, 260, 298, 260, true, '#73eff7', '#ffffff', flowShift);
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
    const plotNeed = stats.plotStats[cfg.id];
    const isNextToBuild = !plot.built && isPlotBuyUnlocked(cfg.id, state.plots);
    const isMostUrgent = plot.built && stats.mostUrgentPlotId === cfg.id;

    // Concrete/gravel parcel outline
    ctx.fillStyle = plot.built ? '#1b2430' : '#18212b';
    ctx.fillRect(cfg.x, cfg.y, cfg.w, cfg.h);

    const borderCol = isInspected
      ? '#73eff7'
      : isNextToBuild
      ? '#f59e0b'
      : '#2c394b';
    ctx.fillStyle = borderCol;
    for (let x = cfg.x; x < cfg.x + cfg.w; x += 6) {
      ctx.fillRect(x, cfg.y, 3, 1);
      ctx.fillRect(x, cfg.y + cfg.h - 1, 3, 1);
    }
    for (let y = cfg.y; y < cfg.y + cfg.h; y += 6) {
      ctx.fillRect(cfg.x, y, 1, 3);
      ctx.fillRect(cfg.x + cfg.w - 1, y, 1, 3);
    }

    // Unbuilt Parcel ("EN VENTA" / Parcela disponible)
    if (!plot.built) {
      const stakeCol = isNextToBuild ? '#feae34' : '#475569';
      ctx.fillStyle = stakeCol;
      ctx.fillRect(cfg.x + 2, cfg.y + 2, 3, 3);
      ctx.fillRect(cfg.x + cfg.w - 5, cfg.y + 2, 3, 3);
      ctx.fillRect(cfg.x + 2, cfg.y + cfg.h - 5, 3, 3);
      ctx.fillRect(cfg.x + cfg.w - 5, cfg.y + cfg.h - 5, 3, 3);

      // For-sale wooden sign post in center
      const sx = cfg.x + Math.floor(cfg.w / 2) - 10;
      const sy = cfg.y + 15;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx, sy, 20, 12);
      ctx.fillStyle = isNextToBuild ? '#f59e0b' : '#475569';
      ctx.fillRect(sx, sy, 20, 1);
      ctx.fillRect(sx, sy + 11, 20, 1);
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(sx + 9, sy + 12, 2, 7);

      if (displayOpts.showMapLabels) {
        ctx.font = 'bold 5px "Press Start 2P", monospace';
        ctx.fillStyle = isNextToBuild ? '#fcd34d' : '#64748b';
        const label = cfg.shortLabel;
        ctx.fillText(label, sx + Math.floor((20 - label.length * 5) / 2), sy + 8);
      }
      return;
    }

    // BUILT DATA CENTER — scales independently by this plot's hardwareLevel, coolingLevel
    const hw = plot.hardwareLevel;
    const cool = plot.coolingLevel;

    const sizeFrac =
      hw === 1 ? 0.56 : hw === 2 ? 0.68 : hw === 3 ? 0.8 : hw === 4 ? 0.9 : 1.0;
    const bw = Math.max(30, Math.round(cfg.w * sizeFrac));
    const bh = Math.max(26, Math.round(cfg.h * sizeFrac));
    const bx = Math.round(cfg.x + (cfg.w - bw) / 2);
    const by = Math.round(cfg.y + cfg.h - bh);

    // Selection highlight halo if currently inspected
    if (isInspected) {
      const pulse = Math.floor(this.blinkTimer * 6) % 2 === 0;
      ctx.fillStyle = pulse ? '#73eff7' : '#22d3ee';
      ctx.fillRect(cfg.x - 2, cfg.y - 2, cfg.w + 4, 2);
      ctx.fillRect(cfg.x - 2, cfg.y + cfg.h, cfg.w + 4, 2);
      ctx.fillRect(cfg.x - 2, cfg.y - 2, 2, cfg.h + 4);
      ctx.fillRect(cfg.x + cfg.w, cfg.y - 2, 2, cfg.h + 4);
    }

    // Drop shadow
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(bx + 2, by + 2, bw, bh);

    // Roof + Front Facade
    const facadeH = Math.max(10, Math.min(16, Math.round(bh * 0.34)));
    ctx.fillStyle =
      u.subsidy >= 4
        ? '#475569'
        : hw <= 2
        ? '#4d3b32'
        : hw <= 4
        ? '#334155'
        : '#3b4a5e';
    ctx.fillRect(bx, by, bw, bh - facadeH);

    // Roof trim (reflects cooling heat-sink upgrades or gold subsidy)
    ctx.fillStyle =
      cool >= 5
        ? '#73eff7'
        : u.subsidy >= 4
        ? '#ffcd75'
        : hw <= 2
        ? '#7a444a'
        : '#475569';
    ctx.fillRect(bx, by, bw, hw >= 4 || cool >= 4 ? 3 : 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by + bh - facadeH, bw, facadeH);

    // Subtle passive roof exhaust grille
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx + Math.floor(bw / 2) - 4, by + 4, 8, 5);
    ctx.fillStyle = hw >= 4 ? '#475569' : '#334155';
    ctx.fillRect(bx + Math.floor(bw / 2) - 3, by + 5, 6, 3);

    // Per-plot Soplador NPC (`coolingLevel` 1..6): stands beside plot blowing air onto racks
    // Lv.1-2: mouth blow | Lv.3-4: folding hand fan (abanico) | Lv.5-6: rechargeable handheld fan
    if (cool >= 1) {
      const sx = Math.min(cfg.x + cfg.w - 4, bx + bw + 2);
      const sy = by + bh - 10;
      const cycle = this.blinkTimer * (cool >= 5 ? 16 : cool >= 3 ? 9 : 5.5) + cfg.index;
      const puff = Math.sin(cycle) > 0;
      const shirtCol = cool >= 5 ? '#22d3ee' : cool >= 3 ? '#f59e0b' : '#94a3b8';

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
        const fanY = sy + 2 + (puff ? -2 : 1);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(sx - 4, sy + 4, 2, 1);
        ctx.fillStyle = '#fcd34d';
        ctx.fillRect(sx - 6, fanY, 3, 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(sx - 5, fanY + 1, 1, 2);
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
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(rx, ry, rackW, rackH);
      const leds = Math.max(2, Math.min(4, Math.floor((rackW - 1) / 3)));
      for (let l = 0; l < leds; l++) {
        const lit = ((Math.floor(this.blinkTimer * bSpd) + c + l) % 3) !== 0;
        ctx.fillStyle = lit && plot.water > 0.5 ? (l % 2 === 0 ? ledMain : ledAlt) : '#334155';
        ctx.fillRect(rx + 1 + l * 3, ry + 2, 2, 2);
        if (rackH >= 9) {
          ctx.fillRect(rx + 1 + l * 3, ry + 5, 2, 2);
        }
      }
    }

    // Per-plot Hardware Lv 3+: Floating Holo Cat badge (Gold at Lv 6+)
    if (hw >= 3) {
      const bob = Math.round(Math.cos(this.blinkTimer * 4 + cfg.index) * 1.5);
      drawMatrix(
        ctx,
        hw >= 6 ? SPRITE_CAT_HOLO_GOLD : SPRITE_CAT_HOLO,
        bx + bw - 10,
        by + 6 + bob
      );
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

    // Critical warning flash
    if ((plot.heat >= 95 || plot.water <= 0.5) && Math.floor(this.blinkTimer * 6) % 2 === 0) {
      ctx.fillStyle = '#e43b44';
      ctx.fillRect(bx + Math.floor(bw / 2) - 4, by - 5, 8, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + Math.floor(bw / 2) - 1, by - 3, 2, 3);
      ctx.fillRect(bx + Math.floor(bw / 2) - 1, by + 1, 2, 2);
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
      plotNeed.needScore,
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
    needScore: number,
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

    if (showUrgencyBeacon && isMostUrgent && (carrying || needScore >= 45)) {
      const bob = Math.round(Math.sin(this.blinkTimer * 7) * 1.5);
      const pulse = Math.floor(this.blinkTimer * 8) % 2 === 0;
      const tag =
        water <= 15 ? `${shortLabel}! SECO` : carrying ? `ENTREGAR ${shortLabel}` : `${shortLabel} NECESITA`;
      const tw = tag.length * 5 + 4;
      const tx = cx - Math.floor(tw / 2);
      const ty = barY - 11 + bob;
      ctx.font = 'bold 5px "Press Start 2P", monospace';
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

    // 1. Reverse Hydro-Turbine on Pad (242, 238, 52, 46)
    if (u.turbine >= 1) {
      const tx = 245;
      const ty = 241;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx + 2, ty + 2, 46, 40);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx, ty, 46, 40);
      ctx.fillStyle = '#257179';
      ctx.fillRect(tx + 3, ty + 3, 40, 34);

      const rot = Math.floor(this.blinkTimer * (6 + u.turbine * 2)) % 2;
      const r1x = u.turbine >= 3 ? tx + 13 : tx + 23;
      const r1y = ty + 20;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r1x - 8, r1y - 8, 16, 16);
      ctx.fillStyle = '#73eff7';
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
    }

    // 2. Dev Tears Collector beside Plot #1 (288, 96) & Plot #6 (288, 276)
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
    } else if (u.tears >= 4) {
      const tx = 282;
      const ty = 86;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, ty, 24, 34);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx + 1, ty + 1, 22, 32);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(tx + 4, ty + 13, 16, 17);
      ctx.fillStyle = '#73eff7';
      const dropY = ty + 8 + (Math.floor(this.blinkTimer * 6) % 5);
      ctx.fillRect(tx + 11, dropY, 2, 2);
    }
    if (u.tears >= 6) {
      const bx = 282;
      const by = 276;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, 22, 28);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(bx + 3, by + 4, 16, 20);
      ctx.fillStyle = '#a5f3fc';
      const shimmer = Math.floor(this.blinkTimer * 5) % 4;
      ctx.fillRect(bx + 5 + shimmer, by + 10, 6, 2);
    }

    // 3. Greenwashing Props: Fake Potted Trees near Tienda & "100% ECO*" Billboard in courtyard
    if (u.greenwash >= 1) {
      drawMatrix(ctx, SPRITE_FAKE_TREE, 736, 92);
      if (u.greenwash >= 3) {
        drawMatrix(ctx, SPRITE_FAKE_TREE, 736, 114);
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
    }

    // 4. Subsidy Sovereign Vault & Satellite Dish East of Tienda (834, 86)
    if (u.subsidy >= 1) {
      const vx = 834;
      const vy = 86;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(vx + 2, vy + 2, 36, 36);
      ctx.fillStyle = '#334155';
      ctx.fillRect(vx, vy, 36, 36);
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(vx, vy, 36, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(vx + 4, vy + 8, 14, 16);
      ctx.fillStyle = '#feae34';
      ctx.fillRect(vx + 8, vy + 12, 6, 8);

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
    // 1. Ground Action Circles (Pump, Tienda, and built Plot stations)
    const rxBase = Math.round(18 * stats.zoneRadiusMult);
    const ryBase = Math.round(8 * Math.min(1.35, stats.zoneRadiusMult));
    for (const st of STATIONS) {
      if (st.plotId && !state.plots[st.plotId].built) continue;

      const isUrgentTarget =
        st.plotId === stats.mostUrgentPlotId &&
        (state.carriedWater > 0 || stats.plotStats[st.plotId].needScore >= 50);

      const isInspectedTarget = st.plotId !== undefined && st.plotId === inspectedPlotId;

      const highlighted =
        (st.id === 'pump' && activeZone === 'pump') ||
        (st.zone === 'server' && activeZone === 'server' && Math.hypot(avatar.x - st.x, (avatar.y - st.y) * 1.25) <= st.radius * stats.zoneRadiusMult) ||
        (st.id === 'office' && activeZone === 'office');

      const fill =
        st.zone === 'pump'
          ? highlighted
            ? 'rgba(34, 211, 238, 0.34)'
            : 'rgba(34, 211, 238, 0.14)'
          : isUrgentTarget && state.carriedWater > 0
          ? 'rgba(34, 211, 238, 0.28)'
          : st.zone === 'server'
          ? highlighted || isInspectedTarget
            ? 'rgba(250, 204, 21, 0.32)'
            : 'rgba(250, 204, 21, 0.12)'
          : highlighted
          ? 'rgba(52, 211, 153, 0.34)'
          : 'rgba(52, 211, 153, 0.14)';

      const stroke =
        st.zone === 'pump'
          ? highlighted
            ? '#73eff7'
            : '#22d3ee'
          : isInspectedTarget
          ? '#73eff7'
          : isUrgentTarget && Math.floor(this.blinkTimer * 6) % 2 === 0
          ? state.carriedWater > 0
            ? '#73eff7'
            : '#ef4444'
          : st.zone === 'server'
          ? highlighted
            ? '#fef08a'
            : '#f59e0b'
          : highlighted
          ? '#a7f070'
          : '#34d399';

      drawPixelEllipseRing(ctx, st.x, st.y, rxBase, ryBase, fill, stroke);
    }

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

    if (u.pipe === 0) {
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
          ctx.fillStyle = '#1f6fb2';
          ctx.fillRect(194, 260, 6, 7);
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(195, 261, 4, 2);
        }
      }
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(193, 243, 26, 20);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(191, 241, 26, 20);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(195, 245, 18, 6);
      const lvY = manualPumping ? 240 + (Math.floor(this.blinkTimer * 10) % 2) * 3 : 240;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(219, lvY, 3, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(218, lvY, 5, 3);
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
          : isPlotBuyUnlocked(cfg.id, state.plots)
          ? `CONSTRUIR ${cfg.shortLabel}`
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
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(761, 89, 54, 50);
    ctx.fillStyle = '#1e3a2f';
    ctx.fillRect(758, 86, 54, 50);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(758, 86, 54, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(765, 102, 40, 18);
    ctx.fillStyle = activeZone === 'office' ? '#a7f070' : '#34d399';
    ctx.fillRect(768, 105, 15, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(787, 105, 15, 12);
    drawMatrix(ctx, SPRITE_ECO_STICKER, 781, 80);

    if (hoverTarget?.kind === 'extraction') {
      this.drawCornerBrackets(ctx, 186, 238, 36, 28, '#73eff7', 'EXTRACCIÓN');
    } else if (hoverTarget?.kind === 'corporate') {
      this.drawCornerBrackets(ctx, 755, 83, 60, 56, '#34d399', 'TIENDA / PR');
    }

    // 6. Fisherman Shack (NW) & Poblado "Villa Cuenca" (SE)
    this.renderVillageAndWildlifeProps(ctx, stats.riverHealthPct / 100, state.heat);

    // 7. Floating labels for Pump, Tienda, and built/urgent plot tags
    if (displayOpts.showMapLabels) {
      ctx.font = 'bold 5px "Press Start 2P", monospace';
      for (const st of STATIONS) {
        if (st.plotId) {
          const plot = state.plots[st.plotId];
          if (!plot.built) continue;
          const urgent = st.plotId === stats.mostUrgentPlotId && (state.carriedWater > 0 || stats.plotStats[st.plotId].needScore >= 50);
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
        const urgent = st.plotId !== undefined && st.plotId === stats.mostUrgentPlotId && (state.carriedWater > 0 || stats.plotStats[st.plotId].needScore >= 50);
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
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(x + 2, y + 2, w, h);
    ctx.fillStyle = roofCol;
    ctx.fillRect(x, y, w, h - 14);
    ctx.fillStyle = trimCol;
    ctx.fillRect(x, y + Math.floor((h - 14) / 2), w, 2);
    ctx.fillStyle = '#4d2b32';
    ctx.fillRect(x + 5, y + 3, 6, 6);
    ctx.fillStyle = '#d6c3a5';
    ctx.fillRect(x, y + h - 14, w, 14);
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(x + Math.floor(w / 2) - 4, y + h - 10, 8, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 5, y + h - 10, 6, 5);
    ctx.fillRect(x + w - 11, y + h - 10, 6, 5);
    ctx.fillStyle = riverPct > 0.5 ? '#38b764' : '#785a40';
    ctx.fillRect(x + 4, y + h - 4, 8, 2);
  }

  private renderVillageAndWildlifeProps(
    ctx: CanvasRenderingContext2D,
    riverPct: number,
    maxHeat: number
  ): void {
    // NW Fisherman Shack (204, 74, 30, 26)
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(206, 76, 30, 26);
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(204, 74, 30, 16);
    ctx.fillStyle = '#4d2b32';
    ctx.fillRect(204, 90, 30, 10);
    ctx.fillStyle = '#24160e';
    ctx.fillRect(216, 93, 6, 7);

    // Poblado "Villa Cuenca" Houses
    this.drawVillageHouse(ctx, 574, 432, 44, 36, '#b45309', '#f59e0b', riverPct);
    this.drawVillageHouse(ctx, 704, 430, 50, 38, '#334155', '#64748b', riverPct);
    this.drawVillageHouse(ctx, 784, 432, 44, 36, '#991b1b', '#ef4444', riverPct);

    // Bar Neon Sign
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(715, 435, 28, 6);
    ctx.fillStyle = riverPct < 0.45 ? '#ef4444' : '#22d3ee';
    ctx.fillRect(717, 437, 24, 2);

    // Village Stone Fountain (650, 442, 24, 22)
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(652, 444, 24, 22);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(650, 442, 24, 22);
    ctx.fillStyle = riverPct >= 0.45 ? '#2992d6' : '#3f2a1d';
    ctx.fillRect(653, 445, 18, 16);
    if (riverPct >= 0.45) {
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#73eff7' : '#ffffff';
      ctx.fillRect(660, 451, 4, 4);
    } else {
      ctx.fillStyle = '#24160e';
      ctx.fillRect(657, 451, 9, 1);
      ctx.fillRect(661, 452, 1, 6);
    }

    if (riverPct < 0.55) {
      drawMatrix(ctx, SPRITE_PROTEST_SIGN, 624, 454);
      if (riverPct < 0.32) {
        drawMatrix(ctx, SPRITE_PROTEST_SIGN, 692, 458);
      }
    }

    ctx.font = 'bold 5px "Press Start 2P", monospace';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(628, 412, 68, 9);
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(628, 412, 68, 1);
    ctx.fillRect(628, 420, 68, 1);
    ctx.fillText('VILLA CUENCA', 631, 419);

    for (const rb of this.rabbits) {
      if (riverPct >= 0.45) {
        const hop = Math.sin(rb.phase) > 0.3 ? 1 : 0;
        drawMatrix(ctx, SPRITE_RABBIT, rb.x, rb.y - hop);
      } else if (riverPct < 0.38) {
        drawMatrix(ctx, SPRITE_SMALL_BONE, rb.x, rb.y);
      }
    }

    for (const dr of this.deer) {
      if (riverPct >= 0.65 && maxHeat < 85) {
        const dirRight = Math.cos(dr.phase * 0.8) >= 0;
        drawMatrix(ctx, dirRight ? SPRITE_DEER_R : SPRITE_DEER_L, dr.x, dr.y);
      } else if (riverPct < 0.42) {
        drawMatrix(ctx, SPRITE_DEER_SKULL, dr.x, dr.y);
      }
    }
  }

  private drawWordWrappedBubble(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    name: string,
    text: string,
    camX: number,
    camY: number,
    insets: HudInsets
  ): void {
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    const words = text.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length > 26 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);
    const maxChars = Math.max(name.length, ...lines.map((l) => l.length));
    const bw = Math.min(148, maxChars * 5 + 10);
    const bh = 10 + lines.length * 8 + 4;

    const minX = camX + insets.left + 6;
    const maxX = Math.max(minX, camX + this.viewW - insets.right - bw - 6);
    const minY = camY + insets.top + 6;
    const maxY = Math.max(minY, camY + this.viewH - insets.bottom - bh - 6);
    const bx = Math.max(minX, Math.min(maxX, Math.round(cx - bw / 2)));
    const by = Math.max(minY, Math.min(maxY, Math.round(cy - bh - 16)));

    ctx.fillStyle = 'rgba(10, 14, 20, 0.94)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by + bh - 1, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillRect(bx + bw - 1, by, 1, bh);
    ctx.fillRect(Math.max(bx + 4, Math.min(bx + bw - 6, Math.round(cx) - 1)), by + bh, 3, 2);

    ctx.fillStyle = '#ffcd75';
    ctx.fillText(name.toUpperCase(), bx + 5, by + 8);
    ctx.fillStyle = '#e6edf3';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], bx + 5, by + 17 + i * 8);
    }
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
    camX: number,
    camY: number,
    insets: HudInsets,
    hoverTarget: WorldHoverTarget | null
  ): void {
    const u = state.upgrades;
    const riverPct = stats.riverHealthPct / 100;

    if (avatar.targetX !== null && avatar.targetY !== null) {
      const tx = Math.round(avatar.targetX);
      const ty = Math.round(avatar.targetY);
      if (Math.floor(this.blinkTimer * 8) % 2 === 0) {
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(tx - 3, ty, 2, 1);
        ctx.fillRect(tx + 2, ty, 2, 1);
        ctx.fillRect(tx, ty - 2, 1, 2);
        ctx.fillRect(tx, ty + 1, 1, 2);
      }
    }

    for (const tp of this.trailParticles) {
      ctx.globalAlpha = Math.max(0, 1 - tp.life / tp.maxLife);
      ctx.fillStyle = tp.color;
      ctx.fillRect(Math.round(tp.x), Math.round(tp.y), tp.size, tp.size);
    }
    ctx.globalAlpha = 1;

    // NPCs
    for (const npc of NPCS) {
      const nx = Math.round(npc.x - 4);
      const ny = Math.round(npc.y - 10 + Math.round(Math.sin(this.blinkTimer * 3 + npc.x * 0.05) * 0.6));
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(Math.round(npc.x - 3), Math.round(npc.y + 1), 6, 2);
      ctx.fillStyle = npc.hairColor;
      ctx.fillRect(nx + 1, ny, 6, 3);
      ctx.fillStyle = '#f4ccb8';
      ctx.fillRect(nx + 2, ny + 2, 4, 3);
      ctx.fillStyle = npc.shirtColor;
      ctx.fillRect(nx + 1, ny + 5, 6, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(nx + 2, ny + 9, 2, 2);
      ctx.fillRect(nx + 4, ny + 9, 2, 2);

      if (!nearbyNpc || nearbyNpc.id !== npc.id) {
        const bob = Math.round(Math.sin(this.blinkTimer * 4 + npc.y * 0.05) * 1);
        ctx.fillStyle = 'rgba(13, 17, 23, 0.85)';
        ctx.fillRect(Math.round(npc.x - 4), ny - 8 + bob, 9, 6);
        ctx.fillStyle = '#ffcd75';
        ctx.fillRect(Math.round(npc.x - 2), ny - 6 + bob, 1, 1);
        ctx.fillRect(Math.round(npc.x), ny - 6 + bob, 1, 1);
        ctx.fillRect(Math.round(npc.x + 2), ny - 6 + bob, 1, 1);
      }
    }

    // Salaried Water Hauler NPCs (`tankLevel` 1..6): Crawl -> Walk -> Run -> Jump
    for (const h of haulers) {
      const tank = state.plots[h.plotId]?.tankLevel ?? 0;
      if (tank <= 0) continue;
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

      if (h.phase === 'scooping' && Math.floor(this.blinkTimer * 10) % 2 === 0) {
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(hx - 1, hy - 14, 2, 2);
      }
    }

    // Protesters
    for (const pr of protesters) {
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

    // Playable Avatar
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

    const drawAx = Math.round(avatar.x - 5);
    const drawAy = Math.round(
      avatar.y - 11 - (avatar.walking ? Math.abs(Math.sin(avatar.walkTime * 10)) * 1 : 0)
    );
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(Math.round(avatar.x - 4), Math.round(avatar.y + 1), 8, 2);
    drawMatrix(ctx, sprite, drawAx, drawAy);

    if (u.boots > 0) {
      ctx.fillStyle =
        u.boots >= 5 ? '#ffcd75' : u.boots >= 4 ? '#a7f070' : u.boots >= 3 ? '#73eff7' : u.boots >= 2 ? '#22d3ee' : '#38bdf8';
      ctx.fillRect(drawAx + 2, drawAy + 11, 2, 1);
      ctx.fillRect(drawAx + 6, drawAy + 11, 2, 1);
    }

    if (u.gloves > 0) {
      const gloveCol =
        u.gloves >= 5 ? '#ffcd75' : u.gloves >= 4 ? '#a7f070' : u.gloves >= 3 ? '#73eff7' : u.gloves >= 2 ? '#22d3ee' : '#38bdf8';
      ctx.fillStyle = gloveCol;
      const handY = avatar.working ? drawAy + 6 : drawAy + 7;
      ctx.fillRect(drawAx + 1, handY, 2, 2);
      ctx.fillRect(drawAx + 7, handY, 2, 2);
    }

    // Manual Carry Tool on Avatar (Lv 1 Hands -> Lv 2-3 Buckets -> Lv 4-5 Wheelbarrow)
    const hLvl = Math.max(1, u.harvest || 1);
    const dirSign = avatar.facing === 'right' ? 1 : -1;
    const isAtPump = Math.hypot(avatar.x - 206, (avatar.y - 274) * 1.25) <= 32 * stats.zoneRadiusMult;
    const carryFrac = stats.carryCapacity > 0 ? Math.min(1, state.carriedWater / stats.carryCapacity) : 0;
    const hasWater = state.carriedWater > 0.05;
    const showTool = hasWater || isAtPump || u.pipe === 0;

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
        const hx = avatar.facing === 'right' ? drawAx + 8 : drawAx - 1;
        const hy = drawAy + 6;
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
      const frontX = avatar.facing === 'right' ? drawAx + 8 : drawAx - 2;
      const bkY = drawAy + 7;
      ctx.fillStyle = bkCol;
      ctx.fillRect(frontX, bkY, 4, 4);
      ctx.fillStyle = hasWater ? (carryFrac > 0.6 ? '#73eff7' : '#22d3ee') : '#0f172a';
      ctx.fillRect(frontX + 1, bkY + (hasWater ? 0 : 1), 2, 2);
      if (hLvl >= 3) {
        const backX = avatar.facing === 'right' ? drawAx - 2 : drawAx + 8;
        ctx.fillStyle = bkCol;
        ctx.fillRect(backX, bkY, 4, 4);
        ctx.fillStyle = hasWater ? (carryFrac > 0.4 ? '#73eff7' : '#22d3ee') : '#0f172a';
        ctx.fillRect(backX + 1, bkY + (hasWater ? 0 : 1), 2, 2);
      }
    } else if (hLvl >= 4 && showTool) {
      const wx = avatar.facing === 'right' ? drawAx + 9 : drawAx - 10;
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

    if (hasWater) {
      const gx = Math.round(avatar.x - 7);
      const gy = drawAy - 5;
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

    if (hoverTarget?.kind === 'operator') {
      this.drawCornerBrackets(ctx, drawAx - 3, drawAy - 2, 16, 16, '#73eff7', 'OPERADOR');
    }

    const showCrows = riverPct < 0.45 || state.overheated;
    const showSongbirds = riverPct >= 0.52 && !state.overheated;
    if (showSongbirds || showCrows) {
      for (const b of this.birds) {
        const flap = Math.floor(this.blinkTimer * 9 + b.phase) % 2 === 0;
        const bSprite = showCrows
          ? flap
            ? SPRITE_CROW_1
            : SPRITE_CROW_2
          : flap
          ? SPRITE_BIRD_1
          : SPRITE_BIRD_2;
        drawMatrix(ctx, bSprite, b.x, b.y);
      }
    }

    for (const p of this.steam) {
      const progress = p.life / p.maxLife;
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
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
      }
    }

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

    if (nearbyNpc) {
      const npcObj = NPCS.find((n) => n.id === nearbyNpc.id);
      if (npcObj) {
        this.drawWordWrappedBubble(
          ctx,
          npcObj.x,
          npcObj.y,
          nearbyNpc.name,
          nearbyNpc.text,
          camX,
          camY,
          insets
        );
      }
    }

    ctx.font = 'bold 8px "Press Start 2P", monospace';
    for (const pop of popups) {
      const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#090c10';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.globalAlpha = 1;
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
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    for (const st of displayOpts.showMapHints ? STATIONS : []) {
      if (st.plotId) {
        const plot = state.plots[st.plotId];
        if (!plot.built) continue;
        const isPrimaryUrgent = st.plotId === stats.mostUrgentPlotId;
        const isCritical = plot.water <= 16 || plot.heat >= 82;
        if (!isPrimaryUrgent && !isCritical && st.plotId !== inspectedPlotId) continue;
      }

      const sx = st.x - camX;
      const sy = st.y - camY;
      const inView =
        sx >= leftBound + 8 &&
        sx <= rightBound - 8 &&
        sy >= topBound + 8 &&
        sy <= bottomBound - 8;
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

      const labelText =
        st.zone === 'server' && anyAttacking && Math.floor(this.blinkTimer * 4) % 2 === 0
          ? 'ATAQUE'
          : isUrgentSrv
          ? `${st.shortLabel}!`
          : st.shortLabel;
      const labelW = labelText.length * 5 + 6;
      const rawBx = Math.max(leftBound, Math.min(rightBound - labelW, ix - Math.floor(labelW / 2)));
      const rawBy = Math.max(topBound + 8, Math.min(bottomBound - 2, iy));
      const { bx, by } = nudgeAroundMinimap(rawBx, rawBy, labelW, 9);

      ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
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

      ctx.fillStyle = 'rgba(10, 14, 19, 0.94)';
      ctx.fillRect(bx, by - 8, lw, 10);
      ctx.fillStyle = flashCol;
      ctx.fillRect(bx, by - 8, lw, 1);
      ctx.fillRect(bx, by + 1, lw, 1);
      ctx.fillText(text, bx + 4, by - 1);
    }

    // 3. Compact Top-Down Minimap placed in selected non-overlapping HUD corner
    if (!showMinimap) return;

    const sx = mmW / WORLD_W;
    const sy = mmH / WORLD_H;

    ctx.fillStyle = 'rgba(10, 14, 19, 0.88)';
    ctx.fillRect(mmX, mmY, mmW, mmH);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.fillRect(mmX, mmY, mmW, 1);
    ctx.fillRect(mmX, mmY + mmH - 1, mmW, 1);
    ctx.fillRect(mmX, mmY, 1, mmH);
    ctx.fillRect(mmX + mmW - 1, mmY, 1, mmH);

    // River on minimap
    ctx.fillStyle = '#1f6fb2';
    ctx.fillRect(
      mmX + Math.round(46 * sx),
      mmY + Math.round(54 * sy),
      Math.round(112 * sx),
      Math.round(416 * sy)
    );

    if (state.upgrades.turbine > 0) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(mmX + Math.round(268 * sx) - 1, mmY + Math.round(260 * sy) - 1, 2, 2);
    }

    // Poblado houses on minimap
    ctx.fillStyle = '#b45309';
    ctx.fillRect(mmX + Math.round(574 * sx), mmY + Math.round(432 * sy), 3, 2);
    ctx.fillRect(mmX + Math.round(704 * sx), mmY + Math.round(430 * sy), 3, 2);
    ctx.fillRect(mmX + Math.round(784 * sx), mmY + Math.round(432 * sy), 3, 2);

    // 10 Plots on minimap
    for (const cfg of SERVER_PLOTS) {
      const plot = state.plots[cfg.id];
      const mx = mmX + Math.round((cfg.x + cfg.w / 2) * sx) - 1;
      const my = mmY + Math.round((cfg.y + cfg.h / 2) * sy) - 1;
      if (!plot.built) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(mx, my, 2, 2);
        continue;
      }
      const isUrgent =
        cfg.id === stats.mostUrgentPlotId &&
        (state.carriedWater > 0 || stats.plotStats[cfg.id].needScore >= 55);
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
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(mmX + Math.round(206 * sx) - 1, mmY + Math.round(274 * sy) - 1, 3, 3);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(mmX + Math.round(785 * sx) - 1, mmY + Math.round(164 * sy) - 1, 3, 3);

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
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(mmX + vx0, mmY + vy0, vx1 - vx0, vy1 - vy0);
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mmX + Math.round(avatar.x * sx) - 1, mmY + Math.round(avatar.y * sy) - 1, 2, 2);
  }
}
