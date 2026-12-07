import assert from 'node:assert/strict';
import test from 'node:test';
import { ConceptArt } from '../src/game/render/ConceptArt';
import { readFileSync } from 'node:fs';
test('Extracción mantiene destinos, anclajes y estado seco, sin alterar geometría',()=>{
 const art=new ConceptArt();
 const images=new Map<string,object>();
 const loader=art as unknown as {get:(name:string)=>object|undefined};
 loader.get=name=>{if(!images.has(name))images.set(name,{name,naturalWidth:120,naturalHeight:100});return images.get(name)};
 const calls:unknown[][]=[];
 const ctx={save(){},restore(){},drawImage(...a:unknown[]){calls.push(a)}} as unknown as CanvasRenderingContext2D;
 assert.ok(art.manualPump(ctx,1,1));assert.ok(art.manualPump(ctx,1,5));
 assert.ok(art.pumpStation(ctx,1));assert.ok(art.pumpStation(ctx,0));assert.ok(art.hydroTurbine(ctx));
 assert.deepEqual(calls.map(c=>(c[0] as {name:string}).name),['extraction-manual','extraction-manual','extraction-automatic','villa-pump-dry','extraction-turbine']);
 assert.deepEqual(calls.map(c=>Number(c[2])+Number(c[4])),[269,269,264,264,281]);
 for(const name of ['manual','automatic','turbine'])assert.equal(readFileSync(new URL('../public/art/reboot/extraction-'+name+'.png',import.meta.url))[25],6);
});

import { manualStrokeFrame, extractionPressure, easeExtraction } from '../src/game/extractionVisual';
test('La carrera usa las ocho poses y vuelve al reposo',()=>{
 assert.deepEqual(Array.from({length:8},(_,i)=>manualStrokeFrame(.45*(1-(i+.1)/8))),[0,1,2,3,4,5,6,7]);
 assert.equal(manualStrokeFrame(0),0);
 const png=readFileSync(new URL('../public/art/reboot/extraction-manual-motion.png',import.meta.url));
 assert.equal(png.readUInt32BE(16),1248);assert.equal(png.readUInt32BE(20),136);
});
test('La presión visual cae sin saltos y se detiene en sequía',()=>{
 assert.equal(extractionPressure(0,100),0);
 assert.ok(extractionPressure(.02,100)>0);
 assert.equal(extractionPressure(1,0),0);
 assert.equal(extractionPressure(1,100),1);
 assert.ok(extractionPressure(.1,100)<1);
 const p=easeExtraction(1,0,.1);assert.ok(p>0&&p<1);
 assert.equal(easeExtraction(p,0,5),0);
});
import {pumpStrokeDuration} from '../src/game/extractionVisual';
test('Cada ritmo de recogida permite completar la palanca antes de otra pulsación',()=>{
 for(const interval of [.25,.48]){
  const duration=pumpStrokeDuration(interval);
  assert.ok(duration<=interval);
  assert.deepEqual(Array.from({length:8},(_,i)=>manualStrokeFrame(duration*(1-(i+.1)/8),duration)),[0,1,2,3,4,5,6,7]);
 }
});
