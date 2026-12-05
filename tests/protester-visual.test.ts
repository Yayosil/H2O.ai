import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getProtesterVisual } from '../src/game/protesterVisual.ts';
import { SERVER_PLOTS, type ProtesterEntity } from '../src/game/types.ts';

const protester = (id = 0): ProtesterEntity => ({
 id, x: 400, y: 300, targetPlotIndex: 0, attacking: false, retreating: false,
 attackTimer: .6, hitFlash: 0, shirtColor: '#ef4444', phase: 0,
});

test('Cuatro variantes con seis poses y prioridad de retirada sobre protesta', () => {
 for(let id=0;id<4;id++){
  const p=protester(id);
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
 assert.ok(art.protester(ctx,p,0,[SERVER_PLOTS[0]]));
 assert.deepEqual(draws[0],[sheet,0,0,120,120,-20,-39,40,40]);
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
