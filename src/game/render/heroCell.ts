// Render equipment states from approved sprite cells, without altering source PNGs.
// The cached canvas isolates frame edges (the old art has stray neighbouring pixels).
import type {HeroPose} from '../heroVisual';
import {composeStride,gripLift} from './gait';
const cache=new WeakMap<HTMLImageElement,Map<string,HTMLCanvasElement>>();
export function heroCell(image:HTMLImageElement,pose:HeroPose,u?:import("../types").GameState["upgrades"],legs?:HTMLImageElement|null):HTMLCanvasElement|undefined {
  if(typeof document==='undefined')return;
  let cells=cache.get(image);
  if(!cells){cells=new Map();cache.set(image,cells)}
  const key=[!!legs,pose.phase,pose.row,pose.col,u?.boots,u?.aura,u?.gloves,u?.harvest].join(':');
  const found=cells.get(key);if(found)return found;
  const c=document.createElement('canvas');c.width=180;c.height=150;
  const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  composeStride(ctx,image,pose,legs);
  const frame=ctx.getImageData(0,0,180,150),p=frame.data;
  // Remove disjoint slivers touching the edge of a cell. The hero and cart
  // remain anchored at the centre; never erase an attached tool or water stream.
  const seen=new Uint8Array(180*150);
  for(let i=0;i<seen.length;i++){
    if(seen[i]||!p[i*4+3])continue;
    const part=[i];seen[i]=1;
    let edge=false,central=false;
    for(let j=0;j<part.length;j++){
      const at=part[j],x=at%180,y=Math.floor(at/180);
      edge||=x<4||x>=176;
      central||=x>20&&x<160;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const xx=x+dx,yy=y+dy;
        if(xx<0||yy<0||xx>=180||yy>=150)continue;
        const ix=yy*180+xx;if(!seen[ix]&&p[ix*4+3]){seen[ix]=1;part.push(ix)}
      }
    }
    if(edge&&!central)for(const at of part)p[at*4+3]=0;
  }
  if(u){
    // Work on the isolated frame, never on the protected source atlas.
    const tones=[[0,0,0],[175,96,45],[210,132,53],[55,161,172],[93,112,217],[247,178,52]];
    for(let y=66;y<118;y++)for(let x=57;x<124;x++){
      const i=(y*180+x)*4,r=p[i],g=p[i+1],b=p[i+2];
      if(p[i+3]<145)continue;
      const glove=u.gloves&&y<94&&Math.abs(x-90)>7&&r>157&&g>75&&r>b*1.38;
      const boot=u.boots&&y>104&&Math.abs(x-90)<16&&r>45&&r>g*1.2&&g>b;
      if(glove||boot){
        const tint=glove?[255,251,245-u.gloves*16]:tones[Math.min(5,u.boots)];
        for(let n=0;n<3;n++)p[i+n]=tint[n]*Math.min(1,(r+g+b)/(glove?460:235));
      }
    }
  }
  ctx.putImageData(frame,0,0);
  if(u){
    const front=pose.atlas.endsWith('front')||pose.row===0&&(pose.atlas==='hero-motion'||pose.atlas.startsWith('hero-carry'));
    if(u.aura&&front){
      ctx.fillStyle='#6e4628';ctx.fillRect(95,74,8,8);
      ctx.fillStyle=['','#7ae8cc','#3edfff','#7b9aff','#d293fc','#ffce58'][u.aura];ctx.fillRect(96,75,6,6);
      ctx.fillStyle='white';ctx.fillRect(98,77,2,2);
    }
    if(u.harvest===5&&pose.atlas==='hero-carry-cart'&&pose.row===0){ctx.fillStyle='#e2bc65';ctx.fillRect(80,100,20,2)}
  }
  // Limit the retained kit variants to 32 native cells per atlas.
  if(cells.size>=32)cells.delete(cells.keys().next().value!);
  cells.set(key,c);return c;
}


// Water lies inside the visible open rim. Native cell coordinates, not world
// coordinates, so the water follows the equipment and mirrors with the pose.
export function drawCarriedWater(ctx:CanvasRenderingContext2D,pose:HeroPose){
  if(!pose.atlas.startsWith('hero-carry-')||!pose.fill)return;
  const stride=pose.col%2===1,side=pose.row===1,back=pose.row===2;
  let rims:number[][]=[];
  if(pose.atlas.endsWith('bucket')){
    rims=side?[[102,96-gripLift(pose),5,1.6]]:back?[[109,95,5,1.5]]:[[stride?74:72,95,5,1.5]];
  }else if(pose.atlas.endsWith('double')){
    rims=side?(stride?[[79,96,5,1.5],[104,94,4,1.3]]:[[88,97,5,1.5],[103,94,4,1.3]]):
      [[stride?74:70,95,5,1.6],[stride?108:110,95,5,1.6]];
  }else if(side){
    rims=[[123,93,15,2]];
  }else if(back){
    rims=[[109,93,9,1.6]];
  }else{
    rims=[[90,94,13,1.7]];
  }
  ctx.save();ctx.translate(-30,-39);ctx.scale(1/3,1/3);
  for(const [x,y,rx,ry] of rims){
    ctx.fillStyle='#418da4';ctx.beginPath();ctx.ellipse(x,y,rx*Math.max(.4,Math.min(1,pose.fill)),ry,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#90dddc';ctx.fillRect(x-2,y-1,4,1);
  }
  ctx.restore();
}
