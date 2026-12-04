import assert from 'node:assert/strict';
import test from 'node:test';
import {
  restoreMacheteLevel, createInitialState, getActiveSolidRects, getObstacleToolId, getPlotNatureRemaining,
  getRemovedObstacleSet, isPlotBuyUnlocked, PLOT_CONFIG_MAP,
} from '../src/game/types.ts';

test('La concesión inicial se despeja con el machete de Don Paco y cuesta $0', () => {
  const state = createInitialState();
  assert.equal(state.money, 0);
  assert.ok(Object.values(state.plots).every(plot => !plot.built));
  assert.equal(PLOT_CONFIG_MAP.plot_1.buildCost, 0);
  const grass = getPlotNatureRemaining('plot_1', state);
  assert.equal(grass.length, 2);
  assert.ok(grass.every(o => getObstacleToolId(o.kind) === 'scythe'));
  state.removedObstacles = [grass[0].id];
  assert.deepEqual(getPlotNatureRemaining('plot_1', state), grass.slice(1));
  state.removedObstacles.push(grass[1].id);
  assert.deepEqual(getPlotNatureRemaining('plot_1', state), []);
});

test('Un servidor previamente construido conserva su huella y habilita el siguiente lote', () => {
  const state = createInitialState();
  const grass = getPlotNatureRemaining('plot_1', state);
  assert.equal(isPlotBuyUnlocked('plot_2', state.plots), false);
  assert.ok(!getActiveSolidRects(state.plots).includes(PLOT_CONFIG_MAP.plot_1));
  state.plots.plot_1.built = true;
  assert.deepEqual(getPlotNatureRemaining('plot_1', state), []);
  assert.ok(grass.every(o => getRemovedObstacleSet(state).has(o.id)));
  assert.ok(getActiveSolidRects(state.plots).includes(PLOT_CONFIG_MAP.plot_1));
  assert.ok(isPlotBuyUnlocked('plot_2', state.plots));
  assert.equal(PLOT_CONFIG_MAP.plot_2.buildCost, 22);
  assert.equal(isPlotBuyUnlocked('plot_3', state.plots), false);
  assert.ok(getPlotNatureRemaining('plot_3', state).some(o => getObstacleToolId(o.kind) === 'pickaxe'));
  assert.ok(getPlotNatureRemaining('plot_4', state).some(o => getObstacleToolId(o.kind) === 'axe'));
});

test('El préstamo se recupera al cargar sin rebajar herramientas mejoradas', () => {
  assert.equal(restoreMacheteLevel(undefined, false), 0);
  assert.equal(restoreMacheteLevel(undefined, true), 1);
  assert.equal(restoreMacheteLevel(0, true), 1);
  assert.equal(restoreMacheteLevel(3, true), 3);
});
