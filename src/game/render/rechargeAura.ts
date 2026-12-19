import {snapArtCoordinate} from './rasterSampling';
export function rechargeAura(ctx:CanvasRenderingContext2D,x:number,y:number,t:number,level:number){
 ctx.save();ctx.translate(snapArtCoordinate(ctx,x,'x'),snapArtCoordinate(ctx,y,'y'));
 const phase=Math.floor(t*12),height=level*.85;
 const glow=ctx.createRadialGradient(0,-15,3,0,-15,25);
 glow.addColorStop(0,'#fffcc7');glow.addColorStop(.58,'#ffd3299a');glow.addColorStop(1,'#ff900000');
 ctx.fillStyle=glow;ctx.fillRect(-26,-41,52,52);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  for(let i=0;i<3;i++){
   ctx.fillStyle=['#ff9a17ce','#ffe339','#fff9b0'][i];
   ctx.beginPath();
   const tip=height+Math.round(2*Math.sin(phase+side));
   for(const [a,b] of [[0,1],[10,-1],[16,-12],[13,-10],[17,-23-tip],[12,-18],[13,-32-tip],[8,-27],[6,-36-tip],[4,-32],[0,-39-tip]]){
    ctx.lineTo(Math.round(a*(1-.115*i)),Math.round(b*(1-.095*i)));
   }
   ctx.fill();
  }
  ctx.fillStyle='#fff592';
  for(let i=0;i<7;i++)ctx.fillRect(12+((i*7+side)%8),-((phase*2+i*11+side*4+42)%42),1,1+i%3);
  ctx.restore();
 }
 ctx.restore();
}
