import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HUD_ICONS,hudIconPath,broadcastFrame} from '../src/game/hudArt';
test('HUD de producción: iconos RGBA cuadrados, rutas válidas y fallback',()=>{
 for(const kind of HUD_ICONS){
  const p=hudIconPath(kind)!;
  const b=readFileSync(new URL('../public/'+p,import.meta.url));
  assert.equal(b.readUInt32BE(16),64);assert.equal(b.readUInt32BE(20),64);assert.equal(b[25],6);
 }
 assert.equal(hudIconPath('unknown'),undefined);
});
test('H2O TV: cada tono tiene dos poses válidas y una inicial estable',()=>{
 for(const tone of ['satira','farandula','alerta'] as const){
  const a=broadcastFrame(tone,0),b=broadcastFrame(tone,.55);
  assert.notEqual(a,b);
  for(const n of [a,b]){
   const png=readFileSync(new URL('../public/art/reboot/'+n+'.png',import.meta.url));
   assert.equal(png.readUInt32BE(16),96);assert.equal(png.readUInt32BE(20),72);assert.equal(png[25],6);
  }
 }
});
import {broadcastCandidates} from '../src/game/hudArt';
test('Si una pose no carga, se conserva otra del mismo canal antes del fallback antiguo',()=>{
 for(const tone of ['satira','farandula','alerta'] as const){
  assert.deepEqual(broadcastCandidates(tone,0),[broadcastFrame(tone,0),broadcastFrame(tone,.55)]);
  assert.deepEqual(broadcastCandidates(tone,.55),[broadcastFrame(tone,.55),broadcastFrame(tone,0)]);
 }
});
