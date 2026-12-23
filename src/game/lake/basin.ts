import {shoreline} from './tide';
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

type Point=[number,number];
function contour(points:Point[]){
  const path=new Path2D();
  path.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)path.lineTo(...points[i]);
  path.closePath();
  return path;
}

function stroke(c:Pen,path:Path2D,width:number,ink:string|CanvasPattern){
  c.strokeStyle=ink;c.lineWidth=width;c.stroke(path);
}

// Flecks of foam group around the incoming front, with quiet stretches of
// water between them. No moving dotted line around the perimeter.
function crests(c:Pen,rim:Point[],inner:Point[],t:number){
  const curl=new Path2D(),light=new Path2D(),glints=new Path2D();
  for(let i=1;i<rim.length;i++){
    const [x,y]=rim[i], [u,v]=inner[i];
    const tide=Math.sin(x*.047+y*.052+t*1.7)+.64*Math.sin(x*.127-y*.114-t*2);
    if(tide>-.4){
      curl.moveTo(...rim[i-1]);curl.lineTo(x,y);
      if(tide>.48){
        light.moveTo(...rim[i-1]);light.lineTo(x,y);
        glints.rect(Math.round(u),Math.round(v),2+((i*37)%6),1.8);
      }
    }else if(tide<-.85){
      glints.moveTo(...inner[i-1]);glints.lineTo(u,v);
    }
  }
  stroke(c,curl,4,'#62e7d6af');
  stroke(c,light,2,'#f7ffe1de');
  stroke(c,glints,1.35,'#aff7debd');
}

// Irregular contact around the pilings and tower. The masks reveal the
// structure from the top down, with the same swell as the adjoining water.
function contact(c:Pen,bed:HTMLImageElement,shape:Path2D,x:number,w:number,level:number,t:number){
  const rim:Point[]=[],inner:Point[]=[];
  for(let j=x;j<=x+w;j+=4){
    const h=level+2.6*Math.sin(j*.076+t*1.9)+1.5*Math.cos(j*.25-t*2.1);
    rim.push([j,h]);inner.push([j,h+7+2*Math.sin(j*.083-t*2)]);
  }
  const edge=contour([...rim,[x+w,0],[x,0]]);
  c.save();c.clip(shape);c.clip(edge);c.drawImage(bed,0,0);c.restore();
  c.save();c.clip(shape);
  stroke(c,edge,18,'#0329326b');stroke(c,edge,6,'#15b7ad75');
  crests(c,rim,inner,t);
  c.restore();
}

const supports=new Path2D('M1281 204L1552 198L1548 412L1522 414L1522 438L1498 445L1476 454L1468 480L1414 490L1410 515L1372 518L1369 490L1308 490L1316 456L1280 449Z');
// The tide travels across the water texture, not the cliffs. A short
// glint splits off each swell and fades before the next wave arrives.
function surface(c:Pen,water:HTMLImageElement,t:number,calm:boolean){
  const strength=calm ? .4 : 1;
  c.drawImage(water,0,0);
  // A second translucent pass would expose stripes through the last pool.
  if(c.globalAlpha===1)for(let j=0;j<62;j++){
    const y=131+j*13;
    const offset=Math.sin(y*.046+t*2.15)*5+2*Math.cos(y*.21-t*1.74);
    c.drawImage(water,0,y,1672,8,strength*offset,y,1672,8);
  }
  const dark=new Path2D(),shine=new Path2D(),foam=new Path2D();
  for(let j=0;j<126;j++){
    const u=(t*(.23+.034*(j%5))+j*.618)%1;
    const crest=Math.sin(Math.PI*u);
    const x=Math.round(j*719%1680+(u-.5)*92*strength);
    const y=Math.round(192+j*263%748+strength*(6*crest+u*16));
    const length=Math.round((6+j%24)*crest*crest);
    if(length<2)continue;
    dark.rect(x-3,y+2,length+7,3);
    shine.rect(x,y,length,2);shine.rect(x+length-2,y-2,length*.54,2);
    if(crest>.83){
      foam.rect(x+3,y,length*.56,2);
      foam.rect(x-9,y+3,5,2);
      if(j%4===1&&crest>.95)foam.rect(x+9,y-3,2,8);
    }
  }
  c.fillStyle='#00556362';c.fill(dark);
  c.fillStyle='#76f4e394';c.fill(shine);
  c.fillStyle='#f0ffedde';c.fill(foam);
}

// Pivot the existing bronze silhouette under its hinge. The interior of
// the arch clips the lip, so neither the roof nor the pilasters wobble.
const bronze=new Path2D('M1529 570H1537V582L1542 584V591L1546 593L1547 609L1554 622V629L1537 632V638H1529V632L1511 629V622L1519 608L1520 594L1525 591V584L1529 582Z');
function swingBell(c:Pen,bed:HTMLImageElement,angle:number){
  c.save();
  c.beginPath();c.rect(1509,570,45,73);c.clip();
  c.fillStyle='#211508';c.fill(bronze);
  c.translate(1533,570);c.rotate(angle);c.translate(-1533,-570);
  c.clip(bronze);
  c.drawImage(bed,1509,570,45,73,1509,570,45,73);
  c.restore();
}

let texture:CanvasPattern|null=null;
export function landscape(c:Pen,bed:HTMLImageElement,water:HTMLImageElement,plate:HTMLImageElement,d:number,t:number,calm=false,bellAngle=0){
  c.drawImage(bed,0,0);
  if(d>=10)return;
  const {rim,inner}=shoreline(d,t);
  const path=contour(rim);
  // Keep a visible shallow pool beneath working strainers until shutdown.
  const film=clamp((10-d)*140)**.25;
  c.save();
  c.lineCap='round';c.lineJoin='round';
  c.globalAlpha=film;
  // Moist rock above the surface, then a dark contact shadow below it.
  stroke(c,path,28,'#33263749');
  stroke(c,path,12,'#1b2a2c68');
  c.clip(path);
  c.globalAlpha=film;
  surface(c,water,t,calm);
  c.fillStyle='rgba(111,78,26,'+clamp((d-6)*.081)+')';c.fillRect(0,0,1672,941);

  // Show the real rock texture through shallow water, not a flat border.
  texture??=c.createPattern(bed,'no-repeat');
  if(texture){
    c.globalAlpha=film*.14;stroke(c,path,58,texture);
    c.globalAlpha=film*.22;stroke(c,path,30,texture);
  }
  c.globalAlpha=film;
  stroke(c,path,42,'#24c9b226');
  stroke(c,path,24,'#2ae5ca42');
  stroke(c,path,12,'#0c4b5075');
  crests(c,rim,inner,t);

  c.globalAlpha=1;
  c.save();c.clip(dock);c.drawImage(bed,0,0);c.restore();
  contact(c,bed,supports,1276,288,247+28*d,t);
  const roof=clamp((d-4.85)/2.85);
  if(roof)contact(c,bed,bell,1428,248,418+roof*417,t);
  if(!calm&&bellAngle)swingBell(c,bed,bellAngle);
  if(d<8.64){
    const rise=(calm?2:8)*Math.sin(t*2.6);
    c.save();c.translate(1380,784+rise);c.rotate(calm?0:.14*Math.cos(t*2.6));
    c.translate(-1418,-784);
    c.clip(buoy);c.drawImage(plate,0,0);c.restore();
    for(const shift of [0,.5]){
      const p=(t*.68+shift)%1;
      c.globalAlpha=film*(1-p);
      c.beginPath();c.ellipse(1380,784+rise,24+27*p,8+10*p,0,0,turn);
      c.strokeStyle='#ceffef';c.lineWidth=2;c.stroke();
    }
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
