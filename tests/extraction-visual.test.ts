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
