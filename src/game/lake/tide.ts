// All distances are in the same 1672 x 941 projection as the artwork.
// Work from elapsed seconds, not frame number. The last shoal grounds the boat.
const unit=(x:number)=>Math.max(0,Math.min(1,x));
export function swell(depth:number,t:number,reduced=false){
  const a=unit(10-depth);
  if(!a)return {x:0,y:0,roll:0};
  const lift=a*a*(3-2*a);
  if(reduced)return {x:0,y:lift*2.6*Math.sin(1.45*t),roll:0};
  return {
    x:lift*1.6*Math.sin(.84*t),
    y:lift*(6.9*Math.sin(1.91*t)+1.48*Math.sin(3.14*t)),
    roll:lift*(.0072*Math.sin(1.5*t)+.0014*Math.sin(2.33*t)),
  };
}

type Point=[number,number];
// Traverse the water clockwise. All the smaller beaches are the same
// contour, not separate masks that can slide over each other as it ebbs.
export function shoreline(d:number,t:number){
  const slope=unit(d/9),shoal=unit(d-9);
  const x=-24+148*slope+65*shoal,y=139+181*slope+276*shoal;
  const end=1740-unit((d-6.2)/3.6)*430;
  const low=1036-144*slope-22*shoal;
  const gauge=248+slope*426+shoal*63;
  const start:Point=[x,low-140];
  const points:Point[]=[];
  let [a,b]=start;
  function section(n:number,u:number,v:number,w:number,z:number,r:number,s:number){
    for(let i=0;i<n;i++){
      const k=i/n,h=1-k,m=h*h*h,o=3*k*h*h,p=3*h*k*k,q=k*k*k;
      points.push([a*m+u*o+w*p+r*q,b*m+v*o+z*p+s*q]);
    }
    a=r;b=s;
  }
  section(106,x-10,low-170,x-6,gauge+45,140+shoal*95,gauge);
  section(166,302,gauge-65-slope*168,556,y-12,1130,y);
  section(96,end-78,y+7,end+12,y+74,end,y+157);
  section(106,end+18,(y+157+low-68)/2,end+35,low-68,end-121,low-34);
  section(176,1070,low+12,680,low-8,469,low+6);
  section(80,x+48,low+23,x-30,low-28,...start);

  // The irregularities of the bank stay fixed. Only the wash breathes.
  // The inner ribbon varies in width instead of following a dotted outline.
  const rim:Point[]=[],inner:Point[]=[];
  for(let i=0;i<points.length;i++){
    const [px,py]=points[i];
    const [ax,ay]=points[(i+points.length-1)%points.length], [bx,by]=points[(i+1)%points.length];
    const len=Math.hypot(bx-ax,by-ay)||1;
    const nx=(ay-by)/len,ny=(bx-ax)/len;
    const rock=4.2*Math.sin(i*.23)+3.1*Math.sin(i*.57)+1.7*Math.sin(i*2.1);
    const wash=2.8*Math.sin(i*.13+t*1.87)+1.3*Math.cos(i*.44-t*2.4);
    const h=rock+wash;
    const run=h+9+3*Math.sin(i*.37-t*1.4)+wash;
    rim.push([px+nx*h,py+ny*h]);
    inner.push([px+nx*run,py+ny*run]);
  }
  return {rim,inner};
}
