// Node 24. Banco estacionario, sin modificar GameState de la aplicación.
import * as G from '../../src/game/types.ts'
import assert from 'node:assert/strict'
const rows=[]
// nivel, lotes, hardware, cosecha, botas, guantes, trabajador, fracción de apoyo
for(const [nivel,n,h,c,b,g,w,f] of [[1,1,1,1,0,0,0,0],[3,2,2,2,1,1,1,.1],[5,4,3,3,2,2,2,.20],[8,7,5,4,4,3,4,.32],[10,10,8,5,5,5,6,.40]]){
 const s=G.createInitialState()
 Object.assign(s.upgrades,{harvest:c,boots:b,gloves:g,aura:b?1:0})
 const plots=G.SERVER_PLOTS.slice(0,n)
 for(const p of plots)Object.assign(s.plots[p.id],{built:true,water:76,heat:6,hardwareLevel:h,tankLevel:w})
 const a=G.computeDerivedStats(s),worker=G.getHaulerSpecs(w)
 const demand=plots.map(p=>a.plotStats[p.id].drainPerSec*a.plotStats[p.id].tankCapacityLiters/100)
 const sum=x=>x.reduce((v,z)=>v+z,0)
 const workers=plots.map(p=>{
  const dx=p.stationX-206-(p.index%3-1)*4,dy=Math.abs(p.stationY-274)
  return w?worker.carryLiters/(2*(dx+dy)/worker.speed+.45):0
 })
 for(const circuito of [0,1]){
 const ratio=circuito?Math.min(1,6.85/sum(demand)):1
 const net=demand.map(x=>x*ratio)
 const auto=sum(workers.map((v,i)=>Math.min(v,net[i]*f)))
 const own=sum(net)-auto
 for(const factor of [1,1.35]){
  const time=plots.map(p=>{
   const load=a.carryCapacity,chunk=Math.max(3,Math.ceil(load*.34*a.manualPowerMult))
   return 2*factor*Math.hypot(p.stationX-206,p.stationY-274)/(94*a.avatarSpeedMult)+.25*Math.ceil(load/a.pumpPerClick)+.16*Math.ceil(load/chunk)
  })
  const duty=sum(time.map((t,i)=>t*(net[i]-Math.min(workers[i],net[i]*f))/a.carryCapacity))
  assert(auto<=sum(net)*f+1e-8)
  rows.push({nivel,n,circuito,factor,litros:a.carryCapacity,demanda:sum(net),obreros:sum(workers),utilActual:sum(workers.map((v,i)=>Math.min(v,net[i]))),apoyo:auto,manual:own,ocupacionIdealPct:100*duty,viajesMin:60*own/a.carryCapacity})
 }
}
}
console.table(rows.map(x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,+v.toFixed(3)]))))
