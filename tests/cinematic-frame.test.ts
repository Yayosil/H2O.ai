import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CinematicFrame } from '../src/components/CinematicFrame.tsx';
const noop=()=>{};
test('El marco cinematográfico separa el arte de los textos y controles',()=>{
 const html=renderToStaticMarkup(createElement(CinematicFrame,{chapter:6,title:'El traje',speaker:'SASTRE',text:'Un traje de $900',tone:'tailor',mission:true,suitBought:true,onNext:noop,onSkip:noop,children:createElement('canvas')}));
 assert.match(html,/<div class="cine-art"><canvas><\/canvas><\/div><footer/);
 for(const phrase of ['SASTRE','Un traje de $900','CAP. 06 / 07','Siguiente viñeta','Saltar intro','data-done="true"','Preguntar a alguien del pueblo']) assert.ok(html.includes(phrase),phrase);
 assert.equal((html.match(/data-state="current"/g)||[]).length,1);
});
test('El control de llegada mantiene las indicaciones de movimiento sin botón de avance',()=>{
 const html=renderToStaticMarkup(createElement(CinematicFrame,{chapter:7,title:'Villa Cuenca',speaker:'CONTROL',text:'Camina hacia la izquierda',walking:true,children:createElement('canvas')}));
 for(const phrase of ['CONTROL DEL JUGADOR','Camina hacia la izquierda','<kbd>A</kbd>','<kbd>←</kbd>'])assert.ok(html.includes(phrase),phrase);
 assert.ok(!html.includes('cine-next'));
});
