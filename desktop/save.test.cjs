const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSave, MAX_SAVE_BYTES } = require('./save.cjs');
const fixtures = require('../docs/qa/pc-fase31/casos-1080p.json');

test('admite las cuatro partidas de QA y conserva todos sus datos', () => {
  for (const value of Object.values(fixtures)) {
    const raw = JSON.stringify(value);
    assert.equal(validateSave(raw), raw);
  }
});

test('acepta una partida anterior con campos opcionales ausentes', () => {
  const raw = JSON.stringify({ liters: 5, money: 22, plots: { plot_1: { built: true } } });
  assert.equal(validateSave(raw), raw);
});

test('rechaza formato incorrecto y valores capaces de romper la simulación', () => {
  for (const raw of ['{}', 'null', '[]', 'bad', '{"liters":1e999,"money":0,"plots":{}}',
    '{"liters":0,"money":0,"plots":[]}', '{"liters":0,"money":0,"plots":{"plot_1":{"heat":"bad"}}}',
    '{"liters":0,"money":0,"plots":{},"upgrades":{"harvest":null}}',
    '{"liters":0,"money":0,"plots":{},"removedObstacles":[1]}',
    ' '.repeat(MAX_SAVE_BYTES + 1)]) {
    assert.throws(() => validateSave(raw));
  }
});
