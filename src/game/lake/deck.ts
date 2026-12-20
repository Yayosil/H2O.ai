import plate from './cubierta.png';
import {depth,extracted,HZ,Lake,production,remaining} from './economy';

export const W=1672,H=941;
const sources=[plate,...['hero-pet','npc-lucas-poses','npc-inspectora-poses','river-mud','rock-dry']
  .map(id=>'/art/reboot/'+id+'.png')];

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

// Production side pose, frame (2,2). Transform the sleeve from its seam;
// hand and grip use the same transform, both feet stay on deck.
function operator(c:Pen,img:HTMLImageElement,k:number,t:number){
  const breath=Math.sin(t*2.7)*.8;
  const pivotX=722,pivotY=323;
  const angle=-.40+.81*k;
  const lean=.24*k;
  const scale=1.89;
  oval(c,583,489,40,10,'#50240695');
  c.save();
  c.translate(581,489);
  c.transform(scale,0,-lean*scale,scale-.10*k+breath/85,0,0);
  c.translate(-90,-117);
  const joint=c.getTransform().translate(102,74).rotate(angle*180/Math.PI).translate(-102,-74);
  const wrist=joint.transformPoint({x:120,y:74});
  c.restore();

  // Bent brass handle. Draw the grip underneath the hand, not over it.
  c.save();
  const end=c.getTransform().inverse().transformPoint(wrist);
  c.lineCap='round';
  c.beginPath();c.moveTo(pivotX,pivotY);
  c.bezierCurveTo(687,299,704+12*k,381+24*k,end.x,end.y);
  for(const [width,color] of [[18,'#341910'],[14,'#9a4517'],[9,'#d57529'],[3,'#ffd67a']] as const){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();c.translate(-.5,-1);
  }
  c.restore();
  oval(c,pivotX,pivotY,10,10,'#522107');oval(c,pivotX,pivotY,7,7,'#df8a38');
  oval(c,pivotX-2,pivotY-2,3,3,'#fff5b0');
  c.save();
  c.translate(581,489);
  c.transform(scale,0,-lean*scale,scale-.10*k+breath/85,0,0);
  c.translate(-90,-117);
  c.drawImage(img,360,300,180,67,0,0,180,67);
  c.drawImage(img,360,367,104,16,0,67,104,16);
  c.drawImage(img,360,383,180,67,0,83,180,67);
  c.setTransform(joint);
  c.drawImage(img,462,367,27,16,102,67,27,16);
  c.restore();
}

function intakeFlow(c:Pen,t:number,age:number,rate:number){
  if(age>.64&&!rate)return;
  const pulse=Math.max(0,1-age/.64);
  const speed=1+Math.min(2,Math.log10(1+rate/1000)/4);
  for(let i=0;i<6;i++){
    const f=(t*speed+i*.17)%1;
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
  const [bg,hero,lucas,solis,mud,rock]=assets;
  let time=0,stroke=-1,level=-1,emerge=0,kick=0,grip=0;
  c.imageSmoothingQuality='low';
  return (lake:Lake,dt:number)=>{
    const dry=!remaining(lake);
    const d=depth(lake);
    if(level===-1&&d)emerge=1;
    level=d;
    if(d)emerge=Math.min(1,emerge+dt*.72);
    if(!dry)time+=dt;
    const age=lake.lastClick<0?100:(lake.tick-lake.lastClick)/HZ;
    if(lake.lastClick!==stroke){
      stroke=lake.lastClick;kick=1;
    }
    // Low-pass impulse: frequent presses sustain pressure rather than
    // snapping the arm back to rest every time an input arrives.
    grip+=(kick-grip)*(1-Math.exp(-dt*24));
    kick=Math.max(0,kick-dt*3.7);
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
    operator(c,hero,Math.min(1,grip*1.5),time);
    crew(c,lucas,1159,508,emerge>0&&emerge<1?2:time%8>5?1:0,-2.32,time);
    crew(c,solis,1304,478,time%10>8?0:1,2.35,time+2);
    if(!dry&&extracted(lake))intakeFlow(c,time,age,production(lake));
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
