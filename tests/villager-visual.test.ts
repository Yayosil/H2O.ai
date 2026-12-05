import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getVillagerVisual } from '../src/game/villagerVisual.ts';
import { NPCS } from '../src/game/types.ts';

test('Los siete habitantes mantienen sus IDs y tienen tres poses RGBA', () => {
  const ids = NPCS.filter(n => n.id !== 'paco').map(n => n.id);
  assert.equal(ids.length, 7);
  for (const id of ids) {
    const frames = new Set(Array.from({length: 101}, (_,i) => getVillagerVisual(id, i/10, false, 0, 0)!.frame));
    assert.deepEqual([...frames].sort(), [0,1]);
    assert.equal(getVillagerVisual(id, 0, true, 0, 0)!.frame, 2);
    const data = readFileSync(new URL('../public/art/reboot/npc-' + id + '-poses.png', import.meta.url));
    assert.equal(data.readUInt32BE(16), 360);
    assert.equal(data.readUInt32BE(20), 96);
    assert.equal(data[25], 6);
  }
  assert.equal(getVillagerVisual('paco', 0, false, 0, 0), null);
  assert.equal(getVillagerVisual('unknown', 0, false, 0, 0), null);
});

test('Los gestos conversacionales alternan con reposo y miran al jugador', () => {
  assert.equal(getVillagerVisual('lucas', 0, true, 10, 0)!.facingRight, true);
  assert.equal(getVillagerVisual('lucas', 0, true, -10, 0)!.facingRight, false);
  assert.equal(getVillagerVisual('lucas', 2, true, 10, 0)!.frame, 0);
  assert.equal(getVillagerVisual('bruno', 0, false, 10, 0)!.facingRight, false);
});

test('El dibujo recorta la pose y conserva el anclaje; usa sprite fijo si falta atlas', async () => {
  const { ConceptArt } = await import('../src/game/render/ConceptArt.ts');
  const art = new ConceptArt();
  const sheet = { naturalWidth: 360, naturalHeight: 96 };
  const old = { naturalWidth: 54, naturalHeight: 80 };
  const loader = art as unknown as { get: (name: string) => typeof sheet | undefined };
  loader.get = () => sheet;
  const draws: unknown[][] = [], positions: number[][] = [], scales: number[][] = [];
  const ctx = { save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {},
    translate(...args: number[]) { positions.push(args); },
    scale(...args: number[]) { scales.push(args); },
    drawImage(...args: unknown[]) { draws.push(args); },
  } as unknown as CanvasRenderingContext2D;
  assert.ok(art.villager(ctx, 'carmen', 0, 200, 0, true, -1));
  assert.deepEqual(draws[0], [sheet,240,0,120,96,-20,-31,40,32]);
  assert.deepEqual(positions, [[0,201]]);
  assert.deepEqual(scales, [[-1,1]]);
  loader.get = name => name.endsWith('-poses') ? undefined : old;
  assert.ok(art.villager(ctx, 'carmen', 0, 200));
  assert.equal(draws[1][0],old);
});
