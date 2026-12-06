import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
const source=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Ambos estilos de intro omiten la llegada clásica y usan la entrada jugable',()=>{
 const intro=source('src/components/IntroComicModal.tsx');
 const app=source('src/App.tsx');
 assert.match(intro,/onSkip=\{onSkip\}/);
 assert.match(intro,/onClick=\{onSkip\}/);
 assert.doesNotMatch(intro,/onComplete\(false\)/);
 assert.match(app,/<IntroComicModal onComplete=\{handleCompleteIntroComic\} onSkip=\{handleEnterMainMapFromTown\}/);
 assert.match(app,/enteredMainMap: true/);
});
test('Las estaciones conservan interacción sin dibujar anillos en el suelo',()=>{
 const renderer=source('src/game/pixelRenderer.ts');
 const app=source('src/App.tsx');
 assert.doesNotMatch(renderer,/drawPixelEllipseRing\(ctx, st\./);
 assert.match(app,/detectActiveStation\(av.x, av.y, stats.zoneRadiusMult, cur.plots\)/);
 assert.match(app,/target.kind === 'plot'/);
 assert.match(app,/target.kind === 'extraction'/);
});
