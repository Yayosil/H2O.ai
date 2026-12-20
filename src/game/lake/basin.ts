import {Lake} from './economy';
import {drawdown} from './hydraulics';

type Pen=CanvasRenderingContext2D;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const turn=2*Math.PI;

// Same transform for hull, pipes, passengers and HTML hit boxes. The small
// wave motion of the hull is deliberately NOT part of the click target.
export function mooring(s:Lake){
  const d=drawdown(s);
  return {x:82,y:23+d*9,scale:.86,d};
}

const outline=new Path2D(
  'M134 561 L132 477 L139 436 L151 406 L161 395 L158 360 L150 351 L154 307 L176 293 '+
  'L287 293 L317 288 L382 293 L459 276 L497 272 L497 291 L992 291 '+
  'Q1039 254 1088 291 L1220 296 L1303 307 L1378 326 L1452 354 L1515 394 '+
  'L1531 400 L1547 403 L1547 425 L1521 445 L1422 571 L1378 603 L1310 619 '+
  'L1256 628 L1242 640 L1192 643 L1169 635 L998 646 L988 660 L954 665 '+
  'L934 650 L647 650 L649 669 L650 695 L628 703 L606 696 L607 650 '+
  'L303 647 L284 663 L249 663 L226 647 L193 642 L167 620 Z');
const bell=new Path2D('M1444 735L1463 680L1466 550L1447 537L1544 462L1544 441L1535 441L1535 432L1544 432L1544 418L1554 418L1554 432L1564 432L1564 441L1554 441L1554 464L1649 537L1630 552L1630 690L1651 690L1672 717L1672 824L1430 824Z');
const dock=new Path2D('M1267 0H1672V227L1580 202L1555 226L1400 249L1271 208L1271 175L1291 170L1291 117L1326 78L1460 78L1495 0Z');
const buoy=new Path2D('M1394 777L1404 755L1408 740L1427 733L1440 763L1441 781L1433 791L1407 791L1394 784Z');

function shorePath(d:number){
  const slope=clamp(d/9),shoal=clamp(d-9);
  const x=3+118*slope+69*shoal;
  const y=139+181*slope+276*shoal;
  const end=1740-clamp((d-6.2)/3.6)*430;
  const low=1036-144*slope-22*shoal;
  const path=new Path2D();
  path.moveTo(x,low-140);
  const gauge=248+slope*426+shoal*63;
  path.bezierCurveTo(x-10,low-170,x-6,gauge+45,140+shoal*95,gauge);
  path.bezierCurveTo(302,gauge-65-slope*168,556,y-12,1130,y);
  path.bezierCurveTo(end-78,y+7,end+12,y+74,end,y+157);
  path.quadraticCurveTo(end+35,low-68,end-121,low-34);
  path.bezierCurveTo(1070,low+12,680,low-8,469,low+6);
  path.quadraticCurveTo(x-30,low+31,x,low-140);
  path.closePath();
  return path;
}
function edge(c:Pen,path:Path2D,t:number){
  c.strokeStyle='#12483a88';c.lineWidth=10;c.stroke(path);
  c.strokeStyle='#a4f8de';c.lineWidth=3;c.stroke(path);
  c.setLineDash([7,14,2,26,14,8]);c.lineDashOffset=t*12;
  c.strokeStyle='#fffbdd';c.lineWidth=5;c.stroke(path);
  c.setLineDash([]);
}
export function landscape(c:Pen,bed:HTMLImageElement,water:HTMLImageElement,plate:HTMLImageElement,d:number,t:number){
  c.drawImage(bed,0,0);
  if(d>=10)return;
  const path=shorePath(d);
  // A shallow film over the mud recedes at the end, not a hard cut
  // from a full-colour pool to cracked earth on the last millilitre.
  const film=clamp((10-d)*7);
  c.save();
  c.clip(path);
  c.globalAlpha=.2+.8*film;
  c.drawImage(water,0,0);
  // A few travelling bands of reflected light, not a full-screen displacement.
  for(let j=0;j<34;j++){
    const y=165+(j*131)%772;
    c.drawImage(water,0,y,1672,5,Math.sin(y*.6+t*2)*3,y,1672,5);
  }
  c.fillStyle='rgba(111,78,26,'+clamp((d-6)*.081)+')';c.fillRect(0,0,1672,941);
  edge(c,path,t);
  c.globalAlpha=1;
  c.save();
  c.clip(dock);c.drawImage(bed,0,0);c.restore();
  // The stilts become visible from the planks down, not as a floating pier.
  const line=Math.min(508,247+27*d+2*Math.sin(2*t));
  c.save();c.beginPath();c.rect(1256,0,416,line);c.clip();
  c.clip(new Path2D('M1279 191L1557 178V484L1440 507L1278 449Z'));
  c.drawImage(bed,0,0);c.restore();
  if(line<481){
    c.fillStyle='#7feadaaa';c.fillRect(1277,line-4,281,6);
    c.fillStyle='#f2ffcd99';c.fillRect(1290,line,45,2);c.fillRect(1420,line,67,2);
    for(let j=0;j<16;j++)c.fillRect(1280+17*j,line+4*Math.sin(j*73+t),8,2);
  }
  const roof=clamp((d-4.85)/2.85);
  if(roof){
    const bottom=418+roof*406+2*Math.sin(t*2);
    c.save();c.clip(bell);
    c.drawImage(bed,1420,410,252,bottom-410,1420,410,252,bottom-410);
    if(roof<1){c.fillStyle='#ccfffb';c.fillRect(1430,bottom-2,242,3)}
    c.restore();
  }
  if(d<8.64){
    c.save();c.translate(-38,2*Math.sin(t*2));
    c.clip(buoy);c.drawImage(plate,0,0);c.restore();
    c.beginPath();c.ellipse(1380,784,29+6*Math.sin(t*3),10,0,0,turn);
    c.strokeStyle='#ceffefaa';c.lineWidth=2;c.stroke();
  }
  c.restore();
}
export function vessel(c:Pen,plate:HTMLImageElement,dry:boolean){
  c.save();
  c.fillStyle=dry?'#3d201398':'#03202e83';
  c.translate(7,dry?12:22);
  c.fill(outline);
  c.restore();
  c.save();c.clip(outline);c.drawImage(plate,0,0);c.restore();
}
