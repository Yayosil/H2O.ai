import { npcRect, haulerScale, coolingScale, residentScale, protesterScale } from '../src/game/npcScale';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { drawCoolingAir, getCoolingVisual } from '../src/game/coolingVisual.ts';
import { getPlotBlowerStageLabel } from '../src/game/types.ts';

const rates = [1.2, 1.6, 2, 2.5, .8, .65];
const pose = (level: number, frame: number) => getCoolingVisual(level, (frame + .1) / (4 * rates[level - 1]), 0)!;

test('Seis niveles eligen 24 poses de tres atlas RGBA, sin añadir niveles', () => {
  for (let level = 1; level <= 6; level++) {
    const first = 2 * Math.floor((level - 1) / 2) + 1;
    const atlas = 'cooling-lv' + first + '-' + (first + 1);
    const sheet = readFileSync(new URL('../public/art/reboot/' + atlas + '.png', import.meta.url));
    assert.equal(sheet.readUInt32BE(16), 480);
    assert.equal(sheet.readUInt32BE(20), 192);
    assert.equal(sheet[25], 6);
    for (let f = 0; f < 4; f++) {
      assert.equal(pose(level, f).frame, f);
      assert.equal(pose(level, f).atlas, atlas);
      assert.equal(pose(level, f).row, (level - 1) % 2);
    }
    assert.equal(pose(level, 4).frame, 0);
  }
  for (const invalid of [-1, 0, 1.5, 7]) assert.equal(getCoolingVisual(invalid, 0, 0), null);
  assert.equal(getPlotBlowerStageLabel(4), 'Abanico doble');
  assert.equal(getPlotBlowerStageLabel(5), 'Ventilador USB');
});

test('La cadencia manual gana urgencia, los eléctricos son más pausados y las parcelas no se sincronizan', () => {
  const frames = (level: number) => Array.from({ length: 100 }, (_, i) => getCoolingVisual(level, i / 100, 0)!.frame);
  const changes = (level: number) => frames(level).filter((f, i, all) => i > 0 && all[i-1] !== f).length;
  assert.ok(changes(1) < changes(2) && changes(2) < changes(3) && changes(3) < changes(4));
  assert.ok(changes(5) < changes(1) && changes(6) < changes(5));
  assert.notEqual(getCoolingVisual(1, 0, 0)!.frame, getCoolingVisual(1, 0, 2)!.frame);
});

test('El aire coincide con la exhalación y el golpe de abanico; es continuo en los eléctricos', () => {
  for (const level of [1, 2]) assert.deepEqual([0,1,2,3].map(f => pose(level, f).vents.length), [0,0,1,0]);
  assert.deepEqual([0,1,2,3].map(f => pose(3, f).vents.length), [0,0,1,1]);
  assert.deepEqual([0,1,2,3].map(f => pose(4, f).vents.length), [0,1,2,1]);
  for (const level of [5, 6]) for (let f = 0; f < 4; f++) {
    assert.equal(pose(level, f).vents.length, 1);
    assert.equal(pose(level, f).electric, true);
  }
  const rects: number[][] = [];
  let depth = 0;
  const ctx = { globalAlpha: 1, save() { depth++; }, restore() { depth--; }, fillRect(...args: number[]) { rects.push(args); } } as unknown as CanvasRenderingContext2D;
  drawCoolingAir(ctx, pose(1, 0), 100, 100, 0, 0);
  assert.equal(rects.length, 0);
  drawCoolingAir(ctx, pose(1, 2), 100, 100, 0, 0);
  assert.deepEqual(rects, [[89,83,2,1],[85,84,2,1]]);
  assert.equal(depth, 0);
});

test('El sprite refleja el atlas hacia el servidor, mantiene el pie y dispone de fallback', async () => {
  const { ConceptArt } = await import('../src/game/render/ConceptArt.ts');
  const art = new ConceptArt();
  const sheet = { naturalWidth: 480, naturalHeight: 192 };
  const loader = art as unknown as { get: (name: string) => typeof sheet | undefined };
  const loads: string[] = [], draws: unknown[][] = [], transforms: number[][] = [], translations: number[][] = [];
  loader.get = name => { loads.push(name); return sheet; };
  const ctx = { save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {},
    translate(...args: number[]) { translations.push(args); },
    scale(...args: number[]) { transforms.push(args); },
    drawImage(...args: unknown[]) { draws.push(args); },
  } as unknown as CanvasRenderingContext2D;
  assert.ok(art.coolingWorker(ctx, pose(4, 2), 100, 200));
  assert.deepEqual(loads, ['cooling-lv3-4']);
  assert.deepEqual(draws[0], [sheet, 240, 96, 120, 96,  ...npcRect(120, 96, coolingScale('cooling-lv3-4', 1))]);
  assert.deepEqual(translations, [[100, 200]]);
  assert.deepEqual(transforms, [[-1, 1]]);
  loader.get = () => undefined;
  assert.equal(art.coolingWorker(ctx, pose(6, 1), 100, 200), false);
  assert.equal(draws.length, 1);
});
