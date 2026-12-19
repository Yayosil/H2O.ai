import type {HeroPose} from '../heroVisual';

// One gait = 47 world units. The two planted feet are half a cycle apart.
// A half-stride uses the same contact drawing, not a translucent cross-fade.
const columns=[1,1,2,3,3,3,0,1] as const;
const liftPixels=[0,1,2,1,0,1,2,1] as const;
const swayPixels=[0.6,1.6,2,0.8,-0.6,-1.6,-2,-0.8] as const;

export function gaitFrame(time:number){
  const phase=Math.floor(time*16)%8;
  return {phase,col:columns[phase]};
}

export function crossesFootfall(previous:number,current:number){
  return Math.floor(current*4)>Math.floor(previous*4);
}

export function gripLift(pose:HeroPose){
  return pose.phase!==undefined&&pose.phase%2?1:pose.col%2?2:0;
}

export function composeStride(ctx:CanvasRenderingContext2D, image:HTMLImageElement, pose:HeroPose, legs?:HTMLImageElement|null){
  const {atlas,row,col,phase}=pose;
  const cart=atlas==='hero-carry-cart',bucket=atlas==='hero-carry-bucket';
  const side=row===1;
  const half=phase!==undefined&&phase%2===1;
  const legWidth=half?(phase===1||phase===5?38:46):60;
  const source=cart?(row===2?1:0):col;
  ctx.drawImage(image,source*180,row*150,180,150,0,0,180,150);
  if(atlas.startsWith('hero-water-')&&phase!==undefined&&legs){
    // Carrying water by hand used to alternate an idle pose with the same leg.
    const view=atlas.endsWith('side')?1:atlas.endsWith('back')?2:0;
    const width=view===1?legWidth:60;
    ctx.clearRect(56,95,68,29);
    ctx.drawImage(legs,columns[phase]*180+60,view*150+95,60,26,90-width/2,95,width,26);
    return;
  }
  if(side&&(cart||bucket)){
    if(!legs)return;
    const lift=cart?0:gripLift(pose);
    ctx.clearRect(0,0,180,150);
    // Both feet come from the walking sheet; never copy its swinging hand.
    const width=legWidth;
    ctx.drawImage(legs,col*180+60,245,60,26,90-width/2,95-lift,width,26+lift);
    ctx.drawImage(legs,3*180+81,239,17,6,81,89-lift,17,6);
    if(bucket){
      ctx.drawImage(image,180,150,180,90,0,-lift,180,90);
      ctx.drawImage(image,274,240,25,21,94,90-lift,25,21);
    }else{
      ctx.drawImage(image,0,150,180,90,0,0,180,90);
      ctx.drawImage(image,99,240,64,33,99,90,64,33);
    }
    return;
  }
  if(cart&&legs){
    if(row===2){
      ctx.clearRect(75,94,26,29);
      ctx.drawImage(legs,col*180+75,394,26,29,75,94,26,29);
    }else{
      // Feet move behind the wheel, not on top of it.
      ctx.save();ctx.globalCompositeOperation='destination-over';
      ctx.drawImage(legs,col*180+69,92,42,28,69,92,42,28);
      ctx.restore();
    }
  }else if((bucket||atlas==='hero-carry-double')&&!side&&col===3){
    // Both original contacts show the same boot. Reverse only the legs.
    ctx.clearRect(78,93,25,26);
    ctx.save();ctx.translate(181,0);ctx.scale(-1,1);
    ctx.drawImage(image,258,row*150+93,25,26,78,93,25,26);
    ctx.restore();
  }
  if(atlas==='hero-motion'&&phase!==undefined){
    if(half&&side){
      ctx.clearRect(0,68,180,56);
      passingPose(ctx,image,col*180,150,180,68,94,124,phase%4===3);
    }else if(!side){
      // The rear sheet repeats the same leading boot; front column 0 is
      // standing still, never a crossing step. Alternate just the trouser legs.
      const passing=phase===2||phase===6;
      const flip=phase===6||(row===2&&col===3);
      const height=half?22:23;
      ctx.clearRect(70,94,40,30);
      ctx.save();
      if(flip){ctx.translate(180,0);ctx.scale(-1,1)}
      ctx.drawImage(image,(passing?2:col)*180+70,row*150+94,40,23,70,94,40,height);
      ctx.restore();
    }
  }
}

// Sample the periodic curve at the current distance, not at the last cel.
// This affects only the transform: the cache still has eight sharp silhouettes.
function sample(values:readonly number[],pose:HeroPose){
  const i=pose.phase!,t=pose.between??0;
  const a=values[(i+7)%8],b=values[i],c=values[(i+1)%8],d=values[(i+2)%8];
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}
export function strideLift(pose:HeroPose){
  if(pose.phase===undefined)return 0;
  return sample(liftPixels,pose);
}

// Use native-pixel offsets around the planted feet. Never interpolate alpha
// between two silhouettes: that would show two handles and two pairs of hands.
export function applyMotion(ctx:CanvasRenderingContext2D,pose:HeroPose){
  if(pose.phase!==undefined){
    const lift=strideLift(pose);
    const lean=sample(swayPixels,pose);
    const side=pose.row===1||pose.atlas.endsWith('side');
    // Weight passes over the planted foot. In profile lean slightly into
    // the direction of travel rather than rocking backwards on every step.
    const shear=side?-.019+lean*.004:lean*.014;
    const weight=pose.atlas==='hero-carry-cart' ? .28 : 1;
    ctx.transform(1,0,shear*weight,1+lift*weight/85,0,0);
  }
  if(pose.actionTime===undefined)return;
  const t=pose.actionTime;
  if(pose.kind==='tool'){
    const load=Math.sin(Math.PI*Math.min(1,t/.46));
    const impact=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.46)/.38)));
    ctx.scale(1,1+.035*load-.055*impact);
    if(pose.atlas.endsWith('side')||pose.atlas==='hero-advanced')
      ctx.transform(1,0,.055*load-.07*impact,1,0,0);
  }else{
    const bend=Math.sin(Math.PI*t);
    ctx.scale(1,1+(pose.col===0 ? .09 : .025)*(1-bend));
    if(pose.atlas.endsWith('side'))ctx.transform(1,0,-.045*bend,1,0,0);
  }
}

// Pull the swinging wrist and ankle back towards the body on passing poses.
// Vary the horizontal reach down the limbs instead of shrinking a whole leg
// (boots kept wide; hip stays joined). Generated once per phase, never blended.
function passingPose(ctx:CanvasRenderingContext2D,img:HTMLImageElement,
  sx:number,sy:number,w:number,shoulder:number,hip:number,sole:number,late:boolean){
  ctx.imageSmoothingEnabled=false;
  for(let y=shoulder;y<sole;y++){
    const arm=Math.sin(Math.PI*Math.min(1,(y-shoulder)/(hip-shoulder)));
    const shin=Math.min(1,Math.max(0,(y-hip+3)/(sole-hip-7)));
    const reach=1-.14*arm-(late ? .32 : .4)*shin;
    const inset=Math.round(w*(1-reach)*.5);
    ctx.drawImage(img,sx,sy+y,w,1,inset+(late?1:-1)*Math.round(shin),y,w-inset*2,1);
  }
}

const pacoFrames=new WeakMap<HTMLImageElement,HTMLCanvasElement[]>();
export function pacoStride(img:HTMLImageElement,phase:number){
  let cells=pacoFrames.get(img);
  if(!cells){cells=[];pacoFrames.set(img,cells)}
  if(cells[phase])return cells[phase];
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d')!;
  const col=[0,0,1,2,2,2,3,0][phase];
  if(phase%2){
    ctx.drawImage(img,col*96,0,96,43,0,0,96,43);
    passingPose(ctx,img,col*96,0,96,43,68,96,phase%4===3);
  }else ctx.drawImage(img,col*96,0,96,96,0,0,96,96);
  cells[phase]=c;return c;
}

export function pacoMotion(cycles:number){
  const angle=cycles*Math.PI*2;
  return {phase:Math.floor(cycles*8+.5)%8,
    lift:1-Math.cos(2*angle),lean:.014*Math.sin(angle-.4)};
}
