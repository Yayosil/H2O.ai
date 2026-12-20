// Run from the repository root: node --import tsx scripts/audit-lake.ts
// Markdown on stdout. No changes to saves, game code, assets or demo.
import {embark,production,sale,confirmSale,pump,step,remaining,extracted,fleet,marks,
  HZ,UNIT,LAKE,MAX_TICKS,type Lake} from '../src/game/lake/economy';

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

function simulate(p:Strategy,seed:number){
  const s=embark(seed),times:number[]=[];
  let first=0,purchases=0,last=0,gap=0,attempts=0,lastFamily=0;
  const minute=60*HZ;
  const limit=MAX_TICKS;
  let halfHour=0;
  while(remaining(s)>0&&s.tick<limit){
    const tick=s.tick,sec=tick/HZ;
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
        if(!first)first=sec;
        if(!lastFamily&&i===fleet.length-1)lastFamily=sec;
        gap=Math.max(gap,sec-last);last=sec;
      }
    }
    step(s);
    while(times.length<marks.length&&extracted(s)>=marks[times.length])times.push(s.tick/minute);
    if(s.tick===30*minute)halfHour=100*extracted(s)/LAKE;
  }
  if(remaining(s)!==0||s.cash<0||times.length!==marks.length){
    throw Error('Recorrido inválido: '+p.name+', semilla '+seed);
  }
  return {minutes:s.tick/minute,first,purchases,attempts,halfHour,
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
