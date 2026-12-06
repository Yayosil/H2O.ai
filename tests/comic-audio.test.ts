import assert from 'node:assert/strict';
import test from 'node:test';
import { COMIC_CUES, comicCuesCrossed } from '../src/game/comicAudio.ts';

test('Los siete capítulos tienen efectos únicos y ordenados',()=>{
  assert.equal(Object.keys(COMIC_CUES).length,7);
  for(const [id, cues] of Object.entries(COMIC_CUES)){
    assert.ok(cues.length>0,id);
    assert.ok(cues.every(([t],i)=>i===0||t>cues[i-1][0]),id);
  }
});
test('Los efectos se disparan una vez al cruzar su tiempo, incluso al saltar fotogramas',()=>{
  assert.deepEqual(comicCuesCrossed('rabbit_attack',3.4,4.2),['whoosh','kick']);
  assert.deepEqual(comicCuesCrossed('rabbit_attack',4.2,4.3),[]);
  assert.deepEqual(comicCuesCrossed('rabbit_attack',4.3,6),['splash']);
  assert.deepEqual(comicCuesCrossed('robot_death',4.3,5),['explosion']);
});

test('Piloto: explosión se dispara en el fotograma de 5.6 s, una sola vez',()=>{
  assert.deepEqual(comicCuesCrossed('robot_death',4.3,5.59,true),[]);
  assert.deepEqual(comicCuesCrossed('robot_death',5.59,5.61,true),['explosion']);
  assert.deepEqual(comicCuesCrossed('robot_death',5.61,6,true),[]);
});

test('Llegada por carretera: motor, frenado, puerta y partida en orden, sin cambiar audio clásico',()=>{
  assert.deepEqual(comicCuesCrossed('launch',1.5,2.1,true,true),['bus-brake']);
  assert.deepEqual(comicCuesCrossed('launch',2.1,3,true,true),['bus-door']);
  assert.deepEqual(comicCuesCrossed('launch',5.4,10,true,true),['bus-door','villain']);
  assert.deepEqual(comicCuesCrossed('launch',0,1.1),['bus']);
});

test('El traje tiene roce de tela sincronizado únicamente si el atlas candidato está disponible',()=>{
  assert.deepEqual(comicCuesCrossed('suit_shop',0,6,true,false,true),['fabric','fabric','register','crayon']);
  assert.deepEqual(comicCuesCrossed('suit_shop',0,6,true,false,false),['register','crayon']);
  assert.deepEqual(comicCuesCrossed('suit_shop',6,18,true,false,true),[]);
});
