import {Lake,extracted,remaining,PRIME_TICKS} from './economy';
import {circuit,lowerBank,upperBank} from './hydraulics';
import {stations} from './fleetMotion';

type Pen=CanvasRenderingContext2D;
type Point=[number,number];

function coupling(c:Pen,x:number,y:number,vertical=false){
  c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI/2);
  for(const [dx,w,h,col] of [[0,10,20,'#28151a'],[0,7,17,'#9a4514'],[-1,3,16,'#eb932f'],[-1,3,6,'#fff2a5']] as const){
    c.fillStyle=col;c.fillRect(dx-w/2,-h/2,w,h);
  }
  c.restore();
}

// All paths are ordered from suction to discharge. The moving glints follow
// that same path (including reversed runs to the right of a junction).
function tube(c:Pen,points:Point[],clock:number,on:boolean,width=14){
  const line=new Path2D();
  line.moveTo(...points[0]);
  for(let i=1;i<points.length-1;i++){
    const [x,y]=points[i],[u,v]=points[i+1];
    line.arcTo(x,y,u,v,9);
  }
  line.lineTo(...points[points.length-1]);
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const [w,col] of [[width+3,'#2d1a16'],[width,'#964012'],[width-3,'#f7ab42'],[width-5,'#10343f'],[width-7,on?'#0996a9':'#51524a']] as const){
    c.lineWidth=w;c.strokeStyle=col;c.stroke(line);
  }
  if(on){
    c.lineWidth=3;c.strokeStyle='#a1ffff';c.setLineDash([9,29,2,12]);
    c.lineDashOffset=-clock*96;c.stroke(line);
  }
  c.restore();
}
export function strainer(c:Pen,x:number,y:number,t:number,active:boolean){
  c.save();c.translate(x,y);
  c.fillStyle='#271e19';c.fillRect(-9,-13,18,15);
  c.fillStyle='#d5b782';c.fillRect(-10,-13,20,3);
  for(let a=-7;a<=7;a+=5)c.fillRect(a,-10,2,10);
  if(active){
    c.beginPath();c.ellipse(0,1,17+5*Math.sin(t*6),5,0,0,2*Math.PI);
    c.strokeStyle='#9df7fa';c.lineWidth=2;c.stroke();
  }
  c.restore();
}

// Discharge fitting on each body, and where it meets the copper manifold.
// Both rails are built from installed taps only. Empty positions need no hose.
function outlet(i:number,t:number):Point{
  const {x,y}=stations[i];
  switch(i){
    case 0:return [x+31,y+65];
    case 1:return [x+88,y+15];
    case 5:return [x+31+33*Math.sin(t*1.3),y+18+6*Math.sin(t*3.3)];
    case 6:return [x-74,y+11];
    case 8:return [x+51,y+25];
    case 9:return [x-63,y+31];
    case 10:return [x+35,y+44];
    default:return [x+69,222];
  }
}
export function plumbing(c:Pen,s:Lake,t:number,bucket:number,age:number,focus:number,d:number,valves:HTMLImageElement){
  const {rates,total}=circuit(s);
  const dry=!remaining(s),active=!dry&&(total>0||age<.65);
  // Existing hardware stays bolted in place even in the final dry frame.
  const installed=(i:number)=>i===10?s.tick>=PRIME_TICKS:!!s.count[i];
  const clock=t*(1+Math.min(2,Math.log10(1+total/1000)/5));
  const bucketOpen=bucket>=.59&&bucket<.98;
  const running=(i:number)=>!!rates[i]&&(i!==0||bucketOpen);
  const rackX=1006;
  // Hold the upper platforms above the falling water, supported by
  // the far gunwale. Both manifolds cross on top of these braces.
  for(const i of upperBank.filter(installed)){
    if(i===5)continue;
    for(const dx of [-83,83]){
      const x=stations[i].x+dx;
      c.fillStyle='#362117';c.fillRect(x-10,245,20,60);
      c.fillStyle='#a05828';c.fillRect(x-7,245,14,57);
      c.fillStyle='#f6b154';c.fillRect(x-6,245,3,57);
      c.fillStyle='#47271a';c.fillRect(x-3,294,7,6);
    }
  }
  for(const bank of [upperBank,lowerBank]){
    const rear=bank===upperBank,rail=rear?280:585;
    const nodes=bank.filter(installed);
    if(!nodes.length)continue;
    const tap=(i:number)=>i===5?816:i===10?925:outlet(i,t)[0];
    for(const sign of [-1,1]){
      const branch=nodes.filter(i=>sign*(tap(i)-rackX)>0)
        .sort((a,b)=>sign*(tap(b)-tap(a)));
      let lit=false;
      branch.forEach((i,j)=>{
        lit=lit||running(i);
        const x=tap(i),next=j+1<branch.length?tap(branch[j+1]):rackX;
        tube(c,[[x,rail],[next,rail]],clock,lit);
        const span=next-x;
        for(let k=1;k<Math.abs(span)/109;k++)coupling(c,x+Math.sign(span)*k*109,rail);
      });
    }
    for(const i of nodes){
      const [x,start]=outlet(i,dry?0:t),u=tap(i);
      const y=start+(i===5&&dry?(s.count[3]?30:160):0);
      const path:Point[]=i===5?[[x,y],[u,y+11],[u,rail]]:
        i===10?[[x,y],[u,y],[u,rail]]:
        i===0?[[x,y],[x+26,y],[x+26,rail],[u,rail]]:[[x,y],[u,rail]];
      tube(c,path,clock,running(i),i===focus?18:13);
      coupling(c,u,rail,true);
      if(i===0)coupling(c,x+26,y-60,true);
      if(i===5){
        const tip=723+33*Math.sin(dry?0:t*1.3);
        tube(c,[[tip,y+6],[593,y+19],[593,263]],clock,running(i),11);
        coupling(c,593,263,true);
      }
    }
    const y=rear?401:451;
    tube(c,[[rackX,rail],[rackX,y],[1040,y]],clock,nodes.some(running));
    coupling(c,rackX,rail,true);coupling(c,rackX,rear?340:517,true);
    coupling(c,1023,y);
  }
  // Rear pumps and the drone ride on brackets above the water. Feed them
  // from the long submerged strainer, never from the exposed cliff face.
  const rear=upperBank.filter(installed);
  if(rear.length){
    const ports=rear.map(i=>i===5?593:stations[i].x-74);
    const right=Math.max(...ports);
    tube(c,[[379,689],[379,643],[169,643],[169,325],[198,263],[right,263]],clock,!dry,12);
    strainer(c,379,689,t,!dry);
    for(const x of ports){
      tube(c,[[x,263],[x,220]],clock,!dry,12);coupling(c,x,263,true);
    }
  }
  // The intake on the hand pump passes in front of the lower trunk.
  if(lowerBank.some(i=>installed(i)&&i<=1)){
    c.fillStyle='#2c1c13';c.fillRect(607,569,39,30);
    c.fillStyle='#ad571e';c.fillRect(610,570,33,27);
    c.fillStyle='#f4be61';c.fillRect(613,571,8,25);
  }
  if(d>=2){
    for(const x of [481,777,1113]){
      c.save();c.translate(x,604);
      c.fillStyle='#3d2214';c.fillRect(-14,-48,28,85);
      c.fillStyle='#ba5c19';c.fillRect(-12,-46,24,80);
      c.fillStyle='#f5ab3c';c.fillRect(-10,-45,4,79);
      for(let y=-38;y<=29;y+=22){c.fillStyle='#502911';c.fillRect(-4,y,9,8);c.fillStyle='#ffdd84';c.fillRect(-3,y,7,4)}
      c.restore();
    }
  }
  // A station owns one diverter. Attach it to the outlet, not its animated
  // rotor or crew. A spring compresses on the actual manual stroke only.
  s.valves?.forEach((mode,i)=>{
    if(!mode)return;
    const upper=upperBank.some(slot=>slot===i);
    const x=i===5?816:outlet(i,t)[0]+(i===0?26:0);
    const y=upper?288:617;
    const travel=dry?0:Math.sin(Math.min(1,age/.36)*Math.PI);
    const h=mode==='stroke'?42-12*travel:42;
    c.drawImage(valves,mode==='stroke'?512:0,0,512,512,x-21,y+15-h,42,h);
    if(mode==='flow'&&running(i)){
      c.fillStyle='#c0ffff';
      c.fillRect(x+10,y+1+8*(t*2%1),2.6,3.5);
    }
  });
  if(extracted(s)){
    // Inverse projection keeps the dock coupling fixed as the hull rocks.
    const dock=c.getTransform().inverse().transformPoint({x:1293,y:194});
    const elbow=dock.x-23;
    tube(c,[[1096,392],[1096,303],[1318,303],[1318,268],[elbow,268],[elbow,dock.y],[dock.x,dock.y]],clock,active,17);
    for(const x of [1142,1224,1298])coupling(c,x,303);
    coupling(c,elbow,dock.y+23,true);
  }
}
