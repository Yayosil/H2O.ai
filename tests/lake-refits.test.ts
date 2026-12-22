import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buy,embark,fleet,LAKE,marks,MAX_TICKS,pump,remaining,step,UNIT,validLake} from '../src/game/lake/economy';
import {availableTopics,script} from '../src/game/lake/lessons';
import {advancedAt,coupling,model,RefitMotion} from '../src/game/lake/refits';
import {refitCells} from '../src/game/lake/refitAtlas';
import {openPilot} from '../src/game/lake/session';

test('Cada hoja reserva diez cuerpos y dos volantes completos sin invadir otras celdas',()=>{
  const names=['jade','rescue','marine','pearl'];
  assert.equal(refitCells.length,names.length);
  for(const [i,sheet] of refitCells.entries()){
    const file=readFileSync(new URL('../src/game/lake/art/'+names[i]+'.png',import.meta.url));
    assert.equal(file.toString('ascii',1,4),'PNG');
    assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20),file[25]],[1536,1024,6]);
    assert.equal(sheet.length,fleet.length+2);
    for(const [k,[x,y,w,h]] of sheet.entries()){
      assert(x>0&&y>0&&w>0&&h>0&&x+w<=1536&&y+h<=1024);
      for(const [a,b,u,v] of sheet.slice(k+1))assert(x+w<=a||a+u<=x||y+h<=b||b+v<=y);
    }
  }
});

test('El puesto cambia por compras propias, no por el tiempo ni el progreso de los demás',()=>{
  const lake=embark();
  lake.tick=1200;lake.lastClick=0;lake.manual=lake.cash=LAKE-UNIT;
  for(const [i,{id}] of fleet.entries()){
    assert.equal(advancedAt[id],i<2?45:i<8?30:20);
    for(let n=1;n<=advancedAt[id];n++){
      assert(buy(lake,i,1));
      const before=JSON.stringify(lake);
      const stage=model(i,n);
      assert.equal(stage,n<2?0:n<5?1:n<10?2:n<advancedAt[id]?3:4);
      const own=(k:string)=>k.startsWith('refit.'+id+'.');
      const options=availableTopics(lake).filter(own);
      assert.deepEqual(options,stage?['refit.'+id+'.'+stage]:[]);
      assert.equal(availableTopics(lake,true).filter(own).length,stage);
      assert.equal(JSON.stringify(lake),before);
    }
  }
  assert(validLake(lake));
  assert.equal(model(fleet.length,80),0);
  assert.equal(availableTopics(lake,true).filter(k=>k.startsWith('refit.')).length,40);
});

test('Cada unidad varía la extensión o el grado del acople hasta el tope',()=>{
  for(let n=3;n<=250;n++){
    const a=coupling(n-1),b=coupling(n);
    assert(b.extension>=0&&b.extension<=1);
    assert(b.grade>a.grade||b.extension>a.extension);
  }
});

test('Solo se narra el modelo instalado por lote; las otras reformas quedan para repasar',()=>{
  const s=embark();
  s.manual=s.cash=1_000_000*UNIT;s.lastClick=0;
  assert(buy(s,0,1));
  assert(buy(s,0,10));
  const refits=(review:boolean)=>availableTopics(s,review).filter(id=>id.startsWith('refit.'));
  assert.deepEqual(refits(false),['refit.crew.3']);
  assert.deepEqual(refits(true),['refit.crew.1','refit.crew.2','refit.crew.3']);
  const entries=Object.entries(script).filter(([id])=>id.startsWith('refit.'));
  assert.equal(entries.length,40);
  for(const [,lines] of entries){
    assert.equal(lines.length,2);
    assert(['lucas','solis'].includes(lines[0][0]));
    assert.equal(lines[1][0],'boss');
    for(const [,es,en] of lines)assert(es.trim()&&en.trim()&&es!==en);
  }
  for(const lang of [1,2] as const)assert.equal(new Set(entries.map(([,v])=>v[1][lang])).size,40);
});

test('Carga v1: no apilar reformas antiguas; guardar una nueva pendiente y recordar su lectura',()=>{
  const s=embark();s.manual=s.cash=2_000_000*UNIT;s.lastClick=0;
  assert(buy(s,0,1)&&buy(s,0,1));
  let data=JSON.stringify({version:1,lake:s,read:['landing']});
  const store=()=>({getItem:()=>data,setItem:(_:string,value:string)=>{data=value}});
  const a=openPilot(store,1);
  assert(a.read.has('refit.crew.1')&&a.read.has('remote'));
  assert(!a.read.has('upgrade'));
  assert.deepEqual(a.lake,s);
  assert(buy(a.lake,0,10)&&a.save());
  const b=openPilot(store,2);
  assert(!b.read.has('refit.crew.3'));
  assert(availableTopics(b.lake).includes('refit.crew.3'));
  b.read.add('refit.crew.3');assert(b.save());
  const c=openPilot(store,3);
  assert(c.read.has('refit.crew.3'));
  assert.deepEqual(c.lake,a.lake);
});

test('Montaje: recarga en reposo, transición de lote única y parada en seco o con reducción de movimiento',()=>{
  for(const fps of [30,60]){
    const job=new RefitMotion();
    assert.equal(job.update(1,0,false),1);assert(job.age>2);
    assert.equal(job.update(26,0,false),1);
    for(let f=1;f<=fps;f++)assert.equal(job.update(26,1/fps,false),f/fps<.46?1:26);
    assert.equal(job.update(45,.1,false),26);
    assert.equal(job.update(45,0,false),26);
    assert.equal(job.update(45,0,true),45);
    assert.equal(job.update(45,.01,false),45);
    assert.equal(new RefitMotion().update(45,0,false),45);
  }
});

test('Las pistas del mando no exigen máquinas, lectura ni dinero; el agua llega a cero sin cambios',()=>{
  const s=embark();
  const clues=['remote','partner','battery'] as const;
  pump(s);
  let intake=0;
  while(remaining(s)&&s.tick<MAX_TICKS){
    step(s);
    if(s.manual+s.automatic<marks[intake])continue;
    intake++;
    const available=availableTopics(s);
    if(remaining(s))assert.deepEqual(available.filter(id=>clues.some(k=>k===id)),clues.filter((_,i)=>intake>=[3,6,9][i]));
    else assert.deepEqual(available,[]);
  }
  assert.equal(intake,10);
  assert(s.count.every(n=>!n));
  assert.equal(s.tick,95553);
  assert(validLake(s));
});
