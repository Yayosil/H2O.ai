const SAVE_KEY = 'h2o_ai_datacenter_save_v2';
const MAX_SAVE_BYTES = 1024 * 1024;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = value => typeof value === 'number' && Number.isFinite(value);

// Mantiene los campos opcionales de partidas antiguas para la migración de App.
function validateSave(raw) {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_SAVE_BYTES) {
    throw new Error('El archivo de partida es demasiado grande.');
  }
  let save;
  try { save = JSON.parse(raw); } catch { throw new Error('El archivo no contiene JSON válido.'); }
  if (!record(save) || !finite(save.liters) || !finite(save.money) || !record(save.plots)) {
    throw new Error('El archivo no tiene el formato de partida de H2O.AI.');
  }
  const numbers = ['totalLitersAllTime', 'heat', 'tankWater', 'carriedWater', 'riverWaterPct', 'dayTime', 'publicOpinion', 'prestigeCount', 'lastSavedAt'];
  if (numbers.some(key => key in save && !finite(save[key]))) {
    throw new Error('La partida contiene valores numéricos inválidos.');
  }
  for (const key of ['overheated', 'muted']) {
    if (key in save && typeof save[key] !== 'boolean') throw new Error('La partida contiene un estado inválido.');
  }
  for (const [id, plot] of Object.entries(save.plots)) {
    if (!/^plot_(?:[1-9]|10)$/.test(id) || !record(plot) ||
        ('built' in plot && typeof plot.built !== 'boolean') ||
        ('id' in plot && plot.id !== id) ||
        ['water', 'heat', 'hardwareLevel', 'coolingLevel', 'tankLevel'].some(k => k in plot && !finite(plot[k]))) {
      throw new Error('La partida contiene parcelas inválidas.');
    }
  }
  if ('upgrades' in save && (!record(save.upgrades) || Object.values(save.upgrades).some(v => !finite(v)))) {
    throw new Error('La partida contiene mejoras inválidas.');
  }
  if ('removedObstacles' in save && (!Array.isArray(save.removedObstacles) || save.removedObstacles.some(v => typeof v !== 'string'))) {
    throw new Error('La partida contiene obstáculos inválidos.');
  }
  if ('mission' in save && (!record(save.mission) || Object.values(save.mission).some(v => typeof v !== 'boolean'))) {
    throw new Error('La partida contiene misiones inválidas.');
  }
  if ('weather' in save && (!record(save.weather) ||
      ('kind' in save.weather && !['clear', 'cloudy', 'rain'].includes(save.weather.kind)) ||
      ['timer', 'duration'].some(k => k in save.weather && !finite(save.weather[k])))) {
    throw new Error('La partida contiene un clima inválido.');
  }
  return raw;
}

module.exports = { SAVE_KEY, MAX_SAVE_BYTES, validateSave };
