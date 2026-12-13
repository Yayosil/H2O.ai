// Native 180 × 150 cells. Each pair marks the crown, relative to the cell.
const crowns:Record<string,number[][]>={
 'hero-motion':[[90,32],[90,32],[89,32],[89,32],[89,33],[91,33],[91,33],[90,33],[90,30],[90,30],[89,30],[90,30]],
 'hero-tools-front':[[90,32],[90,32],[92,35],[90,32],[90,32],[89,32],[91,37],[89,32],[90,32],[90,31],[91,37],[89,32]],
 'hero-tools-side':[[88,35],[88,36],[99,38],[88,35],[87,32],[84,32],[96,38],[89,32],[87,32],[85,32],[97,36],[88,32]],
 'hero-tools-back':[[89,35],[89,35],[91,38],[94,35],[88,35],[88,34],[96,41],[93,35],[88,33],[89,33],[93,38],[94,35]],
 'hero-water-front':[[89,53],[89,27],[91,26],[89,27],[90,47],[88,23],[90,22],[88,22],[88,27],[89,20],[90,19],[88,20]],
 'hero-water-side':[[97,58],[90,41],[89,39],[98,41],[95,46],[90,31],[90,31],[96,33],[96,50],[92,32],[89,31],[94,30]],
 'hero-water-back':[[101,54],[90,35],[87,34],[96,35],[98,45],[90,29],[88,28],[93,30],[98,36],[93,29],[87,28],[95,28]],
 'hero-advanced':[[90,30],[88,32],[97,34],[88,32],[90,22],[89,23],[91,26],[92,26]],
 'hero-pet':[[89,33],[93,48],[94,55],[94,32],[89,30],[89,46],[90,52],[89,30],[89,33],[97,35],[90,32],[89,33],[89,30],[96,35],[91,32],[89,30]],
 baile:[[90,32],[95,32],[97,32],[95,24],[90,21],[85,24],[83,32],[85,32],[91,33],[90,29],[89,22],[89,21],[89,22],[89,29],[90,33],[85,32],[90,32],[95,32],[97,32],[95,24],[90,21],[85,24],[83,32],[90,32]]
};
const ink='#101028',shell='#454577';
export function drawOnda(ctx:CanvasRenderingContext2D,id:string,i:number,mirror:boolean,time:number){
 const [x,y]=crowns[id]?.[i]??[90,32];
 const side=id.endsWith('side')||id==='hero-advanced'||((id==='hero-motion'||id.startsWith('hero-carry-'))&&i>=4&&i<8)||
   (id==='hero-pet'&&i%8<4)||(id==='baile'&&[8,9,13,14].includes(i));
 const hue=Math.floor(time*65)%360;
 const led='hsl('+hue+' 100% 69%)',rim='hsl('+(hue+95)+' 100% 68%)';
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 ctx.save();ctx.translate(x,y);
 if(id==='baile'&&(i===13||i===14))ctx.scale(-1,1);
 function cup(cx:number,cy:number){
   rect(cx-5,cy-4,10,9,ink);rect(cx-4,cy-6,8,13,ink);
   rect(cx-4,cy-3,8,7,shell);rect(cx-3,cy-4,6,9,led);rect(cx-4,cy-2,8,5,led);
   rect(cx-2,cy-2,4,5,ink);rect(cx-1,cy-1,2,3,rim);
 }
 if(side){
   rect(-8,-1,7,5,ink);rect(-9,3,6,6,ink);rect(-7,9,6,12,ink);
   rect(-6,1,4,3,rim);rect(-7,4,2,6,rim);rect(-5,10,2,9,led);
   cup(-3,23);
 }else{
   rect(-10,-2,20,5,ink);rect(-9,-1,18,2,rim);
   for(const d of [-1,1]){
     ctx.save();ctx.scale(d,1);
     rect(9,0,6,6,ink);rect(13,4,5,7,ink);rect(15,10,5,13,ink);
     rect(9,1,5,2,rim);rect(14,5,2,6,rim);rect(17,11,2,9,led);
     cup(16,23);ctx.restore();
   }
 }
 ctx.restore();
 // Belt clip stays screen-left, including mirrored poses.
 const hipX=(id==='baile'?x:Math.round(90+(x-90)*.4))+(mirror?4:id==='hero-water-front'?-19:-12);
 const hipY=Math.min(95,Math.round(87+(y-32)*(id==='baile'?1:.43)));
 rect(hipX,hipY,9,13,ink);rect(hipX+1,hipY+1,7,11,'#ac8cff');
 rect(hipX+2,hipY+2,5,5,ink);rect(hipX+2,hipY+3,5,3,rim);
 rect(hipX+3,hipY+8,3,3,ink);
}
