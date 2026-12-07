import assert from 'node:assert/strict';
import test from 'node:test';
import { resolvePolishedBank } from '../src/game/render/TerrainArt';
test('Empedrado B es predeterminado; A sigue disponible por comparación',()=>{
 assert.equal(resolvePolishedBank(''),true);
 assert.equal(resolvePolishedBank('?ribera=pulida'),true);
 assert.equal(resolvePolishedBank('?ribera=clasica'),false);
});
