import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {NPCS, createInitialState, computeDerivedStats, npcLine} from '../src/game/types';
import {portraitCell,callMood,rainyVisitMoods,visitMoods} from '../src/game/expressions';
import {getVillagerVisual} from '../src/game/villagerVisual';
import {visitors,exchange} from '../src/game/visits';
import {translator} from '../src/game/i18n';

test('La lluvia interrumpe el calor en todas las fases y al escampar vuelve el gesto correcto',()=>{
  for(const {id,x} of NPCS.filter(n=>n.id!=='paco')){
    for(const river of [0,.2,.4,.7,1]) for(const talking of [false,true]){
      const frames=new Set<number>();
      for(let i=0;i<100;i++){
        const wet=getVillagerVisual(id,i/10,talking,0,x,river,true)!;
        assert.equal(wet.drought,null);
        frames.add(wet.frame);
        const dry=getVillagerVisual(id,i/10,talking,0,x,river,false)!;
        assert.equal(Boolean(dry.drought),river<.72);
        assert.equal(wet.facingRight,dry.facingRight);
      }
      assert.ok(frames.size>=2);
    }
  }
});

test('Los ocho vecinos y las diez visitas reaccionan al clima en ambos idiomas',()=>{
  const s=createInitialState();
  s.riverWaterPct=15;
  const stats=computeDerivedStats(s);
  for(const lang of ['es','en'] as const){
    const t=translator(lang);
    for(const npc of NPCS){
      s.weather.kind='clear';
      const dry=npcLine(npc,s,stats,lang);
      s.weather.kind='rain';
      const wet=npcLine(npc,s,stats,lang);
      assert.equal(wet.text,t(`rain.${npc.id}`));
      assert.notEqual(wet.text,dry.text);
      s.weather.kind='cloudy';
      assert.deepEqual(npcLine(npc,s,stats,lang),dry);
    }
    visitors.forEach((_,i)=>{
      for(const page of [0,1]){
        assert.ok(rainyVisitMoods[i][page] && visitMoods[i][page]);
        assert.notEqual(exchange(lang,i,true)[page],exchange(lang,i)[page]);
      }
    });
    s.weather.kind='rain';
    const lucas=NPCS.find(n=>n.id==='lucas')!;
    s.overheated=true;
    assert.equal(npcLine(lucas,s,{...stats,builtPlotCount:1},lang).text,t('dialogue.725'));
    s.overheated=false;
  }
});

test('32 recortes independientes y remate de la llamada al 20 %',()=>{
  const cells=new Set<string>();
  for(const id of ['lucas','solis','hero','carmen','bruno','rosa','sofia','mateo']){
    for(const mood of ['happy','worried','shocked','skeptical'] as const){
      const c=portraitCell(id,mood)!;
      const data=readFileSync('public/art/reboot/'+c.name+'.png');
      assert.equal(data.readUInt32BE(16),512);
      assert.equal(data.readUInt32BE(20),512);
      assert.ok(c.x>=2 && c.y>=2 && c.x+c.size<=510 && c.y+c.size<=510);
      cells.add(JSON.stringify(c));
    }
  }
  assert.equal(cells.size,32);
  assert.deepEqual([0,1,2].map(i=>callMood('escape',i)),['worried','happy','shocked']);
});
