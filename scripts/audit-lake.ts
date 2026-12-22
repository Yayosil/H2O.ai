// Run from the repository root: node --import tsx scripts/audit-lake.ts
// Markdown on stdout. No changes to saves, game code, assets or demo.
import {embark,production,sale,confirmSale,pump,step,remaining,extracted,depth,fleet,marks,
  catchDrop,dropReady,DROP_WINDOW,HZ,UNIT,LAKE,MAX_TICKS,type Lake,type Valve,assignment,sign,completed,setValve,validLake} from '../src/game/lake/economy';

const profiles=[
  {name:'Casual',clicks:1,rest:12,period:20,shop:15,save:12},
  {name:'Mantener',clicks:2,rest:0,period:60,shop:8,save:12},
  {name:'Activo',clicks:4,rest:10,period:30,shop:6,save:12},
  {name:'Rápido',clicks:8,rest:0,period:60,shop:3,save:12},
  {name:'Automático',clicks:2,rest:0,period:60,shop:10,save:12,stop:true},
  {name:'Estratega',clicks:4,rest:10,period:30,shop:3,save:45},
  {name:'Gastar todo',clicks:4,rest:10,period:30,shop:6,save:0},
];
type Strategy=typeof profiles[number];

// Compare affordable orders and the ones within a short savings horizon.
// If the winner needs saving, skip this shopping interval rather than spending.
function choose(s:Lake,save:number){
  let best=-1,score=0;
  const budget=s.cash+production(s)*save;
  for(let i=0;i<fleet.length;i++){
    const q=sale(s,s.count[i]?'station':'workshop',i,1);
    if(!q||q.price>budget)continue;
    const value=q.gain/q.price;
    if(value>score){best=i;score=value}
  }
  return best;
}

type Policy='base'|'tourism'|Valve;
function simulate(p:Strategy,seed:number,policy:Policy='base',delay=-1){
  let caught=0,workshop=0,platform=0,platformIntake=0;
  let reactor=0,reactorIntake=0,vortex=0,vortexIntake=0;
  const s=embark(seed),times:number[]=[];
  let first=0,purchases=0,last=0,gap=0,attempts=0,lastFamily=0;
  const minute=60*HZ;
  const limit=MAX_TICKS;
  let halfHour=0;
  while(remaining(s)>0&&s.tick<limit){
    const tick=s.tick,sec=tick/HZ;
    if(delay>=0&&s.drop&&tick===s.drop.due+delay&&dropReady(s)){
      if(!catchDrop(s,s.drop.due))throw Error('Gota rechazada');
      caught++;
    }
    const click=sec%p.period<p.period-p.rest&&(!p.stop||!first);
    if(click&&(tick===0||Math.floor(tick*p.clicks/HZ)>Math.floor((tick-1)*p.clicks/HZ))){
      pump(s);attempts++;
    }
    if((!first&&s.cash>=fleet[0].price*UNIT)||tick%(p.shop*HZ)===0){
      for(let n=0;n<25;n++){
        const i=choose(s,p.save);
        if(i<0)break;
        const offer=sale(s,s.count[i]?'station':'workshop',i,1);
        if(!offer||!confirmSale(s,offer))break;
        purchases++;
        if(s.count[i]===1){
          if(fleet[i].id==='crank')workshop=tick/minute;
          if(fleet[i].id==='pontoon'){platform=tick/minute;platformIntake=depth(s)+1}
          if(fleet[i].id==='reactor'){reactor=tick/minute;reactorIntake=depth(s)+1}
          if(fleet[i].id==='vortex'){vortex=tick/minute;vortexIntake=depth(s)+1}
        }
        if(!first)first=sec;
        if(!lastFamily&&i===fleet.length-1)lastFamily=sec;
        gap=Math.max(gap,sec-last);last=sec;
      }
    }
    if(policy!=='base'&&tick%(p.shop*HZ)===0){
      const job=assignment(s);
      if(job&&!job.signed)sign(s,job.index);
      if(policy!=='tourism'){
        for(let i=0;i<fleet.length;i++)if(!s.valves?.[i])setValve(s,i,policy);
      }
    }
    step(s);
    while(times.length<marks.length&&extracted(s)>=marks[times.length])times.push(s.tick/minute);
    if(s.tick===30*minute)halfHour=100*extracted(s)/LAKE;
  }
  if(!validLake(s)||remaining(s)!==0||s.cash<0||times.length!==marks.length){
    throw Error('Recorrido inválido: '+p.name+', semilla '+seed);
  }
  return {workshop,platform,platformIntake,reactor,reactorIntake,vortex,vortexIntake,
    caught,jobs:completed(s),minutes:s.tick/minute,first,purchases,attempts,halfHour,
    gap:Math.max(gap,s.tick/HZ-last),lastFamily:lastFamily/60,manual:100*s.manual/LAKE,times};
}

function median(values:number[]){
  const a=values.slice().sort((a,b)=>a-b);
  return a[Math.floor(a.length/2)];
}
const num=(n:number,dec=1)=>n.toFixed(dec).replace('.',',');
// Adversarial play: prime once and decline every offer. This lower bound
// uses no multipliers, so every other legal playthrough is at least as fast.
const alone=embark();
pump(alone);
for(let i=0;i<MAX_TICKS&&remaining(alone)>0;i++)step(alone);
if(remaining(alone)!==0)throw Error('El sifón no ha vaciado el lago en 80 minutos');
if(process.argv.includes('--factory')){
  // Compare purchase triggers to the start of intake 9, not the end of it.
  console.log('Minutos activos, medianas de semillas 32–52. Turismo, Caudal y Gota a los 2 s.\n');
  console.log('|Estrategia|Pontón|Reactor (toma)|Garganta (toma)|Entre compras|Entrada al dique|Lago vacío|');
  console.log('|---|---:|---:|---:|---:|---:|---:|');
  let runsTotal=0,beforeDam=0;
  for(const p of profiles){
    const runs=Array.from({length:21},(_,i)=>simulate(p,32+i,'flow',2*HZ));
    if(runs.some(r=>!r.reactorIntake||!r.vortexIntake||r.reactor<r.platform||r.vortex<r.reactor)){
      throw Error('Revisar la secuencia de compras: '+p.name);
    }
    const when=(read:(r:typeof runs[number])=>number)=>num(median(runs.map(read)),2);
    const stages=(key:'reactorIntake'|'vortexIntake')=>[...new Set(runs.map(r=>r[key]))].sort((a,b)=>a-b).join(', ');
    console.log('|'+[p.name,when(r=>r.platform),when(r=>r.reactor)+' ('+stages('reactorIntake')+')',
      when(r=>r.vortex)+' ('+stages('vortexIntake')+')',when(r=>r.vortex-r.reactor),when(r=>r.times[7]),when(r=>r.minutes)].join('|')+'|');
    runsTotal+=runs.length;
    beforeDam+=runs.filter(r=>r.vortex<r.times[7]).length;
  }
  console.log('\nGarganta antes del dique: '+beforeDam+'/'+runsTotal+'. Control sin compras: '+alone.tick+' pasos de 50 ms.');
  process.exit(0);
}
if(process.argv.includes('--platform')){
  console.log('Minutos activos (medianas de semillas 32–52). Turismo, Caudal y Gota a los 2 s.\n');
  console.log('|Estrategia|Taller de popa|Plataforma|Tomas al comprar el pontón|Lago vacío|');
  console.log('|---|---:|---:|---|---:|');
  for(const p of profiles){
    const runs=Array.from({length:21},(_,i)=>simulate(p,32+i,'flow',2*HZ));
    if(runs.some(r=>!r.platformIntake))throw Error('Perfil sin pontón: '+p.name);
    const when=(key:'workshop'|'platform'|'minutes')=>num(median(runs.map(r=>r[key])),2);
    const intakes=[...new Set(runs.map(r=>r.platformIntake))].sort((a,b)=>a-b);
    console.log('|'+[p.name,when('workshop'),when('platform'),intakes.join(', '),when('minutes')].join('|')+'|');
  }
  process.exit(0);
}
if(process.argv.includes('--drops')){
  console.log('# Lago Abundancia · Gota de presión\n');
  console.log('Ejecutar `node --import tsx scripts/audit-lake.ts --drops`. Minutos activos hasta cero. Medianas de 21 semillas (32–52) por configuración. Con Turismo y todas las válvulas elegibles del mismo tipo.\n');
  console.log('|Estrategia|Válvula|Ignorar|A los 2 s|Último paso|Recogidas a los 2 s|');
  console.log('|---|---|---:|---:|---:|---:|');
  let total=0,paid=0;
  for(const p of profiles)for(const policy of ['flow','stroke'] as const){
    let collected=0;
    const columns=[-1,2*HZ,DROP_WINDOW-1].map(delay=>{
      const runs=Array.from({length:21},(_,i)=>simulate(p,32+i,policy,delay));
      total+=runs.length;
      paid+=runs.filter(r=>r.jobs===3).length;
      if(delay===2*HZ)collected=median(runs.map(r=>r.caught));
      return num(median(runs.map(r=>r.minutes)),2);
    });
    console.log('|'+[p.name,policy==='flow'?'Caudal':'Impulso',...columns,collected].join('|')+'|');
  }
  console.log('\n'+total+' simulaciones completas, '+paid+' con los tres encargos pagados. Control de un impulso sin compras: '+alone.tick+' pasos de 50 ms.');
  console.log('\nLas decisiones de inversión se mantienen; recoger no sustituye compras ni pulsaciones en la simulación. «Automático» deja la palanca tras contratar, pero sigue comprando. El último paso ocurre a los 14,95 s. Son pruebas de economía, no tiempos humanos.');
  process.exit(0);
}
if(process.argv.includes('--contracts')){
  const policies:Policy[]=['base','tourism','flow','stroke'];
  console.log('# Lago Abundancia · Válvulas y Turismo\n');
  console.log('Ejecutar `node --import tsx scripts/audit-lake.ts --contracts`. Minutos activos hasta cero, mediana de las semillas 32–52.\n');
  console.log('|Estrategia|Sin extras|Solo Turismo|Turismo + Caudal|Turismo + Impulso|');
  console.log('|---|---:|---:|---:|---:|');
  let total=0,completedAll=0;
  for(const p of profiles){
    const columns=policies.map(policy=>{
      const times=Array.from({length:21},(_,i)=>{
        const run=simulate(p,32+i,policy);
        total++;if(run.jobs===3)completedAll++;
        return run.minutes;
      });
      return num(median(times),2);
    });
    console.log('|'+[p.name,...columns].join('|')+'|');
  }
  console.log('\n'+total+' simulaciones completas. En '+completedAll+' se terminaron los tres encargos. Las partidas base no aceptan ninguno.');
  console.log('\nSe firma al revisar compras, sin cobrar por litros del pasado. Cada válvula elegible recibe el mismo modo al revisar. Se conserva la política de inversión por L/s, sin valorar el bono manual al ordenar compras ni descontar tiempo por pulsar menús. No son partidas humanas.');
  console.log('\nControl sin compras ni firmas: '+alone.tick+' pasos de 50 ms. [Condiciones](ECONOMIA.md).');
  process.exit(0);
}
const rows=profiles.map(p=>{
  const runs=Array.from({length:21},(_,i)=>simulate(p,32+i));
  const durations=runs.map(r=>r.minutes);
  const med=(key:Exclude<keyof typeof runs[number],'times'>)=>median(runs.map(r=>r[key]));
  const times=marks.map((_,i)=>median(runs.map(r=>r.times[i])));
  return {p,durations,med,times,maxGap:Math.max(...runs.map(r=>r.gap))};
});
console.log('# Lago Abundancia · Informe reproducible\n');
console.log('Ejecutar `node --import tsx scripts/audit-lake.ts` desde la raíz. [Supuestos y límites](ECONOMIA.md).');
console.log('\n'+profiles.length*21+' simulaciones terminadas; 21 semillas por política (32–52). Medianas excepto los extremos y la pausa máxima entre compras. La primera compra se expresa en segundos.\n');
console.log('|Política|Minutos|Mín.–máx.|1.ª compra (s)|Impulsos|Unidades|Manual (%)|Última familia (min)|Pausa máx. (s)|');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for(const {p,durations,med,maxGap} of rows){
  const range=num(Math.min(...durations))+'–'+num(Math.max(...durations));
  console.log('|'+[p.name,num(med('minutes')),range,num(med('first')),med('attempts'),
    med('purchases'),num(med('manual'),2),num(med('lastFamily')),
    Math.ceil(maxGap)].join('|')+'|');
}
console.log('\n## Minutos acumulados al cerrar cada toma\n');
console.log('|Toma|Litros extraídos|'+profiles.map(p=>p.name).join('|')+'|');
console.log('|---:|---:|'+profiles.map(()=>'---:').join('|')+'|');
marks.forEach((end,i)=>console.log('|'+[i+1,(end/UNIT).toLocaleString('es-AR'),...rows.map(r=>num(r.times[i]))].join('|')+'|'));
const active=rows.find(r=>r.p.name==='Activo')!;
console.log('\nA los 30 minutos el perfil activo ha vaciado el '+num(active.med('halfHour'),5)+' % del lago. Es la razón de mostrar una escala local además del total.\n');
console.log('No son tiempos humanos ni pruebas de render. La fila «Automático» sigue comprando después de soltar la palanca. «Gastar todo» es una prueba de estrés adicional.');
console.log('\nPrueba adicional: un impulso, cero compras y ninguna otra entrada. Tiempo hasta la última gota: **'+Math.floor(alone.tick/(60*HZ))+' min '+num(alone.tick/HZ%60,2)+' s**. Tope: 80 minutos activos desde el primer impulso.');
