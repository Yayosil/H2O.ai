import platform from './art/platform.png';
import {drawPlatform,walkway,type PlatformPose} from './platform';
import ballast from './art/titan.png';
import {TitanMotion,drawTitan} from './titan';
import factory from './art/factory.png';
import {FactoryMotion,drawFactory} from './factory';
import jade from './art/jade.png';
import rescue from './art/rescue.png';
import marine from './art/marine.png';
import pearl from './art/pearl.png';
import {model,coupling,RefitMotion} from './refits';
import {refitCells,type Rect} from './refitAtlas';
import machines from './art/machines.png';
import parts from './art/parts.png';
import operator from './art/operator.png';
import locals from './art/locals.png';
import tourism from './art/tourism.png';
import effects from './art/vfx.png';
import {Lake,remaining,PRIME_TICKS} from './economy';
import {plumbing,strainer} from './pipes';
import {bucketPose,visibleFlow} from './hydraulics';
import {fore,rear,stations,cadence,mount} from './fleetMotion';

const refitSheets=[jade,rescue,marine,pearl];
export const sheets=[machines,parts,operator,locals,effects,tourism,platform,factory,ballast,...refitSheets];
type Pen=CanvasRenderingContext2D;
const tau=Math.PI*2;
export const bodies:readonly Rect[]=[
  [14,41,344,285],[373,20,376,307],[778,32,335,293],[1152,64,371,261],
  [12,365,332,301],[365,424,385,198],[752,361,383,302],[1159,362,373,301],
  [18,693,322,304],[377,691,350,308],[775,697,283,297],[1093,767,441,201]
];
export function stationArt(i:number,n:number){
  const sheet=model(i,n)-1;
  return sheet<0?{url:machines,cell:bodies[i]}:{url:refitSheets[sheet],cell:refitCells[sheet][i]};
}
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
  private flowClock=0;
  private quiet=false;
  private dry=false;
  private phase=stations.map((_,i)=>i*.37%1);
  private jobs=stations.map(()=>new RefitMotion());
  get installing(){return this.jobs.some(job=>job.age<1.1)}
  get briefing(){return this.jobs.some(job=>job.age>=1.1&&job.age<2.4)}
  private upgrades:HTMLImageElement[];
  private c:Pen;
  private bodies:HTMLImageElement;
  private parts:HTMLImageElement;
  private locals:HTMLImageElement;
  private fx:HTMLImageElement;
  private valves:HTMLImageElement;
  private metal:HTMLImageElement;
  private plant:HTMLImageElement;
  private factory=new FactoryMotion();
  private ballast:HTMLImageElement;
  private titan=new TitanMotion();
  constructor(context:Pen,images:HTMLImageElement[]){
    this.c=context;
    [this.bodies,this.parts,,this.locals,this.fx,this.valves,this.metal,this.plant,this.ballast,...this.upgrades]=images;
  }
  private part(i:number,x:number,y:number,w:number,angle=0,h?:number){
    const c=this.c;c.save();c.translate(x,y);c.rotate(angle);
    sprite(c,this.parts,pieces[i],0,0,w,h);c.restore();
  }
  private flash(row:number,p:number,x:number,y:number,size:number,h=size){
    if(this.quiet)return;
    const frame=Math.floor((p%1)*4);
    sprite(this.c,this.fx,[frame*313,row*313,313,313],x,y,size,h);
  }
  private local(f:number,x:number,y:number,size:number,mirror=false){
    const c=this.c;
    c.save();c.translate(x,y);if(mirror)c.scale(-1,1);
    sprite(c,this.locals,[f%4*314,Math.floor(f/4)*314,312,312],0,0,size);
    c.restore();
  }
  private raft(p:number,dry:boolean,sheet:number,t:number){
    const c=this.c;
    // The knees stay on the boards; the pail hangs beyond the front lip.
    shadow(c,-7,48,82,13,dry?'#4a2c2199':'#073145aa');
    if(sheet<0)sprite(c,this.bodies,bodies[11],-9,35,149,43);
    else{
      sprite(c,this.upgrades[sheet],refitCells[sheet][0],-3,1,165,112);
      if(!dry&&sheet!==1)this.bubbles(52,-7,9,26,t);
    }
    const {frame,dip,stream,discharge}=bucketPose(p,dry);
    const scoop=!dry&&(frame===1||frame===0);
    // The empty bucket actually crosses the waterline before the full
    // cel rises. A matching surface and splash occlude the submerged rim.
    const pool=-19;
    if(!dry)shadow(c,pool,51,27,6,'#087f91');
    c.save();
    if(stream){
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
    shadow(c,0,-1,17,5,discharge?'#38e2f1':'#743911');
    if(discharge)this.flash(0,p*3,0,-3,44,21);
    c.restore();
  }
  private bubbles(x:number,y:number,w:number,h:number,t:number){
    if(this.dry)return;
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
  // Axles are measured per illustration. Keep the piston pin anchored when
  // the next flywheel is fitted, and use the same phase on both sides of a wipe.
  private wheel(i:number,sheet:number,t:number){
    const pedal=i===2;
    const [x,y,w]=(pedal
      ?[[2,-9,98],[4,-4,98],[5,-9,108],[-13,4,97],[-3,-13,88]]
      :[[-37,-1,97],[-38,-6,99],[-39,-7,95],[-41,-1,92],[-38,4,99]])[sheet+1];
    shadow(this.c,x,y,w*.485,w*.485,'#352718');
    if(sheet<0)this.part(i-2,x,y,w,t*tau);
    else{
      this.c.save();this.c.translate(x,y);this.c.rotate(t*tau);
      sprite(this.c,this.upgrades[sheet],refitCells[sheet][8+i],0,0,w,w);
      this.c.restore();
    }
    const u=x+Math.cos(t*tau)*w*.30,v=y+Math.sin(t*tau)*w*.30;
    const a=pedal?x-7:26,b=pedal?48:y+13;
    this.part(4,(a+u)/2,(b+v)/2,Math.hypot(a-u,b-v)+12,Math.atan2(b-v,a-u),12);
  }
  private rower(t:number){
    const c=this.c,p=this.dry?0:t%1,frame=8+Math.floor(p*8);
    const size=114/312;
    c.save();c.translate(21,7);c.scale(size,size);c.translate(-156,-156);
    if(frame===8||frame===15){
      // The return cels stop at the gunwale. Reuse the previous blade
      // behind the seat, aligned with the hand, not a spare metal rod.
      c.save();
      if(frame===8){c.translate(115,194);c.rotate(.19)}
      else{c.translate(148,181);c.rotate(.12)}
      c.translate(-123,-188);
      c.beginPath();c.moveTo(37,266);c.lineTo(133,171);c.lineTo(149,178);
      c.lineTo(108,248);c.lineTo(73,292);c.lineTo(37,288);c.closePath();c.clip();
      this.local(14,156,156,312);c.restore();
    }
    // Keep the feet and hands on the boat. Only project the outboard
    // blade below the gunwale during the three submerged poses.
    if(frame>=10&&frame<=12){
      const [x,y,corner,reach,drag]=[[219,222,242,1.72,-.2],[194,216,229,1.74,-.35],[155,213,189,1.83,-.42]][frame-10];
      const blade=new Path2D();
      blade.moveTo(x,y);blade.lineTo(312,y);blade.lineTo(312,312);
      blade.lineTo(corner+22,312);blade.lineTo(corner,273);blade.closePath();
      const sailor=new Path2D(blade);sailor.rect(0,0,312,312);
      c.save();c.clip(sailor,'evenodd');this.local(frame,156,156,312);c.restore();
      c.save();c.translate(x,y);c.transform(1,0,drag,reach,0,0);c.translate(-x,-y);
      c.clip(blade);this.local(frame,156,156,312);c.restore();
    }else this.local(frame,156,156,312);
    c.restore();
    if(frame>=10&&frame<=12)this.flash(0,(p-.25)/.375,[59,53,29][frame-10],70,48,26);
  }
  // Rotate only the water inside the painted glass. Undo the perspective
  // squash before rotating; the brass rim and its reflections stay put.
  private swirl(i:number,sheet:number,t:number){
    const c=this.c,{w,h}=stations[i],reactor=i===8;
    const [x,y,rx,ry]=(reactor
      ?[[0,15,35,34],[0,13,32,31],[0,5,30,30],[0,8,30,30],[0,6,37,36]]
      :[[-2,-10,47,21],[0,-8,45,20],[0,-12,50,21],[0,-9,46,21],[-1,-9,47,22]])[sheet+1];
    const img=sheet<0?this.bodies:this.upgrades[sheet];
    const cell=sheet<0?bodies[i]:refitCells[sheet][i];
    c.save();c.translate(x,y);c.scale(1,ry/rx);
    c.beginPath();c.arc(0,0,rx,0,tau);c.clip();
    c.rotate(t*tau*(reactor ? .65 : -.92));
    c.scale(1,rx/ry);sprite(c,img,cell,-x,-y,w,h);
    c.restore();
    if(this.quiet)return;
    // Foam accelerates into the throat instead of orbiting the housing.
    for(let j=0;j<9;j++){
      const p=(t+j/9)%1,a=j*2.4+p*(reactor?6:-8);
      const r=(1-p*p)*.94;
      shadow(c,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,3*r+.8,2*r+.6,'#e0ffff');
    }
  }
  private tank(x:number,y:number,w:number,h:number,t:number){
    if(this.dry)return;
    const c=this.c,p=(1-Math.cos(t*tau))*.5;
    const level=y-h*.5+(h-7)*p;
    c.fillStyle='#07345a91';c.fillRect(x-w/2,y-h*.5,w,level-y+h*.5);
    c.fillStyle='#2ae8f233';c.fillRect(x-w/2,level,w,y+h*.5-level);
    shadow(c,x,level,w/2,2.6,'#c3ffff');
    this.bubbles(x,y,w,h,t);
  }
  private hardware(i:number,sheet:number,t:number){
    const c=this.c;
    switch(i){
      case 0:this.raft(this.bucket,this.dry,sheet,t);break;
      case 1:
        this.rower(t);
        if(sheet<1)this.part(6,96,55,28,t*tau*2);
        else this.flash(0,t,100,58,41,22);
        break;
      case 2:case 3:this.wheel(i,sheet,t);break;
      case 4:{
        // Piston bank, radiator centre and fan diameter. The last two
        // engines have two separate rotors; only the rotors spin.
        const [x,y,dx,fy,size]=[[-23,17,43,10,44],[-27,12,51,-25,23],[-19,8,45,0,54],
          [-16,4,51,-14,29],[-16,3,34,-20,32]][sheet+1];
        for(let j=-1;j<=1;j++)this.part(5,x+17*j,y+9*Math.sin(t*tau+j*2.1),17);
        for(let j=0;j<(sheet>=2?2:1);j++){
          if(sheet===3){
            c.save();c.translate(dx,fy+j*36);c.rotate(t*tau*2);
            sprite(c,this.upgrades[sheet],refitCells[sheet][10],0,0,size,size);c.restore();
          }else this.part(2,dx,fy+j*36,size,t*tau*2);
        }
        if(this.quiet)break;
        this.exhaust(t*.7,-61,-65);
        this.exhaust(t*.7+.5,sheet===1||sheet===3?61:-41,-65);
        break;
      }
      case 5:{
        const [dx,dy,span,sep]=[[42,-30,64,30],[43,-35,56,33],[49,-31,48,27],
          [49,-31,45,34],[47,-31,41,34]][sheet+1];
        for(const side of [-1,1])for(const row of [0,1]){
          const x=side*(dx+row*(sheet<0?9:4));
          this.part(6,x,dy+sep*row,span,0,4+8*Math.abs(Math.sin(t*13+x+row)));
        }
        if(this.quiet)break;
        if(sheet<0)shadow(c,-1,10,6,6,'#a5fffc');
        for(let j=0;j<3;j++)shadow(c,-8+8*j,40+10*Math.sin(t*7+j),1.6,3,'#b0faff');
        break;
      }
      case 6:{
        const [sx,sy]=[[6,-67],[7,-57],[27,-66],[2,-62],[16,-64]][sheet+1];
        this.exhaust(t*.72,sx,sy);
        if(sheet>=2)this.tank(54,9,29,25,t);
        if(!this.dry&&!this.quiet){
          const wake=t%1;
          c.save();c.globalAlpha=1-wake;
          this.flash(0,t,85+36*wake,66+6*wake,52+48*wake,28);c.restore();
        }
        if(sheet<0){
          this.part(12,-58,-33,19);
          if(Math.sin(t*tau)>.25)this.flash(3,t,-58,-34,34);
        }

        break;
      }
      case 7:{
        // Counterphase: one chamber charges as the other discharges.
        const [spacing,y,w,h]=[[45,-5,38,45],[45,-1,35,45],[50,-1,38,43],[53,-5,27,39],[51,-4,29,38]][sheet+1];
        const tanks=sheet<2?2:3;
        for(let j=0;j<tanks;j++)this.tank((j*2/(tanks-1)-1)*spacing,y,w,h,t+j/tanks);
        if(sheet<1||sheet===2)this.part(14,0,20,27,Math.sin(t*tau)*.33);
        break;
      }
      case 8:case 9:
        this.swirl(i,sheet,t);
        break;
      case 10:{
        this.tank(-35,13,12,36,t);this.tank(35,13,12,36,t+.5);
        const a=-Math.PI*.5+Math.sin(t*tau)*.82;
        c.lineWidth=2.5;c.strokeStyle='#e24114';c.beginPath();c.moveTo(1,-36);
        c.lineTo(1+Math.cos(a)*9,-36+Math.sin(a)*9);c.stroke();
        break;
      }
    }
  }
  private fittings(i:number,n:number,t:number){
    if(n<2)return;
    const c=this.c,{grade,extension}=coupling(n);
    const [x,y]=[[-65,14],[-81,31],[-70,18],[71,21],[-68,33],[-29,20],[78,29],[-69,23],[-64,42],[67,41]][i];
    // Auxiliary line: a telescoping sleeve and a growing set of collars.
    // Remain within the same footprint even for a max purchase.
    const sign=x<0?1:-1;
    const length=n>=20?6+extension*18:10+extension*24;
    c.save();c.translate(x,y);c.scale(sign,1);
    if(n>=20)c.translate(i===5?11:15,0);
    c.fillStyle='#321e15';c.fillRect(0,-6,length+6,13);
    c.fillStyle='#c67b36';c.fillRect(1,-5,length+4,10);
    c.fillStyle=this.dry?'#5d5851':'#116976';c.fillRect(2,-3,length+2,6);
    c.fillStyle=this.dry?'#978268':'#6ee4ed';c.fillRect(2,-3,length+2,2);
    for(let j=0;j<=Math.floor(extension*4);j++){
      c.fillStyle='#693215';c.fillRect(1+j*6,-7,5,14);
      c.fillStyle='#ffcc64';c.fillRect(2+j*6,-6,2,11);
    }
    c.restore();
    if(n>=20){
      const part=[8,10,9,15,10,8,9,10,7,7][i];
      this.part(part,x,y,i===5?26:34);
      if(n>=30&&i!==5)this.part(i<2?7:12,x,y-26,23);
      if(n>=45){
        const count=Math.min(grade-4,6);
        for(let j=0;j<count;j++)this.part(5,x+sign*(21+j*8),y+4+3*Math.sin(t*tau+j*2),9);
        if(i>1&&i!==5&&Math.sin(t*6)>.6)this.flash(3,t,x,y-26,25);
      }
    }
  }
  private assemble(i:number,n:number,t:number){
    const c=this.c,sheet=model(i,n)-1,{w,h}=stations[i];
    if(i!==0){
      if(sheet<0)sprite(c,this.bodies,bodies[i],0,0,w,h);
      else sprite(c,this.upgrades[sheet],refitCells[sheet][i],0,0,w,h);
    }
    // Motors, wheels, pistons and gauges stay bolted on after shutdown.
    if(this.dry&&(i===8||i===9)){
      const y=i===8?15:-10,h=i===8?44:34;
      shadow(c,0,y,47,h,'#252328');
      this.part(3,0,y,88,0,h*2);
    }else this.hardware(i,sheet,t);
    this.fittings(i,n,t);
  }
  private install(i:number,old:number,n:number,t:number){
    const c=this.c,age=this.jobs[i].age,{w,h}=stations[i];
    if(old===n||model(i,old)===model(i,n))this.assemble(i,n,t);
    else{
      const u=Math.min(1,age/.46);
      const seam=Math.floor((u*u*(3-2*u)-.5)*(w+32));
      // Sweep the new body across the old one with a shared clock.
      // No cross-fade of the worker's face or extra pair of moving blades.
      for(const [start,end,units] of [[-160,seam,n],[seam,160,old]]){
        c.save();c.beginPath();c.rect(start,-180,end-start,340);c.clip();
        this.assemble(i,units,t);c.restore();
      }
      this.flash(3,u*.99,seam,-h*.18,65);
    }
    if(age<.8)this.flash(3,age/.8,0,-h*.27,98);
  }
  draw(lake:Lake,dt:number,time:number,bucket:number,age:number,focus:number,d:number,rig:PlatformPose|null,reduced=false){
    this.bucket=bucket;this.dry=!remaining(lake);this.quiet=reduced||this.dry;
    const c=this.c;
    const counts=[...lake.count,lake.tick>=PRIME_TICKS?1:0];
    const old=counts.map((n,i)=>{
      if(n&&!this.dry)this.phase[i]+=dt*cadence(i,n,lake.tick<lake.frenzyEnd)*(reduced ? .72 : 1);
      return this.jobs[i].update(n,dt,reduced||this.dry);
    });
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
    const plant=this.factory.update(lake,dt,reduced,!rig||rig.track===1);
    const ready=(!rig||rig.down===1)&&(!plant||plant.extension===1);
    const titan=this.titan.update(lake,dt,reduced,ready);
    if(rig)drawPlatform(c,this.metal,rig,d,titan);
    if(titan)drawTitan(c,this.ballast,titan);
    if(plant)drawFactory(c,this.plant,plant);
    const flow=visibleFlow(lake,bucket,age);
    // Integrate speed instead of multiplying the entire elapsed time by
    // today's output: a purchase or a surge must not rewind the glints.
    if(flow.active)this.flowClock+=dt*(reduced ? .65 : 1)*(1+Math.min(2,Math.log10(1+flow.total/1000)/5));
    const mounts=counts.map((_,i)=>mount(i,time,this.dry?10:d,reduced,!!counts[3],this.jobs[i].age,this.phase[i]));
    plumbing(c,lake,time,this.flowClock,flow,age,focus,d,this.valves,mounts);
    for(const i of [2,3,4,7,5,0,10,1,6,8,9]){
      const n=counts[i];if(!n)continue;
      const {x,y,w,h}=stations[i],t=this.phase[i];
      const floating=i===1||i===6;
      c.save();c.translate(x,y);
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
      const {dx,dy,roll}=mounts[i];
      c.translate(dx,dy);c.rotate(roll);
      if(fore.includes(i)){
        shadow(c,0,h*.47,w*.58,20,'#00313fa8');
        if(!this.quiet)for(const side of [-1,1])this.flash(0,t+.5+side*.2,side*w*.42,h*.48,76,26);
        if(!floating){
          if(rig)c.drawImage(this.metal,394,104,740,198,-103,38,206,56);
          else sprite(c,this.bodies,bodies[11],0,60,204,64);
        }
      }
      if(i===10){
        c.fillStyle='#603112';c.fillRect(-42,39,14,42);
        c.fillStyle=this.dry?'#514432':'#45cdda';c.fillRect(-39,39,7,42);
        strainer(c,-35,81,time,!this.dry);
      }
      this.install(i,old[i],n,t);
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
    return flow;
  }
}
