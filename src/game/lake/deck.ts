import {FleetPainter,pumpActor,sheets} from './fleetArt';
import {PumpMotion} from './fleetMotion';
import plate from './cubierta.png';
import {depth,extracted,HZ,Lake,production,remaining} from './economy';

export const W=1672,H=941;
const sources=[plate,...['npc-lucas-poses','npc-inspectora-poses','river-mud','rock-dry']
  .map(id=>'/art/reboot/'+id+'.png'),...sheets];

export function loadDeck(){
  return Promise.all(sources.map(async url=>{
    const image=new Image();
    image.src=url;
    await image.decode();
    return image;
  }));
}

type Pen=CanvasRenderingContext2D;
const turn=2*Math.PI;
function oval(c:Pen,x:number,y:number,w:number,h:number,fill:string){
  c.fillStyle=fill;
  c.beginPath(); c.ellipse(x,y,w,h,0,0,turn);c.fill();
}
function ripple(c:Pen,x:number,y:number,r:number,phase:number){
  c.save();
  c.globalAlpha=.8*(1-phase);
  c.strokeStyle='#c4ffff';c.lineWidth=2;
  c.beginPath();c.ellipse(x,y,r*(.8+phase),r*(.33+.42*phase),0,0,turn);c.stroke();
  c.restore();
}

// Reveal a patch of Villa's lake bed under the buoy, not a second buoy.
// The reflection is covered but the original rope and painted float remain.
function shoal(c:Pen,mud:HTMLImageElement,rock:HTMLImageElement,k:number){
  if(k<=0)return;
  c.save();
  // Mask out the whole buoy and cable as the bank rises behind them.
  c.beginPath();
  c.rect(1300,740,230,100);
  c.moveTo(1394,777);c.lineTo(1404,740);c.lineTo(1430,740);
  c.lineTo(1442,772);c.lineTo(1452,780);c.lineTo(1466,800);
  c.lineTo(1454,794);c.lineTo(1442,783);c.lineTo(1433,790);
  c.lineTo(1410,793);c.lineTo(1397,789);c.closePath();c.clip('evenodd');
  c.translate(1417,790);
  c.scale(k,k);
  const bank=new Path2D('M-86 5 L-71 -5 L-58 -5 L-49 -12 L-22 -16 L-5 -11 L14 -12 L27 -6 L48 8 L68 9 L72 14 L56 17 L35 16 L25 23 L-8 26 L-37 20 L-48 21 L-68 14 Z');
  c.lineJoin='round';
  c.lineWidth=13;c.strokeStyle='#45ceba66';c.stroke(bank);
  c.lineWidth=5;c.strokeStyle='#fff6cc';c.stroke(bank);
  c.lineWidth=3;c.strokeStyle='#563017';c.stroke(bank);
  c.save();c.clip(bank);c.drawImage(mud,0,0,164,48,-87,-19,164,48);c.restore();
  c.drawImage(rock,-64,-20,28,25);
  c.drawImage(rock,-40,-7,17,15);
  oval(c,3,2,23,5,'#4b231eb0');
  c.restore();
}

function crew(c:Pen,img:HTMLImageElement,x:number,y:number,pose:number,scale:number,t:number){
  oval(c,x,y-2,50,12,'#51270985');
  c.save();c.translate(x,y);c.scale(scale,Math.abs(scale)*(1+Math.sin(3*t)*.009));
  c.drawImage(img,120*pose,0,120,96,-60,-93,120,96);
  c.restore();
}

function intakeFlow(c:Pen,t:number,age:number,rate:number){
  if(age>.64&&!rate)return;
  const pulse=Math.max(0,1-age/.64);

  for(let i=0;i<6;i++){
    const f=(t+i*.17)%1;
    const x=870+85*f,y=458+Math.sin(i*8+t*5)*5;
    oval(c,x,y,3.6,3.6,'#49e7f4be');oval(c,x-1,y-1,1.8,1.8,'#edffff');
  }
  for(let i=0;i<3;i++){
    const y=407+i*18;
    c.fillStyle=(t*4+i)%3>1.7?'#b4fff3':'#0bcddc';
    c.fillRect(1046,y,9+20*pulse,3);
  }
  ripple(c,627,695,57,(t*1.3)%1);
  if(pulse)ripple(c,627,695,44,1-pulse);
}

export function deckRenderer(canvas:HTMLCanvasElement,assets:HTMLImageElement[]){
  const c=canvas.getContext('2d',{alpha:false})!;
  const [bg,lucas,solis,mud,rock,...art]=assets;
  const painter=new FleetPainter(c,art);
  let motion:PumpMotion|undefined;
  let time=0,flowPhase=0,level=-1,emerge=0;
  c.imageSmoothingQuality='low';
  return (lake:Lake,dt:number)=>{
    const dry=!remaining(lake);
    const d=depth(lake);
    if(level===-1&&d)emerge=1;
    level=d;
    if(d)emerge=Math.min(1,emerge+dt*.72);
    if(!dry)time+=dt;
    const age=lake.lastClick<0?100:(lake.tick-lake.lastClick)/HZ;
    motion??=new PumpMotion(lake.lastClick);
    const phase=motion.update(lake.lastClick,dt);
    c.drawImage(bg,0,0,W,H);
    for(let y=665;y<=756;y+=4){
      const shift=2.4*Math.sin(y*.31+time*2.6);
      c.drawImage(bg,163,y,421,4,163+shift,y,421,4);
      c.drawImage(bg,694,y,585,4,694-shift,y,585,4);
    }
    if(!d)ripple(c,1420,785,32,(time*.5)%1);
    shoal(c,mud,rock,emerge*(2-emerge));
    if(emerge>0&&emerge<1)ripple(c,1417,791,80,emerge);
    c.save();
    c.translate(0,dry?0:Math.sin(time*1.65)*2);
    c.save();
    c.beginPath();c.moveTo(46,246);c.lineTo(1150,244);c.lineTo(1360,275);c.lineTo(1590,380);
    c.lineTo(1590,646);c.lineTo(698,660);c.lineTo(680,711);c.lineTo(563,711);
    c.lineTo(555,660);c.lineTo(46,660);c.closePath();c.clip();
    c.drawImage(bg,0,0,W,H);c.restore();
    c.imageSmoothingEnabled=false;
    painter.draw(lake,dt,time);
    c.imageSmoothingEnabled=true;
    pumpActor(c,art[2],phase,time);
    c.imageSmoothingEnabled=false;
    crew(c,lucas,1159,508,painter.installing||(emerge>0&&emerge<1)?2:time%8>5?1:0,-2.32,time);
    crew(c,solis,1304,478,painter.briefing?2:time%10>8?0:1,2.35,time+2);
    if(lake.count[0]){
      // Keep the bucket and its stream behind the near edge of the barrel.
      c.drawImage(bg,761,427,59,40,761,427,59,40);
    }
    if(!dry&&extracted(lake)){
      const rate=production(lake);
      flowPhase+=dt*(1+Math.min(2,Math.log10(1+rate/1000)/4));
      intakeFlow(c,flowPhase,age,rate);
      if(lake.tick<lake.frenzyEnd){
        c.save();c.globalCompositeOperation='lighter';
        const p=flowPhase*4%1;
        c.globalAlpha=.62;
        c.drawImage(art[4],Math.floor(p*4)*313,939,313,313,681,282,82,82);
        c.restore();
      }
    }
    if(!extracted(lake)){
      c.translate(701,272+5*Math.sin(5*time));c.lineJoin='round';
      c.beginPath();c.moveTo(-19,-8);c.lineTo(0,10);c.lineTo(19,-8);
      for(const [w,color] of [[17,'#351809'],[12,'#e78811'],[8,'#ffd132'],[4,'#fff6a9']] as const){
        c.lineWidth=w;c.strokeStyle=color;c.stroke();c.translate(0,-1);
      }
    }
    c.restore();
  };
}
