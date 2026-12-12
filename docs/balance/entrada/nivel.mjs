// Piloto independiente de Villa Cuenca. Node 24, sin almacenamiento de usuario.
import * as G from '../../../src/game/types.ts'
import {takeRiverWater} from '../../../src/game/riverBudget.ts'
import assert from 'node:assert/strict'
const profiles={equilibrado:[12,1,1,1,5],extraccion:[11,1.1,1.6,1,-32],economia:[11,1.6,.9,1,-12],social:[13,1,1,1.7,28],conservador:[14,.92,1.2,1.2,16],experto:[9,1.35,1.25,1.25,0],principiante:[16,.95,.9,.85,-40]}
const capacity=+process.env.LITROS||24000, price=+process.env.PRECIO||210000
const lots=[1,2,2,3,4,5,6,7,9,10],hw=[1,2,2,3,3,4,4,5,7,8],haul=[0,0,1,1,2,3,3,4,5,6],share=[0,0,.1,.15,.2,.24,.28,.32,.36,.4]
const gates=[0,6,100,300,700,1450,2800,4700,8100,11800],centres=[0,1,2,2,3,4,5,6,7,8]
const min=Math.min,max=Math.max,round=x=>Math.round(100*x)/100
function run(name,pace=1,rain=1,mode='mixto',limit=250){
 const [interval,eco,worker,pr,alert]=profiles[name],s=G.createInitialState(),u=s.upgrades,P=Object.values(s.plots),C=G.SERVER_PLOTS
 u.scythe=1
 let L=0,n=0,k=0,river=capacity,paid=0,money=0,man=0,delivered=0,auto=0,bag=0,arrive=0,pos=-1,target=-1,trip=0,cd=0,attack=0,last=0,wet=0,peak=0,ads=0
 const milestones=[0],built=[],jobs=P.map(()=>({credit:0,load:0,due:0})),served=new Set()
 const intro=Math.round(150*pace),step=Math.round(max(12,min(14,interval))*pace*1.6)
 function shop(t){
  let options=[]
  function option(cost,weight,f,isLot=false){if(cost<=money&&(isLot||k<limit))options.push([weight/(20+cost)**.35,()=>{money-=cost;paid+=cost;f();if(!isLot)k++;last=t}])}
  if(n<lots[L]&&G.getPlotNatureRemaining(C[n].id,s).every(o=>u[G.getObstacleToolId(o.kind)]))option(C[n].buildCost,5,()=>{
   Object.assign(P[n++],{built:true,water:0,heat:6});built.push(round(t/60))
  },true)
  const op=[0,1,1,2,2,3,3,4,5,5][L],tool=L>=7?3:L>=5?2:1
  const caps={boots:op,aura:L>=2?op:0,gloves:L>=2?op:0,fastnav:+(L>=8),harvest:[1,2,2,3,3,4,4,4,5,5][L],scythe:tool,pickaxe:L>=3?tool:0,axe:L>=4?tool:0,tears:max(0,2*(L-3)),greenwash:max(0,2*(L-3)),subsidy:max(0,2*(L-5)),turbine:L>=7?(L-6)*4:0}
  for(const d of G.UPGRADES){
   let id=d.id,z=u[id]
   if(z>=min(d.maxLevel,caps[id]||0)||(id!=='turbine'&&!G.isUpgradeUnlocked(d,u)))continue
   const w={boots:2,aura:1.1,gloves:2,harvest:5,greenwash:2*pr,tears:1.35,subsidy:2*eco,pickaxe:z?.6:5,axe:z?.6:5,turbine:1.1}[id]||.7
   option(G.getUpgradeCost(d,z),w,()=>u[id]++)
  }
  for(let i=0;i<n;i++){
   let p=P[i]
   if(p.hardwareLevel<hw[L])option(G.getPlotHardwareCost(p),1.6*eco*(1+i*.07),()=>{p.water*=(26+5*(p.hardwareLevel-1))/(26+5*p.hardwareLevel);p.hardwareLevel++})
   if(p.tankLevel<haul[L]&&mode!=='solo')option(G.getPlotTankCost(p),worker*(p.tankLevel?1.1:2),()=>p.tankLevel++)
   if(p.coolingLevel<min(6,L-1))option(G.getPlotCoolingCost(p),.8+p.heat/45,()=>p.coolingLevel++)
  }
  options.sort((a,b)=>b[0]-a[0]);options[0]?.[1]()
 }
 let t=intro
 for(;t<9000;t++){
  if((t-intro)%step===0)shop(t)
  const a=G.computeDerivedStats(s),d=max(0,1-river/capacity/.75),g=u.greenwash
  const ps=P.slice(0,n),stats=ps.map(p=>a.plotStats[p.id]),K=stats.map(z=>z.tankCapacityLiters)
  const demand=stats.map((z,i)=>z.drainPerSec*K[i]/100*(.65+.35*min(1,(ps[i].coolingLevel+ps[i].tankLevel)/max(1,ps[i].hardwareLevel)))),factor=min(1,(min(9.2,5+.18*ps.reduce((a,p)=>a+p.tankLevel,0)))/demand.reduce((v,x)=>v+x,0))
  const draw=q=>{const x=takeRiverWater(river,q);river-=x;return x}
  function give(i,v,hero){
   let p=P[i],x=min(v,max(0,(100-p.water)*K[i]/100))
   p.water+=100*x/K[i];p.heat=max(0,p.heat-x*(hero?76*a.manualPowerMult:28)/K[i])
   if(hero&&x>0){served.add(i);delivered+=x;money+=x*(.2+.1*p.hardwareLevel)}
   return x
  }
  if(t>=arrive&&n&&(mode!=='abandono'||L<2)){
   if(target>=0){pos=target;bag-=give(pos,bag,true);target=-1}
   else if(pos!==-1){pos=-1}
   if(pos===-1&&ps.some(p=>p.water<50)&&bag<.000001&&river>0){bag=draw(a.carryCapacity*(L>=8?2.8:L>=5?2:L>=3?1.35:1));man+=bag;trip++}
   let dest=-1,best=-1
   for(let i=0;i<n;i++)if(ps[i].water<50&&bag>.000001){
    const score=G.computePlotNeed(ps[i]).score+(served.has(i)?0:200)
    if(score>best){dest=i;best=score}
   }
   const xy=i=>i<0?[206,274]:[C[i].stationX,C[i].stationY]
   const [x,y]=xy(pos),[X,Y]=xy(dest)
   if(dest>=0||pos>=0){
    target=dest
    arrive=t+Math.ceil(1.22*pace*Math.hypot(X-x,Y-y)/(94*a.avatarSpeedMult)+(pos<0?.25*Math.ceil(bag/a.pumpPerClick):0)+(dest>=0?.16*Math.ceil(min(bag,K[dest])/max(3,Math.ceil(a.carryCapacity*.34*a.manualPowerMult))):0)+.5)
   }
  }
  let heat=0,ind=.08*max(0,n-3)
  for(let i=0;i<n;i++){
   const p=P[i],z=stats[i],j=jobs[i],h=G.getHaulerSpecs(p.tankLevel),cfg=C[i],q=demand[i]*factor
   if(h.speed){
    const travel=(cfg.stationX-206-(cfg.index%3-1)*4+Math.abs(cfg.stationY-274))/h.speed
    j.credit=min(h.carryLiters,j.credit+q*share[L]*p.tankLevel/haul[L])
    if(!j.due)j.due=t+travel+.45
    if(t>=j.due){
     if(j.load){j.load-=give(i,j.load,false);j.due=t+(j.load>1e-8?1:travel+.45);if(j.load<=1e-8)j.load=0}
     else{j.load=draw(min(j.credit,(100-p.water)*K[i]/100));j.credit-=j.load;auto+=j.load;j.due=t+(j.load?travel:1)}
    }
   }
   p.water=max(0,p.water-100*q/K[i])
   p.heat=min(100,max(0,p.heat+z.heatPerSec+.205*u.turbine+.025*min(5,u.tears)+.13*max(0,u.tears-5)+1.1*(Math.floor(attack/n)+(i<attack%n?1:0))))
   peak=max(peak,p.heat);heat+=p.heat>=99.5?1.8:p.heat>=84?.7:0;ind+=.04*max(0,p.hardwareLevel-3)
  }
  const mult=(1.09/1.32)**u.subsidy
  const fee=max(12,Math.round(a.rawMoneyPerSec*mult*(4.5+8*d*d)))
  if(s.publicOpinion<alert&&cd<=t&&money-fee>=(river<=capacity/4?price:0)){
   money-=fee;ads+=fee;cd=t+30;s.publicOpinion=min(100,s.publicOpinion+a.prCampaignBoost)
  }
  s.publicOpinion=max(-100,min(100,s.publicOpinion+.04+(.04*g+.02*u.subsidy)*(1-d)-.08*ind-.25*heat/max(n,1)-.85*d*d*(1-.05*g)))
  if(s.publicOpinion>=12)attack=0
  else if(t%5===0&&attack<(s.publicOpinion>=0?0:s.publicOpinion>-35?2:s.publicOpinion>-70?3:5))attack++
  money+=stats.reduce((v,z,i)=>v+z.moneyPerSec*demand[i]*factor/(z.drainPerSec*K[i]/100),0)*mult*(1-.35*max(0,1-river/capacity/.6)*(1-.1*g))/(1-a.envPenaltyPct/100)*max(.35,1-.14*attack)
  if(Math.floor(t/600)%3===2){let v=min(capacity-river,.6*rain);wet+=v;river+=v}
  s.riverWaterPct=100*river/capacity
  if(L<9&&served.size>=centres[L+1]&&delivered>=gates[L+1]){L++;milestones.push(round(t/60))}
  if(!river)break
 }
 assert(Math.abs(river+man+auto-capacity-wet)<.001&&money>=0)
 return {name,mode,pace,rain,limit,min:round(t/60),L:L+1,milestones,built,k,pct:round(100*k/250),caja:Math.round(money),paid,ads,op:Math.round(s.publicOpinion),peak:round(peak),river:round(river),trip,manual:round(man),auto:round(auto),share:round(100*man/(man+auto)),last:round(last/60),win:!river&&money>=price}
}
const out=[]
for(const name in profiles){
 for(const pace of [1,.85,1.15])for(const rain of [1,0,1.5])out.push(run(name,pace,rain))
 for(const mode of ['solo','abandono'])out.push(run(name,1,1,mode))
 for(const limit of [125,150,175,188,200])out.push(run(name,1,1,'mixto',limit))
}
console.log(JSON.stringify(out))
