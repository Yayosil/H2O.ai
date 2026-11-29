import {
  ActiveNpcDialogue,
  ActiveZone,
  DerivedStats,
  FloatingPopup,
  GameState,
  NPCS,
  PlayerAvatarState,
  ProtesterEntity,
  ServerId,
  STATIONS,
  UpgradeEffect,
  WORLD_H,
  WORLD_W,
} from './types';

export const CANVAS_W = 640;
export const CANVAS_H = 360;

export interface HudInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const DEFAULT_INSETS: HudInsets = { top: 0, right: 0, bottom: 0, left: 0 };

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

export interface CameraState {
  x: number;
  y: number;
}

const TREE_SPOTS: [number, number][] = [
  [24, 34], [244, 38], [286, 36], [520, 44], [712, 42],
  [24, 198], [26, 360], [220, 434], [344, 436], [462, 444],
  [718, 200], [726, 352], [284, 312], [534, 212],
];

const BASE_PIPE_SEGMENTS: Array<{ x1: number; y1: number; x2: number; y2: number }> = [
  { x1: 120, y1: 234, x2: 208, y2: 234 }, // River intake -> Pump Station
  { x1: 208, y1: 234, x2: 332, y2: 234 }, // Pump -> Main distribution hub
  { x1: 332, y1: 118, x2: 332, y2: 314 }, // North-south manifold spine
  { x1: 332, y1: 118, x2: 374, y2: 118 }, // Spine -> Server Alfa
  { x1: 332, y1: 314, x2: 394, y2: 314 }, // Spine -> Server Beta
  { x1: 478, y1: 286, x2: 586, y2: 286 }, // Server Beta -> East Annex
];

export class PixelSceneRenderer {
  public camera: CameraState = { x: 60, y: 60 };
  public viewW = CANVAS_W;
  public viewH = CANVAS_H;
  public renderScale = 3;
  private steam: SteamParticle[] = [];
  private lakeBubbles: LakeBubble[] = [];
  private trailParticles: TrailParticle[] = [];
  private trailAccum = 0;
  private fish: LakeFish[] = [
    { x: 96, y: 120, vx: 12, vy: 4, blue: false, phase: 0 },
    { x: 112, y: 210, vx: -10, vy: 6, blue: true, phase: 1.7 },
    { x: 92, y: 310, vx: 9, vy: -5, blue: false, phase: 3.1 },
    { x: 116, y: 375, vx: -11, vy: 4, blue: true, phase: 4.5 },
  ];
  private ducks: WildlifeEntity[] = [
    { x: 92, y: 158, vx: 7, vy: 2, phase: 0 },
    { x: 114, y: 274, vx: -6, vy: 3, phase: 2.1 },
    { x: 100, y: 356, vx: 6, vy: -2, phase: 4.0 },
  ];
  private frogs: WildlifeEntity[] = [
    { x: 170, y: 186, vx: 0, vy: 0, phase: 0.4 },
    { x: 172, y: 282, vx: 0, vy: 0, phase: 1.9 },
    { x: 544, y: 396, vx: 0, vy: 0, phase: 3.2 },
    { x: 580, y: 422, vx: 0, vy: 0, phase: 4.8 },
  ];
  private rabbits: WildlifeEntity[] = [
    { x: 256, y: 66, vx: 10, vy: 4, phase: 0.3 },
    { x: 316, y: 326, vx: -9, vy: 5, phase: 1.5 },
    { x: 516, y: 68, vx: 11, vy: -4, phase: 2.8 },
    { x: 694, y: 348, vx: -8, vy: -5, phase: 4.1 },
  ];
  private deer: WildlifeEntity[] = [
    { x: 246, y: 336, vx: 6, vy: 0, phase: 0.5 },
    { x: 700, y: 58, vx: -5, vy: 0, phase: 2.7 },
  ];
  private birds: WildlifeEntity[] = [
    { x: 120, y: 110, vx: 22, vy: 6, phase: 0.0 },
    { x: 310, y: 150, vx: 18, vy: -8, phase: 1.3 },
    { x: 510, y: 110, vx: -20, vy: 7, phase: 2.6 },
    { x: 600, y: 370, vx: -17, vy: -6, phase: 3.9 },
    { x: 140, y: 330, vx: 19, vy: -5, phase: 5.1 },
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
    insets: HudInsets = DEFAULT_INSETS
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
        size: glovesLvl >= 6 ? 2 : 1,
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
    const halfWaterW = Math.max(8, Math.round(52 * riverPct));
    const minFishX = 106 - halfWaterW + 4;
    const maxFishX = 106 + halfWaterW - 10;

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
        if (f.y < 70) {
          f.y = 70;
          f.vy = Math.abs(f.vy);
        } else if (f.y > 406) {
          f.y = 406;
          f.vy = -Math.abs(f.vy);
        }
      }
    }

    // Swimming ducks inside river (vanish below 65%)
    if (riverPct >= 0.65) {
      for (const d of this.ducks) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x < minFishX) { d.x = minFishX; d.vx = Math.abs(d.vx); }
        else if (d.x > maxFishX) { d.x = maxFishX; d.vx = -Math.abs(d.vx); }
        if (d.y < 85) { d.y = 85; d.vy = Math.abs(d.vy); }
        else if (d.y > 395) { d.y = 395; d.vy = -Math.abs(d.vy); }
      }
    }

    // Meadow rabbits (roam gently when river >= 45%)
    if (riverPct >= 0.45) {
      for (const rb of this.rabbits) {
        rb.phase += dt * 3.5;
        if (Math.sin(rb.phase) > 0.2) {
          rb.x += rb.vx * dt;
          rb.y += rb.vy * dt;
          if (rb.x < 236 || rb.x > 716) rb.vx *= -1;
          if (rb.y < 52 || rb.y > 360) rb.vy *= -1;
        }
      }
    }

    // Deer pacing gently near woods (when river >= 65% and heat < 85)
    if (riverPct >= 0.65 && state.heat < 85) {
      for (const dr of this.deer) {
        dr.phase += dt;
        dr.x += Math.sin(dr.phase * 0.8) * 6 * dt;
      }
    }

    // Flying songbirds (healthy) or circling crows (wasteland / overheated)
    for (const b of this.birds) {
      b.phase += dt * 2;
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(b.phase) * 4 * dt;
      if (b.x < 36) { b.x = 36; b.vx = Math.abs(b.vx); }
      else if (b.x > WORLD_W - 36) { b.x = WORLD_W - 36; b.vx = -Math.abs(b.vx); }
      if (b.y < 32) { b.y = 32; b.vy = Math.abs(b.vy); }
      else if (b.y > WORLD_H - 36) { b.y = WORLD_H - 36; b.vy = -Math.abs(b.vy); }
    }

    // Lake bubbles
    if (riverPct > 0.06) {
      const bubbleRate = (isActivelyPumping ? 16 : 6) * riverPct;
      if (Math.random() < bubbleRate * dt) {
        const nearIntake = isActivelyPumping && Math.random() < 0.45;
        const bx = nearIntake
          ? 106 + (Math.random() * 2 - 1) * Math.max(4, halfWaterW - 4)
          : 106 + (Math.random() * 2 - 1) * Math.max(4, halfWaterW - 6);
        const by = nearIntake ? 225 + Math.random() * 26 : 68 + Math.random() * 340;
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

    // Heat-scaled steam clouds (discreet wisps in early Lv 1-5 servers, dense clouds in late game)
    const heatNorm = state.heat / 100;
    const isEarlyServer = state.upgrades.cats <= 5 && state.upgrades.ecobot === 0 && state.upgrades.gpucluster === 0;
    const extraHeatVents =
      (state.upgrades.ecobot > 0 ? 1 : 0) + (state.upgrades.gpucluster > 0 ? 1 : 0);
    const baseSteam = isEarlyServer ? 1.5 + state.upgrades.cats * 0.7 : 7;
    const steamRate =
      baseSteam + heatNorm * (isEarlyServer ? 16 : 36) + extraHeatVents * 4 + (this.pumpFlash > 0 ? 6 : 0);
    const ventPositions: Array<{ x: number; y: number; tint?: string }> =
      state.upgrades.cats <= 1 && extraHeatVents === 0
        ? [{ x: 416, y: 120 }]
        : state.upgrades.cats <= 3 && extraHeatVents === 0
        ? [
            { x: 406, y: 108 },
            { x: 432, y: 320 },
          ]
        : [
            { x: 396, y: 84 },
            { x: 436, y: 84 },
            { x: 414, y: 292 },
            { x: 454, y: 292 },
            { x: 622, y: 258 },
          ];
    if (state.upgrades.ecobot > 0) {
      ventPositions.push({ x: 544, y: 206 });
    }
    if (state.upgrades.gpucluster > 0) {
      ventPositions.push({ x: 298, y: 404 });
      if (state.upgrades.gpucluster >= 3) {
        ventPositions.push({ x: 416, y: 74 });
      }
    }
    if (state.upgrades.turbine >= 3) {
      ventPositions.push({ x: 296, y: 204, tint: '#73eff7' });
    }

    const spawnAttempts = heatNorm > 0.68 || extraHeatVents > 0 ? 3 : isEarlyServer ? 1 : 2;
    for (let a = 0; a < spawnAttempts; a++) {
      if (Math.random() < (steamRate * dt) / spawnAttempts) {
        const vent = ventPositions[Math.floor(Math.random() * ventPositions.length)];
        const kind: 'sm' | 'md' | 'lg' =
          vent.tint
            ? 'sm'
            : heatNorm > 0.72
            ? Math.random() < 0.55
              ? 'lg'
              : 'md'
            : heatNorm > 0.38
            ? Math.random() < 0.5
              ? 'md'
              : 'sm'
            : 'sm';
        this.steam.push({
          x: vent.x + Math.floor(Math.random() * 7) - 3,
          y: vent.y,
          vx: -5 + Math.random() * 12,
          vy: -11 - heatNorm * 14 - Math.random() * 5,
          kind,
          life: 0,
          maxLife: 1.4 + heatNorm * 1.1 + Math.random() * 0.5,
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
    insets: HudInsets = DEFAULT_INSETS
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

    // World-space transform
    ctx.save();
    ctx.translate(-camX, -camY);

    // Layer 1: Ground, perimeter walls, walkways, village plaza, crops, expansion pads, trees
    this.renderTerrainLayer(ctx, state, riverPct);

    // Layer 2: Water basin, receding shorelines, mud cracks, fish, ducks, frogs, bubbles, aquifer drill
    this.renderWaterLayer(ctx, state, riverPct);

    // Layer 3: Ground water pipes, clandestine bypass pipes, cryo lines, GPU power feeds
    this.renderConnectionsLayer(ctx, state, riverPct, isActivelyPumping);

    // Layer 4: Top-down Data Centers, Pump, Office, Village Houses/Fountain, Wildlife, Upgrade Modules
    this.renderStructuresLayer(ctx, state, stats, avatar, activeZone, manualPumping);

    // Layer 5: Playable character, NPCs, Protesters, birds/crows, trails, steam, upgrade bursts, popups
    this.renderEntitiesAndEffectsLayer(
      ctx,
      state,
      stats,
      popups,
      upgradeEffects,
      avatar,
      nearbyNpc,
      protesters,
      camX,
      camY,
      insets
    );

    ctx.restore();

    // Layer 6: Screen-space off-screen station & upgrade ping indicators + minimap
    this.renderScreenHUDLayer(ctx, state, stats, upgradeEffects, protesters, avatar, camX, camY, insets);

    ctx.restore();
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

    // Greenwash Lv 4+: Fake bright-green astro-turf strips painted over dry dirt around river & pads
    if (u.greenwash >= 4) {
      ctx.fillStyle = '#38b764';
      ctx.fillRect(172, 180, 14, 42);
      ctx.fillRect(172, 260, 14, 38);
      ctx.fillStyle = '#a7f070';
      ctx.fillRect(174, 184, 10, 2);
      ctx.fillRect(174, 264, 10, 2);
    }

    // Perimeter industrial boundary walls (top, bottom, left, right)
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

    // Paved walkways linking Pump <-> Server A <-> Server B <-> Office <-> East Annex
    ctx.fillStyle = '#334155';
    ctx.fillRect(194, 152, 28, 218); // North-south avenue near river pump
    ctx.fillRect(194, 152, 444, 24); // North avenue: Pump -> Server A -> Office
    ctx.fillRect(194, 356, 444, 24); // South avenue: Pump -> Server B -> East Annex
    ctx.fillRect(424, 152, 24, 224); // Central spine connecting Server A & B
    ctx.fillRect(610, 152, 24, 224); // East spine connecting Office & East Annex

    // Walkway curb highlights
    ctx.fillStyle = '#475569';
    ctx.fillRect(194, 152, 444, 2);
    ctx.fillRect(194, 356, 444, 2);

    // Dirt path to Fisherman's Pier (NW)
    ctx.fillStyle = '#6b5344';
    ctx.fillRect(178, 108, 44, 44);
    // Wooden Pier over river bank
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(154, 106, 36, 14);
    ctx.fillStyle = '#4d2b32';
    for (let px = 156; px < 188; px += 5) {
      ctx.fillRect(px, 106, 1, 14);
    }

    // Poblado "Villa Cuenca" Cobblestone Plaza & Connecting Street (SE)
    ctx.fillStyle = '#475569';
    ctx.fillRect(546, 376, 42, 20); // Link down from South Avenue
    ctx.fillStyle = '#3f4756';
    ctx.fillRect(472, 388, 256, 70);
    // Cobblestone speckles
    ctx.fillStyle = '#525e70';
    for (let cy = 392; cy < 454; cy += 8) {
      for (let cx = 478; cx < 722; cx += 12) {
        ctx.fillRect(cx + ((cy * 3) % 5), cy, 5, 3);
      }
    }

    // Village Vegetable Garden ("Huerta de Mateo") deteriorating with drought
    ctx.fillStyle = '#3f2a1d';
    ctx.fillRect(676, 434, 46, 20);
    for (let gx = 680; gx < 718; gx += 9) {
      for (let gy = 438; gy < 450; gy += 6) {
        ctx.fillStyle = riverPct > 0.55 ? '#38b764' : riverPct > 0.3 ? '#a16207' : '#573b2c';
        ctx.fillRect(gx, gy, 5, 4);
        if (riverPct > 0.65) {
          ctx.fillStyle = '#e43b44'; // tiny ripe tomatoes
          ctx.fillRect(gx + 2, gy + 1, 2, 2);
        }
      }
    }

    // Subsidy Lv 1+: VIP Red & Gold carpet leading from East Avenue to Sovereign Vault
    if (u.subsidy >= 1) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(638, 126, 46, 12);
      ctx.fillStyle = '#feae34';
      ctx.fillRect(638, 126, 46, 1);
      ctx.fillRect(638, 137, 46, 1);
    }

    // Subsidy Lv 4+: Sovereign Golden Helipad at (676, 178)
    if (u.subsidy >= 4) {
      const hx = 674;
      const hy = 174;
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

    // Expansion pads (empty dashed until unlocked by turbine / ecobot / gpucluster)
    const pads: Array<{ x: number; y: number; w: number; h: number; occupied: boolean }> = [
      { x: 268, y: 200, w: 56, h: 48, occupied: u.turbine > 0 },
      { x: 500, y: 198, w: 58, h: 52, occupied: u.ecobot > 0 },
      { x: 268, y: 396, w: 62, h: 46, occupied: u.gpucluster > 0 },
    ];
    for (const pad of pads) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
      if (!pad.occupied) {
        ctx.fillStyle = '#334155';
        for (let x = pad.x; x < pad.x + pad.w; x += 6) {
          ctx.fillRect(x, pad.y, 3, 1);
          ctx.fillRect(x, pad.y + pad.h - 1, 3, 1);
        }
        for (let y = pad.y; y < pad.y + pad.h; y += 6) {
          ctx.fillRect(pad.x, y, 1, 3);
          ctx.fillRect(pad.x + pad.w - 1, y, 1, 3);
        }
      } else {
        ctx.fillStyle = '#475569';
        ctx.fillRect(pad.x, pad.y, pad.w, 2);
        ctx.fillRect(pad.x, pad.y + pad.h - 2, pad.w, 2);
      }
    }

    // Prestige glaciers in north-west sector if colonized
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
    const basinX = 48;
    const basinY = 52;
    const basinW = 116;
    const basinH = 372;

    // Sandy/muddy outer rim
    ctx.fillStyle = '#785a40';
    ctx.fillRect(basinX - 4, basinY - 4, basinW + 8, basinH + 8);
    // Dry riverbed mud
    ctx.fillStyle = '#523828';
    ctx.fillRect(basinX, basinY, basinW, basinH);
    ctx.fillStyle = '#3f2a1d';
    ctx.fillRect(basinX + 12, basinY + 12, basinW - 24, basinH - 24);

    // Cracked dry mud patterns revealed as water recedes inward
    ctx.fillStyle = '#24160e';
    for (let cy = basinY + 14; cy < basinY + basinH - 16; cy += 34) {
      const leftX = basinX + 8 + ((cy * 5) % 14);
      const rightX = basinX + basinW - 24 - ((cy * 3) % 10);
      ctx.fillRect(leftX, cy, 14, 1);
      ctx.fillRect(leftX + 5, cy + 1, 1, 5);
      ctx.fillRect(rightX, cy + 10, 12, 1);
      ctx.fillRect(rightX + 4, cy + 6, 1, 5);
    }

    // Shrinking water channel centered at x = 106
    const waterW = Math.round(basinW * riverPct);
    const waterH = Math.round(basinH * (0.35 + 0.65 * riverPct));
    const waterX = Math.round(106 - waterW / 2);
    const waterY = Math.round(basinY + (basinH - waterH) / 2);

    if (waterW > 4 && waterH > 8) {
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(waterX, waterY, waterW, waterH);
      ctx.fillStyle = '#2992d6';
      ctx.fillRect(waterX + 3, waterY + 3, Math.max(1, waterW - 6), Math.max(1, waterH - 6));

      // Animated pixel water ripples
      ctx.fillStyle = '#73eff7';
      const wavePhase = Math.floor(this.blinkTimer * 5);
      for (let ry = waterY + 8; ry < waterY + waterH - 8; ry += 18) {
        const rx = waterX + 5 + ((ry + wavePhase * 3) % Math.max(4, waterW - 14));
        ctx.fillRect(rx, ry, Math.min(6, Math.max(2, waterW - 10)), 1);
      }

      // Top-down swimming pixel fish (disappear when water < 40%)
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

      // Top-down swimming pixel ducks (disappear below 65%)
      if (riverPct >= 0.65 && waterW > 22) {
        for (const d of this.ducks) {
          const clampedX = Math.max(waterX + 3, Math.min(waterX + waterW - 8, d.x));
          const clampedY = Math.max(waterY + 8, Math.min(waterY + waterH - 10, d.y));
          drawMatrix(ctx, d.vx >= 0 ? SPRITE_DUCK_R : SPRITE_DUCK_L, clampedX, clampedY);
        }
      }

      // Rising pixel bubbles inside lake
      for (const b of this.lakeBubbles) {
        if (b.x >= waterX && b.x <= waterX + waterW - 2 && b.y >= waterY && b.y <= waterY + waterH - 2) {
          ctx.fillStyle = b.size > 1 ? '#ffffff' : '#73eff7';
          ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
        }
      }
    }

    // Feathers left on mud shore once ducks flee (< 60%)
    if (riverPct < 0.6) {
      drawMatrix(ctx, SPRITE_FEATHER, 66, 198);
      drawMatrix(ctx, SPRITE_FEATHER, 138, 336);
    }

    // Fish skeletons on exposed dry shore below 24%
    if (riverPct < 0.24) {
      drawMatrix(ctx, SPRITE_BONE, 74, 154);
      drawMatrix(ctx, SPRITE_BONE, 124, 294);
      drawMatrix(ctx, SPRITE_BONE, 86, 368);
    }

    // Shoreline & Plaza Frogs (alive >= 55%, small dried remains < 45%)
    for (const fr of this.frogs) {
      if (riverPct >= 0.55) {
        const hop = Math.max(0, Math.round(Math.sin(this.blinkTimer * 5 + fr.phase) * 2));
        drawMatrix(ctx, SPRITE_FROG, fr.x, fr.y - hop);
      } else if (riverPct < 0.45) {
        drawMatrix(ctx, SPRITE_SMALL_BONE, fr.x, fr.y);
      }
    }

    // Upgrade Visual: Subterranean Aquifer Drill Rig (scales across levels 1..8)
    const aqLvl = state.upgrades.aquifer;
    if (aqLvl > 0) {
      // Main drill platform
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(171, 333, 22, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(172, 334, 20, 20);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(175, 330, 14, 12);

      // Vibrating / spinning drill bit
      const drillJitter = Math.floor(this.blinkTimer * (8 + aqLvl * 2)) % 2;
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(180 + drillJitter, 337, 4, 8);
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#22d3ee' : '#0e7490';
      ctx.fillRect(180, 342, 4, 4);

      // Lv 2+: Pressurized tank cylinder beside drill
      if (aqLvl >= 2) {
        ctx.fillStyle = '#155e75';
        ctx.fillRect(169, 318, 12, 11);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(171, 320, 8, 2);
      }

      // Lv 4+: Twin auxiliary bore-well south
      if (aqLvl >= 4) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(173, 362, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(177, 366, 6, 6);
      }

      // Lv 6+: Second auxiliary bore-well north + deep groundwater surge ring
      if (aqLvl >= 6) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(173, 298, 14, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 8 + 1) % 2 === 0 ? '#73eff7' : '#1f6fb2';
        ctx.fillRect(177, 302, 6, 6);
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
      // Automated industrial pipelines (only appear once pipe >= 1 is unlocked after manual Lv 5)
      for (const seg of BASE_PIPE_SEGMENTS) {
        this.drawPipeSegment(
          ctx,
          seg.x1,
          seg.y1,
          seg.x2,
          seg.y2,
          waterFlow,
          '#22d3ee',
          dashCol,
          flowShift,
          u.pipe >= 10
        );
      }

      // Upgrade Visual: Clandestine Bypass Pipes (pipe Lv 1, 3, 6, 10+)
      this.drawPipeSegment(ctx, 124, 140, 252, 140, waterFlow, '#22d3ee', dashCol, flowShift);
      this.drawPipeSegment(ctx, 252, 140, 252, 234, waterFlow, '#22d3ee', dashCol, flowShift);
      if (u.pipe >= 3) {
        this.drawPipeSegment(ctx, 124, 330, 240, 330, waterFlow, '#22d3ee', dashCol, flowShift);
        this.drawPipeSegment(ctx, 240, 234, 240, 330, waterFlow, '#22d3ee', dashCol, flowShift);
      }
    }
    if (u.pipe >= 6) {
      // Booster pressure valves
      const pulse = Math.floor(this.blinkTimer * 8) % 2 === 0;
      const valves: [number, number][] = [[182, 140], [182, 330], [252, 198]];
      for (const [vx, vy] of valves) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(vx - 4, vy - 4, 8, 8);
        ctx.fillStyle = pulse ? '#73eff7' : '#0891b2';
        ctx.fillRect(vx - 2, vy - 2, 4, 4);
      }
    }

    // Aquifer feed pipe into south bypass / manifold
    if (u.aquifer >= 1) {
      this.drawPipeSegment(ctx, 190, 342, 240, 342, riverPct > 0.01, '#06b6d4', '#73eff7', flowShift);
      this.drawPipeSegment(ctx, 240, 314, 240, 342, riverPct > 0.01, '#06b6d4', '#73eff7', flowShift);
    }

    // Turbine cooling return line into main manifold
    if (u.turbine >= 1) {
      this.drawPipeSegment(ctx, 296, 234, 296, 248, true, '#73eff7', '#ffffff', flowShift);
    }

    // EcoBot thirsty water tap from Server Alfa -> East spine
    if (u.ecobot >= 1) {
      this.drawPipeSegment(ctx, 458, 122, 528, 122, waterFlow, '#34d399', '#a7f070', flowShift);
      this.drawPipeSegment(ctx, 528, 122, 528, 198, waterFlow, '#34d399', '#a7f070', flowShift);
    }

    // Tears cryo line feeding Server Alfa (and Server Beta at Lv 6+)
    if (u.tears >= 1) {
      this.drawPipeSegment(ctx, 366, 100, 374, 100, true, '#73eff7', '#ffffff', flowShift);
    }
    if (u.tears >= 6) {
      this.drawPipeSegment(ctx, 384, 308, 394, 308, true, '#73eff7', '#ffffff', flowShift);
    }

    // GPU Cluster orange power cables connecting Pad 3 -> Server Beta
    if (u.gpucluster >= 1) {
      ctx.fillStyle = '#4d2b32';
      ctx.fillRect(330, 412, 72, 4);
      ctx.fillRect(398, 346, 4, 70);
      const sparkPos = (Math.floor(this.blinkTimer * 24) % 12) * 6;
      ctx.fillStyle = '#feae34';
      ctx.fillRect(330 + sparkPos, 413, 4, 2);
    }
  }

  private drawServerBuilding(
    ctx: CanvasRenderingContext2D,
    plotX: number,
    plotY: number,
    plotW: number,
    plotH: number,
    state: GameState,
    stats: DerivedStats,
    tag: 'ALFA' | 'BETA' | 'ESTE'
  ): void {
    const u = state.upgrades;
    const srvId: ServerId = tag === 'ALFA' ? 'alpha' : tag === 'BETA' ? 'beta' : 'east';
    const srv = state.servers[srvId];
    const isMostUrgent = srv.active && stats.mostUrgentServerId === srvId;
    const needInfo = stats.serverNeeds[srvId];
    const serverTier =
      u.ecobot > 0 || u.gpucluster > 0 ? 6 : Math.min(6, Math.max(1, u.cats));

    // Reserved plot concrete slab / gravel pad so expansion space stays readable
    ctx.fillStyle = '#1b2430';
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.fillStyle = '#2c394b';
    for (let x = plotX; x < plotX + plotW; x += 8) {
      ctx.fillRect(x, plotY, 4, 1);
      ctx.fillRect(x, plotY + plotH - 1, 4, 1);
    }
    for (let y = plotY; y < plotY + plotH; y += 8) {
      ctx.fillRect(plotX, y, 1, 4);
      ctx.fillRect(plotX + plotW - 1, y, 1, 4);
    }

    // East annex stays empty gravel lot at Lv 1-2 before relay cabinet arrives at Lv 3
    if (tag === 'ESTE' && serverTier <= 2) {
      ctx.fillStyle = '#feae34';
      ctx.fillRect(plotX + 2, plotY + 2, 3, 3);
      ctx.fillRect(plotX + plotW - 5, plotY + 2, 3, 3);
      ctx.fillRect(plotX + 2, plotY + plotH - 5, 3, 3);
      ctx.fillRect(plotX + plotW - 5, plotY + plotH - 5, 3, 3);
      if (serverTier === 2) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(plotX + 8, plotY + 8, plotW - 16, plotH - 16);
      }
      return;
    }

    // Beta is a tiny folding table / cardboard node at Lv 1
    if (tag === 'BETA' && serverTier === 1) {
      const mx = plotX + Math.floor(plotW / 2) - 11;
      const my = plotY + plotH - 22;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(mx + 2, my + 2, 22, 16);
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(mx, my, 22, 14);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(mx + 4, my + 3, 14, 8);
      const blink = Math.floor(this.blinkTimer * 3) % 2 === 0;
      ctx.fillStyle =
        srv.water <= 0.5
          ? '#475569'
          : srv.heat >= 75
          ? '#e43b44'
          : blink
          ? '#38b764'
          : '#334155';
      ctx.fillRect(mx + 6, my + 6, 2, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(mx + 12, my + 5, 4, 4);
      this.drawServerBarsAndUrgency(ctx, plotX + plotW / 2, my - 9, srv.water, srv.heat, isMostUrgent, state.carriedWater > 0, needInfo.score);
      return;
    }

    // Progressive footprint (Lv 1 tiny -> Lv 2-3 modest shed -> Lv 4-5 modular -> Lv 6+ full DC)
    const sizeFrac =
      serverTier === 1
        ? 0.42
        : serverTier === 2
        ? 0.56
        : serverTier === 3
        ? 0.7
        : serverTier === 4
        ? 0.84
        : serverTier === 5
        ? 0.94
        : 1.0;

    const subScale = tag === 'ALFA' ? 1 : tag === 'BETA' ? 0.86 : 0.76;
    const bw = Math.max(28, Math.round(plotW * Math.min(1, sizeFrac * (serverTier >= 6 ? 1 : subScale + 0.14))));
    const bh = Math.max(24, Math.round(plotH * Math.min(1, sizeFrac * (serverTier >= 6 ? 1 : subScale + 0.14))));
    const bx = Math.round(plotX + (plotW - bw) / 2);
    const by = Math.round(plotY + plotH - bh);

    // Drop shadow
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(bx + 2, by + 2, bw, bh);

    // Main roof + front facade (Lv 1-2 makeshift wood/tin roof, Lv 3+ industrial slate)
    const facadeH = Math.max(10, Math.min(18, Math.round(bh * 0.3)));
    ctx.fillStyle =
      u.subsidy >= 4
        ? '#475569'
        : serverTier <= 2
        ? '#4d3b32'
        : serverTier <= 4
        ? '#334155'
        : '#3b4a5e';
    ctx.fillRect(bx, by, bw, bh - facadeH);

    // Roof trim
    ctx.fillStyle =
      u.subsidy >= 4 ? '#ffcd75' : serverTier <= 2 ? '#7a444a' : '#475569';
    ctx.fillRect(bx, by, bw, serverTier >= 4 ? 3 : 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by + bh - facadeH, bw, facadeH);

    // Roof exhaust vents (Lv 1: 1 tiny desk fan; Lv 2-3: 1 small vent; Lv 4+: twin vents)
    if (serverTier === 1) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bx + Math.floor(bw / 2) - 4, by + 4, 8, 6);
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#73eff7' : '#94a3b8';
      ctx.fillRect(bx + Math.floor(bw / 2) - 2, by + 5, 4, 4);
    } else if (serverTier <= 3) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + Math.floor(bw / 2) - 6, by + 5, 12, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx + Math.floor(bw / 2) - 4, by + 7, 8, 4);
    } else {
      const vw = Math.min(16, Math.floor(bw * 0.2));
      const vh = Math.min(12, Math.floor((bh - facadeH) * 0.3));
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + 10, by + 7, vw, vh);
      ctx.fillRect(bx + bw - 10 - vw, by + 7, vw, vh);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx + 12, by + 9, Math.max(4, vw - 4), Math.max(4, vh - 4));
      ctx.fillRect(bx + bw - 8 - vw, by + 9, Math.max(4, vw - 4), Math.max(4, vh - 4));
    }

    // GPU Cluster Lv 3+: Extra rooftop overclocked GPU fin stacks on Alfa & East Annex
    if (u.gpucluster >= 3 && (tag === 'ALFA' || tag === 'ESTE')) {
      const stacks = u.gpucluster >= 6 ? 3 : 2;
      for (let s = 0; s < stacks; s++) {
        const sx = bx + 34 + s * 8;
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(sx, by + 6, 6, 14);
        ctx.fillStyle = Math.floor(this.blinkTimer * 10 + s) % 2 === 0 ? '#f77622' : '#feae34';
        ctx.fillRect(sx + 1, by + 8, 4, 3);
      }
    }

    // Front server rack LEDs driven by this server's individual water & heat
    const heat = srv.heat;
    const ledMain = heat >= 80 ? '#e43b44' : heat >= 50 ? '#feae34' : '#38b764';
    const ledAlt = heat >= 80 ? '#ff7777' : heat >= 50 ? '#ffcd75' : '#a7f070';
    const bSpd = heat >= 80 ? 12 : heat >= 50 ? 6 : 3;

    const cols = Math.max(1, Math.min(3, Math.floor((bw - 8) / 20)));
    const rackW = Math.min(18, Math.floor((bw - 10) / cols) - 2);
    const startRx = bx + Math.floor((bw - cols * (rackW + 3)) / 2);
    const rackH = Math.max(6, facadeH - 4);
    for (let c = 0; c < cols; c++) {
      const rx = startRx + c * (rackW + 3);
      const ry = by + bh - facadeH + 2;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(rx, ry, rackW, rackH);
      const leds = Math.max(2, Math.min(4, Math.floor((rackW - 2) / 4)));
      for (let l = 0; l < leds; l++) {
        const lit = ((Math.floor(this.blinkTimer * bSpd) + c + l) % 3) !== 0;
        ctx.fillStyle = lit && srv.water > 0.5 ? (l % 2 === 0 ? ledMain : ledAlt) : '#334155';
        ctx.fillRect(rx + 2 + l * 4, ry + 2, 2, 2);
        if (rackH >= 9) {
          ctx.fillRect(rx + 2 + l * 4, ry + 5, 2, 2);
        }
      }
    }

    // Upgrade Visual: Cats Lo-Fi / 8K Model (scales across Lv 3+ Alfa, Lv 4+ Beta, Lv 6+ Este)
    if (u.cats >= 3 && tag === 'ALFA') {
      const bob = Math.round(Math.cos(this.blinkTimer * 4) * 1.5);
      drawMatrix(ctx, u.cats >= 6 ? SPRITE_CAT_HOLO_GOLD : SPRITE_CAT_HOLO, bx + bw - 14, by + 10 + bob);
    }
    if (u.cats >= 4 && tag === 'BETA') {
      const bob = Math.round(Math.sin(this.blinkTimer * 4) * 1.5);
      drawMatrix(ctx, u.cats >= 6 ? SPRITE_CAT_HOLO_GOLD : SPRITE_CAT_HOLO, bx + bw - 14, by + 12 + bob);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx + bw - 12, by + 22, 10, 10);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(bx + bw - 10, by + 24, 6, 3);
    }
    if (u.cats >= 6 && tag === 'ESTE') {
      const bob = Math.round(Math.sin(this.blinkTimer * 5) * 1.5);
      drawMatrix(ctx, SPRITE_CAT_HOLO_GOLD, bx + bw - 14, by + 14 + bob);
    }

    // Upgrade Visual: Greenwashing stickers & banners on Data Centers
    if (u.greenwash >= 1 && serverTier >= 1) {
      drawMatrix(ctx, SPRITE_ECO_STICKER, bx + bw - 10, by + bh - facadeH - 6);
    }
    if (u.greenwash >= 3 && bw >= 44) {
      drawMatrix(ctx, SPRITE_ECO_STICKER, bx + 3, by + bh - facadeH - 6);
    }
    if (u.greenwash >= 5) {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(bx + 6, by + Math.max(12, Math.floor((bh - facadeH) / 2)), bw - 12, 5);
      ctx.fillStyle = Math.floor(this.blinkTimer * 4) % 2 === 0 ? '#a7f070' : '#38b764';
      ctx.fillRect(bx + 8, by + Math.max(13, Math.floor((bh - facadeH) / 2) + 1), bw - 16, 2);
    }

    // Upgrade Visual: Subsidy Lv 2+ Corporate/Sovereign Flagpoles on buildings
    if (u.subsidy >= 2 && (tag === 'ALFA' || tag === 'ESTE')) {
      const fx = bx + 4;
      const fy = by - 10;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fx, fy, 2, 12);
      const wave = Math.floor(this.blinkTimer * 6) % 2;
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(fx + 2, fy + wave, 8, 5);
      ctx.fillStyle = '#e43b44';
      ctx.fillRect(fx + 2, fy + 2 + wave, 8, 2);
    }

    if ((srv.heat >= 95 || srv.water <= 0.5) && Math.floor(this.blinkTimer * 6) % 2 === 0) {
      ctx.fillStyle = '#e43b44';
      ctx.fillRect(bx + Math.floor(bw / 2) - 4, by - 6, 8, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + Math.floor(bw / 2) - 1, by - 4, 2, 4);
      ctx.fillRect(bx + Math.floor(bw / 2) - 1, by + 1, 2, 2);
    }

    if (srv.active) {
      this.drawServerBarsAndUrgency(
        ctx,
        bx + bw / 2,
        by - 10,
        srv.water,
        srv.heat,
        isMostUrgent,
        state.carriedWater > 0,
        needInfo.score
      );
    }
  }

  private drawServerBarsAndUrgency(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    barY: number,
    water: number,
    heat: number,
    isMostUrgent: boolean,
    carrying: boolean,
    needScore: number
  ): void {
    const cx = Math.round(centerX);
    const totalW = 36;
    const x0 = cx - Math.floor(totalW / 2);

    // Background frame for water (left) + heat (right) mini gauges
    ctx.fillStyle = 'rgba(9, 12, 16, 0.9)';
    ctx.fillRect(x0 - 1, barY - 1, totalW + 2, 6);

    const wFill = Math.max(0, Math.min(16, Math.round((water / 100) * 16)));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x0, barY, 16, 4);
    ctx.fillStyle = water <= 18 ? '#ef4444' : water <= 45 ? '#38bdf8' : '#22d3ee';
    ctx.fillRect(x0, barY, wFill, 4);

    const hFill = Math.max(0, Math.min(16, Math.round((heat / 100) * 16)));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x0 + 20, barY, 16, 4);
    ctx.fillStyle = heat >= 80 ? '#ef4444' : heat >= 50 ? '#f59e0b' : '#a7f070';
    ctx.fillRect(x0 + 20, barY, hFill, 4);

    // Highlight beacon on the Data Center that needs water the most
    if (isMostUrgent && (carrying || needScore >= 45)) {
      const bob = Math.round(Math.sin(this.blinkTimer * 7) * 1.5);
      const pulse = Math.floor(this.blinkTimer * 8) % 2 === 0;
      const tag = water <= 15 ? '! SECO' : carrying ? 'ENTREGAR!' : '! NECESITA';
      const tw = tag.length * 5 + 4;
      const tx = cx - Math.floor(tw / 2);
      const ty = barY - 11 + bob;
      ctx.font = 'bold 5px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(9, 12, 16, 0.94)';
      ctx.fillRect(tx, ty - 6, tw, 8);
      ctx.fillStyle = water <= 15 || heat >= 80 ? (pulse ? '#ef4444' : '#ffcd75') : pulse ? '#73eff7' : '#22d3ee';
      ctx.fillRect(tx, ty - 6, tw, 1);
      ctx.fillRect(tx, ty + 1, tw, 1);
      ctx.fillText(tag, tx + 2, ty);
      // Downward pointer triangle
      ctx.fillRect(cx - 1, ty + 2, 3, 1);
      ctx.fillRect(cx, ty + 3, 1, 1);
    }
  }

  private renderUpgradeStructures(ctx: CanvasRenderingContext2D, state: GameState): void {
    const u = state.upgrades;

    // 1. Reverse Hydro-Turbine on Pad 1 (268, 200, 56, 48)
    if (u.turbine >= 1) {
      const tx = 272;
      const ty = 204;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx + 2, ty + 2, 48, 40);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx, ty, 48, 40);
      ctx.fillStyle = '#257179';
      ctx.fillRect(tx + 3, ty + 3, 42, 34);

      const rot = Math.floor(this.blinkTimer * (6 + u.turbine * 2)) % 2;
      // Primary spinning water-wheel rotor
      const r1x = u.turbine >= 3 ? tx + 14 : tx + 24;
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

      // Lv 3+: Second counter-rotating rotor
      if (u.turbine >= 3) {
        const r2x = tx + 34;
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

      // Lv 6+: Cryo-chiller fins along perimeter
      if (u.turbine >= 6) {
        ctx.fillStyle = '#a5f3fc';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(tx + 6 + i * 10, ty + 1, 6, 2);
          ctx.fillRect(tx + 6 + i * 10, ty + 37, 6, 2);
        }
      }
    }

    // 2. EcoBot Sustainability Chatbot Pod on Pad 2 (500, 198, 58, 52)
    if (u.ecobot >= 1) {
      const ex = 504;
      const ey = 202;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(ex + 2, ey + 2, 50, 44);
      ctx.fillStyle = '#14332a';
      ctx.fillRect(ex, ey, 50, 44);
      ctx.fillStyle = '#38b764';
      ctx.fillRect(ex, ey, 50, 4);

      // Chat bubble terminal display
      ctx.fillStyle = '#090c10';
      ctx.fillRect(ex + 5, ey + 8, 26, 18);
      ctx.fillStyle = '#a7f070';
      const dots = Math.floor(this.blinkTimer * 5) % 4;
      for (let d = 0; d < dots; d++) {
        ctx.fillRect(ex + 9 + d * 6, ey + 15, 3, 3);
      }
      // Fake leaf icon beside chat screen
      drawMatrix(ctx, SPRITE_ECO_STICKER, ex + 35, ey + 9);

      // Hot water-evaporating condenser drum
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(ex + 6, ey + 29, 38, 11);
      ctx.fillStyle = state.heat >= 75 ? '#f77622' : '#22d3ee';
      ctx.fillRect(ex + 9, ey + 32, 32, 5);

      // Lv 3+: Stacked Eco-server blades
      if (u.ecobot >= 3) {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(ex + 8, ey + 10, 20, 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex + 34, ey + 20, 12, 8);
        ctx.fillStyle = Math.floor(this.blinkTimer * 7) % 2 === 0 ? '#a7f070' : '#f59e0b';
        ctx.fillRect(ex + 36, ey + 22, 8, 4);
      }

      // Lv 6+: Glowing neon "ECO*" sign on top
      if (u.ecobot >= 6) {
        ctx.fillStyle = Math.floor(this.blinkTimer * 4) % 2 === 0 ? '#a7f070' : '#34d399';
        ctx.fillRect(ex + 10, ey - 4, 30, 4);
      }
    }

    // 3. GPU Prompt Farm on Pad 3 (268, 396, 62, 46)
    if (u.gpucluster >= 1) {
      const gx = 272;
      const gy = 400;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(gx + 2, gy + 2, 54, 38);
      ctx.fillStyle = '#262b44';
      ctx.fillRect(gx, gy, 54, 38);
      ctx.fillStyle = '#f77622';
      ctx.fillRect(gx, gy, 54, 2);

      const rackRows = u.gpucluster >= 6 ? 3 : u.gpucluster >= 3 ? 2 : 1;
      for (let r = 0; r < rackRows; r++) {
        const ry = gy + 5 + r * 11;
        for (let c = 0; c < 4; c++) {
          const rx = gx + 4 + c * 12;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(rx, ry, 10, 8);
          const hot = ((Math.floor(this.blinkTimer * 10) + r + c) % 2) === 0;
          ctx.fillStyle = u.gpucluster >= 6 ? (hot ? '#feae34' : '#e43b44') : hot ? '#f77622' : '#feae34';
          ctx.fillRect(rx + 2, ry + 2, 2, 2);
          ctx.fillRect(rx + 6, ry + 2, 2, 2);
          ctx.fillRect(rx + 2, ry + 5, 6, 1);
        }
      }
    }

    // 4. Dev Tears Collector (Lv 1 mason jar -> Lv 2-3 cooler jug -> Lv 4+ cryo-vat)
    if (u.tears === 1) {
      const tx = 350;
      const ty = 104;
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(tx, ty + 6, 12, 8);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(tx + 3, ty, 6, 7);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(tx + 4, ty + 3, 4, 3);
    } else if (u.tears >= 2 && u.tears <= 3) {
      const tx = 346;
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
      const tx = 342;
      const ty = 84;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, ty, 24, 36);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx + 1, ty + 1, 22, 34);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(tx + 4, ty + 14, 16, 18);
      ctx.fillStyle = '#73eff7';
      const dropY = ty + 8 + (Math.floor(this.blinkTimer * 6) % 6);
      ctx.fillRect(tx + 11, dropY, 2, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx + 4, ty + 3, 16, 6);
      ctx.fillStyle = '#73eff7';
      ctx.fillRect(tx + 6, ty + 4, 5, 3);
      ctx.fillRect(tx + 13, ty + 4, 5, 3);
    }
    if (u.tears >= 6) {
      // Secondary industrial tear reservoir beside Server Beta
      const bx = 362;
      const by = 294;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, 22, 28);
      ctx.fillStyle = '#1f6fb2';
      ctx.fillRect(bx + 3, by + 4, 16, 20);
      ctx.fillStyle = '#a5f3fc';
      const shimmer = Math.floor(this.blinkTimer * 5) % 4;
      ctx.fillRect(bx + 5 + shimmer, by + 10, 6, 2);
    }

    // 5. Greenwashing Props: Fake Potted Trees & "100% ECO*" Billboard
    if (u.greenwash >= 1) {
      drawMatrix(ctx, SPRITE_FAKE_TREE, 574, 92);
      if (u.greenwash >= 3) {
        drawMatrix(ctx, SPRITE_FAKE_TREE, 574, 114);
      }
    }
    if (u.greenwash >= 2) {
      // Giant green billboard along central avenue (344, 182)
      const bx = 342;
      const by = 182;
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

    // 6. Subsidy Sovereign Vault & Rotating Gold Satellite Dish East of Office (666, 82)
    if (u.subsidy >= 1) {
      const vx = 664;
      const vy = 82;
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(vx + 2, vy + 2, 36, 36);
      ctx.fillStyle = '#334155';
      ctx.fillRect(vx, vy, 36, 36);
      ctx.fillStyle = '#ffcd75';
      ctx.fillRect(vx, vy, 36, 4);
      // Vault door & rotating gold satellite dish
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(vx + 4, vy + 8, 14, 16);
      ctx.fillStyle = '#feae34';
      ctx.fillRect(vx + 8, vy + 12, 6, 8);
      // Dish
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
    manualPumping: boolean
  ): void {
    // 1. Action circles on the ground around each interactive station (scaled by Operador aura)
    const rxBase = Math.round(20 * stats.zoneRadiusMult);
    const ryBase = Math.round(9 * Math.min(1.4, stats.zoneRadiusMult));
    for (const st of STATIONS) {
      if (st.serverId && !state.servers[st.serverId].active) continue;

      const isUrgentTarget =
        st.serverId === stats.mostUrgentServerId &&
        (state.carriedWater > 0 || stats.serverNeeds[st.serverId].score >= 50);

      const highlighted =
        (st.id === 'pump' && activeZone === 'pump') ||
        (st.zone === 'server' && activeZone === 'server') ||
        (st.id === 'office' && activeZone === 'office');

      const fill =
        st.zone === 'pump'
          ? highlighted
            ? 'rgba(34, 211, 238, 0.34)'
            : 'rgba(34, 211, 238, 0.14)'
          : isUrgentTarget && state.carriedWater > 0
          ? 'rgba(34, 211, 238, 0.28)'
          : st.zone === 'server'
          ? highlighted
            ? 'rgba(250, 204, 21, 0.34)'
            : 'rgba(250, 204, 21, 0.14)'
          : highlighted
          ? 'rgba(52, 211, 153, 0.34)'
          : 'rgba(52, 211, 153, 0.14)';

      const stroke =
        st.zone === 'pump'
          ? highlighted
            ? '#73eff7'
            : '#22d3ee'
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

    // Upgrade Visual: Operador Aura Ring beneath player's feet (ground-level ring)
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

    // 2. Riverbank Extraction Area (Lv 1 hands -> Lv 2-3 buckets -> Lv 4-5 wheelbarrow -> pipe>=1 industrial pump)
    const u = state.upgrades;
    const hLvl = Math.max(1, u.harvest || 1);

    if (u.pipe === 0) {
      // Wooden riverbank access plank & splash puddle (always visible in manual early game)
      ctx.fillStyle = '#7a444a';
      ctx.fillRect(166, 226, 16, 12);
      ctx.fillStyle = '#4d2b32';
      ctx.fillRect(170, 226, 1, 12);
      ctx.fillRect(176, 226, 1, 12);

      // Damp mud footprints / puddles when scooping water
      ctx.fillStyle = this.pumpFlash > 0 || manualPumping ? '#22d3ee' : '#2992d6';
      ctx.fillRect(184, 228, 6, 4);
      ctx.fillRect(191, 225, 4, 3);

      if (hLvl === 1) {
        // Lv 1 (Manos): Simple rustic wooden crate & stepping stones (zero buckets or machines)
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(194, 214, 18, 12);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(195, 215, 16, 10);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(172, 240, 6, 4);
        ctx.fillRect(180, 242, 5, 4);
      } else if (hLvl <= 3) {
        // Lv 2-3 (Cubetas / Baldes): Wooden trough + lined-up pixel water buckets
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(193, 212, 24, 16);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(195, 214, 20, 12);
        ctx.fillStyle = '#2992d6';
        ctx.fillRect(197, 216, 16, 8);
        // Pixel buckets beside trough (2 wooden at Lv 2, 3 galvanized at Lv 3)
        const bucketCount = hLvl >= 3 ? 3 : 2;
        for (let b = 0; b < bucketCount; b++) {
          const bkx = 186 + b * 8;
          const bky = 230;
          ctx.fillStyle = hLvl >= 3 ? '#94a3b8' : '#7a444a';
          ctx.fillRect(bkx, bky, 5, 6);
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(bkx + 1, bky + 1, 3, 2);
        }
      } else {
        // Lv 4-5 (Carretillas cargadas de agua): Plank ramp + wooden trough + parked wheelbarrow cart
        ctx.fillStyle = '#4d2b32';
        ctx.fillRect(182, 222, 12, 16);
        ctx.fillStyle = '#7a444a';
        ctx.fillRect(193, 212, 24, 16);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(196, 215, 18, 10);
        // Parked pixel wheelbarrow with blue water drums
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(216, 219, 3, 3); // wheel
        ctx.fillStyle = hLvl >= 5 ? '#94a3b8' : '#7a444a';
        ctx.fillRect(203, 216, 14, 7);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(205, 214, 10, 4);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(207, 214, 4, 2);
        if (hLvl >= 5) {
          // Spare twin water drum at Lv 5
          ctx.fillStyle = '#1f6fb2';
          ctx.fillRect(196, 230, 6, 7);
          ctx.fillStyle = '#73eff7';
          ctx.fillRect(197, 231, 4, 2);
        }
      }
    } else {
      // Automated Industrial Pump House (unlocked once pipe >= 1)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(195, 213, 26, 20);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(193, 211, 26, 20);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(197, 215, 18, 6);
      const lvY = manualPumping ? 210 + (Math.floor(this.blinkTimer * 10) % 2) * 3 : 210;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(221, lvY, 3, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(220, lvY, 5, 3);
    }

    if (state.upgrades.greenwash >= 3) {
      drawMatrix(ctx, SPRITE_ECO_STICKER, 194, 223);
    }

    // 3. Distributed Data Center Buildings (evolve across Lv 1-5 -> Lv 6+)
    this.drawServerBuilding(ctx, 374, 74, 84, 66, state, stats, 'ALFA');
    this.drawServerBuilding(ctx, 394, 282, 84, 64, state, stats, 'BETA');
    this.drawServerBuilding(ctx, 586, 248, 74, 58, state, stats, 'ESTE');

    // 4. Upgrade-specific world modules (Turbine, EcoBot, GPU Cluster, Tears, Greenwash, Subsidy)
    this.renderUpgradeStructures(ctx, state);

    // 5. Greenwashing / Upgrades Office Kiosk at (596, 78)
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(599, 81, 52, 50);
    ctx.fillStyle = '#1e3a2f';
    ctx.fillRect(596, 78, 52, 50);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(596, 78, 52, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(603, 94, 38, 18);
    ctx.fillStyle = activeZone === 'office' ? '#a7f070' : '#34d399';
    ctx.fillRect(606, 97, 14, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(624, 97, 14, 12);
    drawMatrix(ctx, SPRITE_ECO_STICKER, 618, 72);

    // 6. Fisherman Shack (NW) & Poblado "Villa Cuenca" Buildings (SE)
    this.renderVillageAndWildlifeProps(ctx, state, stats.riverHealthPct / 100);

    // 7. Floating world-space station indicators
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    for (const st of STATIONS) {
      if (st.serverId && !state.servers[st.serverId].active) continue;
      const bob = Math.round(Math.sin(this.blinkTimer * 4 + st.x * 0.03) * 1.5);
      const labelY = st.y - 34 + bob;
      const urgent = st.serverId === stats.mostUrgentServerId && (state.carriedWater > 0 || stats.serverNeeds[st.serverId].score >= 50);
      const text = urgent ? `${st.shortLabel} !` : st.label;
      const textW = text.length * 5 + 6;
      const boxX = Math.round(st.x - textW / 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(boxX, labelY - 7, textW, 9);
      ctx.fillStyle = urgent && state.carriedWater > 0 ? '#73eff7' : st.color;
      ctx.fillRect(boxX, labelY - 7, textW, 1);
      ctx.fillRect(boxX, labelY + 1, textW, 1);
      ctx.fillText(text, boxX + 3, labelY);
      ctx.fillRect(Math.round(st.x) - 1, labelY + 3, 3, 1);
      ctx.fillRect(Math.round(st.x), labelY + 4, 1, 1);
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
    // Drop shadow
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(x + 2, y + 2, w, h);
    // Roof
    ctx.fillStyle = roofCol;
    ctx.fillRect(x, y, w, h - 14);
    ctx.fillStyle = trimCol;
    ctx.fillRect(x, y + Math.floor((h - 14) / 2), w, 2);
    // Chimney
    ctx.fillStyle = '#4d2b32';
    ctx.fillRect(x + 5, y + 3, 6, 6);
    // Front wall
    ctx.fillStyle = '#d6c3a5';
    ctx.fillRect(x, y + h - 14, w, 14);
    // Wooden door & window
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(x + Math.floor(w / 2) - 4, y + h - 10, 8, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 5, y + h - 10, 6, 5);
    ctx.fillRect(x + w - 11, y + h - 10, 6, 5);
    // Window flower box (wilts when dry)
    ctx.fillStyle = riverPct > 0.5 ? '#38b764' : '#785a40';
    ctx.fillRect(x + 4, y + h - 4, 8, 2);
  }

  private renderVillageAndWildlifeProps(
    ctx: CanvasRenderingContext2D,
    state: GameState,
    riverPct: number
  ): void {
    // NW Fisherman Shack (206, 82, 30, 26)
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(208, 84, 30, 26);
    ctx.fillStyle = '#7a444a';
    ctx.fillRect(206, 82, 30, 16);
    ctx.fillStyle = '#4d2b32';
    ctx.fillRect(206, 98, 30, 10);
    ctx.fillStyle = '#24160e';
    ctx.fillRect(218, 101, 6, 7);

    // Poblado "Villa Cuenca" Houses
    this.drawVillageHouse(ctx, 484, 394, 42, 36, '#b45309', '#f59e0b', riverPct); // Casa de Carmen
    this.drawVillageHouse(ctx, 604, 392, 48, 38, '#334155', '#64748b', riverPct); // Bar "El Grifo Seco"
    this.drawVillageHouse(ctx, 678, 394, 44, 36, '#991b1b', '#ef4444', riverPct); // Casa de Mateo

    // Bar Neon Sign ("GRIFO")
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(614, 397, 28, 6);
    ctx.fillStyle = riverPct < 0.45 ? '#ef4444' : '#22d3ee';
    ctx.fillRect(616, 399, 24, 2);

    // Village Stone Fountain (556, 404, 22, 20) - dries out below 45%
    ctx.fillStyle = '#0f141c';
    ctx.fillRect(558, 406, 22, 20);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(556, 404, 22, 20);
    ctx.fillStyle = riverPct >= 0.45 ? '#2992d6' : '#3f2a1d';
    ctx.fillRect(559, 407, 16, 14);
    if (riverPct >= 0.45) {
      ctx.fillStyle = Math.floor(this.blinkTimer * 6) % 2 === 0 ? '#73eff7' : '#ffffff';
      ctx.fillRect(565, 412, 4, 4);
    } else {
      ctx.fillStyle = '#24160e'; // crack in dry fountain
      ctx.fillRect(562, 412, 8, 1);
      ctx.fillRect(566, 413, 1, 5);
    }

    // Village protest signs when river < 55%
    if (riverPct < 0.55) {
      drawMatrix(ctx, SPRITE_PROTEST_SIGN, 530, 418);
      if (riverPct < 0.32) {
        drawMatrix(ctx, SPRITE_PROTEST_SIGN, 594, 422);
      }
    }

    // Village Wooden Signboard
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(533, 379, 68, 9);
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(533, 379, 68, 1);
    ctx.fillRect(533, 387, 68, 1);
    ctx.fillText('VILLA CUENCA', 536, 386);

    // Meadow Rabbits (alive >= 45%, small remains < 38%)
    for (const rb of this.rabbits) {
      if (riverPct >= 0.45) {
        const hop = Math.sin(rb.phase) > 0.3 ? 1 : 0;
        drawMatrix(ctx, SPRITE_RABBIT, rb.x, rb.y - hop);
      } else if (riverPct < 0.38) {
        drawMatrix(ctx, SPRITE_SMALL_BONE, rb.x, rb.y);
      }
    }

    // Grazing Deer (alive >= 65% & heat < 85, skull remains < 42%)
    for (const dr of this.deer) {
      if (riverPct >= 0.65 && state.heat < 85) {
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

    // Bubble pointer stem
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
    camX: number,
    camY: number,
    insets: HudInsets
  ): void {
    const u = state.upgrades;
    const riverPct = stats.riverHealthPct / 100;

    // Click-to-walk target reticle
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

    // Boots speed trail & Gloves work sparks
    for (const tp of this.trailParticles) {
      ctx.globalAlpha = Math.max(0, 1 - tp.life / tp.maxLife);
      ctx.fillStyle = tp.color;
      ctx.fillRect(Math.round(tp.x), Math.round(tp.y), tp.size, tp.size);
    }
    ctx.globalAlpha = 1;

    // Village & Campus NPCs
    for (const npc of NPCS) {
      const nx = Math.round(npc.x - 4);
      const ny = Math.round(npc.y - 10 + Math.round(Math.sin(this.blinkTimer * 3 + npc.x * 0.05) * 0.6));
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(Math.round(npc.x - 3), Math.round(npc.y + 1), 6, 2);
      // Head & Hair
      ctx.fillStyle = npc.hairColor;
      ctx.fillRect(nx + 1, ny, 6, 3);
      ctx.fillStyle = '#f4ccb8';
      ctx.fillRect(nx + 2, ny + 2, 4, 3);
      // Shirt & Pants
      ctx.fillStyle = npc.shirtColor;
      ctx.fillRect(nx + 1, ny + 5, 6, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(nx + 2, ny + 9, 2, 2);
      ctx.fillRect(nx + 4, ny + 9, 2, 2);

      // Subtle speech hint when player is not yet talking to them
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

    // Angry Protesters marching & attacking Data Centers when publicOpinion < 0
    for (const pr of protesters) {
      const stride = Math.round(Math.sin(this.blinkTimer * 12 + pr.phase) * 1);
      const px = Math.round(pr.x - 4);
      const py = Math.round(pr.y - 10 + (pr.attacking ? Math.abs(stride) * -1 : stride * 0.5));
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(Math.round(pr.x - 3), Math.round(pr.y + 1), 6, 2);

      // Body
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : '#1e293b';
      ctx.fillRect(px + 1, py, 6, 3); // hair
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : '#f4ccb8';
      ctx.fillRect(px + 2, py + 2, 4, 3); // face
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : pr.shirtColor;
      ctx.fillRect(px + 1, py + 5, 6, 4); // shirt
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 2, py + 9, 2, 2);
      ctx.fillRect(px + 4, py + 9, 2, 2);

      // Protest placard held high (shakes when attacking)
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

      // Red "!" attack indicator + impact sparks while striking a Data Center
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

    // Playable CEO / Engineer character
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

    // Upgrade Visual: Crunch Ergonomic Boots highlight on feet (scales by boots Lv 1..5)
    if (u.boots > 0) {
      ctx.fillStyle =
        u.boots >= 5
          ? '#ffcd75'
          : u.boots >= 4
          ? '#a7f070'
          : u.boots >= 3
          ? '#73eff7'
          : u.boots >= 2
          ? '#22d3ee'
          : '#38bdf8';
      ctx.fillRect(drawAx + 2, drawAy + 11, 2, 1);
      ctx.fillRect(drawAx + 6, drawAy + 11, 2, 1);
    }

    // Upgrade Visual: Work-to-Titanium Gloves on hands (scales by gloves Lv 1..5)
    if (u.gloves > 0) {
      const gloveCol =
        u.gloves >= 5
          ? '#ffcd75'
          : u.gloves >= 4
          ? '#a7f070'
          : u.gloves >= 3
          ? '#73eff7'
          : u.gloves >= 2
          ? '#22d3ee'
          : '#38bdf8';
      ctx.fillStyle = gloveCol;
      const handY = avatar.working ? drawAy + 6 : drawAy + 7;
      ctx.fillRect(drawAx + 1, handY, 2, 2);
      ctx.fillRect(drawAx + 7, handY, 2, 2);
    }

    // Manual Carry / Extraction Tool held & filled according to carriedWater (Lv 1 Hands -> Lv 2-3 Buckets -> Lv 4-5 Wheelbarrow)
    const hLvl = Math.max(1, u.harvest || 1);
    const dirSign = avatar.facing === 'right' ? 1 : -1;
    const isAtPump = Math.hypot(avatar.x - 208, (avatar.y - 242) * 1.25) <= 32 * stats.zoneRadiusMult;
    const carryFrac = stats.carryCapacity > 0 ? Math.min(1, state.carriedWater / stats.carryCapacity) : 0;
    const hasWater = state.carriedWater > 0.05;
    const showTool = hasWater || isAtPump || u.pipe === 0;

    if (hLvl === 1) {
      if (isAtPump && (avatar.working || this.pumpFlash > 0)) {
        // Lv 1 (Manos): Visible animated water splashes cupped from bare hands
        const splashStep = Math.floor(this.blinkTimer * 10) % 3;
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(Math.round(avatar.x + dirSign * (4 + splashStep)), drawAy + 5 - splashStep, 2, 2);
        ctx.fillRect(Math.round(avatar.x + dirSign * (6 - splashStep)), drawAy + 3 + splashStep, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(avatar.x + dirSign * 5), drawAy + 4 - (splashStep % 2), 1, 1);
      }
      if (hasWater) {
        // Cupped glowing water carried in bare hands while walking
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
      // Lv 2-3 (Cubetas / Baldes): 1 wooden bucket (Lv 2) or 2 galvanized buckets (Lv 3), visibly empty vs filled
      const bkCol = hLvl >= 3 ? '#cbd5e1' : '#7a444a';
      const frontX = avatar.facing === 'right' ? drawAx + 8 : drawAx - 2;
      const bkY = drawAy + 7;
      ctx.fillStyle = bkCol;
      ctx.fillRect(frontX, bkY, 4, 4);
      ctx.fillStyle = hasWater ? (carryFrac > 0.6 ? '#73eff7' : '#22d3ee') : '#0f172a';
      ctx.fillRect(frontX + 1, bkY + (hasWater ? 0 : 1), 2, hasWater ? 2 : 2);
      if (hLvl >= 3) {
        const backX = avatar.facing === 'right' ? drawAx - 2 : drawAx + 8;
        ctx.fillStyle = bkCol;
        ctx.fillRect(backX, bkY, 4, 4);
        ctx.fillStyle = hasWater ? (carryFrac > 0.4 ? '#73eff7' : '#22d3ee') : '#0f172a';
        ctx.fillRect(backX + 1, bkY + (hasWater ? 0 : 1), 2, hasWater ? 2 : 2);
      }
    } else if (hLvl >= 4 && showTool) {
      // Lv 4-5 (Carretillas): Pushing pixel-art wheelbarrow (empty vs loaded with blue water)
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

    // Crisp overhead carry-water gauge on avatar whenever carrying water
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

    // Upgrade Visual: Orbiting Corporate Ego sparkles (aura Lv 3+)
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

    // Flying Songbirds (>=52% & not overheated) OR circling Black Crows (<45% or overheated)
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

    // Dense heat-scaled steam clouds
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

    // Upgrade Purchase / Level-Up Burst & Flash Effect at applied location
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

    // Active NPC Speech Bubble drawn over entities & steam so it stays crisp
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

    // Floating world-space popups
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
    camX: number,
    camY: number,
    insets: HudInsets
  ): void {
    const anyAttacking = protesters.some((p) => p.attacking);
    const leftBound = insets.left + 6;
    const rightBound = Math.max(leftBound + 40, this.viewW - insets.right - 6);
    const topBound = insets.top + 6;
    const bottomBound = Math.max(topBound + 40, this.viewH - insets.bottom - 6);
    const safeW = rightBound - leftBound;
    const safeH = bottomBound - topBound;
    const cx = leftBound + safeW / 2;
    const cy = topBound + safeH / 2;

    // 1. Off-screen directional indicators at unobstructed playfield edges
    ctx.font = 'bold 5px "Press Start 2P", monospace';
    for (const st of STATIONS) {
      if (st.serverId && !state.servers[st.serverId].active) continue;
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
        Boolean(st.serverId) &&
        ((state.servers[st.serverId!].water <= 18) ||
          (state.servers[st.serverId!].heat >= 80) ||
          (state.carriedWater > 0 && st.serverId === stats.mostUrgentServerId));

      const urgent =
        (st.zone === 'server' && (state.overheated || anyAttacking || isUrgentSrv)) ||
        (st.zone === 'pump' && state.carriedWater <= 0 && state.tankWater <= 25);
      const badgeColor =
        urgent && Math.floor(this.blinkTimer * 8) % 2 === 0
          ? state.carriedWater > 0 && st.serverId === stats.mostUrgentServerId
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
      const bx = Math.max(leftBound, Math.min(rightBound - labelW, ix - Math.floor(labelW / 2)));
      const by = Math.max(topBound + 8, Math.min(bottomBound - 2, iy));

      ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
      ctx.fillRect(bx, by - 7, labelW, 9);
      ctx.fillStyle = badgeColor;
      ctx.fillRect(bx, by - 7, labelW, 1);
      ctx.fillRect(bx, by + 1, labelW, 1);
      ctx.fillText(labelText, bx + 3, by);

      const ax = Math.max(leftBound, Math.min(rightBound - 3, ix + Math.sign(dx) * 4));
      const ay = Math.max(topBound, Math.min(bottomBound - 3, iy + Math.sign(dy) * 4));
      ctx.fillStyle = badgeColor;
      ctx.fillRect(ax - 1, ay - 1, 3, 3);
    }

    // 2. Off-screen Upgrade Flash Indicator when a newly bought visual change is out of view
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
      const bx = Math.max(leftBound, Math.min(rightBound - lw, ix - Math.floor(lw / 2)));
      const by = Math.max(topBound + 9, Math.min(bottomBound - 2, iy));

      ctx.fillStyle = 'rgba(10, 14, 19, 0.94)';
      ctx.fillRect(bx, by - 8, lw, 10);
      ctx.fillStyle = flashCol;
      ctx.fillRect(bx, by - 8, lw, 1);
      ctx.fillRect(bx, by + 1, lw, 1);
      ctx.fillText(text, bx + 4, by - 1);

      const ax = Math.max(leftBound, Math.min(rightBound - 3, ix + Math.sign(dx) * 5));
      const ay = Math.max(topBound, Math.min(bottomBound - 3, iy + Math.sign(dy) * 5));
      ctx.fillStyle = flashCol;
      ctx.fillRect(ax - 1, ay - 1, 3, 3);
    }

    // 3. Compact Top-Down Minimap anchored at top-right of unobstructed playfield
    const mmW = 76;
    const mmH = 48;
    if (safeW < mmW + 16 || safeH < mmH + 16) return;
    const mmX = Math.round(rightBound - mmW);
    const mmY = Math.round(topBound);
    const sx = mmW / WORLD_W;
    const sy = mmH / WORLD_H;

    ctx.fillStyle = 'rgba(10, 14, 19, 0.86)';
    ctx.fillRect(mmX, mmY, mmW, mmH);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.fillRect(mmX, mmY, mmW, 1);
    ctx.fillRect(mmX, mmY + mmH - 1, mmW, 1);
    ctx.fillRect(mmX, mmY, 1, mmH);
    ctx.fillRect(mmX + mmW - 1, mmY, 1, mmH);

    // River on minimap
    ctx.fillStyle = '#1f6fb2';
    ctx.fillRect(
      mmX + Math.round(48 * sx),
      mmY + Math.round(52 * sy),
      Math.round(116 * sx),
      Math.round(372 * sy)
    );

    // Unlocked upgrade buildings on minimap
    if (state.upgrades.turbine > 0) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(mmX + Math.round(296 * sx) - 1, mmY + Math.round(224 * sy) - 1, 2, 2);
    }
    if (state.upgrades.ecobot > 0) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(mmX + Math.round(529 * sx) - 1, mmY + Math.round(224 * sy) - 1, 2, 2);
    }
    if (state.upgrades.gpucluster > 0) {
      ctx.fillStyle = '#f77622';
      ctx.fillRect(mmX + Math.round(299 * sx) - 1, mmY + Math.round(419 * sy) - 1, 2, 2);
    }

    // Poblado houses on minimap
    ctx.fillStyle = '#b45309';
    ctx.fillRect(mmX + Math.round(484 * sx), mmY + Math.round(394 * sy), 3, 2);
    ctx.fillRect(mmX + Math.round(604 * sx), mmY + Math.round(392 * sy), 3, 2);
    ctx.fillRect(mmX + Math.round(678 * sx), mmY + Math.round(394 * sy), 3, 2);

    // Buildings / stations on minimap
    for (const st of STATIONS) {
      if (st.serverId && !state.servers[st.serverId].active) continue;
      const isUrgent =
        st.serverId === stats.mostUrgentServerId &&
        (state.carriedWater > 0 || stats.serverNeeds[st.serverId].score >= 55);
      ctx.fillStyle =
        isUrgent && Math.floor(this.blinkTimer * 8) % 2 === 0
          ? state.carriedWater > 0
            ? '#73eff7'
            : '#ef4444'
          : st.color;
      ctx.fillRect(mmX + Math.round(st.x * sx) - 1, mmY + Math.round(st.y * sy) - 1, 3, 3);
    }

    // Active Protesters on minimap (red dots)
    for (const pr of protesters) {
      if (!pr.retreating) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(mmX + Math.round(pr.x * sx) - 1, mmY + Math.round(pr.y * sy) - 1, 2, 2);
      }
    }

    // Active upgrade effect ping dot on minimap
    for (const fx of upgradeEffects) {
      if (Math.floor(this.blinkTimer * 10) % 2 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mmX + Math.round(fx.x * sx) - 1, mmY + Math.round(fx.y * sy) - 1, 3, 3);
      }
    }

    // Camera viewport box on minimap (clamped inside minimap frame)
    const vx0 = Math.max(0, Math.round(camX * sx));
    const vy0 = Math.max(0, Math.round(camY * sy));
    const vx1 = Math.min(mmW, Math.round((camX + this.viewW) * sx));
    const vy1 = Math.min(mmH, Math.round((camY + this.viewH) * sy));
    if (vx1 > vx0 && vy1 > vy0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(mmX + vx0, mmY + vy0, vx1 - vx0, vy1 - vy0);
    }

    // Player dot
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mmX + Math.round(avatar.x * sx) - 1, mmY + Math.round(avatar.y * sy) - 1, 2, 2);
  }
}
