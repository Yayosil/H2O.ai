import { npcRect, haulerScale, coolingScale, residentScale, protesterScale } from '../src/game/npcScale';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getProtesterVisual, getRockEffect } from '../src/game/protesterVisual.ts';
import { SERVER_PLOTS, type ProtesterEntity } from '../src/game/types.ts';

const protester = (id = 0): ProtesterEntity => ({
 id, x: 400, y: 300, targetPlotIndex: 0, attacking: false, retreating: false,
 attackTimer: .6, hitFlash: 0, shirtColor: '#ef4444', phase: 0,
});

test('Cuatro variantes con seis poses y prioridad de retirada sobre protesta', () => {
 for(let id=0;id<4;id++){
  const p=protester(id);
  p.y=SERVER_PLOTS[0].y+SERVER_PLOTS[0].h+12;
  const initial={...p};
  assert.equal(getProtesterVisual(p,0,SERVER_PLOTS).atlas,'protester-'+id);
  assert.equal(getProtesterVisual(p,0,SERVER_PLOTS).frame,0);
  assert.equal(getProtesterVisual(p,.2,SERVER_PLOTS).frame,1);
  assert.deepEqual(p,initial);
  p.attacking=true;
  assert.equal(getProtesterVisual(p,0,SERVER_PLOTS).frame,2);
  assert.equal(getProtesterVisual(p,.3,SERVER_PLOTS).frame,3);
  p.retreating=true;
  assert.equal(getProtesterVisual(p,0,SERVER_PLOTS).frame,4);
  assert.equal(getProtesterVisual(p,.1,SERVER_PLOTS).frame,5);
  assert.equal(getProtesterVisual(p,0,SERVER_PLOTS).sign,null);
  const png=readFileSync(new URL('../public/art/reboot/protester-'+id+'.png',import.meta.url));
  assert.equal(png.readUInt32BE(16),720);
  assert.equal(png.readUInt32BE(20),120);
  assert.equal(png[25],6);
 }
});

test('La orientación corresponde a la parcela construida elegida o al regreso al pueblo',()=>{
 const p=protester(1);
 const target=SERVER_PLOTS[0];
 p.x=target.stationX-5;
 assert.ok(getProtesterVisual(p,0,[target]).facingRight);
 p.x=target.stationX+5;
 assert.equal(getProtesterVisual(p,0,[target]).facingRight,false);
 p.retreating=true;
 p.x=661;
 assert.ok(getProtesterVisual(p,0,[target]).facingRight);
 p.x=663;
 assert.equal(getProtesterVisual(p,0,[target]).facingRight,false);
});

test('El atlas se refleja pero el texto no; la retirada carece de cartel y existe fallback',async()=>{
 const {ConceptArt}=await import('../src/game/render/ConceptArt.ts');
 const art=new ConceptArt();
 const sheet={naturalWidth:720,naturalHeight:120};
 const loader=art as unknown as {get:(name:string)=>typeof sheet|undefined};
 loader.get=()=>sheet;
 const draws:unknown[][]=[], texts:unknown[][]=[], scales:number[][]=[];
 let depth=0;
 const ctx={save(){depth++},restore(){depth--},translate(){},beginPath(){},ellipse(){},fill(){},
  scale(...a:number[]){scales.push(a)},drawImage(...a:unknown[]){draws.push(a)},
  fillText(...a:unknown[]){texts.push([...a,depth])},
 } as unknown as CanvasRenderingContext2D;
 const p=protester();
 p.x=900;
 p.y=SERVER_PLOTS[0].y+SERVER_PLOTS[0].h+12;
 assert.ok(art.protester(ctx,p,0,[SERVER_PLOTS[0]]));
 assert.deepEqual(draws[0],[sheet,0,0,120,120,...npcRect(120,120,protesterScale(false))]);
 assert.deepEqual(scales,[[-1,1]]);
 assert.equal(texts[0][0],'H2O');
 assert.ok(Number(texts[0][1])<0);
 assert.equal(texts[0][4],1);
 p.retreating=true;
 assert.ok(art.protester(ctx,p,0,[]));
 assert.equal(draws[1][1],480);
 assert.equal(texts.length,1);
 assert.equal(depth,0);
 loader.get=()=>undefined;
 assert.equal(art.protester(ctx,p,0,[]),false);
});

test('Orientación vertical, filas por variante y cartel solo de frente',()=>{
 const target=SERVER_PLOTS[0];
 const p=protester(3);
 p.x=target.stationX-12;
 p.y=target.y+target.h+70;
 let pose=getProtesterVisual(p,0,[target]);
 assert.equal(pose.atlas,'protester-back');
 assert.equal(pose.row,3);
 assert.equal(pose.sign,null);
 p.y=target.y+target.h-70;
 pose=getProtesterVisual(p,0,[target]);
 assert.equal(pose.atlas,'protester-front');
 assert.ok(pose.sign);
 assert.equal(pose.mirror,false);
 p.retreating=true;p.x=662;p.y=400;
 assert.equal(getProtesterVisual(p,0,[target]).direction,'front');
});
test('Rocas a partir de -90, únicamente en ataque activo a parcela',()=>{
 const p=protester(2);p.attacking=true;
 const target=SERVER_PLOTS[0];
 for(const opinion of [-90,-100]){
  for(const [progress,frame] of [[.1,0],[.35,1],[.6,2],[.9,3]]){
   p.attackTimer=1.1*(1-progress);
   const pose=getProtesterVisual(p,0,[target],opinion);
   assert.equal(pose.atlas,'protester-rocks');assert.equal(pose.row,2);
   assert.equal(pose.frame,frame);assert.equal(pose.sign,null);
  }
 }
 p.attackTimer=.44;
 assert.equal(getProtesterVisual(p,0,[target],-89).rock,false);
 const flight=getRockEffect(p,[target],-90)!;assert.equal(flight.impact,false);
 p.attackTimer=.05;
 assert.equal(getRockEffect(p,[target],-100)?.impact,true);
 assert.equal(getRockEffect(p,[],-100),null);
 p.retreating=true;assert.equal(getRockEffect(p,[target],-100),null);
 p.retreating=false;p.attacking=false;assert.equal(getRockEffect(p,[target],-100),null);
});
test('Los tres atlas nuevos contienen 64 celdas RGBA',()=>{
 for(const [name,width] of [['front',720],['back',720],['rocks',480]] as const){
  const png=readFileSync(new URL('../public/art/reboot/protester-'+name+'.png',import.meta.url));
  assert.equal(png.readUInt32BE(16),width);assert.equal(png.readUInt32BE(20),480);assert.equal(png[25],6);
 }
});
