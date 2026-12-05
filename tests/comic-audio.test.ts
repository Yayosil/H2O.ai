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
