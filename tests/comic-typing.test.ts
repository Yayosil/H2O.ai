import assert from 'node:assert/strict';
import test from 'node:test';
import {comicTypingTimeline,comicTypingState,COMIC_CHARS_PER_SECOND,COMIC_READ_PAUSE} from '../src/game/comicTyping.ts';
test('La escritura es progresiva, conserva caracteres y no habilita avance prematuro',()=>{
 const beats=comicTypingTimeline([{text:'¡Hola, río!',earliest:.2},{text:'Adiós.',earliest:0}]);
 assert.equal(comicTypingState(beats,.1).index,-1);
 assert.equal(comicTypingState(beats,.2+3.5/COMIC_CHARS_PER_SECOND).count,3);
 assert.ok(beats[1].start>=beats[0].end+COMIC_READ_PAUSE);
 assert.equal(comicTypingState(beats,beats[1].end-.001).done,false);
 assert.deepEqual(comicTypingState(beats,beats[1].end),{index:1,count:6,done:true});
});
test('El diálogo final no termina antes de una animación esencial',()=>{
 const beats=comicTypingTimeline([{text:'Llegada',earliest:.2},{text:'Listo',earliest:0}],9.7);
 assert.ok(beats[1].end>=9.7);
 assert.equal(comicTypingState(beats,9.69).done,false);
 assert.equal(comicTypingState(beats,beats[1].end).done,true);
});
