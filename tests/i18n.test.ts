import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeLanguage,translate,formatLocalizedNumber} from '../src/game/i18n';
import {es} from '../src/game/locales/es';
import {en} from '../src/game/locales/en';
import {DEFAULT_GAME_SETTINGS,loadGameSettings,saveGameSettings,SETTINGS_STORAGE_KEY} from '../src/game/types';

test('catalogs keep matching placeholders and English keys have Spanish originals',()=>{
 const tokens=(s:string)=>[...s.matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort();
 for(const [key,msg] of Object.entries(en)){
  assert.ok(key in es);
  assert.deepEqual(tokens(msg),tokens(es[key as keyof typeof es]),key);
 }
 assert.equal(translate('en','options.fps.value',{fps:30}),'30 FPS');
 assert.equal(translate('es','menu.new'),'Nueva partida');
 assert.equal(normalizeLanguage('fr'),'es');
 assert.equal(formatLocalizedNumber('en',1234.5),'1,234.5');
});
test('old and invalid settings migrate, new preferences persist independently of saves',()=>{
 const values=new Map<string,string>();const old=globalThis.localStorage;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:{getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)}});
 try{
  values.set(SETTINGS_STORAGE_KEY,JSON.stringify({masterVolume:17,ambientVolume:47,frameLimit:144,language:'fr'}));
  assert.equal(loadGameSettings().frameLimit,60);
  assert.equal(loadGameSettings().language,'es');
  assert.equal(loadGameSettings().masterVolume,17);
  assert.equal(loadGameSettings().musicVolume,47);
  saveGameSettings({...DEFAULT_GAME_SETTINGS,frameLimit:30,language:'en',musicVolume:0,ambientVolume:47});
  assert.equal(loadGameSettings().musicVolume,0);
  assert.equal(loadGameSettings().ambientVolume,47);
  assert.equal(loadGameSettings().frameLimit,30);
  assert.equal(loadGameSettings().language,'en');
 }finally{if(old===undefined)delete (globalThis as any).localStorage;else globalThis.localStorage=old}
});

import {headlines} from '../src/game/locales/news.en';
import {NEWS_BULLETINS} from '../src/game/newsBulletins';
import {course,objectives,stageList} from '../src/game/entry';
import {createInitialState,equipment} from '../src/game/types';
test('English covers the active catalog, editorial IDs, tutorial and upgrades',()=>{
 assert.deepEqual(Object.keys(es).sort(),Object.keys(en).sort());
 for(const b of NEWS_BULLETINS)assert(headlines[b.id],b.id);
 const s={...createInitialState(),course:course()};
 s.mission.step2River=false;
 assert.deepEqual(objectives(s,2,'en'),['Find the river']);
 assert.equal(stageList('en')[9][0],'Corporate visionary');
 assert.deepEqual(equipment.es.map(u=>u.id),equipment.en.map(u=>u.id));
 assert(!equipment.en.some(u=>u.name.includes('GPS')));
});
