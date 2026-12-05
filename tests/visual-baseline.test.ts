import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

test('Los atlas canónicos aprobados conservan dimensiones y huella',()=>{
 const baseline=JSON.parse(readFileSync('docs/ASSET_BASELINE.json','utf8')) as {assets:{path:string;width:number;height:number;sha256:string}[]};
 assert.ok(baseline.assets.length>0);
 for(const asset of baseline.assets){
  const png=readFileSync(asset.path);
  assert.equal(png.readUInt32BE(16),asset.width,asset.path);
  assert.equal(png.readUInt32BE(20),asset.height,asset.path);
  assert.equal(createHash('sha256').update(png).digest('hex'),asset.sha256,asset.path+' cambió; revisar aprobación y catálogo');
 }
});
