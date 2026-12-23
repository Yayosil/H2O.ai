import {fleet,remaining,type Lake} from './economy';
import {walkway} from './platform';

const reactor=fleet.findIndex(item=>item.id==='reactor');
export const hasFactory=(s:Lake)=>s.count[reactor]>0;

// The top module moves as one rigid piece. The risers end on the two
// existing manifolds; they are not a third water intake or a new station.
export const plant={x:857,y:-57,w:430,h:140} as const;
const seats=[872,1267];
const risers=[[1044,263],[1068,280]] as const;
const liftTime=1.55;
const smooth=(v:number)=>{
  const x=Math.min(1,Math.max(0,v));
  return x*x*(3-2*x);
};

export class FactoryMotion {
  private installed?:boolean;
  private elapsed=liftTime;
  private phase=0;
  update(s:Lake,dt:number,reduced:boolean,trackReady=true){
    const has=hasFactory(s);
    // A restored reactor is already bolted down. Only a paid transition
    // observed during play raises the assembly, never an upgrade or reload.
    if(has&&this.installed===false)this.elapsed=0;
    this.installed=has;
    if(!has)return null;
    const wet=!!remaining(s);
    if(reduced||!wet)this.elapsed=liftTime;
    if(wet&&trackReady){
      const t=this.elapsed+dt;
      this.elapsed=Math.min(t,liftTime);
      // Keep the fraction of a frame left after the last clamp seats.
      this.phase=(this.phase+(reduced?1.6:3.2)*Math.max(0,t-liftTime))%(Math.PI*2);
    }
    const bottom=plant.y+plant.h+146*(1-smooth(this.elapsed/liftTime))+148*(1-smooth(this.elapsed/.83));
    // Uncover the legs and attach the pipe feet only once the module
    // has cleared the catwalk. Keep the feet fixed as the top rises.
    const extension=smooth((walkway.y-bottom)/(walkway.y-plant.y-plant.h));
    return {bottom,extension,phase:this.phase,running:wet&&trackReady&&this.elapsed===liftTime};
  }
}

type Pen=CanvasRenderingContext2D;
type Pose=NonNullable<ReturnType<FactoryMotion['update']>>;

export function drawFactory(c:Pen,img:HTMLImageElement,pose:Pose){
  const {x,y,w,h}=plant;
  const {bottom,extension,phase,running}=pose;
  if(bottom-h>=walkway.y)return;
  c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  // Emerge from behind the rear catwalk, not through the engine or the
  // deck. Use a separate clip for the pipe feet crossing the front rail.
  if(bottom<walkway.y){
    c.save();
    const edge=walkway.y+(280-walkway.y)*extension;
    c.beginPath();c.rect(x-10,bottom-12,w+20,edge-bottom+12);c.clip();
    for(const sx of seats)c.drawImage(img,88,576,258,416,sx-24,bottom-12,48,228-bottom);
    for(const [cx,base] of risers){
      c.drawImage(img,895,579,127,406,cx-10,bottom-11,20,base+12-bottom);
      if(running){
        // The sight glasses show opposite sides of the cooling loop.
        const f=phase/(2*Math.PI);
        c.fillStyle='#dbffff';
        for(let i=0;i<3;i++){
          const u=(f+i/3)%1;
          c.fillRect(cx-3,bottom+47+88*(base===263?1-u:u),3,5);
        }
      }
    }
    c.drawImage(img,1134,620,284,361,1034,bottom+22,42,53);
    c.restore();
  }
  if(bottom>walkway.y){
    c.beginPath();c.rect(x,y,w,walkway.y-y);c.clip();
  }
  c.drawImage(img,22,23,1492,502,x,bottom-h,w,h);
  for(const hub of [227,420]){
    c.save();
    c.translate(x+(hub-22)*w/1492,bottom-h+(326-23)*h/502);
    c.fillStyle='#0a1b22';
    c.beginPath();c.arc(0,0,18.5,0,2*Math.PI);c.fill();
    c.rotate(phase+(hub===227?0:.52));
    c.drawImage(img,426,593,367,354,-17.9,-17.6,36,34.8);
    c.restore();
  }
  c.restore();
}
