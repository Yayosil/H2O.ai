// Isolated pilot: no UI, storage, audio, wall clock or dependency on Villa.
// Water and cash share an integer scale: a millilitre earns a millicredit.
export const UNIT = 1000;
export const HZ = 20;
export const LAKE = 320_000_000_000 * UNIT;
export const marks = [
  3_000, 65_000, 1_500_000, 20_000_000, 260_000_000,
  1_600_000_000, 9_000_000_000, 42_000_000_000, 140_000_000_000, LAKE/UNIT,
].map(n=>n*UNIT);
export const fleet = [
  {id:'crew',     price:12,            rate:0.3},
  {id:'skiff',    price:95,            rate:1.15},
  {id:'treadle',  price:840,           rate:5},
  {id:'crank',    price:5_200,         rate:22},
  {id:'diesel',   price:37_800,        rate:125},
  {id:'drone',    price:310_000,       rate:840},
  {id:'tug',      price:2_500_000,     rate:6200},
  {id:'pontoon',  price:20_000_000,    rate:46000},
  {id:'reactor',  price:160_000_000,   rate:340000},
  {id:'vortex',   price:1_280_000_000, rate:2500000},
] as const;
export const milestones = [5,10,20,30,45,60,80,110,145,180];
const LIMIT = 250;
const growth = 1.125;
export const EFFICIENCY = 1.85;
export const MAX_TICKS = 80*60*HZ;
const cost = fleet.map(def=>Array.from({length:LIMIT},(_,n)=>
  Math.min(LAKE,Math.ceil(def.price*growth**n)*UNIT)));
const power = fleet.map(def=>Array.from({length:LIMIT+1},(_,n)=>
  Math.round(UNIT*def.rate*n*1.45**milestones.filter(m=>n>=m).length)));

// Lucas reuses old components as a parallel intake. Compute the investment
// from the price table, never from repeated buy events or the player's cash.
const salvage=cost.map(prices=>{
  let spent=0;
  const table=[0];
  for(const price of prices){
    spent=Math.min(LAKE,spent+price);
    table.push(Math.floor(spent/1_150));
  }
  return table;
});

export interface Lake {
  manual:number;
  automatic:number;
  cash:number;
  count:number[];
  tick:number;
  remainder:number;
  pressure:number;
  lastClick:number;
  frenzyEnd:number;
  seed:number;
  // Absence preserves the original pilot economics and save format.
  valves?:readonly (Valve|null)[];
  signatures?:readonly number[];
  drop?:{due:number;hit?:number};
}

export function embark(seed=1):Lake {
  return {manual:0,automatic:0,cash:0,count:fleet.map(()=>0),tick:0,
    remainder:0,pressure:0,lastClick:-1,frenzyEnd:0,seed:seed>>>0};
}

export const extracted=(s:Lake)=>s.manual+s.automatic;
export const remaining=(s:Lake)=>LAKE-extracted(s);
export function depth(s:Lake){
  const total=extracted(s);
  let i=0;
  while(i<marks.length&&total>=marks[i])i++;
  return i;
}

export function intake(s:Lake){
  const i=depth(s);
  if(i===marks.length)return null;
  const start=marks[i-1]??0;
  return {index:i,water:marks[i]-extracted(s),capacity:marks[i]-start};
}
export const unlockVolume=(i:number)=>i===0?0:fleet[i].price*UNIT/2;
export const unlocked=(s:Lake,i:number)=>Number.isInteger(i)&&!!fleet[i] &&extracted(s)>=unlockVolume(i);

// Attribute the bonus to the machine that actually pumps the water. Keep
// the original hundredths until the fleet has been summed (no change to
// prices, throughput or saved games).
function line(count:readonly number[],i:number){
  const output=power[i][count[i]]*(100+Math.min(100,count[i+1]??0));
  return Math.max(output,Math.round(output*.25)+100*salvage[i][count[i]]);
}
const effective=(sum:number)=>Math.round(sum*EFFICIENCY/100);
export type Valve='flow'|'stroke';
export function eligibleValve(s:Lake,i:number){
  return Number.isInteger(i)&&!!fleet[i]&&s.count[i]>=milestones[0]&&
    extracted(s)>=marks[0]&&remaining(s)>0;
}
export function setValve(s:Lake,i:number,mode:Valve){
  if(!eligibleValve(s,i)||(mode!=='flow'&&mode!=='stroke')||s.valves?.[i]===mode)return false;
  const next=s.valves?.slice()??fleet.map(()=>null);
  next[i]=mode;
  s.valves=next;
  return true;
}

// Price both alternatives against the same untreated branch, including its
// own synergy. Never multiply the siphon, neighbouring bonuses or criticals.
function boost(count:readonly number[],i:number,mode:Valve){
  return Math.round(effective(line(count,i))*(mode==='flow' ? .08 : .04));
}
export function valvePreview(s:Lake,i:number){
  if(!eligibleValve(s,i))return;
  return {flow:boost(s.count,i,'flow'),stroke:boost(s.count,i,'stroke'),active:s.valves?.[i]??null};
}
function extra(s:Lake,count:readonly number[],mode:Valve){
  if(!s.valves||!remaining(s))return 0;
  let value=0;
  for(let i=0;i<fleet.length;i++)if(s.valves[i]===mode)value+=boost(count,i,mode);
  return value;
}
export const strokeBonus=(s:Lake)=>extra(s,s.count,'stroke');

export function flow(count:readonly number[]){
  let sum=0;
  for(let i=0;i<fleet.length;i++)sum+=line(count,i);
  return effective(sum);
}

// A pressure relief port opens on the shared line, well after the first
// valve lesson. Its schedule uses active ticks and never rolls the crit RNG.
export const DROP_WAIT=35*HZ,DROP_WINDOW=15*HZ,DROP_DURATION=12*HZ,DROP_PERCENT=30;
const gap=(due:number)=>(90+Math.floor(due/HZ)*17%41)*HZ;
export function dropReady(s:Lake){
  const d=s.drop;
  return !!d&&d.hit===undefined&&s.tick>=d.due&&s.tick<d.due+DROP_WINDOW&&remaining(s)>0;
}
export function catchDrop(s:Lake,due:number){
  if(!dropReady(s)||s.drop?.due!==due)return false;
  s.drop={due,hit:s.tick};
  return true;
}
// Payment ticks are hit+1 ... hit+DROP_DURATION, both inclusive.
export function purging(s:Lake,tick=s.tick){
  const hit=s.drop?.hit;
  return hit!==undefined&&tick>=hit&&tick<hit+DROP_DURATION&&remaining(s)>0;
}
function cycleDrop(s:Lake){
  const d=s.drop;
  if(!d){
    if(extracted(s)>=marks[0]&&s.count.some(Boolean))s.drop={due:s.tick+DROP_WAIT};
    return;
  }
  if(d.hit===undefined?s.tick>=d.due+DROP_WINDOW:s.tick>d.hit+DROP_DURATION){
    s.drop={due:d.due+gap(d.due)};
  }
}
const purgeGain=(ml:number)=>Math.round(ml*DROP_PERCENT/100);
export function purgeRate(s:Lake){
  return purging(s)?purgeGain(flow(s.count)):0;
}

// Differences of rounded running subtotals conserve even the final mL/s.
// No arbitrary split of a synergy into two separate source payments.
export function contributions(s:Lake,intervalStart=s.tick){
  const active=remaining(s)>0;
  const surge=purging(s,intervalStart);
  let subtotal=0,paid=0,added=0;
  const sources=fleet.map((_,i)=>{
    subtotal+=active?line(s.count,i):0;
    const base=effective(subtotal);
    const current=base+(surge?purgeGain(base):0),part=current-paid;
    paid=current;
    const increment=active&&s.valves?.[i]==='flow'?boost(s.count,i,'flow'):0;
    added+=increment;
    return part+increment;
  });
  return {sources,siphon:siphon(s),total:paid+added+siphon(s)};
}

// Lucas primes a gravity siphon after the operator starts pumping. The
// compressor ramps only while the simulation runs. No offline catch-up.
export const PRIME_TICKS=30*HZ;
export function siphon(s:Lake){
  if(!extracted(s)||s.tick<PRIME_TICKS||!remaining(s))return 0;
  const seconds=(s.tick-PRIME_TICKS)/HZ;
  return Math.ceil((25*UNIT/204)*Math.exp(seconds/204));
}
// Quotes and the lever value permanent output only. Temporary pressure
// never multiplies the siphon, valve bonuses, frenzy or crits.
function continuous(s:Lake,count=s.count,surge=false){
  if(!remaining(s))return 0;
  const base=flow(count);
  return base+extra(s,count,'flow')+siphon(s)+(surge?purgeGain(base):0);
}
export function production(s:Lake,count=s.count){
  return continuous(s,count,purging(s));
}

export type Lot=1|10|25|100|'max';
function evaluate(s:Lake,i:number,lot:number|'max'){
  if(remaining(s)<=0||!unlocked(s,i))return;
  const max=lot==='max';
  const available=LIMIT-s.count[i];
  const units=max?available:lot;
  if(!Number.isInteger(units)||units<=0||units>available)return;
  const possible=s.cash+remaining(s);
  let price=0,n=0;
  while(n<units){
    const next=cost[i][s.count[i]+n];
    if(max&&price+next>s.cash)break;
    if(price+next>possible)return;
    price+=next;
    n++;
  }
  if(!n)return;
  const after=s.count.slice();
  after[i]+=n;
  const strokeGain=extra(s,after,'stroke')-strokeBonus(s);
  return {units:n,price,gain:continuous(s,after)-continuous(s),strokeGain,affordable:price<=s.cash};
}

export function quote(s:Lake,i:number,lot:Lot){
  return evaluate(s,i,lot);
}

export function nextUpgrade(s:Lake,i:number){
  const goal=milestones.find(m=>m>s.count[i]);
  if(goal===undefined)return;
  const offer=evaluate(s,i,goal-s.count[i]);
  if(offer)return {goal,...offer};
}

// Commands affect just this session. Reprice on purchase, never trust a preview.
export function buy(s:Lake,i:number,lot:Lot){
  return pay(s,i,quote(s,i,lot));
}
function pay(s:Lake,i:number,order:ReturnType<typeof quote>){
  if(!order?.affordable)return false;
  s.cash-=order.price;
  s.count[i]+=order.units;
  return true;
}

// Workshop orders install one new station. Only the station itself can
// expand it. Keep this boundary out of the simulation's bulk-buy primitive.
export type Counter='workshop'|'station';
export const onDisplay=(s:Lake,i:number)=>unlocked(s,i)&&s.count[i]===0&&
  (i===0||s.count[i-1]>0);
export function sale(s:Lake,counter:Counter,i:number,lot:Lot=1){
  if(!unlocked(s,i)||!remaining(s))return;
  const owned=s.count[i];
  if(counter==='workshop' ? !onDisplay(s,i)||lot!==1 : !owned)return;
  const offer=quote(s,i,lot);
  return offer&&{...offer,counter,i,owned,lot};
}

export type Sale=NonNullable<ReturnType<typeof sale>>;
export function confirmSale(s:Lake,preview:Sale){
  const {i,counter,lot,owned,units,price}=preview;
  if(!preview.affordable||s.count[i]!==owned)return false;
  const current=sale(s,counter,i,lot);
  if(!current?.affordable||current.units<units)return false;
  // With automatic income MAX may have grown since the last UI snapshot.
  // Honour only the quantity and price that the player actually saw.
  const exact=evaluate(s,i,units);
  if(!exact||exact.gain!==preview.gain||exact.strokeGain!==preview.strokeGain)return false;
  if(exact.price!==price||(lot!=='max'&&current.units!==units))return false;
  return pay(s,i,exact);
}

// Optional Tourism commissions. Signatures are cumulative mL; the latest
// accepted brief is the only one that can still have work outstanding.
export const commissions=[
  {id:'postcard',from:marks[1],goal:100_000*UNIT,reward:25_000*UNIT},
  {id:'retouch',from:marks[4],goal:300_000_000*UNIT,reward:75_000_000*UNIT},
  {id:'archive',from:marks[7],goal:50_000_000_000*UNIT,reward:12_500_000_000*UNIT},
] as const;
export function completed(s:Lake){
  const signed=s.signatures;
  if(!signed?.length)return 0;
  const last=signed.length-1;
  return extracted(s)<signed[last]+commissions[last].goal?last:signed.length;
}
export function assignment(s:Lake){
  const index=completed(s),job=commissions[index];
  if(!job||!remaining(s)||extracted(s)<job.from)return;
  const start=s.signatures?.[index];
  if(start===undefined&&remaining(s)<job.goal)return;
  return {index,...job,signed:start!==undefined,progress:start===undefined?0:extracted(s)-start};
}
export function sign(s:Lake,index:number){
  const offer=assignment(s);
  if(!offer||offer.index!==index||offer.signed)return false;
  s.signatures=[...(s.signatures??[]),extracted(s)];
  return true;
}
export function earnings(s:Lake){
  let bonus=0;
  for(let i=0,n=completed(s);i<n;i++)bonus+=commissions[i].reward;
  return bonus;
}

function debit(s:Lake,source:'manual'|'automatic',requested:number){
  const amount=Math.min(remaining(s),requested);
  const old=s.signatures?completed(s):0;
  s[source]+=amount;
  s.cash+=amount;
  // Only the crossing pays. The bonus is cash, never a second withdrawal.
  if(s.signatures&&completed(s)>old)s.cash+=commissions[old].reward;
  return amount;
}

// Call after a pointer/key edge or one controlled repeat. Critical rolls only
// begin once the first helper works. The first twelve fast clicks are predictable.
export function pump(s:Lake){
  if(!remaining(s))return 0;
  s.lastClick=s.tick;
  const rate=s.count.some(Boolean)?continuous(s):0;
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
  const critical=rate>0&&s.seed<.05*2**32;
  if(s.tick>=s.frenzyEnd&&rate>0){
    s.pressure++;
    if(s.pressure===100){s.frenzyEnd=s.tick+12*HZ;s.pressure=0}
  }
  const bonus=s.tick<s.frenzyEnd ? 2.5 :
    s.pressure>=50 ? 1.5 : s.pressure>=25 ? 1.35 : s.pressure>=10 ? 1.2 : 1;
  return debit(s,'manual',Math.round((UNIT+.04*rate)*bonus*(critical?3:1))+strokeBonus(s));
}

// Fixed 50 ms simulation steps, independent from display refresh rate. No
// catch-up on resume. Within one tick inputs precede the automatic withdrawal.
export function step(s:Lake){
  if(!remaining(s)||(!extracted(s)&&!s.count.some(Boolean)))return 0;
  const surge=purging(s);
  s.tick++;
  if(s.pressure&&s.tick-s.lastClick>3*HZ&&s.tick%5===0)s.pressure--;
  cycleDrop(s);
  const budget=continuous(s,s.count,surge)+s.remainder;
  s.remainder=budget%HZ;
  return debit(s,'automatic',Math.floor(budget/HZ));
}

// Check unlocks, non-overlapping orders and the exact bill including only
// earned premiums. No untrusted amounts or translated names in the save.
export function validLake(value:unknown):value is Lake {
  if(!value||typeof value!=='object')return false;
  const s=value as Lake;
  const within=(n:number,max:number,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  if(!within(s.manual,LAKE)||!within(s.automatic,LAKE-s.manual)||
     !within(s.seed,0xffffffff)||
     !within(s.tick,MAX_TICKS)||!within(s.remainder,HZ-1)||
     !within(s.pressure,99)||!within(s.lastClick,s.tick,-1)||
     !within(s.frenzyEnd,s.tick+12*HZ)||
     !Array.isArray(s.count)||s.count.length!==fleet.length)return false;
  if(s.manual<UNIT||s.lastClick<0)return false; // never save an unstarted lake
  if(remaining(s)>0&&s.tick>=MAX_TICKS)return false;
  if(s.valves!==undefined){
    if(!Array.isArray(s.valves)||s.valves.length!==fleet.length)return false;
    for(const [i,v] of s.valves.entries()){
      if(v!==null&&((v!=='flow'&&v!=='stroke')||s.count[i]<milestones[0]||extracted(s)<marks[0]))return false;
    }
  }
  if(s.signatures!==undefined){
    if(!Array.isArray(s.signatures)||s.signatures.length>commissions.length)return false;
    let end=0;
    for(const [i,start] of s.signatures.entries()){
      const job=commissions[i];
      if(!within(start,Math.min(LAKE-job.goal,extracted(s)),Math.max(end,job.from)))return false;
      end=start+job.goal;
    }
  }
  if(s.drop!==undefined){
    const d=s.drop;
    if(!d||typeof d!=='object'||Array.isArray(d)||!s.count.some(Boolean)||extracted(s)<marks[0]||
       !within(d.due,s.tick+130*HZ,DROP_WAIT))return false;
    if(d.hit===undefined){
      if(s.tick>=d.due+DROP_WINDOW)return false;
    }else if(!within(d.hit,Math.min(d.due+DROP_WINDOW-1,s.tick),Math.max(d.due,s.tick-DROP_DURATION)))return false;
  }
  const income=extracted(s)+earnings(s);
  if(!within(s.cash,income))return false;
  let budget=income-s.cash;
  for(let i=0;i<fleet.length;i++){
    if(!within(s.count[i],LIMIT))return false;
    for(let j=0;j<s.count[i];j++)if((budget-=cost[i][j])<0)return false;
  }
  return budget===0;
}
