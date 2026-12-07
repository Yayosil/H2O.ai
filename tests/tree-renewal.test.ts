import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ConceptArt } from '../src/game/render/ConceptArt';
test('Los árboles renovados conservan el anclaje de raíces y respaldo de los originales',()=>{
 const art=new ConceptArt();
 const imgs=new Map<string,object>();
 const loader=art as unknown as {get:(name:string)=>object|undefined};
 let ready=true;
 let drawing:unknown[][]=[];
 loader.get=name=>{
   if(!ready&&name.startsWith('tree-renewed'))return undefined;
   if(!imgs.has(name))imgs.set(name,{naturalWidth:96,naturalHeight:100,name});
   return imgs.get(name);
 };
 const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},fillRect(){},globalAlpha:1,drawImage(...a:unknown[]){drawing.push(a)}} as unknown as CanvasRenderingContext2D;
 for(const [health,pink,name] of [[1,false,'tree-renewed-lush'],[1,true,'tree-renewed-pink'],[0,true,'tree-renewed-dry']] as const){
   drawing=[];assert.ok(art.tree(ctx,200,300,23,health,pink));
   assert.ok(drawing.every(a=>a[0]===imgs.get(name)));
   const last=drawing.at(-1)!;assert.equal(Number(last[6])+Number(last[8]),300);
 }
 ready=false;drawing=[];assert.ok(art.tree(ctx,200,300,23,1,true));
 assert.ok(drawing.every(a=>a[0]===imgs.get('tree-pink')));
 for(const name of ['lush','pink','dry']){
  const png=readFileSync(new URL('../public/art/reboot/tree-renewed-'+name+'.png',import.meta.url));
  assert.equal(png[25],6);
 }
});
