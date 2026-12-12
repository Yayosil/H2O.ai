import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MainMenuOverlay} from '../src/components/MainMenuOverlay.tsx';
const noop=()=>{};
const props={language:'es' as const,muted:false,onContinue:noop,onRequestNewGame:noop,onOpenOptions:noop,onExitGame:noop,onToggleMute:noop};
test('Menú sin partida: ofrece nueva operación, opciones, salida y audio sin continuar',()=>{
 const html=renderToStaticMarkup(createElement(MainMenuOverlay,{...props,savedSummary:null}));
 for(const phrase of ['Nueva partida','Opciones','Salir del juego','Audio ON','Sin operaciones guardadas'])assert.ok(html.includes(phrase),phrase);
 assert.ok(!html.includes('Continuar operación'));
});
test('Menú con partida: conserva métricas y ofrece continuar sin iniciar partida',()=>{
 const html=renderToStaticMarkup(createElement(MainMenuOverlay,{...props,muted:true,savedSummary:{iaVersion:3,liters:120,money:450,builtPlots:2,riverHealthPct:48,lastSavedAt:0}}));
 for(const phrase of ['Continuar operación','IA v3.0','$450','120 L','2/10','48%','Audio OFF','aria-valuenow="48"'])assert.ok(html.includes(phrase),phrase);
});
test('English preview uses the same menu and does not alter saved state',()=>{
 const html=renderToStaticMarkup(createElement(MainMenuOverlay,{...props,language:'en',savedSummary:null}));
 for(const phrase of ['New game','Settings','Exit game','No saved operations'])assert.ok(html.includes(phrase),phrase);
});
