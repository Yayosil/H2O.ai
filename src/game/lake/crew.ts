import {dropReady,HZ,Lake,purging,remaining} from './economy';

// Use the original three Villa poses. Positions are on the unscaled boat;
// each pair of shoes stands inside the planks, not on the gunwale.
export const berths={
  lucas:{x:1179,y:486,height:154},
  solis:{x:1304,y:467,height:154}
} as const;
type Berth=typeof berths[keyof typeof berths];
export type Speaker=keyof typeof berths;
export function crewPose(s:Lake,time:number,speaker:Speaker|null,install:boolean,brief:boolean,quiet:boolean){
  if(!remaining(s))return {lucas:0,solis:0};
  const point=dropReady(s)&&s.tick-s.drop!.due<2*HZ;
  const lucas=install||point||speaker==='lucas'?2:purging(s)||(!quiet&&time%8>5)?1:0;
  const solis=brief||speaker==='solis'?2:!quiet&&time%10>6?1:0;
  return {lucas,solis};
}
const zoom=3,cell=64,high=76;
const stride=cell*zoom;

// A pose occupies just 26–45 x 72 source pixels. Sample each isolated cell
// once, restoring local contrast before the small fractional deck rotations.
// Work on a private canvas, never the PNG or other scenes. Alpha stays out
// of the colour kernel so clear pixels cannot leave a dark fringe.
export function crewSheet(source:HTMLImageElement){
  const out=document.createElement('canvas');
  out.width=stride*3;out.height=high*zoom;
  const ctx=out.getContext('2d')!;
  for(let i=0;i<3;i++)ctx.drawImage(source,120*i+28,19,cell,high,i*stride,0,stride,out.height);
  const frame=ctx.getImageData(0,0,out.width,out.height);
  const dest=frame.data,src=dest.slice(),row=out.width*4;
  for(let i=row*2;i<src.length-row*2;i+=4){
    const opacity=src[i+3];
    if(!opacity)continue;
    dest[i+3]=(opacity-128)*1.55+128;
    if(opacity<210)continue;
    for(let k=i;k<i+3;k++){
      const mid=src[k];
      const near=(src[k-8]+src[k+8]+src[k-row*2]+src[k+row*2])/4;
      dest[k]=mid+Math.max(-34,Math.min(34,(mid-near)*.94))+(mid-85)*.085;
    }
  }
  ctx.putImageData(frame,0,0);
  return out;
}

type Pen=CanvasRenderingContext2D;
export function crew(c:Pen,sheet:HTMLCanvasElement,berth:Berth,pose:number,t:number){
  const {x,y,height}=berth;
  c.save();c.translate(x,y);
  c.beginPath();c.ellipse(0,-2,35,8,0,0,2*Math.PI);
  c.fillStyle='#45210988';c.fill();
  c.beginPath();c.ellipse(0,-1,24,4,0,0,2*Math.PI);
  c.fillStyle='#3216029a';c.fill();
  // Both characters face the operator. Keep the lower edge of source
  // row 92 stationary, including when Solís points at the pump.
  const scale=height/72;
  c.imageSmoothingEnabled=true;
  c.scale(-scale,scale*(1+Math.sin(3*t)*.004));
  c.drawImage(sheet,pose*stride,0,stride,sheet.height,-cell/2,-74,cell,high);
  c.restore();
}
