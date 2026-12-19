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
  if(half&&side&&atlas==='hero-motion'){
    ctx.clearRect(0,95,180,35);
    ctx.drawImage(image,col*180+60,245,60,26,90-legWidth/2,95,legWidth,26);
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
    ctx.transform(1,0,lean/85,1+lift/85,0,0);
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
