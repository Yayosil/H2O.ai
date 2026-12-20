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
export function flow(count:readonly number[]){
  let sum=0;
  for(let i=0;i<fleet.length;i++)sum+=line(count,i);
  return effective(sum);
}

// Differences of rounded running subtotals conserve even the final mL/s.
// No arbitrary split of a synergy into two separate source payments.
export function contributions(s:Lake){
  const active=remaining(s)>0;
  let subtotal=0,paid=0;
  const sources=fleet.map((_,i)=>{
    subtotal+=active?line(s.count,i):0;
    const current=effective(subtotal),part=current-paid;
    paid=current;
    return part;
  });
  return {sources,siphon:siphon(s),total:paid+siphon(s)};
}

// Lucas primes a gravity siphon after the operator starts pumping. The
// compressor ramps only while the simulation runs. No offline catch-up.
export const PRIME_TICKS=30*HZ;
export function siphon(s:Lake){
  if(!extracted(s)||s.tick<PRIME_TICKS||!remaining(s))return 0;
  const seconds=(s.tick-PRIME_TICKS)/HZ;
  return Math.ceil((25*UNIT/204)*Math.exp(seconds/204));
}
export function production(s:Lake,count=s.count){
  return remaining(s)>0 ? flow(count)+siphon(s) : 0;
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
  return {units:n,price,gain:production(s,after)-production(s),affordable:price<=s.cash};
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
  if(exact?.price!==price||(lot!=='max'&&current.units!==units))return false;
  return pay(s,i,exact);
}

function debit(s:Lake,source:'manual'|'automatic',requested:number){
  const amount=Math.min(remaining(s),requested);
  s[source]+=amount;
  s.cash+=amount;
  return amount;
}

// Call after a pointer/key edge or one controlled repeat. Critical rolls only
// begin once the first helper works. The first twelve fast clicks are predictable.
export function pump(s:Lake){
  if(!remaining(s))return 0;
  s.lastClick=s.tick;
  const rate=s.count.some(Boolean)?production(s):0;
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
  const critical=rate>0&&s.seed<.05*2**32;
  if(s.tick>=s.frenzyEnd&&rate>0){
    s.pressure++;
    if(s.pressure===100){s.frenzyEnd=s.tick+12*HZ;s.pressure=0}
  }
  const bonus=s.tick<s.frenzyEnd ? 2.5 :
    s.pressure>=50 ? 1.5 : s.pressure>=25 ? 1.35 : s.pressure>=10 ? 1.2 : 1;
  return debit(s,'manual',Math.round((UNIT+.04*rate)*bonus*(critical?3:1)));
}

// Fixed 50 ms simulation steps, independent from display refresh rate. No
// catch-up on resume. Within one tick inputs precede the automatic withdrawal.
export function step(s:Lake){
  if(!remaining(s)||(!extracted(s)&&!s.count.some(Boolean)))return 0;
  s.tick++;
  if(s.pressure&&s.tick-s.lastClick>3*HZ&&s.tick%5===0)s.pressure--;
  const budget=production(s)+s.remainder;
  s.remainder=budget%HZ;
  return debit(s,'automatic',Math.floor(budget/HZ));
}

// Pilot saves have no discounts or other sinks. Rebuild the bill instead of
// trusting a second balance or relying on translated names.
export function validLake(value:unknown):value is Lake {
  if(!value||typeof value!=='object')return false;
  const s=value as Lake;
  const within=(n:number,max:number,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  if(!within(s.manual,LAKE)||!within(s.automatic,LAKE-s.manual)||
     !within(s.cash,extracted(s))||!within(s.seed,0xffffffff)||
     !within(s.tick,MAX_TICKS)||!within(s.remainder,HZ-1)||
     !within(s.pressure,99)||!within(s.lastClick,s.tick,-1)||
     !within(s.frenzyEnd,s.tick+12*HZ)||
     !Array.isArray(s.count)||s.count.length!==fleet.length)return false;
  if(s.manual<UNIT||s.lastClick<0)return false; // never save an unstarted lake
  if(remaining(s)>0&&s.tick>=MAX_TICKS)return false;
  let budget=extracted(s)-s.cash;
  for(let i=0;i<fleet.length;i++){
    if(!within(s.count[i],LIMIT))return false;
    for(let j=0;j<s.count[i];j++)if((budget-=cost[i][j])<0)return false;
  }
  return budget===0;
}
