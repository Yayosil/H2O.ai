// Node 24+, desde la raíz. Laboratorio sin DOM ni escritura en la partida.
import * as G from '../../src/game/types.ts'
import {availableRiverWater,takeRiverWater,riverAfterStep} from '../../src/game/riverBudget.ts'
import assert from 'node:assert/strict'
const C=G.SERVER_PLOTS,V=G.PRESTIGE_LITERS_GOAL,W=G.WEATHER_PHASE_DURATION_SEC
const clip=(x,b=100)=>Math.min(b,Math.max(0,x)), round=x=>Math.round(x*100)/100
// segundos entre decisiones, prioridad de expansión, hardware, trabajadores, red, imagen, umbral PR
const policies={
 equilibrado:[19,1,1,1,1,1,4],extraccion:[15,1,1,1.4,2,.6,-48],
 economia:[17,1.3,2,.75,.75,1,-22],social:[21,.9,1,1,.8,2,40],
 conservador:[26,.85,.85,1.25,.7,1.2,20],experto:[9,1.4,2,1.1,1.3,1.5,-5],
 principiante:[32,.85,.75,.8,.9,.8,-65]}
const price=400000
const fields=['hardwareLevel','coolingLevel','tankLevel'],costs=[G.getPlotHardwareCost,G.getPlotCoolingCost,G.getPlotTankCost]
function run(name,B,rain,pace,omit='',limit=273){
 const [delay,E,H,T,P,R,threshold]=policies[name], step=Math.round(delay*pace)
 const s=G.createInitialState(),u=s.upgrades,plots=Object.values(s.plots)
 u.scythe=1
 let n=0,k=0,spent=0,gross=0,pr=0,cd=0,next=0,delivery=0,manual=0,peak=0,first=0,dry=0,attack=0,loss=0
 const trips=[],cargo=[],built=[],hits=[],snap=[],level=()=>[u.boots+u.aura+u.gloves+u.fastnav,u.harvest-1+u.pipe+u.aquifer+u.turbine,u.tears+u.greenwash+u.subsidy,u.scythe-1+u.pickaxe+u.axe,...fields.map((f,j)=>plots.reduce((a,p)=>a+p[f]-(j===0?1:0),0))]
 function buy(t){
  let best=-1,choice
  function offer(id,c,w,act){
   if((id!=='lote'&&k>=limit)||omit.split('|').includes(id)||c>s.money)return
   const score=w/Math.pow(c+20,.36)
   if(score>best){best=score;choice=()=>{s.money-=c;spent+=c;act();if(id!=='lote')k++}}
  }
  if(n<10){
   const obs=G.getPlotNatureRemaining(C[n].id,s)
   if(obs.every(o=>u[G.getObstacleToolId(o.kind)])){
    offer('lote',C[n].buildCost,2.8*E,()=>{
     for(const o of obs){const l=u[G.getObstacleToolId(o.kind)],v=o.kind==='rock'?3*(l-1):o.kind==='tree'?5*(l-1):+(l===3);s.money+=v;gross+=v;s.removedObstacles.push(o.id)}
     Object.assign(plots[n++],{built:true,water:76,heat:6});built.push(round(t/60))
    })
   }
  }
  for(const d of G.UPGRADES){
   const id=d.id,l=u[id]
   if(l>=d.maxLevel||!G.isUpgradeUnlocked(d,u))continue
   if(B&&omit!=='libre'&&((id==='pipe'&&l>=Math.ceil(6*P))||(id==='aquifer'&&l>=Math.ceil(3*P))||(id==='turbine'&&l>=Math.ceil(3*P))||(id==='tears'&&l>=Math.ceil(5*R))))continue
   const w={boots:1.3,aura:.9,gloves:1.1,fastnav:1,harvest:1.9*P,pipe:2.6*P/(1+.16*l),aquifer:1.6*P,turbine:1.7*P,tears:1.3,greenwash:2.1*R,subsidy:3*H,scythe:.6,pickaxe:l?.55:1.7,axe:l?.55:1.7}[id]
   offer(id,G.getUpgradeCost(d,l),w,()=>u[id]++)
  }
  for(let i=0;i<n;i++){
   const p=plots[i]
   fields.forEach((f,j)=>{
    if(p[f]>=[8,6,6][j])return
    if(B&&omit!=='libre'&&j>0&&p[f]>=Math.min(6,Math.round((j===1?4.5:4.6*T)+(i%3-1)*.6)))return
    const w=[1.45*H*(1+i*.09)*(p.hardwareLevel>=4?1.45:1),(.75+p.heat/40)*(name==='conservador'?1.8:1),T*(p.water<30?2.5:1.1)][j]
    offer(f,costs[j](p),w,()=>p[f]++)
   })
  }
  if(choice){choice();lastBuy=t}
 }
 let calls=0,loads=0,service=-1,until=0,actions=0,lastBuy=0,credit=0,nextTrip=0,t=0
 for(;t<14400;t++){
  if(t>=next&&!dry){buy(t);next=t+step}
  const a=G.computeDerivedStats(s),r=s.riverWaterPct,d=clip((75-r)/75,1),g=u.greenwash,b=u.subsidy
  const mult=B?Math.pow(1.09/1.32,b):1
  const env=B?1-.35*Math.max(0,1-r/60)*(1-.1*g):1-a.envPenaltyPct/100
  let op=a.netOpinionPerSec,raw=a.rawMoneyPerSec*mult
  if(B){
   const I=Math.max(0,n-3)*.08+plots.reduce((v,p)=>v+Math.max(0,p.hardwareLevel-3)*.04,0)+u.pipe*.1+u.aquifer*.22
   const heat=plots.reduce((v,p)=>v+(p.heat>=99.5?1.8:p.heat>=84?.7:0),0)/Math.max(n,1)
   op=.04+(.04*g+.02*b)*(1-d)-.08*I-.25*heat-.85*d*d*(1-.05*g)
  }
  const fee=B?Math.max(12,Math.round(raw*(4.5+8*d*d))):a.prCampaignCost
  if((omit!=='reserva'||r>25||s.money-fee>=price)&&s.publicOpinion<threshold&&t>=cd&&s.money>=fee&&!dry){
   s.money-=fee;calls++;pr+=fee;s.publicOpinion=clip(s.publicOpinion+a.prCampaignBoost);cd=t+(B?30:Math.max(3,step))
  }
  const target=s.publicOpinion>=0?0:s.publicOpinion>-35?2:s.publicOpinion>-70?3:5
  if(s.publicOpinion>=12)attack=0
  else if(t%5===0&&attack<target)attack++
  let balance=availableRiverWater(r,V),start=balance,bonus=0
  // Agua fresca tras recirculación. Crédito de caudal para tomas discretas.
  const installed=plots.reduce((v,p)=>v+(p.built ? .19+.032*(p.hardwareLevel-1)+.038*p.coolingLevel+.042*p.tankLevel:0),0)
  const head=7.65*Math.pow(d,12)
  const flow=Math.min(6.85,Math.max(.12,installed+.036*u.pipe+.045*u.aquifer+.055*u.turbine-head))
  credit=B?Math.min(110,credit+flow):Infinity
  const draw=q=>{let x=takeRiverWater(balance,Math.min(q,credit));balance-=x;credit-=x;return x}
  const water=Array(n).fill(0),cool=water.slice()
  if(t%step===0&&n&&!manual&&t>=nextTrip&&omit!=='sinServicio'){
   const hot=plots.slice(0,n).reduce((x,y)=>x.heat>y.heat?x:y)
   if(hot.heat>55&&plots.every(p=>!p.built||p.water>5||u.pipe>0)){
    service=plots.indexOf(hot);until=t+3;actions++
   }
  }
  if(t<until)cool[service]+=12*a.manualPowerMult*a.plotStats[C[service].id].tankCapacityLiters
  const need=plots.slice(0,n).map(p=>{let z=a.plotStats[p.id];return (100-p.water+z.drainPerSec)*z.tankCapacityLiters/100})
  if(t>=delivery&&manual){const p=plots[manual.i],v=B?Math.min(manual.v,need[manual.i]):manual.v
   water[manual.i]+=v;cool[manual.i]+=76*v*a.manualPowerMult;bonus=v*(.2+.1*p.hardwareLevel);manual=0}
  if(t>=until&&t>=nextTrip&&n&&!manual&&(!B||(!u.pipe&&plots.some(p=>p.built&&!p.tankLevel))||t%60===0)){
   let i=plots.findIndex(p=>p.id===a.mostUrgentPlotId)
   if(plots[i].water<65||name==='extraccion'){
    const distance=Math.hypot(C[i].stationX-206,C[i].stationY-274)
    const time=Math.ceil(distance*pace/(94*a.avatarSpeedMult)+.25*Math.ceil(a.carryCapacity/a.pumpPerClick))
    const v=draw(B?Math.min(a.carryCapacity,need[i]):a.carryCapacity)
    if(v){loads++;actions++;manual={i,v};delivery=t+time;nextTrip=t+2*time+1}
   }
  }
  for(let i=0;i<n;i++){
   const p=plots[i],h=G.getHaulerSpecs(p.tankLevel)
   if(!h.speed)continue
   const travel=(C[i].stationX-206-(C[i].index%3-1)*4+Math.abs(C[i].stationY-274))/h.speed
   if(!trips[i])trips[i]=t+travel+.45
   if(t>=trips[i]){
    if(cargo[i]){water[i]+=cargo[i];cool[i]+=28*cargo[i];cargo[i]=0;trips[i]+=travel+.45}
    else{cargo[i]=draw(B?Math.min(h.carryLiters,Math.max(0,need[i]-water[i])):h.carryLiters);trips[i]+=cargo[i]?travel:1}
   }
  }
  const q=B?(u.pipe?(.65*u.pipe+.42*u.turbine)*(1+.055*u.aquifer):0):a.litersPerSec
  const passive=draw(B?Math.min(q,need.reduce((v,x,i)=>v+Math.min(q/n,Math.max(0,x-water[i])),0)):q)
  let left=passive
  for(let i=0;i<n;i++){
   const p=plots[i],z=a.plotStats[p.id],cap=z.tankCapacityLiters
   const add=B?Math.min(left,q/n,Math.max(0,need[i]-water[i])):passive*.35/n
   left-=add
   p.water=clip(p.water+100*(water[i]+add)/cap-z.drainPerSec)
   const adjust=B?u.turbine*.205+Math.min(5,u.tears)*.025+Math.max(0,u.tears-5)*.13:0
   p.heat=clip(p.heat+z.heatPerSec+adjust+1.1*(Math.floor(attack/n)+(i<attack%n?1:0))-cool[i]/cap)
   peak=Math.max(peak,p.heat)
  }
  assert(balance>=0&&balance<=start)
  const production=(a.effectiveMoneyPerSec+(t<until ? .5*a.plotStats[C[service].id].moneyPerSec:0))*mult*env/(1-a.envPenaltyPct/100)
  const hit=production*Math.min(.65,attack*.14)
  loss+=hit
  const gain=production-hit+bonus
  gross+=gain;s.money+=gain
  s.publicOpinion=Math.max(-100,Math.min(100,s.publicOpinion+op))
  s.liters+=start-balance
  const wet=Math.floor((t+1)/W)%3===2
  s.riverWaterPct=riverAfterStep(balance,wet?rain*(B ? .0012:G.RAIN_RECHARGE_PCT_PER_SEC):0,V)
  if(!first&&s.liters>=V)first=t+1
  if(!dry&&s.riverWaterPct===0)dry=t+1
  for(const x of [75,50,25,10])if(!hits.some(h=>h[0]===x)&&s.riverWaterPct<=x)hits.push([x,round((t+1)/60)])
  if((t+1)%1200===0)snap.push([round((t+1)/60),n,k,round(s.money),round(gross),round(pr),round(s.riverWaterPct),round(s.publicOpinion)])
  if(dry)break
 }
 assert(Math.abs(s.money+spent+pr-gross)<1e-4)
 const levels=level()
 assert.equal(k,levels.reduce((a,b)=>a+b,0))
 return {name,B,rain,pace,omit,limit,actions,loads,calls,ultima:round(lastBuy/60),min:round(Math.min(t+1,14400)/60),first:round(first/60),dry:round(dry/60),money:round(s.money),gross:round(gross),spent,pr,loss:round(loss),river:round(s.riverWaterPct),op:round(s.publicOpinion),heat:plots.map(p=>round(p.heat)),peak:round(peak),k,pct:round(k/2.73),families:round(100*levels.reduce((v,l,i)=>v+l/[16,37,22,8,70,60,60][i],0)/7),levels,ready:!!dry&&s.money>=price,built,hits,snap}
}
const out=[]
for(const B of [false,true])for(const name in policies)for(const rain of [1,0,1.5])for(const pace of [1,.75,1.25])out.push(run(name,B,rain,pace))
for(const omit of ['libre','sinServicio','tankLevel','coolingLevel','pipe','greenwash','turbine','aquifer','boots','tears','subsidy','coolingLevel|tankLevel','pipe|coolingLevel','boots|pipe|greenwash'])out.push(run('equilibrado',true,1,1,omit))
for(const name in policies)for(const limit of [150,170,185,190,195,200,203,205,210])out.push(run(name,true,1,1,'',limit))
for(const name in policies)out.push(run(name,true,1,1,'reserva'))
for(const name in policies)for(const limit of [150,170,185,190,195,200,203,205,210])out.push(run(name,true,1,1,'reserva',limit))
assert.equal(out.length,273)
assert(out.every(x=>!x.B||!x.dry||x.dry>=120))
console.log(JSON.stringify(out))
