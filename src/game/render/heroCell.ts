// Render equipment states from approved sprite cells, without altering source PNGs.
// The cached canvas isolates frame edges (the old art has stray neighbouring pixels).
import type {HeroPose} from '../heroVisual';
const cache=new WeakMap<HTMLImageElement,Map<string,HTMLCanvasElement>>();
export function heroCell(image:HTMLImageElement,pose:HeroPose):HTMLCanvasElement|undefined {
  if(typeof document==='undefined')return;
  let cells=cache.get(image);
  if(!cells){cells=new Map();cache.set(image,cells)}
  const key=[pose.row,pose.col].join(':');
  const found=cells.get(key);if(found)return found;
  const c=document.createElement('canvas');c.width=180;c.height=150;
  const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  ctx.drawImage(image,pose.col*180,pose.row*150,180,150,0,0,180,150);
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
  ctx.putImageData(frame,0,0);cells.set(key,c);return c;
}


// Water lies inside the visible open rim. Native cell coordinates, not world
// coordinates, so the water follows the equipment and mirrors with the pose.
export function drawCarriedWater(ctx:CanvasRenderingContext2D,pose:HeroPose){
  if(!pose.atlas.startsWith('hero-carry-')||!pose.fill)return;
  const stride=pose.col%2===1,side=pose.row===1,back=pose.row===2;
  let rims:number[][]=[];
  if(pose.atlas.endsWith('bucket')){
    rims=side?[[102,96,5,1.6]]:back?[[109,95,5,1.5]]:[[stride?74:72,95,5,1.5]];
  }else if(pose.atlas.endsWith('double')){
    rims=side?(stride?[[79,96,5,1.5],[104,94,4,1.3]]:[[88,97,5,1.5],[103,94,4,1.3]]):
      [[stride?74:70,95,5,1.6],[stride?108:110,95,5,1.6]];
  }else if(side){
    rims=[[stride?126:123,93,15,2]];
  }else if(back){
    if(stride)rims=[[pose.col===3?69:109,93,9,1.6]];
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
