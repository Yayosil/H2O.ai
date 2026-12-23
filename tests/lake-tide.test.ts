import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shoreline,swell} from '../src/game/lake/tide';

test('La marea se apaga al varar y no desplaza la palanca fuera de su blanco',()=>{
  for(let frame=0;frame<=1800;frame++){
    const t=frame/60;
    const {x,y,roll}=swell(0,t);
    assert(Math.abs(x)<2&&Math.abs(y)<8.4&&Math.abs(roll)<.0087);
    assert(Math.abs(y+(701-832)*roll*.86)<9.4);
    assert.deepEqual(swell(10,t),{x:0,y:0,roll:0});
    const calm=swell(0,t,true);
    assert.equal(calm.roll,0);assert.equal(calm.x,0);
    assert(Math.abs(calm.y)<=2.6);
    assert.deepEqual(swell(10,t,true),swell(10,t));
    if(!(frame%2))assert.deepEqual(swell(3,t),swell(3,(frame/2)/30));
  }
  assert(swell(1,.7).y>7&&swell(1,.7,true).y>2);
  assert.notEqual(swell(1,0).roll,swell(1,1).roll);
});
test('La espuma acompaña la orilla en las diez tomas, sin roturas ni ruido aleatorio',()=>{
  for(const d of [0,1,4.85,6,7.7,8.64,9,9.8,9.999]){
    const a=shoreline(d,1);
    assert.deepEqual(a,shoreline(d,1));
    const b=shoreline(d,1+1/30);
    for(const [i,[x,y]] of a.rim.entries()){
      const [nx,ny]=a.rim[(i+1)%a.rim.length];
      const [u,v]=a.inner[i];
      const [p,q]=b.rim[i];
      assert(Math.hypot(x-nx,y-ny)<20);
      assert(Math.hypot(u-x,v-y)<18);
      assert(Math.hypot(p-x,q-y)<.4);
    }
  }
});
