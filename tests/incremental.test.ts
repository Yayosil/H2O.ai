import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advance, course, goals} from '../src/game/entry';
import {deliveryMilestone, deliveryPercent, kitPreview, plotPreview, quantity, roofAmount, waterReceipt} from '../src/game/incremental';
import {createInitialState, PLOT_IDS, type FloatingPopup, type HaulerEntity} from '../src/game/types';
import {rewardFrame} from '../src/game/frameClock';
import {riverQueue} from '../src/game/haulerVisual';
import {getHeroPose} from '../src/game/heroVisual';
import {strideLift} from '../src/game/render/gait';

test('El progreso es del tramo, no del acumulado. No se duplica al ascender o cambiar de autor',()=>{
  const c={...course(),level:3,delivered:goals[1],served:PLOT_IDS.slice(0,2)};
  assert.equal(deliveryPercent(c),0);
  let next=advance(c,'plot_1',49);
  assert.equal(deliveryPercent(next),24);
  assert.equal(deliveryMilestone(c,next),0);
  const crew=advance(next,'plot_2',1,true);
  assert.equal(deliveryMilestone(next,crew),25);
  assert.equal(deliveryMilestone(crew,advance(crew,'plot_2',1)),0);
  next=advance(crew,'plot_1',115);
  assert.equal(deliveryMilestone(crew,next),75);
  assert.equal(deliveryMilestone(next,advance(next,'plot_1',35)),0);
  assert.equal(deliveryMilestone(c,{...next,dry:true}),0);
  assert.equal(deliveryPercent({...c,level:10}),0);
});
test('Al completar litros antes que destinos, el aviso de carga no sustituye al ascenso',()=>{
  const c={...course(),level:2,delivered:98,served:PLOT_IDS.slice(0,1)};
  const full=advance(c,'plot_1',2);
  assert.equal(deliveryMilestone(c,full),100);
  assert.equal(full.level,2);
  assert.equal(deliveryMilestone(full,advance(full,'plot_1',3)),0);
  assert.equal(deliveryMilestone(full,advance(full,'plot_2',3)),0);
});
test('Los pulsos de una misma entrega comparten un recibo de litros y pago; el personal no da primas',()=>{
  const batch:FloatingPopup[]=[];
  for(const [i,litres] of [5,5,4].entries()){
    waterReceipt(batch,i,300,310,{key:'pour',litres,bonus:.3*litres,done:i===2},'es');
    batch[0].life=.26;
  }
  assert.equal(batch.length,1);
  assert.equal(batch[0].text,'+14 L · +$4,20');
  waterReceipt(batch,4,350,350,{key:'plot_1',litres:2.15,bonus:0},'en');
  assert.equal(batch[1].text,'+2.15 L');
  waterReceipt(batch,5,300,310,{key:'pour',litres:1,bonus:.3},'en');
  assert.equal(batch[0].text,'+1 L · +$0.30');
  assert.equal(batch.length,2);
});
test('La carretilla rápida acumula hasta llenarse sin apilar letreros ni redondear el río a cero',()=>{
  const batch:FloatingPopup[]=[];
  for(let i=0;i<8;i++){
    waterReceipt(batch,i,207,272,{key:'scoop',litres:14,bonus:0,done:i===7},'es',i===7?'S7':undefined);
    batch[0].life=.12;
  }
  assert.equal(batch.length,1);
  assert.equal(batch[0].text,'+112 L → S7');
  assert.equal(quantity(.003,'es'),'<0,01');
  assert.equal(roofAmount(.379,'en'),'$0.37');
  assert.equal(roofAmount(99.999,'es'),'$99,9');
  assert.equal(roofAmount(123.9,'es'),'$123');
});
test('Previsión bilingüe de la próxima compra: sin escribir en la partida ni revelar el siguiente rango',()=>{
  const s=createInitialState();
  s.course={...course(),level:2};
  s.plots.plot_1.built=true;
  assert.equal(kitPreview(s,'gloves','es'),undefined);
  assert.equal(kitPreview(s,'harvest','es'),'Por viaje: 6 → 14 L');
  assert.equal(plotPreview(s,'plot_1','en')?.tank,undefined);
  assert.equal(plotPreview(s,'plot_2','en'),undefined);
  s.course.level=8;
  Object.assign(s.plots.plot_1,{tankLevel:2,coolingLevel:1,water:0,heat:100});
  const copy=structuredClone(s);
  assert.match(plotPreview(s,'plot_1','en')!.tank!,/42 → 55 %/);
  assert.match(plotPreview(s,'plot_1','es')!.hardware!,/0,45 → 0,9/);
  assert.deepEqual(s,copy);
});
test('Los diez puntos de espera se separan sin alterar rutas, agua ni orden en la simulación',()=>{
  const workers:HaulerEntity[]=PLOT_IDS.map((plotId,i)=>{
    const lane=((i+1)%3-1)*4;
    return {plotId,x:206+lane,y:274+lane,animTime:0,phase:'scooping',carriedLiters:0,scoopTimer:.1,facing:'left'};
  });
  const raw=structuredClone(workers), shown=riverQueue(workers);
  assert.equal(new Set(shown.map(h=>[h.x,h.y].join(':'))).size,10);
  assert.deepEqual(workers,raw);
  const outside=workers.map(h=>({...h,x:350,y:164}));
  assert.deepEqual(riverQueue(outside),outside);
});
test('La interpolación avanza dentro de una celda, sin cruzado de imágenes ni saltos de ciclo',()=>{
  const pose=(t:number)=>getHeroPose('right',true,t,2,.5,true);
  const lift=(t:number)=>strideLift(pose(t));
  assert.equal(pose(.01).phase,pose(.04).phase);
  assert.ok(lift(.01)<lift(.04));
  for(let i=1;i<=8;i++)assert.ok(Math.abs(lift(i/16-1e-6)-lift(i/16))<.0001);
  for(let i=0;i<30;i++)assert.equal(lift(i/30),lift(i*2/60));
  assert.equal(strideLift(getHeroPose('left',false,2)),0);
});
test('Hallazgo y baile usan el atlas completo; el cierre rápido no salta al último gesto',()=>{
  const atlas=JSON.parse(readFileSync('public/entrada/sprites/atlas.json','utf8'));
  const frames=Array.from({length:10},(_,i)=>rewardFrame(false,i*atlas.cubeta.ms));
  frames.push(rewardFrame(false,2400,0),rewardFrame(false,2400,110));
  assert.deepEqual(frames,Array.from({length:atlas.cubeta.count},(_,i)=>i));
  assert.equal(rewardFrame(false,60,0),0);
  assert.equal(rewardFrame(true,4000),atlas.baile.count-1);
});
