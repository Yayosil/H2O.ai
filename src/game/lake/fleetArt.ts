import platform from './art/platform.png';
import {drawPlatform,walkway,type PlatformPose} from './platform';
import machines from './art/machines.png';
import parts from './art/parts.png';
import operator from './art/operator.png';
import locals from './art/locals.png';
import tourism from './art/tourism.png';
import effects from './art/vfx.png';
import {Lake,remaining,PRIME_TICKS} from './economy';
import {plumbing,strainer} from './pipes';
import {fore,rear,stations,tier} from './fleetMotion';

export const sheets=[machines,parts,operator,locals,effects,tourism,platform];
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
  private bucket=0;
  private dry=false;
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
  private valves:HTMLImageElement;
  private metal:HTMLImageElement;
  constructor(context:Pen,images:HTMLImageElement[]){
    this.c=context;
    [this.bodies,this.parts,,this.locals,this.fx,this.valves,this.metal]=images;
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
  private raft(p:number,dry:boolean){
    const c=this.c;
    // The knees stay on the boards; the pail hangs beyond the front lip.
    shadow(c,-7,48,82,13,dry?'#4a2c2199':'#073145aa');
    sprite(c,this.bodies,bodies[11],-9,35,149,43);
    const frame=dry?0:p<.1?0:p<.28?1:p<.39?2:p<.48?3:p<.57?4:p<.71?5:p<.81?6:p<.92?7:0;
    const scoop=frame===1||frame===0&&!dry;
    const dip=dry?0:p<.28?Math.min(1,p/.16):Math.max(0,1-(p-.28)/.07);
    // The empty bucket actually crosses the waterline before the full
    // cel rises. A matching surface and splash occlude the submerged rim.
    const pool=-19;
    if(!dry)shadow(c,pool,51,27,6,'#087f91');
    c.save();
    if(frame===5||frame===6){
      c.beginPath();c.rect(-110,-122,222,164);c.clip();
    }
    if(dip>0){
      // Lower the reaching side without sliding the knee off the raft.
      const sx=frame*314,scale=133/312;
      for(let u=0;u<312;u+=6){
        const bend=Math.max(0,Math.min(1,(u-90)/69));
        c.drawImage(this.locals,sx+u,0,6,312,-93.5+u*scale,-12-66.5+dip*(2+18*bend),6*scale+.3,133);
      }
    }else this.local(frame,-27,-12,133);
    c.restore();
    if(!dry&&scoop){
      const level=dip*10;
      shadow(c,pool,53,23,5,'#0e929f');
      if(dip>.8)shadow(c,pool,29+dip*20,13,4,'#45c8dc');
      if(dip>.55)this.flash(0,p*3.4,pool,53,45+level,22);
    }
    if(!dry&&frame===2)this.flash(0,(p-.28)*8,pool,47,45,27);
    // Copper hopper on the right of the raft. Its near rim overlaps the
    // last pixels of the stream; the tube exits from beneath it.
    c.save();c.translate(31,42);
    c.fillStyle='#331815';c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.lineTo(9,20);c.lineTo(9,30);c.lineTo(-9,30);c.lineTo(-9,20);c.closePath();c.fill();
    c.fillStyle='#c66719';c.beginPath();c.moveTo(-18,0);c.lineTo(18,0);c.lineTo(6,19);c.lineTo(-6,19);c.closePath();c.fill();
    c.fillStyle='#ffbc4a';c.fillRect(-6,19,12,8);
    shadow(c,0,0,23,9,'#361707');shadow(c,0,-1,21,7,'#fbb347');
    shadow(c,0,-1,17,5,!dry&&p>=.6&&p<.83?'#38e2f1':'#743911');
    if(frame===5||frame===6)this.flash(0,p*3,0,-3,44,21);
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
      case 0:this.raft(this.bucket,this.dry);break;
      case 1:{
        const phase=this.dry?0:t%1;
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
  }
  private fittings(i:number,n:number,t:number){
    const rank=tier(n);
    if(rank){
      const {w,h}=stations[i];
      const x=i===0?-70:w*.41,y=i===0?17:h*.29;
      // Each milestone installs another visible part, including late tiers.
      const fitting=[8,7,9,10,12,3,15,11,14,13][rank-1];
      this.part(fitting,x,y,rank>=8?42:34,fitting===3?t:0);
      if(rank>=3&&i!==0)this.part(rank===4?8:10,-x,y,31);
      if(rank>=6&&i!==0&&i!==5)this.part(11,-x,y-36,25);
    }
    if(!this.dry&&this.age[i]<.8)this.flash(3,this.age[i]/.8,0,-stations[i].h*.27,104);
  }
  draw(lake:Lake,dt:number,time:number,bucket:number,age:number,focus:number,d:number,rig:PlatformPose|null){
    this.bucket=bucket;this.dry=!remaining(lake);
    const c=this.c;
    const counts=[...lake.count,lake.tick>=PRIME_TICKS?1:0];
    for(let i=0;i<counts.length;i++){
      const n=counts[i];
      if(this.prior.length&&n>this.prior[i])this.age[i]=0;
      this.age[i]+=dt;
      if(n&&remaining(lake))this.phase[i]+=dt*(.55+.061*Math.log2(n+1)+.034*tier(n));
    }
    this.prior=counts;
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
    if(rig)drawPlatform(c,this.metal,rig,d);
    plumbing(c,lake,time,bucket,age,focus,d,this.valves);
    for(const i of [2,3,4,7,5,0,10,1,6,8,9]){
      const n=counts[i];if(!n)continue;
      const {x,y,w,h}=stations[i],t=this.phase[i];
      const floating=i===1||i===6;
      c.save();c.translate(x,y);
      const age=this.age[i];
      if(!this.dry&&age<.47)c.translate(0,Math.cos(age*16)*Math.exp(-age*7)*-17);
      if(rear.includes(i)&&(!rig||rig.track<1)){
        // Keep the old supports until the leading edge of the catwalk arrives.
        c.save();
        if(rig){
          const edge=walkway.x+walkway.w*(1-rig.track)-x;
          c.beginPath();c.rect(-122,-100,Math.max(0,edge+122),300);c.clip();
        }
        shadow(c,0,258-y,120,17,'#082d36b3');
        sprite(c,this.bodies,bodies[11],0,240-y,239,78);
        c.restore();
      }
      if(fore.includes(i)){
        shadow(c,0,h*.47,w*.58,20,'#00313fa8');
        if(!this.dry)for(const side of [-1,1])this.flash(0,t+.5+side*.2,side*w*.42,h*.48,76,26);
        if(!this.dry)c.translate(0,3*Math.sin(time*2.7+i));
        if(floating&&!this.dry)c.rotate(.027*Math.sin(time*2.2+i));
        if(!floating){
          if(rig)c.drawImage(this.metal,394,104,740,198,-103,38,206,56);
          else sprite(c,this.bodies,bodies[11],0,60,204,64);
        }
      }
      if(i===5){
        if(this.dry)c.translate(0,counts[3]?30:160);
        else c.translate(33*Math.sin(time*1.3),6*Math.sin(time*3.3));
      }
      if(i===4&&!this.dry)c.translate(1.2*Math.sin(t*57),1.5*Math.sin(t*48));
      if(i===10){
        c.fillStyle='#603112';c.fillRect(-42,39,14,42);
        c.fillStyle=this.dry?'#514432':'#45cdda';c.fillRect(-39,39,7,42);
        strainer(c,-35,81,time,!this.dry);
      }
      if(i!==0)sprite(c,this.bodies,bodies[i],0,0,w,h);
      if(!this.dry||i===0||i===1)this.hardware(i,n,t);
      else if(i===8||i===9){
        // A stationary shutter replaces the painted whirlpool at zero.
        const y=i===8?15:-10,h=i===8?44:34;
        shadow(c,0,y,47,h,'#252328');
        this.part(3,0,y,88,0,h*2);
      }
      this.fittings(i,n,t);
      if(i===1||i===6||i===8||i===9){
        const x=i===1?55:i===6?58:-55;
        const y=i===1?95:86;
        c.fillStyle='#552d1b';c.fillRect(x-7,y-38,14,36);
        c.fillStyle='#d68c46';c.fillRect(x-5,y-38,10,36);
        c.fillStyle=this.dry?'#544938':'#39cada';c.fillRect(x-2,y-34,5,29);
        strainer(c,x,y,t,!this.dry);
      }
      c.restore();
    }
    c.restore();
  }
}
