import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BASE_SOLID_RECTS, createInitialState, getRemovedObstacleSet, NPCS,
  SERVER_PLOTS, STATIONS, WORLD_H, WORLD_OBSTACLES, WORLD_W,
} from '../src/game/types.ts';
import { detectTallGrassOverlap, isBlocked, moveWithSlide } from '../src/game/worldCollision.ts';

test('Las huellas permanentes y los obstáculos activos bloquean al operador', () => {
  const state = createInitialState();
  const removed = getRemovedObstacleSet(state);
  const blocked = (x: number, y: number) => isBlocked(x, y, removed, state.plots);

  for (const { x, y, w, h } of BASE_SOLID_RECTS) {
    assert.ok(blocked(x + w / 2, y + h / 2), `Huella en ${x},${y}`);
  }
  for (const obstacle of WORLD_OBSTACLES) {
    const { x, y, w, h, id, kind } = obstacle;
    const cx = x + w / 2, cy = y + h / 2;
    if (kind === 'tall_grass') {
      assert.ok(detectTallGrassOverlap(cx, cy, removed), id);
    } else {
      assert.ok(blocked(cx, cy), id);
      const otherBlockers = new Set(WORLD_OBSTACLES.map(item => item.id));
      assert.ok(isBlocked(cx, cy, new Set([...otherBlockers].filter(item => item !== id)), state.plots), id);
      assert.equal(isBlocked(cx, cy, otherBlockers, state.plots),
        BASE_SOLID_RECTS.some(rect =>
          cx + 6 > rect.x && cx - 6 < rect.x + rect.w &&
          cy + 6 > rect.y && cy - 6 < rect.y + rect.h), id);
    }
  }
  const clear = new Set(WORLD_OBSTACLES.filter(item => item.kind === 'tall_grass').map(item => item.id));
  assert.equal(detectTallGrassOverlap(324, 94, clear), false);
});

test('El movimiento desliza en la orilla y respeta los cuatro límites', () => {
  const state = createInitialState(), removed = getRemovedObstacleSet(state);
  const avatar = { x: 173, y: 112 };
  moveWithSlide(avatar, 162, 117, removed, state.plots);
  assert.deepEqual(avatar, { x: 173, y: 117 });
  for (const [start, target, expected] of [
    [{ x: 28, y: 330 }, [-50, 330], { x: 20, y: 330 }],
    [{ x: 892, y: 511 }, [960, 511], { x: WORLD_W - 20, y: 511 }],
    [{ x: 250, y: 32 }, [250, -50], { x: 250, y: 22 }],
    [{ x: 680, y: 512 }, [680, 600], { x: 680, y: WORLD_H - 20 }],
  ] as const) {
    const player = { ...start };
    moveWithSlide(player, target[0], target[1], removed, state.plots);
    assert.deepEqual(player, expected);
  }
});

test('En las once etapas de construcción se puede llegar a las estaciones y pobladores', () => {
  const state = createInitialState();
  const step = 4;
  const cols = WORLD_W / step, rows = WORLD_H / step;
  const cell = (x: number, y: number) => y * cols + x;

  for (let built = 0; built <= SERVER_PLOTS.length; built++) {
    if (built) state.plots[SERVER_PLOTS[built - 1].id].built = true;
    const removed = getRemovedObstacleSet(state);
    const reached = new Uint8Array(cols * rows);
    const queue = [[66, 67]]; // (264, 268), junto al punto de Continuar.
    reached[cell(66, 67)] = 1;
    for (let index = 0; index < queue.length; index++) {
      const [x, y] = queue[index];
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const wx = nx * step, wy = ny * step;
        if (wx < 20 || wx > WORLD_W - 20 || wy < 22 || wy > WORLD_H - 20) continue;
        const key = cell(nx, ny);
        if (reached[key]) continue;
        if (isBlocked(wx, wy, removed, state.plots)) continue;
        if (isBlocked((wx + x * step) / 2, (wy + y * step) / 2, removed, state.plots)) continue;
        reached[key] = 1;
        queue.push([nx, ny]);
      }
    }
    const reachable = (wx: number, wy: number, radius: number) => {
      for (let x = Math.ceil((wx - radius) / step); x <= (wx + radius) / step; x++) {
        for (let y = Math.ceil((wy - radius) / step); y <= (wy + radius) / step; y++) {
          if (reached[cell(x, y)] && Math.hypot(x * step - wx, y * step - wy) <= radius) return true;
        }
      }
      return false;
    };
    for (const station of STATIONS) {
      assert.ok(reachable(station.x, station.y, 4), `${built} construidas, ${station.id}`);
    }
    for (const npc of NPCS) assert.ok(reachable(npc.x, npc.y, 30), npc.id);
    assert.ok(reachable(252, 34, 4), 'entrada');
    assert.ok(reachable(170, 45, 8), 'cartel de la cascada');
    assert.equal(reachable(24, 270, 1), false, 'la orilla occidental queda aislada');
  }
});
