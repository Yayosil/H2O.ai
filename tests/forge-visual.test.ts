import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ConceptArt } from '../src/game/render/ConceptArt';
test('Herrería: equilibrio y sequía moderada mantienen el mismo anclaje; crisis conserva horno frío',()=>{
 const art=new ConceptArt();
 const images=new Map<string,object>();
 const loader=art as unknown as {get:(name:string)=>object|undefined};
 loader.get=name=>{if(!images.has(name))images.set(name,{name,naturalWidth:156,naturalHeight:144});return images.get(name)};
 const calls:unknown[][]=[];
 const ctx={save(){},restore(){},drawImage(...a:unknown[]){calls.push(a)}} as unknown as CanvasRenderingContext2D;
 for(const health of [1,.4,.1])assert.ok(art.building(ctx,'smith',454,430,48,36,health));
 assert.equal(calls[0][0],images.get('forge-approved-lush'));
 assert.equal(calls[1][0],images.get('forge-approved-dry'));
 assert.equal(calls[2][0],images.get('villa-smith-dry'));
 assert.deepEqual(calls[0].slice(1),calls[1].slice(1));
 for(const name of ['forge-approved-lush','forge-approved-dry','forge-anvil']){
   const png=readFileSync(new URL('../public/art/reboot/'+name+'.png',import.meta.url));
   assert.equal(png[25],6);
 }
});
