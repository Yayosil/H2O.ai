import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cinemaSize, polishCorners } from '../src/game/render/cinematicRaster.ts';
import { childhoodPose, incidentPose } from '../src/game/comicPilot.ts';

test('El prólogo usa los píxeles físicos de la viñeta sin superar 4K', () => {
  assert.deepEqual(cinemaSize(1553.765625,873.984375,1),{width:1554,height:874});
  assert.deepEqual(cinemaSize(960,540,1.25),{width:1200,height:675});
  assert.deepEqual(cinemaSize(2560,1440,2),{width:3840,height:2160});
  assert.deepEqual(cinemaSize(160,90,1),{width:320,height:180});
});

function frame(width: number, height: number) {
  return {width,height,data:new Uint8ClampedArray(width*height*4)} as ImageData;
}

test('Sólo se biselan diagonales: centros, alfa, brillos aislados y líneas se conservan', () => {
  const src = frame(3,3), out = frame(9,9);
  const ink = [25,34,64,255], shine = [255,250,224,255], clear = [0,0,0,0];
  const at = (x:number,y:number) => Array.from(out.data.slice((9*y+x)*4,(9*y+x+1)*4));
  for (const i of [0,1,3]) src.data.set(ink,4*i);
  src.data.set(shine,4*8);
  const original = src.data.slice();
  polishCorners(src,out);
  assert.deepEqual(src.data,original);
  assert.deepEqual(at(3,3),ink);
  assert.deepEqual(at(4,4),clear);
  for(let y=6;y<9;y++) for(let x=6;x<9;x++) assert.deepEqual(at(x,y),shine);
  for(let y=0;y<3;y++) for(let x=0;x<3;x++) {
    const i = (3*y+x)*4;
    assert.deepEqual(at(3*x+1,3*y+1), Array.from(original.slice(i,i+4)));
  }
  src.data.fill(0);
  for (const i of [3,4,5]) src.data.set(ink,4*i);
  polishCorners(src,out);
  for (let y=0;y<9;y++) for (let x=0;x<9;x++) assert.deepEqual(at(x,y),y>=3 && y<6 ? ink : clear);
});

test('El robot y el conejo conservan pasos menores de un píxel lógico antes del dibujo', () => {
  const robotStep = childhoodPose(1/60).robotX-childhoodPose(0).robotX;
  const rabbitStep = incidentPose(1/60).rabbitX-incidentPose(0).rabbitX;
  assert.ok(robotStep>0 && robotStep<1);
  assert.ok(rabbitStep>0 && rabbitStep<1);
  assert.equal(incidentPose(4.15).robotY,154);
  assert.equal(incidentPose(5.4).robotY,122);
});
