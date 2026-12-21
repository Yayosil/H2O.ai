import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { crewBubbleHeight, lucasGuide } from '../src/game/npcScale';
import { crewAtlas } from '../src/game/render/crewAtlas';
import { ConceptArt } from '../src/game/render/ConceptArt';
import { berths, crew } from '../src/game/lake/crew';

const hd = {naturalWidth:1536, naturalHeight:1024} as HTMLImageElement;
const old = {naturalWidth:360, naturalHeight:96} as HTMLImageElement;
const actors = [
  {name:'lucas', id:'lucas', top:0, shoeX:[271,766,1260], shoeY:493, head:39, period:3.8},
  {name:'solis', id:'inspectora', top:512, shoeX:[272,764,1265], shoeY:997, head:534, period:4.6},
] as const;

function recorder() {
  const moves:number[][]=[], flips:number[][]=[], draws:[CanvasImageSource,...number[]][]=[];
  const ctx = {
    save(){}, restore(){}, beginPath(){}, ellipse(){}, fill(){},
    translate(...args:number[]){ moves.push(args); },
    scale(...args:number[]){ flips.push(args); },
    drawImage(image:CanvasImageSource,...args:number[]){ draws.push([image,...args]); },
  } as unknown as CanvasRenderingContext2D;
  return {ctx,moves,flips,draws};
}

function checkPose(log:ReturnType<typeof recorder>, actor:typeof actors[number], frame:number, height:number) {
  assert.equal(log.draws.length,1);
  const [image,sx,sy,sw,sh,dx,dy,w,h]=log.draws[0];
  assert.equal(image,hd);
  assert.deepEqual([sx,sy,sw,sh],[frame*512,actor.top,512,512]);
  assert.equal(log.ctx.imageSmoothingQuality,'high');
  assert.ok(Math.abs(dx+(actor.shoeX[frame]-sx)*w/sw)<1e-6);
  assert.ok(Math.abs(dy+(actor.shoeY-sy)*h/sh)<1e-6);
  assert.ok(Math.abs((actor.shoeY-actor.head)*h/sh-height)<1e-6);
}

test('El lago usa las seis celdas HD con el calzado sobre sus blancos fijos',()=>{
  const png=readFileSync('public/art/reboot/'+crewAtlas+'.png');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[1536,1024,6]);
  for(const actor of actors)for(const frame of [0,1,2]){
    const log=recorder(), berth=berths[actor.name];
    crew(log.ctx,hd,actor.name,frame,.6);
    assert.deepEqual(log.moves,[[berth.x,berth.y]]);
    assert.equal(log.flips[0][0],-1);
    checkPose(log,actor,frame,154);
  }
});

test('Villa mantiene el atlas HD al hablar, con sequía y con lluvia; solo cambia la pose',()=>{
  const art=new ConceptArt();
  const loader=art as unknown as {get:(id:string)=>HTMLImageElement|undefined};
  loader.get=id=>id===crewAtlas?hd:undefined;
  for(const actor of actors){
    // phase, talking, water, rain, expected pose
    for(const [phase,talk,water,rain,frame] of [
      [0,false,1,false,0], [.75,false,1,false,1], [0,true,1,false,2],
      [.4,false,.20,false,1], [.75,false,.20,false,2], [.75,false,.20,true,0],
      [.40,false,.20,true,1], [0,true,.20,false,2],
    ] as const){
      const log=recorder();
      assert.ok(art.villager(log.ctx,actor.id,0,90,phase*actor.period,talk,-20,water,rain));
      assert.deepEqual(log.moves,[[0,91]]);
      assert.deepEqual(log.flips,talk?[[-1,1]]:[]);
      checkPose(log,actor,frame,29);
    }
  }
});

test('Villa puede cargar los originales sin el atlas HD; el resto del pueblo no lo solicita',()=>{
  const art=new ConceptArt();
  const loader=art as unknown as {get:(id:string)=>HTMLImageElement|undefined};
  for(const id of ['lucas','inspectora','sofia']){
    const log=recorder();
    loader.get=name=>{
      if(name===crewAtlas) assert.notEqual(id,'sofia');
      return name==='npc-'+id+'-poses'?old:undefined;
    };
    assert.ok(art.villager(log.ctx,id,0,0,0,true,1));
    assert.equal(log.draws[0][0],old);
    assert.deepEqual(log.draws[0].slice(1,5),[240,0,120,96]);
  }
});

test('La guía de obra queda por encima del globo de Lucas o a su lado junto al borde',()=>{
  for(const scale of [2.25,3.375]){
    const feet=180*scale;
    const [x,y]=lucasGuide(300,feet,scale,1280);
    assert.equal(x,300);
    assert.ok(y+8*scale<=feet-(crewBubbleHeight+2)*scale);
    for(const edge of [80,1200]){
      const [sx,sy]=lucasGuide(edge,32*scale,scale,1280);
      assert.ok(Math.abs(sx-edge)>=18*scale);
      assert.ok(sx>0 && sx<1280 && sy>=8*scale);
    }
  }
});
