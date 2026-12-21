import {DROP_WINDOW,dropReady,HZ,Lake,purging,remaining} from './economy';

export const port={x:920,y:449};
type Pen=CanvasRenderingContext2D;
// Keep the fitting on the glass even at low tide. The burst starts at
// the lip and the glints follow the discharge to the right, never inland
// from a dry lake. Only the simulation decides whether a reward exists.
export function relief(c:Pen,img:HTMLImageElement,s:Lake,t:number,still:boolean){
  const d=s.drop;
  if(!d)return;
  const active=purging(s),ready=dropReady(s);
  c.save();
  c.translate(port.x,port.y);
  c.imageSmoothingEnabled=true;
  c.drawImage(img,155,782,322,340,-28,-55,56,59);
  if(!remaining(s)){c.restore();return}
  if(ready){
    const age=s.tick-d.due;
    const grow=still?1:Math.min(1,(age+4)/9,(DROP_WINDOW-age+5)/9);
    const bob=still?0:3*Math.sin(t*4);
    c.translate(0,-43+bob);
    c.scale(grow,grow);
    const second=still?0:Math.pow(Math.max(0,Math.cos(t*3)),3);
    c.drawImage(img,102,40,440,520,-45,-105,90,107);
    if(second){
      c.globalAlpha=second;
      c.drawImage(img,707,40,440,520,-45,-105,90,107);
    }
  }else if(active){
    const age=(s.tick-d.hit!)/HZ;
    const progress=still ? .65:Math.min(1,age/.25);
    const pulse=still?0:Math.sin(t*11);
    // Fix the waterline to the open mouth as the crown rises and falls.
    const h=progress*(70+5*pulse);
    c.fillStyle='#2fe6e2';c.beginPath();c.ellipse(0,-43,13,4,0,0,Math.PI*2);c.fill();
    c.drawImage(img,653,740,550,394,-51,-42-.9*h,102,h);
    c.fillStyle='#47fcf975';
    c.fillRect(-50,3,83,14);
    c.fillStyle='#fcffdb';
    for(let j=0;j<3;j++){
      const x=(j*26+(still?0:age*170))%78-49;
      c.fillRect(x,8+pulse*2,8,4);
    }
  }
  c.restore();
}
