import { ConceptArt } from './render/ConceptArt';
const operatorArt = new ConceptArt();
import {
  DerivedStats,
  GameState,
  isPlotBuyUnlocked,
  PLOT_CONFIG_MAP,
  PlotId,
  UpgradeHubContext,
} from './types';

export const PORTRAIT_SIZE = 72;

function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawBackdropGrid(
  ctx: CanvasRenderingContext2D,
  accent: string,
  t: number
): void {
  rect(ctx, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE, '#090f18');

  // Subtle pixel engineering grid
  ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
  for (let i = 6; i < PORTRAIT_SIZE; i += 8) {
    ctx.fillRect(i, 0, 1, PORTRAIT_SIZE);
    ctx.fillRect(0, i, PORTRAIT_SIZE, 1);
  }

  // Corner brackets
  const c = accent;
  rect(ctx, 2, 2, 6, 1, c);
  rect(ctx, 2, 2, 1, 6, c);
  rect(ctx, PORTRAIT_SIZE - 8, 2, 6, 1, c);
  rect(ctx, PORTRAIT_SIZE - 3, 2, 1, 6, c);
  rect(ctx, 2, PORTRAIT_SIZE - 3, 6, 1, c);
  rect(ctx, 2, PORTRAIT_SIZE - 8, 1, 6, c);
  rect(ctx, PORTRAIT_SIZE - 8, PORTRAIT_SIZE - 3, 6, 1, c);
  rect(ctx, PORTRAIT_SIZE - 3, PORTRAIT_SIZE - 8, 1, 6, c);

  // Twinkling background pixels
  for (let i = 0; i < 4; i++) {
    const px = (11 + i * 17) % (PORTRAIT_SIZE - 10);
    const py = (9 + i * 13) % 24;
    if (Math.floor(t * 3 + i) % 2 === 0) {
      rect(ctx, px, py, 1, 1, 'rgba(115, 239, 247, 0.35)');
    }
  }
}

function drawOperatorPortrait(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  stats: DerivedStats,
  t: number
): void {
  const u = state.upgrades;
  const hLvl = Math.max(1, u.harvest || 1);
  const bob = Math.round(Math.sin(t * 3.5) * 1);
  const pulse = Math.floor(t * 6) % 2 === 0;

  drawBackdropGrid(ctx, '#73eff7', t);

  // Aura platform rings beneath feet (scales with aura level 0..5)
  const cx = 30;
  const baseY = 58;
  const auraRx = 14 + u.aura * 3;
  const auraCol = u.aura >= 4 ? '#ffcd75' : u.aura >= 1 ? '#73eff7' : '#22d3ee';

  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -auraRx; dx <= auraRx; dx++) {
      const dist = (dx * dx) / (auraRx * auraRx) + (dy * dy) / 25;
      if (dist <= 1) {
        if (dist > 0.72) {
          rect(ctx, cx + dx, baseY + dy, 1, 1, u.aura > 0 ? auraCol : '#1e3a4c');
        } else if (u.aura >= 2 && dist > 0.45 && dist < 0.58) {
          rect(ctx, cx + dx, baseY + dy, 1, 1, 'rgba(34, 211, 238, 0.45)');
        } else {
          rect(ctx, cx + dx, baseY + dy, 1, 1, 'rgba(15, 36, 52, 0.85)');
        }
      }
    }
  }

  // Orbiting Ego Satellites (aura >= 3)
  if (u.aura >= 3) {
    const satCount = u.aura >= 5 ? 3 : 2;
    for (let i = 0; i < satCount; i++) {
      const ang = t * 2.6 + (i * Math.PI * 2) / satCount;
      const sx = cx + Math.cos(ang) * (auraRx + 1);
      const sy = 40 + Math.sin(ang) * 7;
      rect(ctx, sx - 1, sy - 1, 3, 3, u.aura >= 5 ? '#ffcd75' : '#73eff7');
      rect(ctx, sx, sy, 1, 1, '#ffffff');
    }
  }

  // Detailed Operator Sprite (~24x34 centered at cx, standing on baseY)
  const ox = cx - 10;
  const oy = 21 + bob;

  // Shadow
  rect(ctx, cx - 7, baseY - 1, 14, 2, '#060a10');

  if (!operatorArt.operatorPortraitBody(ctx, cx, baseY + bob)) {
  // Legs
  rect(ctx, ox + 5, oy + 25, 4, 8, '#1e293b');
  rect(ctx, ox + 11, oy + 25, 4, 8, '#1e293b');
  rect(ctx, ox + 6, oy + 25, 1, 7, '#334155');
  rect(ctx, ox + 12, oy + 25, 1, 7, '#334155');

  // Boots (evolves with boots 0..5)
  const bootBody =
    u.boots >= 5 ? '#d97706' : u.boots >= 3 ? '#0891b2' : u.boots >= 1 ? '#1e3a5f' : '#181e28';
  const bootSole =
    u.boots >= 5 ? '#fef08a' : u.boots >= 3 ? '#73eff7' : u.boots >= 1 ? '#22d3ee' : '#334155';
  rect(ctx, ox + 4, oy + 32, 6, 4, bootBody);
  rect(ctx, ox + 10, oy + 32, 6, 4, bootBody);
  rect(ctx, ox + 4, oy + 35, 6, 1, bootSole);
  rect(ctx, ox + 10, oy + 35, 6, 1, bootSole);

  // Speed wing/spark on boots >= 3
  if (u.boots >= 3) {
    const sparkY = oy + 33 + (pulse ? 0 : 1);
    rect(ctx, ox + 2, sparkY, 2, 2, u.boots >= 5 ? '#ffcd75' : '#73eff7');
    rect(ctx, ox + 16, sparkY, 2, 2, u.boots >= 5 ? '#ffcd75' : '#73eff7');
  }

  // Torso (Corporate Technician Jacket)
  rect(ctx, ox + 4, oy + 14, 12, 12, '#1e293b');
  rect(ctx, ox + 5, oy + 14, 10, 11, '#263549');
  // White shirt & cyan tie/lanyard
  rect(ctx, ox + 8, oy + 14, 4, 10, '#e2e8f0');
  rect(ctx, ox + 9, oy + 15, 2, 7, '#22d3ee');
  rect(ctx, ox + 9, oy + 22, 2, 2, '#73eff7');
  // Pocket ID badge
  rect(ctx, ox + 12, oy + 17, 3, 4, '#0f172a');
  rect(ctx, ox + 13, oy + 18, 1, 2, '#34d399');

  // Arms & Evolving Gloves (`u.gloves` 0..5)
  rect(ctx, ox + 1, oy + 15, 3, 7, '#263549');
  rect(ctx, ox + 16, oy + 15, 3, 7, '#263549');

  const gloveCol =
    u.gloves >= 5
      ? '#ffcd75'
      : u.gloves >= 4
      ? '#a7f070'
      : u.gloves >= 3
      ? '#73eff7'
      : u.gloves >= 1
      ? '#7a444a'
      : '#f4ccb8';
  const gloveTrim =
    u.gloves >= 5 ? '#ffffff' : u.gloves >= 3 ? '#22d3ee' : u.gloves >= 1 ? '#94a3b8' : '#e5b39b';

  rect(ctx, ox + 1, oy + 22, 3, 4, gloveCol);
  rect(ctx, ox + 16, oy + 22, 3, 4, gloveCol);
  if (u.gloves >= 1) {
    rect(ctx, ox + 1, oy + 22, 3, 1, gloveTrim);
    rect(ctx, ox + 16, oy + 22, 3, 1, gloveTrim);
  }
  if (u.gloves >= 3 && pulse) {
    rect(ctx, ox, oy + 23, 1, 2, '#73eff7');
    rect(ctx, ox + 19, oy + 23, 1, 2, '#73eff7');
  }

  // Head & Hair
  rect(ctx, ox + 4, oy + 1, 12, 13, '#3a261e'); // Hair silhouette
  rect(ctx, ox + 5, oy + 0, 10, 4, '#4d3227'); // Hair highlight
  rect(ctx, ox + 5, oy + 4, 10, 9, '#f4ccb8'); // Face
  rect(ctx, ox + 5, oy + 4, 10, 2, '#3a261e'); // Bangs

  // Eyes / Tech Visor
  const blinking = Math.floor(t * 2.1) % 9 === 0;
  if (blinking) {
    rect(ctx, ox + 7, oy + 8, 2, 1, '#181e28');
    rect(ctx, ox + 12, oy + 8, 2, 1, '#181e28');
  } else {
    rect(ctx, ox + 7, oy + 7, 2, 2, '#181e28');
    rect(ctx, ox + 12, oy + 7, 2, 2, '#181e28');
    // Sleek cyber-visor reflection when fastnav or aura >= 2
    if (u.fastnav >= 1 || u.aura >= 2) {
      rect(ctx, ox + 6, oy + 7, 9, 2, 'rgba(34, 211, 238, 0.45)');
      rect(ctx, ox + 7, oy + 7, 2, 1, '#ffffff');
    }
  }
  // Mouth
  rect(ctx, ox + 9, oy + 11, 3, 1, '#c98e78');

  } else {
    // Equipment indicators stay separate from canonical clothing.
    if (u.boots >= 1) {
      const color = u.boots >= 5 ? '#ffcd75' : '#73eff7';
      rect(ctx, cx - 10, baseY + bob - 2, 2, 2, color);
      rect(ctx, cx + 8, baseY + bob - 2, 2, 2, color);
    }
    if (u.gloves >= 1) {
      const color = u.gloves >= 5 ? '#ffcd75' : u.gloves >= 4 ? '#a7f070' : '#73eff7';
      rect(ctx, cx - 11, baseY + bob - 13, 2, 2, color);
      rect(ctx, cx + 9, baseY + bob - 13, 2, 2, color);
    }
  }

  // GPS Corporativo Wrist/Shoulder Beacon (when fastnav unlocked)
  if (u.fastnav >= 1) {
    rect(ctx, ox + 17, oy + 11, 2, 5, '#0f172a');
    rect(ctx, ox + 17, oy + 9, 2, 2, pulse ? '#73eff7' : '#34d399');
    if (pulse) {
      rect(ctx, ox + 15, oy + 6, 5, 1, '#34d399');
      rect(ctx, ox + 16, oy + 4, 3, 1, '#73eff7');
    }
  }

  // Carrying Gear Preview on the Right (`u.harvest` 1..5 + live carriedWater)
  const gx = 52;
  const gy = 45;
  const carryFrac = stats.carryCapacity > 0 ? Math.min(1, state.carriedWater / stats.carryCapacity) : 0;

  if (hLvl === 1) {
    // Cupped water drops floating
    const dropBob = pulse ? 0 : 1;
    rect(ctx, gx + 3, gy + dropBob, 4, 5, '#22d3ee');
    rect(ctx, gx + 4, gy - 1 + dropBob, 2, 2, '#73eff7');
    rect(ctx, gx + 4, gy + 1 + dropBob, 1, 2, '#ffffff');
  } else if (hLvl <= 3) {
    // Bucket(s)
    const metal = hLvl >= 3;
    const count = hLvl >= 3 ? 2 : 1;
    for (let b = 0; b < count; b++) {
      const bx = gx - 2 + b * 10;
      const by = gy + (b === 1 ? -3 : 1);
      rect(ctx, bx, by, 8, 9, metal ? '#94a3b8' : '#7a444a');
      rect(ctx, bx + 1, by + 1, 6, 7, metal ? '#64748b' : '#5e3237');
      rect(ctx, bx + 1, by - 2, 6, 2, '#cbd5e1');
      rect(ctx, bx + 1, by + 2, 6, 3, carryFrac > 0.2 ? '#22d3ee' : '#1f6fb2');
      rect(ctx, bx + 2, by + 2, 3, 1, '#73eff7');
    }
  } else {
    // Detailed Wheelbarrow (Nv.4 wood, Nv.5 steel)
    const bodyCol = hLvl >= 5 ? '#64748b' : '#7a444a';
    const trimCol = hLvl >= 5 ? '#cbd5e1' : '#a16207';
    // Handle
    rect(ctx, gx - 5, gy + 3, 5, 2, trimCol);
    // Tub
    rect(ctx, gx, gy, 15, 8, bodyCol);
    rect(ctx, gx, gy, 15, 2, trimCol);
    // Water sloshing inside
    rect(ctx, gx + 2, gy - 2, 11, 4, '#22d3ee');
    rect(ctx, gx + 3 + (pulse ? 1 : 0), gy - 2, 6, 1, '#73eff7');
    // Wheel
    rect(ctx, gx + 10, gy + 8, 5, 5, '#0f172a');
    rect(ctx, gx + 11, gy + 9, 3, 3, '#475569');
    rect(ctx, gx + 12, gy + 10, 1, 1, hLvl >= 5 ? '#ffcd75' : '#e2e8f0');
    // Stand leg
    rect(ctx, gx + 2, gy + 8, 2, 5, trimCol);
  }
}

function drawPlotPortrait(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  plotId: PlotId,
  t: number
): void {
  const cfg = PLOT_CONFIG_MAP[plotId];
  const plot = state.plots[plotId];
  const u = state.upgrades;
  const pulse = Math.floor(t * 6) % 2 === 0;

  if (!plot.built) {
    const unlocked = isPlotBuyUnlocked(plotId, state.plots);
    drawBackdropGrid(ctx, unlocked ? '#f59e0b' : '#64748b', t);

    // Concrete foundation pad
    rect(ctx, 12, 36, 48, 24, '#18212b');
    rect(ctx, 14, 38, 44, 20, '#1f2b38');
    // Corner stakes
    const stake = unlocked ? '#feae34' : '#475569';
    rect(ctx, 12, 36, 4, 4, stake);
    rect(ctx, 56, 36, 4, 4, stake);
    rect(ctx, 12, 56, 4, 4, stake);
    rect(ctx, 56, 56, 4, 4, stake);

    // Blueprint wireframe silhouette
    ctx.fillStyle = unlocked ? 'rgba(245, 158, 11, 0.35)' : 'rgba(100, 116, 139, 0.25)';
    for (let x = 20; x < 52; x += 4) {
      ctx.fillRect(x, 22, 2, 1);
      ctx.fillRect(x, 48, 2, 1);
    }
    for (let y = 22; y < 48; y += 4) {
      ctx.fillRect(20, y, 1, 2);
      ctx.fillRect(51, y, 1, 2);
    }

    // Center Sign or Padlock
    if (!unlocked) {
      rect(ctx, 30, 29, 12, 10, '#334155');
      rect(ctx, 32, 24, 8, 5, '#64748b');
      rect(ctx, 34, 26, 4, 3, '#090f18');
      rect(ctx, 35, 33, 2, 3, '#090f18');
    } else {
      rect(ctx, 24, 28, 24, 14, '#0f172a');
      rect(ctx, 24, 28, 24, 1, '#f59e0b');
      rect(ctx, 24, 41, 24, 1, '#f59e0b');
      rect(ctx, 35, 42, 2, 8, '#7a444a');
      rect(ctx, 28, 32, 16, 2, '#fcd34d');
      rect(ctx, 30, 36, 12, 2, '#feae34');
    }
    return;
  }

  // BUILT DATA CENTER — Detailed elevation
  const hw = plot.hardwareLevel;
  const cool = plot.coolingLevel;
  const tank = plot.tankLevel;
  const accent = plot.heat >= 80 ? '#ef4444' : plot.water <= 15 ? '#22d3ee' : '#f59e0b';
  drawBackdropGrid(ctx, accent, t);

  // Ground pad
  rect(ctx, 8, 56, 56, 8, '#18212b');
  rect(ctx, 10, 57, 52, 2, '#2d3a4b');

  // Building scales from cozy shack (hw=1) up to towering AI cluster (hw=8)
  const bw = hw === 1 ? 30 : hw === 2 ? 36 : hw <= 4 ? 42 : 46;
  const bh = hw === 1 ? 24 : hw === 2 ? 28 : hw <= 4 ? 33 : 38;
  const bx = Math.round(38 - bw / 2);
  const by = 57 - bh;

  // Building shadow & body
  rect(ctx, bx + 2, by + 2, bw, bh, '#070b11');
  const wallCol = u.subsidy >= 4 ? '#3f4f63' : hw <= 2 ? '#4d3b32' : hw <= 4 ? '#2b394a' : '#334155';
  const facadeCol = hw <= 2 ? '#2b2422' : '#1b2430';
  rect(ctx, bx, by, bw, bh, wallCol);
  rect(ctx, bx, by + Math.floor(bh * 0.42), bw, Math.ceil(bh * 0.58), facadeCol);

  // Roof Trim
  const trimCol =
    cool >= 5 ? '#73eff7' : u.subsidy >= 4 ? '#ffcd75' : hw <= 2 ? '#7a444a' : '#475569';
  rect(ctx, bx, by, bw, 3, trimCol);
  rect(ctx, bx + 1, by + 3, bw - 2, 1, '#0f172a');

  // Roof Cooling Vent (subtle, while Soplador NPC below does the real blowing!)
  const spin = Math.floor(t * (5 + cool * 2.5)) % 2 === 0;
  rect(ctx, bx + Math.floor(bw / 2) - 4, by - 4, 8, 4, '#475569');
  rect(ctx, bx + Math.floor(bw / 2) - 2, by - 3, 4, 2, spin ? '#94a3b8' : '#1e293b');

  // [3] Asalariado Acarreador NPC on Left (`tank` 1..6: Gateando -> Caminando -> Corriendo -> Saltando)
  if (tank >= 1) {
    const nx = Math.max(4, bx - 14);
    const baseY = 57;
    if (tank === 1) {
      // Gateando (crawling horizontally facing right)
      const crawl = Math.floor(t * 5) % 2;
      rect(ctx, nx + 1, baseY - 2, 10, 2, '#060a10');
      // Body & legs crawling
      rect(ctx, nx + 1, baseY - 6, 7, 3, '#64748b');
      rect(ctx, nx + 1 + crawl, baseY - 3, 2, 2, '#1e293b');
      rect(ctx, nx + 6 - crawl, baseY - 3, 2, 2, '#1e293b');
      // Head
      rect(ctx, nx + 7, baseY - 9, 4, 4, '#f4ccb8');
      rect(ctx, nx + 7, baseY - 10, 4, 2, '#3a261e');
      // Tiny cup of water
      rect(ctx, nx + 10, baseY - 5, 3, 4, '#22d3ee');
    } else if (tank <= 3) {
      // Caminando (walking upright with bucket)
      const step = Math.floor(t * (tank === 3 ? 8 : 5)) % 2;
      const ny = baseY - 14;
      rect(ctx, nx + 2, baseY - 1, 7, 2, '#060a10');
      rect(ctx, nx + 3 + (step ? 1 : 0), ny + 10, 2, 4, '#1e293b');
      rect(ctx, nx + 6 - (step ? 1 : 0), ny + 10, 2, 4, '#1e293b');
      rect(ctx, nx + 2, ny + 5, 6, 5, tank >= 3 ? '#0891b2' : '#475569');
      rect(ctx, nx + 3, ny + 1, 5, 4, '#f4ccb8');
      rect(ctx, nx + 3, ny, 5, 2, '#1e293b');
      // Water bucket
      rect(ctx, nx + 8, ny + 7, 4, 5, '#94a3b8');
      rect(ctx, nx + 9, ny + 7, 2, 2, '#73eff7');
    } else if (tank <= 5) {
      // Corriendo (sprinting forward with wind streaks)
      const stride = Math.floor(t * 14) % 2;
      const ny = baseY - 14 - stride;
      rect(ctx, nx + 1, baseY - 1, 8, 2, '#060a10');
      // Speed streaks
      rect(ctx, nx - 2, ny + 4 + stride, 3, 1, '#73eff7');
      rect(ctx, nx - 1, ny + 8 - stride, 3, 1, '#22d3ee');
      rect(ctx, nx + 2 + stride * 2, ny + 10, 2, 4, '#1e293b');
      rect(ctx, nx + 7 - stride * 2, ny + 10, 2, 4, '#1e293b');
      rect(ctx, nx + 3, ny + 5, 6, 5, tank >= 5 ? '#f59e0b' : '#0ea5e9');
      rect(ctx, nx + 4, ny + 1, 5, 4, '#f4ccb8');
      rect(ctx, nx + 4, ny, 5, 2, '#3a261e');
      rect(ctx, nx + 9, ny + 6, 4, 5, '#22d3ee');
      rect(ctx, nx + 10, ny + 6, 2, 2, '#ffffff');
    } else {
      // Saltando (acrobatic jumping arc!)
      const jump = Math.round(Math.abs(Math.sin(t * 7)) * 7);
      const ny = baseY - 14 - jump;
      rect(ctx, nx + 2, baseY - 1, 6, 2, '#060a10');
      rect(ctx, nx + 3, ny + 10, 2, 4, '#1e293b');
      rect(ctx, nx + 6, ny + 9, 2, 4, '#1e293b');
      rect(ctx, nx + 2, ny + 5, 6, 5, '#34d399');
      rect(ctx, nx + 3, ny + 1, 5, 4, '#f4ccb8');
      rect(ctx, nx + 3, ny, 5, 2, '#ffcd75');
      // Glowing jug
      rect(ctx, nx + 8, ny + 4, 5, 6, '#22d3ee');
      rect(ctx, nx + 9, ny + 5, 3, 2, '#ffffff');
    }
  }

  // [2] Soplador NPC on Right (`cool` 1..6: Boca -> Abanico -> Ventilador Recargable)
  if (cool >= 1) {
    const sx = Math.min(60, bx + bw + 3);
    const sy = 57 - 15;
    const puff = Math.floor(t * 6) % 2;
    rect(ctx, sx + 1, 56, 7, 2, '#060a10');
    // Legs
    rect(ctx, sx + 2, sy + 11, 2, 4, '#1e293b');
    rect(ctx, sx + 5, sy + 11, 2, 4, '#1e293b');
    // Shirt
    const shirt = cool >= 5 ? '#0ea5e9' : cool >= 3 ? '#f59e0b' : '#94a3b8';
    rect(ctx, sx + 1, sy + 5, 7, 6, shirt);
    // Head facing left toward the server
    rect(ctx, sx + 2, sy + 1, 5, 4, '#f4ccb8');
    rect(ctx, sx + 2, sy, 5, 2, '#3a261e');
    rect(ctx, sx + 3, sy + 2, 1, 1, '#181e28');

    if (cool <= 2) {
      // Soplando con la boca (puffed cheek + wind puffs)
      rect(ctx, sx + 1, sy + 3, 2, 2, cool === 2 ? '#fca5a5' : '#f4ccb8');
      const wx = sx - 3 - puff * 2;
      rect(ctx, wx, sy + 3, 3, 1, '#73eff7');
      rect(ctx, wx - 2, sy + 2, 2, 1, '#ffffff');
      if (cool === 2) rect(ctx, wx - 3, sy + 4, 3, 1, '#22d3ee');
    } else if (cool <= 4) {
      // Soplando con abanico (folding hand fan waving)
      const wave = Math.floor(t * 10) % 2;
      const fx = sx - 3;
      const fy = sy + 4 + (wave ? -1 : 1);
      rect(ctx, fx + 1, fy, 3, 5, cool === 4 ? '#f97316' : '#ffcd75');
      rect(ctx, fx, fy + 1, 2, 3, '#f4f4f4');
      rect(ctx, fx - 4 - wave, fy + 1, 3, 1, '#73eff7');
      rect(ctx, fx - 5, fy + 3, 3, 1, '#22d3ee');
    } else {
      // Ventilador recargable portátil (mini handheld rechargeable fan + spinning blades + LED)
      const spinFan = Math.floor(t * 16) % 2 === 0;
      const fx = sx - 4;
      const fy = sy + 4;
      // Handle + green battery LED
      rect(ctx, fx + 2, fy + 4, 2, 4, '#334155');
      rect(ctx, fx + 2, fy + 6, 1, 1, '#34d399');
      // Fan circular head
      rect(ctx, fx, fy, 5, 5, '#0f172a');
      rect(ctx, fx + 1, fy + 1, 3, 3, spinFan ? '#73eff7' : '#22d3ee');
      // Strong air stream
      rect(ctx, fx - 5 - (spinFan ? 1 : 0), fy + 1, 4, 1, '#ffffff');
      rect(ctx, fx - 6, fy + 3, 5, 1, '#73eff7');
    }
  }

  // Server Racks inside Front Facade
  const cols = hw >= 5 ? 3 : hw >= 3 ? 2 : 1;
  const rackW = cols === 1 ? 14 : cols === 2 ? 12 : 10;
  const gap = 3;
  const totalRw = cols * rackW + (cols - 1) * gap;
  const rx0 = bx + Math.floor((bw - totalRw) / 2);
  const ry0 = by + Math.floor(bh * 0.48);
  const rackH = Math.max(10, 57 - ry0 - 2);

  const ledMain = plot.heat >= 80 ? '#ef4444' : plot.heat >= 50 ? '#feae34' : '#38b764';
  const ledAlt = plot.heat >= 80 ? '#fca5a5' : plot.heat >= 50 ? '#ffcd75' : '#a7f070';
  const spd = plot.heat >= 80 ? 10 : plot.heat >= 50 ? 6 : 3;

  for (let c = 0; c < cols; c++) {
    const rx = rx0 + c * (rackW + gap);
    rect(ctx, rx, ry0, rackW, rackH, '#090c10');
    rect(ctx, rx + 1, ry0 + 1, rackW - 2, rackH - 2, '#111924');
    for (let row = 0; row < Math.floor((rackH - 3) / 3); row++) {
      for (let col = 0; col < Math.floor((rackW - 3) / 3); col++) {
        const lit = (Math.floor(t * spd) + c + row + col) % 3 !== 0;
        const lCol =
          plot.water <= 0.5 ? '#334155' : lit ? ((row + col) % 2 === 0 ? ledMain : ledAlt) : '#1e293b';
        rect(ctx, rx + 2 + col * 3, ry0 + 2 + row * 3, 2, 2, lCol);
      }
    }
  }

  // Holo-Cat Mascot (`hw >= 3`, gold at `hw >= 6`)
  if (hw >= 3) {
    const catY = by + 5 + Math.round(Math.sin(t * 4 + cfg.index) * 1);
    const catX = bx + bw - 10;
    const catCol = hw >= 6 ? '#ffcd75' : '#73eff7';
    rect(ctx, catX, catY, 1, 2, catCol);
    rect(ctx, catX + 5, catY, 1, 2, catCol);
    rect(ctx, catX, catY + 2, 6, 4, catCol);
    rect(ctx, catX + 1, catY + 3, 1, 1, '#ffffff');
    rect(ctx, catX + 4, catY + 3, 1, 1, '#ffffff');
  }

  // Greenwashing Potted Plant (`u.greenwash >= 1`)
  if (u.greenwash >= 1) {
    rect(ctx, bx + bw + 2, 52, 5, 5, '#b45309');
    rect(ctx, bx + bw + 1, 47, 7, 5, '#38b764');
    rect(ctx, bx + bw + 3, 45, 3, 3, '#a7f070');
  }

  // Rising steam / heat shimmer
  if (plot.heat >= 30) {
    const stY = by - 10 - ((Math.floor(t * 8) % 6));
    const stCol = plot.heat >= 80 ? '#f97316' : '#cbd5e1';
    rect(ctx, bx + Math.floor(bw / 2) - 2, stY, 4, 3, stCol);
    rect(ctx, bx + Math.floor(bw / 2) + 2, stY - 3, 3, 2, '#94a3b8');
  }
}

function drawExtractionPortrait(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  stats: DerivedStats,
  t: number
): void {
  const u = state.upgrades;
  const hLvl = Math.max(1, u.harvest || 1);
  const riverPct = stats.riverHealthPct / 100;
  const pulse = Math.floor(t * 6) % 2 === 0;

  drawBackdropGrid(ctx, '#22d3ee', t);

  // River Basin on Left + Grass Bank on Right
  rect(ctx, 4, 24, 26, 42, '#523828');
  const wWidth = Math.max(4, Math.round(24 * riverPct));
  rect(ctx, 4, 25, wWidth, 40, '#1f6fb2');
  rect(ctx, 4, 26, Math.max(2, wWidth - 2), 38, '#2992d6');

  // Waves & fish
  const wyOff = Math.floor(t * 4) % 8;
  for (let y = 28 + wyOff; y < 60; y += 10) {
    if (wWidth >= 8) rect(ctx, 7, y, Math.min(6, wWidth - 5), 1, '#73eff7');
  }
  if (riverPct >= 0.4) {
    const fx = 8 + Math.round(Math.sin(t * 2) * 3);
    rect(ctx, fx, 44, 5, 3, '#feae34');
    rect(ctx, fx + 4, 45, 2, 1, '#ffffff');
  }

  // Bank & Wooden Pier
  rect(ctx, 30, 24, 38, 42, riverPct > 0.35 ? '#2d5a3c' : '#58402e');
  rect(ctx, 22, 34, 16, 10, '#7a444a');
  rect(ctx, 24, 34, 2, 10, '#4d2b32');
  rect(ctx, 29, 34, 2, 10, '#4d2b32');

  // Clandestine Pipe (`u.pipe >= 1`)
  if (u.pipe >= 1) {
    rect(ctx, 16, 30, 48, 6, '#334155');
    rect(ctx, 16, 31, 48, 4, '#1f6fb2');
    const shift = Math.floor(t * 24) % 8;
    for (let px = 16; px < 64; px += 8) {
      rect(ctx, px + shift, 31, 3, 4, '#73eff7');
    }
  } else {
    // Manual Extraction Tools (`harvest` 1..5)
    if (hLvl <= 3) {
      rect(ctx, 40, 36, 7, 8, hLvl >= 3 ? '#94a3b8' : '#7a444a');
      rect(ctx, 41, 38, 5, 3, '#22d3ee');
    } else {
      rect(ctx, 39, 35, 14, 7, hLvl >= 5 ? '#64748b' : '#7a444a');
      rect(ctx, 41, 33, 10, 3, '#73eff7');
      rect(ctx, 49, 42, 4, 4, '#0f172a');
    }
  }

  // Aquifer Drill (`u.aquifer >= 1`)
  if (u.aquifer >= 1) {
    const j = pulse ? 1 : 0;
    rect(ctx, 34, 48, 12, 12, '#334155');
    rect(ctx, 37 + j, 52, 6, 8, '#94a3b8');
    rect(ctx, 38, 56, 4, 3, pulse ? '#22d3ee' : '#0e7490');
  }

  // Hydro Turbine (`u.turbine >= 1`)
  if (u.turbine >= 1) {
    rect(ctx, 50, 45, 16, 16, '#1e293b');
    rect(ctx, 52, 47, 12, 12, '#257179');
    if (pulse) {
      rect(ctx, 53, 52, 10, 2, '#73eff7');
      rect(ctx, 57, 48, 2, 10, '#73eff7');
    } else {
      rect(ctx, 54, 49, 3, 3, '#22d3ee');
      rect(ctx, 59, 49, 3, 3, '#22d3ee');
      rect(ctx, 54, 54, 3, 3, '#22d3ee');
      rect(ctx, 59, 54, 3, 3, '#22d3ee');
    }
  }
}

function drawCorporatePortrait(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  t: number
): void {
  const u = state.upgrades;
  const pulse = Math.floor(t * 5) % 2 === 0;

  drawBackdropGrid(ctx, '#34d399', t);

  // Ground
  rect(ctx, 6, 56, 60, 8, '#1e293b');

  // Tienda Eco Kiosk (center-left)
  rect(ctx, 18, 28, 30, 28, '#1e3a2f');
  rect(ctx, 18, 28, 30, 5, '#38b764');
  rect(ctx, 22, 37, 22, 11, '#0f172a');
  rect(ctx, 24, 39, 8, 4, '#a7f070');
  rect(ctx, 34, 39, 8, 7, '#38bdf8');

  // Greenwash Fake Eco Billboard / Trees
  if (u.greenwash >= 1) {
    rect(ctx, 9, 48, 6, 8, '#b45309');
    rect(ctx, 7, 38, 10, 10, '#38b764');
    rect(ctx, 9, 36, 6, 4, '#a7f070');
  }
  if (u.greenwash >= 2) {
    rect(ctx, 21, 14, 24, 11, '#14532d');
    rect(ctx, 22, 15, 22, 9, '#38b764');
    rect(ctx, 24, 17, 18, 2, '#a7f070');
    rect(ctx, 24, 21, 12, 2, '#ffffff');
    rect(ctx, 25, 25, 2, 3, '#475569');
    rect(ctx, 39, 25, 2, 3, '#475569');
  }

  // Dev Tears Collector Jar
  if (u.tears >= 1) {
    rect(ctx, 52, 42, 10, 14, '#0f172a');
    rect(ctx, 53, 43, 8, 12, '#1e293b');
    rect(ctx, 54, 48, 6, 6, '#1f6fb2');
    const dropY = 44 + (Math.floor(t * 7) % 4);
    rect(ctx, 56, dropY, 2, 2, '#73eff7');
  }

  // Sovereign Gold Vault (`u.subsidy >= 1`)
  if (u.subsidy >= 1) {
    rect(ctx, 50, 20, 16, 16, '#334155');
    rect(ctx, 50, 20, 16, 3, '#ffcd75');
    rect(ctx, 54, 26, 8, 7, '#feae34');
    rect(ctx, 57, 15, 2, 5, '#cbd5e1');
    rect(ctx, 56 + (pulse ? 1 : -1), 13, 3, 3, '#ffcd75');
  }

  // Prestige Glacier Shard Badge at top-left
  if (state.prestigeCount > 0 || state.liters >= 50000) {
    rect(ctx, 8, 10, 10, 8, '#73eff7');
    rect(ctx, 10, 8, 6, 4, '#ffffff');
    rect(ctx, 9, 18, 8, 2, '#22d3ee');
  }
}

function drawUtilitiesPortrait(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  t: number
): void {
  const u = state.upgrades;
  const sway = Math.round(Math.sin(t * 3.5));
  drawBackdropGrid(ctx, '#a3e635', t);

  // Ground meadow & stone workshop bench
  rect(ctx, 4, 52, 64, 14, '#1b3a29');
  rect(ctx, 6, 52, 60, 3, '#2d5a3c');
  rect(ctx, 10, 44, 52, 10, '#5c3c28');
  rect(ctx, 10, 44, 52, 2, '#8b5e3c');

  // Specimen 1 (Left): Animated Tall Grass tuft
  for (let gx = 10; gx <= 22; gx += 4) {
    rect(ctx, gx + sway, 26, 2, 14, '#38b764');
    rect(ctx, gx + sway, 24, 2, 3, '#a3e635');
  }
  // Machete / Scythe icon above/beside
  const mCol = u.scythe > 0 ? '#e2e8f0' : '#475569';
  rect(ctx, 13, 18, 10, 3, mCol);
  rect(ctx, 21, 16, 3, 2, u.scythe > 0 ? '#a3e635' : '#64748b');
  rect(ctx, 10, 19, 4, 3, u.scythe > 0 ? '#7a444a' : '#334155');

  // Specimen 2 (Center): Rock boulder + Pickaxe
  rect(ctx, 29, 32, 14, 10, '#475569');
  rect(ctx, 31, 29, 10, 5, '#64748b');
  rect(ctx, 32, 30, 5, 3, '#94a3b8');
  const pCol = u.pickaxe > 0 ? '#cbd5e1' : '#334155';
  rect(ctx, 35, 13, 2, 14, u.pickaxe > 0 ? '#92400e' : '#1e293b');
  rect(ctx, 30, 12, 12, 3, pCol);
  if (u.pickaxe >= 2) rect(ctx, 29, 13, 2, 2, '#38bdf8');
  if (u.pickaxe >= 3) rect(ctx, 41, 13, 2, 2, '#f59e0b');

  // Specimen 3 (Right): Tree + Axe
  rect(ctx, 54, 31, 4, 11, '#5c3c28');
  rect(ctx, 49, 20, 14, 12, '#1e6f50');
  rect(ctx, 51, 17, 10, 6, '#38b764');
  const aCol = u.axe > 0 ? '#e2e8f0' : '#334155';
  rect(ctx, 54, 7, 2, 9, u.axe > 0 ? '#b45309' : '#1e293b');
  rect(ctx, 55, 6, 6, 5, aCol);
  if (u.axe >= 2) rect(ctx, 59, 6, 2, 5, '#fbbf24');
}

export function renderDetailedPixelPortrait(
  ctx: CanvasRenderingContext2D,
  context: UpgradeHubContext,
  state: GameState,
  stats: DerivedStats,
  timeSec: number
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (context.mode === 'operator') {
    drawOperatorPortrait(ctx, state, stats, timeSec);
  } else if (context.mode === 'plot') {
    drawPlotPortrait(ctx, state, context.plotId, timeSec);
  } else if (context.mode === 'extraction') {
    drawExtractionPortrait(ctx, state, stats, timeSec);
  } else if (context.mode === 'utilities') {
    drawUtilitiesPortrait(ctx, state, timeSec);
  } else {
    drawCorporatePortrait(ctx, state, timeSec);
  }
  ctx.restore();
}
