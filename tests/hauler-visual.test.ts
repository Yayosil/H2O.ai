import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { advanceHaulerDeliveryVisual, getHaulerVisual, markHaulerDelivery } from '../src/game/haulerVisual.ts';
import { getHaulerSpecs, type HaulerEntity } from '../src/game/types.ts';

const worker = (): HaulerEntity => ({
  plotId: 'plot_1', x: 300, y: 200, facing: 'right',
  phase: 'to_river', scoopTimer: 0, carriedLiters: 0, animTime: 0,
});

test('El atlas distingue desplazamiento vacío, recogida y regreso con agua', () => {
  const h = worker();
  assert.equal(getHaulerVisual(h).frame, 0);
  h.animTime = 0.2;
  assert.equal(getHaulerVisual(h).frame, 1);
  h.phase = 'scooping';
  assert.equal(getHaulerVisual(h).frame, 2);
  h.phase = 'to_plot';
  h.carriedLiters = 7;
  assert.equal(getHaulerVisual(h).frame, 4);
  h.animTime = 0;
  assert.equal(getHaulerVisual(h).frame, 3);
  h.carriedLiters = 0;
  assert.equal(getHaulerVisual(h).frame, 0);
});

test('La descarga solo es visual, se ancla a la entrega y vuelve al recorrido', () => {
  const h = worker();
  h.phase = 'to_plot';
  h.carriedLiters = 7;
  markHaulerDelivery(h);
  assert.equal(h.carriedLiters, 7);
  assert.equal(h.phase, 'to_plot');
  h.phase = 'to_river';
  h.carriedLiters = 0;
  h.x -= 3;
  h.facing = 'left';
  advanceHaulerDeliveryVisual(h, 0.1);
  assert.deepEqual(getHaulerVisual(h), { frame: 5, x: 300, y: 200, facing: 'right' });
  advanceHaulerDeliveryVisual(h, 0.12);
  const returning = getHaulerVisual(h);
  assert.equal(returning.frame, 0);
  assert.ok(returning.x > h.x && returning.x < 300);
  advanceHaulerDeliveryVisual(h, 0.1);
  assert.equal(h.deliveryVisual, undefined);
  assert.equal(getHaulerVisual(h).x, h.x);
  assert.equal(h.carriedLiters, 0);
});

test('Sin carga no hay descarga y se conservan capacidad y velocidad de nivel 1', () => {
  const h = worker();
  markHaulerDelivery(h);
  assert.equal(h.deliveryVisual, undefined);
  assert.equal(getHaulerSpecs(1).carryLiters, 7);
  assert.equal(getHaulerSpecs(1).speed, 32);
  const sheet = readFileSync(new URL('../public/art/reboot/hauler-lv1.png', import.meta.url));
  assert.equal(sheet.readUInt32BE(16), 288);
  assert.equal(sheet.readUInt32BE(20), 144);
  assert.equal(sheet[25], 6); // RGBA
});

test('El renderizador recorta la celda correcta, refleja el sprite y tiene fallback', async () => {
  const { ConceptArt } = await import('../src/game/render/ConceptArt.ts');
  const art = new ConceptArt();
  const sheet = { naturalWidth: 288, naturalHeight: 144 };
  const loader = art as unknown as { get: (name: string) => typeof sheet | undefined };
  loader.get = () => sheet;
  const draws: unknown[][] = [];
  const transforms: number[][] = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, translate() {},
    scale(...x: number[]) { transforms.push(x); },
    drawImage(...x: unknown[]) { draws.push(x); },
  } as unknown as CanvasRenderingContext2D;
  const h = worker();
  h.phase = 'to_plot';
  h.carriedLiters = 7;
  h.facing = 'left';
  assert.equal(art.hauler(ctx, h, 1), true);
  assert.deepEqual(draws[0], [sheet, 0, 72, 96, 72, -16, -23, 32, 24]);
  assert.deepEqual(transforms, [[-1, 1]]);
  loader.get = () => undefined;
  assert.equal(art.hauler(ctx, h, 1), false);
  assert.equal(draws.length, 1);
});

test('Los niveles 2 y 3 alternan pasos, recogida y descarga con cadencia propia', () => {
  for (const [level, speed, liters, rate] of [[2, 52, 10, 10], [3, 66, 13, 13]]) {
    const h = worker();
    const phases = [0, 1, 2, 3, 4].map(i => {
      h.animTime = (i + 0.1) / rate;
      return getHaulerVisual(h, level).frame;
    });
    assert.deepEqual(phases, [0, 1, 2, 1, 0]);
    h.phase = 'scooping';
    assert.equal(getHaulerVisual(h, level).frame, 3);
    h.phase = 'to_plot';
    h.carriedLiters = liters;
    assert.equal(getHaulerVisual(h, level).frame, 4);
    h.animTime = 1.1 / rate;
    assert.equal(getHaulerVisual(h, level).frame, 5);
    markHaulerDelivery(h);
    h.phase = 'to_river';
    h.carriedLiters = 0;
    assert.equal(getHaulerVisual(h, level).frame, 7);
    advanceHaulerDeliveryVisual(h, 0.31);
    assert.equal(getHaulerVisual(h, level).frame, 1);
    assert.equal(getHaulerSpecs(level).speed, speed);
    assert.equal(getHaulerSpecs(level).carryLiters, liters);
    const sheet = readFileSync(new URL('../public/art/reboot/hauler-lv' + level + '.png', import.meta.url));
    assert.equal(sheet.readUInt32BE(16), 480);
    assert.equal(sheet.readUInt32BE(20), 192);
    assert.equal(sheet[25], 6);
  }
});

test('El renderizador carga los atlas por nivel y conserva 4–6 sin arte nuevo', async () => {
  const { ConceptArt } = await import('../src/game/render/ConceptArt.ts');
  const art = new ConceptArt();
  const sheet = { naturalWidth: 480, naturalHeight: 192 };
  const loader = art as unknown as { get: (name: string) => typeof sheet | undefined };
  const loads: string[] = [];
  loader.get = name => { loads.push(name); return sheet; };
  const draws: unknown[][] = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, translate() {}, scale() {},
    drawImage(...x: unknown[]) { draws.push(x); },
  } as unknown as CanvasRenderingContext2D;
  const h = worker();
  h.phase = 'to_plot';
  h.carriedLiters = 10;
  assert.equal(art.hauler(ctx, h, 2), true);
  assert.deepEqual(draws[0], [sheet, 0, 96, 120, 96, -20, -31, 40, 32]);
  h.phase = 'scooping';
  h.carriedLiters = 0;
  assert.equal(art.hauler(ctx, h, 3), true);
  assert.deepEqual(draws[1], [sheet, 360, 0, 120, 96, -20, -31, 40, 32]);
  for (const level of [0, 4, 5, 6]) assert.equal(art.hauler(ctx, h, level), false);
  assert.deepEqual(loads, ['hauler-lv2', 'hauler-lv3']);
});
