import machines from './art/machines.png';
import parts from './art/parts.png';
import operator from './art/operator.png';
import locals from './art/locals.png';
import effects from './art/vfx.png';
import {Lake,remaining,siphon} from './economy';
import {fore,rear,stations,tier} from './fleetMotion';

export const sheets=[machines,parts,operator,locals,effects];
type Rect=readonly [number,number,number,number];
type Pen=CanvasRenderingContext2D;
const tau=Math.PI*2;
export const bodies:readonly Rect[]=[
  [14,41,344,285],[373,20,376,307],[778,32,335,293],[1152,64,371,261],
  [12,365,332,301],[365,424,385,198],[752,361,383,302],[1159,362,373,301],
  [18,693,322,304],[377,691,350,308],[775,697,283,297],[1093,767,441,201]
];
export const pieces:readonly Rect[]=[
  [18,21,275,282],[330,21,278,283],[647,22,276,276],[950,12,293,292],
  [7,420,300,104],[396,327,147,290],[630,424,307,86],[986,334,218,273],
  [11,654,288,258],[340,644,258,277],[652,645,263,263],[1024,631,202,292],
  [38,970,236,250],[318,965,303,234],[653,967,261,263],[961,962,277,265]
];
// Foot, closed fist, source row. Source cels have deliberately different
// silhouettes; a uniform crop origin would move both feet and the handle.
export const poses=[
  [228,414,332,135,0],[656,414,744,124,0],[1084,414,1201,183,0],[1520,414,1644,235,0],
  [211,856,314,720,444],[639,856,726,782,444],[1074,856,1183,710,444],[1526,856,1641,616,444],
];

function sprite(c:Pen,img:HTMLImageElement,r:Rect,x:number,y:number,w:number,h=w*r[3]/r[2]){
  c.drawImage(img,...r,x-w/2,y-h/2,w,h);
}
function shadow(c:Pen,x:number,y:number,w:number,h:number,color='#381b0c88'){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
}

export function pumpActor(c:Pen,img:HTMLImageElement,phase:number,time:number){
  const f=Math.round(phase)%8,[foot,base,handX,handY,row]=poses[f];
  const x=562,y=478,scale=.42,sy=scale+.002*Math.sin(time*2.7);
  // The fist moves continuously between the cel landmarks. Interpolate
  // just the free sleeve, never the boots or face. The handle uses the
  // very same endpoint, including the wrap back to the resting pose.
  const from=poses[Math.floor(phase)],to=poses[(Math.floor(phase)+1)%8];
  const fraction=phase%1;
  const hx=x+((from[2]-from[0])*(1-fraction)+(to[2]-to[0])*fraction)*scale;
  const hy=y+((from[3]-from[1])*(1-fraction)+(to[3]-to[1])*fraction)*sy;
  shadow(c,x,y,38,9);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(722,323);
  c.bezierCurveTo(687,302,hx+59,hy-26,hx,hy);
  for(const [w,color] of [[18,'#361a08'],[14,'#ae501a'],[8,'#e88937'],[3,'#ffe091']] as const){
    c.lineWidth=w;c.strokeStyle=color;c.stroke();c.translate(0,-.85);
  }
  c.restore();
  shadow(c,722,323,10,10,'#5f2909');shadow(c,722,323,7,7,'#d67724');shadow(c,720,321,3,3,'#fff9b3');
  const sx=f%4*443;
  const seam=handX-41,top=y+(row-base)*sy;
  c.drawImage(img,sx,row,seam-sx,440,x+(sx-foot)*scale,top,(seam-sx)*scale,440*sy);
  const dx=hx-x-(handX-foot)*scale,dy=hy-y-(handY-base)*sy;
  // Bounded strips warp the outside of the reaching arm only. Do not
  // bend the head when the crouching pose projects beyond the hand.
  const y0=handY-55,y1=handY+52,end=sx+443;
  for(const [start,h] of [[row,y0-row],[y1,row+440-y1]]){
    if(h>0)c.drawImage(img,seam,start,end-seam,h,x+(seam-foot)*scale,y+(start-base)*sy,(end-seam)*scale,h*sy);
  }
  for(let j=0;j<72;j+=4){
    const u=Math.min(1,j/40),v=Math.min(1,(j+4)/40);
    c.drawImage(img,seam+j,y0,4,y1-y0,x+(seam+j-foot)*scale+u*dx,
      y+(y0-base)*sy+u*dy,4*scale+(v-u)*dx+.25,(y1-y0)*sy);
  }
}

// Continuous axle, duct, rotor and water motion over fixed illustrated bases.
// Phase accumulates rather than jumping when a quantity or tier changes.
export class FleetPainter {
  private phase=stations.map(()=>0);
  private prior:number[]=[];
  private age=stations.map(()=>10);
  get installing(){return this.age.some(age=>age<1.1)}
  get briefing(){return this.age.some(age=>age>=1.1&&age<2.4)}
  private c:Pen;
  private bodies:HTMLImageElement;
  private parts:HTMLImageElement;
  private locals:HTMLImageElement;
  private fx:HTMLImageElement;
  constructor(context:Pen,images:HTMLImageElement[]){
    this.c=context;
    [this.bodies,this.parts,,this.locals,this.fx]=images;
  }
  private part(i:number,x:number,y:number,w:number,angle=0,h?:number){
    const c=this.c;c.save();c.translate(x,y);c.rotate(angle);
    sprite(c,this.parts,pieces[i],0,0,w,h);c.restore();
  }
  private flash(row:number,p:number,x:number,y:number,size:number,h=size){
    const frame=Math.floor((p%1)*4);
    sprite(this.c,this.fx,[frame*313,row*313,313,313],x,y,size,h);
  }
  private local(f:number,x:number,y:number,size:number,mirror=false){
    const c=this.c;
    c.save();c.translate(x,y);if(mirror)c.scale(-1,1);
    sprite(c,this.locals,[f%4*314,Math.floor(f/4)*314,312,312],0,0,size);
    c.restore();
  }
  private hose(x:number,y:number,u:number,v:number,sag:number){
    const c=this.c;
    c.save();c.lineCap='round';
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x+(u-x)*.4,y+sag,x+(u-x)*.66,v+sag,u,v);
    for(const [w,color] of [[15,'#34212a'],[11,'#b24a17'],[5,'#ffac3d']] as const){
      c.lineWidth=w;c.strokeStyle=color;c.stroke();
    }
    c.setLineDash([2,6]);c.lineWidth=8;c.strokeStyle='#672e22aa';c.stroke();
    c.setLineDash([5,34]);c.lineDashOffset=-this.phase[0]*48;
    c.lineWidth=2.2;c.strokeStyle='#ffda7b';c.stroke();
    c.restore();
  }
  private bubbles(x:number,y:number,w:number,h:number,t:number){
    const c=this.c;
    for(let j=0;j<5;j++){
      const phase=(t+j*.2)%1;
      const dx=x+Math.sin(j*1.4+phase*5)*w*.34;
      const dy=y+h*(.5-phase);
      shadow(c,dx,dy,2+j%2,2+j%2,'#bcffff');
    }
  }
  private exhaust(t:number,x:number,y:number){
    const p=t%1,c=this.c;
    c.save();c.globalAlpha=.8*(1-p*p);
    this.flash(2,p,x+21*p,y-48*p,28+46*p);c.restore();
  }
  private wheel(slot:number,x:number,y:number,w:number,t:number){
    shadow(this.c,x,y,w*.49,w*.49,'#352718');
    this.part(slot,x,y,w,t*tau);
    const u=x+Math.cos(t*tau)*w*.32,v=y+Math.sin(t*tau)*w*.32;
    const a=slot?x+w*.82:x+Math.sin(t*tau)*5,b=slot?y+w*.13:y+w*.62;
    this.part(4,(a+u)/2,(b+v)/2,Math.hypot(a-u,b-v)+12,Math.atan2(b-v,a-u),12);
  }
  private hardware(i:number,n:number,t:number){
    const c=this.c;
    switch(i){
      case 0:{
        // Mirror into the barrel: restore the front lip after the pour.
        const frame=[0,1,2,3,4,5,5,6,7,0][Math.floor(t%1*10)];
        shadow(c,2,46,56,9);
        this.local(frame,-21,-6,129,true);
        if(frame===5||frame===6)this.flash(0,t*3,-80,34,41);
        break;
      }
      case 1:{
        const phase=t%1;
        const frame=[8,9,10,11,12,13,14,15][Math.floor(phase*8)];
        if(frame===8||frame===15){
          // The recovery cels show a shortened shaft; continue it behind the seat.
          this.part(4,19,10,114,-.69,7);
        }
        this.local(frame,21,7,114);
        if(phase>.24&&phase<.76){
          const dip=([0,0,56,46,23,52,0,0])[frame-8];
          this.flash(0,(phase-.24)*1.9,dip,64,55);
        }
        this.part(6,96,55,28,t*tau*3);
        break;
      }
      case 2:this.wheel(0,2,-9,98,t);break;
      case 3:this.wheel(1,-37,-1,97,t);break;
      case 4:{
        this.exhaust(t*.7,-62,-66);this.exhaust(t*.7+.5,-41,-66);
        for(let j=0;j<3;j++)this.part(5,-39+16*j,17+6*Math.sin(t*tau+j*2.1),17);
        this.part(2,43,10,44,t*tau*2);
        break;
      }
      case 5:{
        for(const [x,y] of [[-42,-30],[41,-31],[-50,0],[51,0]]){
          this.part(6,x,y,64,0,4+12*Math.abs(Math.sin(t*23+x)));
        }
        shadow(c,-1,10,6,6,'#a5fffc');
        for(let j=0;j<3;j++)shadow(c,-8+8*j,40+10*Math.sin(t*7+j),1.6,3,'#b0faff');
        break;
      }
      case 6:{
        this.exhaust(t*.72,6,-67);
        const pulse=Math.sin(t*tau);
        shadow(c,-59,-31,6,6,pulse>.3?'#fff6a2':'#e68618');
        this.part(12,-58,-33,19);
        if(pulse>.25)this.flash(3,t,-58,-34,34);
        this.flash(0,t,93,73,48);
        break;
      }
      case 7:{
        for(const x of [-42,42])this.bubbles(x,-7,42,46,t+x*.01+1);
        this.part(14,0,22,29,Math.sin(t*tau)*.33);
        break;
      }
      case 8:{
        this.part(3,0,15,88,t*1.8);
        this.flash(1,t*1.7,0,11,71,101);
        for(let j=0;j<6;j++)shadow(c,44*Math.cos(j*tau/6+t*3),15+44*Math.sin(j*tau/6+t*3),3,3,'#a2ffff');
        break;
      }
      case 9:{
        this.flash(1,t*2,-4,-11,105,84);
        for(let j=0;j<7;j++){
          const angle=t*6+j*tau/7;
          shadow(c,Math.cos(angle)*61-3,Math.sin(angle)*32-8,3,2,'#baffff');
        }
        break;
      }
      case 10:{
        this.bubbles(-35,13,12,36,t);this.bubbles(35,13,12,36,t+.38);
        const a=-Math.PI*.5+Math.sin(t*tau)*.82;
        c.lineWidth=2.5;c.strokeStyle='#e24114';c.beginPath();c.moveTo(1,-36);
        c.lineTo(1+Math.cos(a)*9,-36+Math.sin(a)*9);c.stroke();
        break;
      }
    }
    const rank=tier(n);
    if(rank){
      const {w,h}=stations[i];
      const x=w*.41,y=h*.29;
      // Each milestone installs another visible part, including late tiers.
      const fitting=[8,7,9,10,12,3,15,11,14,13][rank-1];
      this.part(fitting,x,y,rank>=8?42:34,fitting===3?t:0);
      if(rank>=3&&i!==0)this.part(rank===4?8:10,-x,y,31);
      if(rank>=6&&i!==0&&i!==5)this.part(11,-x,y-36,25);
    }
    if(this.age[i]<.8)this.flash(3,this.age[i]/.8,0,-stations[i].h*.27,104);
  }
  draw(lake:Lake,dt:number,time:number){
    const c=this.c;
    const counts=[...lake.count,siphon(lake)>0?1:0];
    for(let i=0;i<counts.length;i++){
      const n=counts[i];
      if(this.prior.length&&n>this.prior[i])this.age[i]=0;
      this.age[i]+=dt;
      if(n&&remaining(lake))this.phase[i]+=dt*(.55+.061*Math.log2(n+1)+.034*tier(n));
    }
    this.prior=counts;
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
    for(const row of [rear,fore]){
      row.forEach((i,j)=>{
        if(!counts[i])return;
        const s=stations[i],prev=stations[row[j-1]];
        if(prev&&counts[row[j-1]]){
          const y=row===rear?215:778;
          this.hose(prev.x+prev.w*.36,y,s.x-s.w*.4,y,row===rear?-34:32);
        }
        if(row===rear){
          this.hose(s.x-35,235,s.x-35,301,0);
          this.part(8,s.x-35,294,22);
        }
      });
    }
    for(const i of [2,3,4,7,5,0,10,1,6,8,9]){
      const n=counts[i];if(!n)continue;
      const {x,y,w,h}=stations[i],t=this.phase[i];
      const floating=i===1||i===6;
      c.save();c.translate(x,y);
      const age=this.age[i];
      if(age<.47)c.translate(0,Math.cos(age*16)*Math.exp(-age*7)*-17);
      if(rear.includes(i)){
        shadow(c,0,258-y,120,17,'#082d36b3');
        sprite(c,this.bodies,bodies[11],0,240-y,239,78);
      }
      if(fore.includes(i)){
        shadow(c,0,h*.47,w*.58,20,'#00313fa8');
        for(const side of [-1,1])this.flash(0,t+.5+side*.2,side*w*.42,h*.48,76,26);
        c.translate(0,3*Math.sin(time*2.7+i));
        if(floating)c.rotate(.027*Math.sin(time*2.2+i));
        else sprite(c,this.bodies,bodies[11],0,60,204,64);
      }
      if(i===5)c.translate(33*Math.sin(time*1.3),6*Math.sin(time*3.3));
      if(i===4)c.translate(1.2*Math.sin(t*57),1.5*Math.sin(t*48));
      if(i===10){
        this.hose(-35,42,-35,77,-2);
        this.hose(35,42,35,67,0);
        this.flash(0,t,-35,76,46,24);
      }
      if(i!==0)sprite(c,this.bodies,bodies[i],0,0,w,h);
      this.hardware(i,n,t);
      c.restore();
    }
    c.restore();
  }
}
