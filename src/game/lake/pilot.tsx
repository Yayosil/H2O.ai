import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Pause,Play,X} from 'lucide-react';
import '../../index.css';
import '../../components/entry.css';
import './pilot.css';
import {retroAudio as audio} from '../audio';
import {startFrameLoop} from '../frameClock';
import {loadGameSettings} from '../types';
import {buy,contributions,depth,extracted,fleet,HZ,intake,Lake,Lot,marks,milestones,nextUpgrade,
  PRIME_TICKS,production,quote,remaining,siphon,UNIT,unlocked} from './economy';
import {copy} from './copy';
import {deckRenderer,loadDeck,W,H} from './deck';
import {bodies,sheets} from './fleetArt';
import {FleetMeter,siphonIndex,stations,tier} from './fleetMotion';
import {openPilot,PilotClock,PILOT_KEY} from './session';

const settings=loadGameSettings();
const lang=settings.language;
const t=copy[lang];
document.documentElement.lang=lang;
const locale=lang==='es'?'es-VE':'en-US';
const exact=new Intl.NumberFormat(locale,{maximumFractionDigits:3});
const short=new Intl.NumberFormat(locale,{maximumSignificantDigits:4});
const display=(n:number)=>exact.format(n/UNIT);
function fmt(n:number){
  if(n<100_000*UNIT)return display(n);
  const scale=n>=1e12?1e9:n>=1e9?1e6:1e3;
  const suffix=scale===1e9?(lang==='es'?' mil M':' B'):scale===1e6?' M':' k';
  return short.format(n/UNIT/scale)+suffix;
}
// Condense only the moving labels. Hover and shop retain the full rate.
const receiptText=(amount:number)=>amount>=1e6&&amount<1e8
  ?short.format(amount/UNIT):fmt(amount);
const time=(ticks:number)=>[Math.floor(ticks/HZ/60),Math.floor(ticks/HZ)%60]
  .map(x=>String(x).padStart(2,'0')).join(':');

function FleetReadout({lake,meter}:{lake:Lake;meter:FleetMeter}){
  const [hover,inspect]=useState<number|null>(null);
  const read=contributions(lake);
  return <>{stations.map(({x,y,w,h},i)=>{
    const passive=i===siphonIndex;
    const n=passive?Number(read.siphon>0):lake.count[i];
    if(!n)return null;
    const now=read.sources[i]??read.siphon;
    const name=passive?t.siphon:t.items[fleet[i].id];
    const next=passive?undefined:quote(lake,i,1);
    const label=name+(passive?'':' ×'+n);
    const rec=meter.records[i];
    const rank=tier(n);
    const value=t.supplies+' '+display(now)+' L/s';
    const gain=next?t.nextUnit+' +'+display(next.gain)+' L/s':'';
    return <div className="station" key={i} data-tier={rank} data-machine={fleet[i]?.id??'siphon'}
      style={{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'}}>
      <button type="button" className="station-target" aria-label={[label,value,gain].join(' ')}
        onMouseEnter={()=>inspect(i)} onMouseLeave={()=>inspect(null)}
        onFocus={()=>inspect(i)} onBlur={()=>inspect(null)}
        onClick={()=>inspect(i)}/>
      {!passive&&<span key={n} className="station-qty">×{n}
        {rank>0&&<span className="station-grade">{rank>3?'◆'+rank:'◆'.repeat(rank)}</span>}
      </span>}
      {rec.litresML>0&&lake.tick-rec.tick<HZ&&hover!==i&&
        <span className="station-litres" key={'L'+rec.tick}>+{receiptText(rec.litresML)} L</span>}
      {hover===i&&<div className="station-info" role="tooltip">
        <b>{label}</b>
        <em>{value}</em>
        {n>1&&<span>{t.each} · {display(now/n)} L/s</span>}
        {next&&<strong>{gain}</strong>}
        {next&&i>0&&lake.count[i-1]>0&&n<100&&<small>{t.link}</small>}
        {passive&&<small>{t.idle}</small>}
      </div>}
    </div>;
  })}</>;
}

function MachineIcon({index}:{index:number}){
  const [x,y,w,h]=bodies[index];
  return <i className="station-thumb" aria-hidden style={{backgroundImage:'url('+sheets[0]+')',
    aspectRatio:w+'/'+h,backgroundSize:1536/w*100+'% '+1024/h*100+'%',
    backgroundPosition:x/(1536-w)*100+'% '+y/(1024-h)*100+'%'}}/>;
}

function Workshop({lake,order,close}:{lake:Lake;order:(i:number,lot:Lot)=>void;close:()=>void}){
  const {sources}=contributions(lake);
  const [lot,select]=useState<Lot>(1);
  return <aside className="lake-shop hud-glass">
    <header><strong>{t.shop}</strong><span>${fmt(lake.cash)}</span>
      <button className="pixel-btn" onClick={close} aria-label={t.close}><X/></button></header>
    <nav>{([1,10,25,100,'max'] as const).map(q=>
      <button className="pixel-btn" key={q} aria-pressed={lot===q}
        onClick={()=>select(q)}>{q==='max'?t.max:'×'+q}</button>)}</nav>
    <div className="lake-orders">{fleet.map(({id},i)=>{
      if(!unlocked(lake,i))return null;
      const n=lake.count[i],offer=quote(lake,i,lot);
      const upgrade=nextUpgrade(lake,i);
      return <button key={id} className="pixel-btn lake-deal" disabled={!offer?.affordable}
        title={offer?t.nextPrice+': $'+display(offer.price)+' · '+t.gain+': +'+display(offer.gain)+' L/s'+(i>0&&n<100&&lake.count[i-1]?' · '+t.link:''):''}
        onClick={()=>order(i,lot)}>
        <MachineIcon key={n} index={i}/>
        <b>{t.items[id]}</b><span aria-label={t.held}>×{n}</span>
        <em>{t.supplies} · {display(sources[i])} L/s</em>
        <span>{offer?t.gain+' +'+fmt(offer.gain)+' L/s':'—'}</span>
        <strong>{offer?'×'+offer.units+' · $'+fmt(offer.price):'—'}</strong>
        {upgrade&&<small>{t.next} · {upgrade.goal} (×{exact.format(1.45)}) · ${fmt(upgrade.price)}</small>}
      </button>;
    })}</div>
  </aside>;
}

function Pilot(){
  const [slot]=useState(()=>openPilot(()=>localStorage,crypto.getRandomValues(new Uint32Array(1))[0]));
  const s=slot.lake;
  const canvas=useRef<HTMLCanvasElement>(null);
  const workshopOpen=useRef(false);
  const [lake,project]=useState(()=>({...s,count:s.count.slice()}));
  const [fault,error]=useState(false);
  const [locked,lock]=useState(slot.locked);
  const [shop,setShop]=useState(false);
  function showShop(open:boolean){workshopOpen.current=open;setShop(open)}
  const [paused,setPaused]=useState(false);
  const pausedRef=useRef(false);
  const [ready,loaded]=useState(false);
  const [receipt,setReceipt]=useState({amount:0,id:0});
  const lastSound=useRef(-10);
  const save=()=>{if(!slot.save())lock(true)};
  const publish=()=>project({...s,count:s.count.slice()});
  const [meter]=useState(()=>new FleetMeter(s));
  const [clock]=useState(()=>new PilotClock(s,amount=>{
    if(!s.tick||!remaining(s))save();
    if(s.tick-lastSound.current>=3){
      audio.playWaterBubble(s.pressure/100);
      if(lastSound.current<0)audio.playDeposit(true);
      lastSound.current=s.tick;
    }
    setReceipt(prev=>({amount,id:prev.id+1}));
    publish();
  },(lake,paid)=>meter.sample(lake,paid)));
  const [notice,announce]=useState('');
  const until=useRef(0);
  function say(line:string){announce(line);until.current=s.tick+HZ*5}
  const toggle=()=>{
    if(!remaining(s))return;
    clock.release();save();pausedRef.current=!pausedRef.current;
    setPaused(pausedRef.current);
  };
  const press=(source:string)=>{
    if(pausedRef.current||document.hidden||!remaining(s))return;
    audio.unlockOnGesture();clock.press(source);
  };

  useEffect(()=>{
    audio.setAudioConfig({...settings,ambientVolume:0});
    let disposed=false;
    let render:ReturnType<typeof deckRenderer>|undefined;
    loadDeck().then(assets=>{
      if(!disposed){render=deckRenderer(canvas.current!,assets);render(s,0);loaded(true)}
    }).catch(()=>{if(!disposed)error(true)});
    let previous=0,saved=s.tick,snapshot=s.tick,d=depth(s),primed=s.tick>=PRIME_TICKS;
    const suspend=()=>{clock.release();previous=0;save()};
    const keyDown=(e:KeyboardEvent)=>{
      if(!render||e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.code==='Escape'&&!e.repeat){
        if(workshopOpen.current&&!pausedRef.current)showShop(false);
        else toggle();
      }
      if(e.code==='Enter'&&e.repeat&&e.target instanceof HTMLElement&&e.target.matches('.lake-pump'))e.preventDefault();
      if(e.code!=='Space'||(e.target instanceof HTMLElement&&e.target.closest('button:not(.lake-pump)')))return;
      e.preventDefault();
      if(!e.repeat)press('space');
    };
    const keyUp=(e:KeyboardEvent)=>{if(e.code==='Space')clock.release('space')};
    window.addEventListener('keydown',keyDown);
    window.addEventListener('keyup',keyUp);
    window.addEventListener('blur',suspend);
    window.addEventListener('pagehide',suspend);
    document.addEventListener('visibilitychange',suspend);
    const stop=startFrameLoop(now=>{
      if(!render||document.hidden||pausedRef.current){previous=0;return}
      const delta=previous?Math.max(0,now-previous):0;
      previous=now;
      if(d===marks.length)return;
      clock.advance(delta);
      render(s,Math.min(.1,delta/1000));
      const changed=d!==depth(s);
      if(!primed&&s.tick>=PRIME_TICKS){primed=true;say(t.auto)}
      if(changed){
        d=depth(s);audio.playUpgradeFanfare();
        say(d===1?t.shoal:t.places[d-1]+' · 0 L');
      }
      if(s.tick>=until.current&&until.current){announce('');until.current=0}
      if(changed||s.tick-saved>=3*HZ){save();saved=s.tick}
      if(changed||s.tick-snapshot>=2){publish();snapshot=s.tick}
    },()=>settings.frameLimit);
    return ()=>{
      disposed=true;stop();suspend();
      window.removeEventListener('keydown',keyDown);
      window.removeEventListener('keyup',keyUp);
      window.removeEventListener('blur',suspend);
      window.removeEventListener('pagehide',suspend);
      document.removeEventListener('visibilitychange',suspend);
    };
  },[clock,slot]);

  function order(i:number,lot:Lot){
    if(pausedRef.current)return;
    audio.unlockOnGesture();
    const n=s.count[i];
    if(!buy(s,i,lot))return;
    if(milestones.some(m=>n<m&&s.count[i]>=m))audio.playUpgradeFanfare();
    else audio.playPanelAction('purchase');
    if(i===0&&!n)say(t.working);
    save();publish();
  }
  function restart(){
    if(locked||!window.confirm(t.confirm)||!slot.save())return;
    try{localStorage.removeItem(PILOT_KEY);location.reload()}catch{lock(true)}
  }
  const area=intake(lake);
  const started=!!extracted(lake);
  const hired=lake.count.some(Boolean);
  const offer=quote(lake,0,1);
  const canHire=!!offer?.affordable;
  const rushing=lake.frenzyEnd>lake.tick;
  const task=!started?t.pump:!hired?(canHire?t.hire:t.saveUp):
    (lake.count[0]<5&&depth(lake)===0?t.first:t.places[area?.index??0]);
  return <main className="lake" style={{'--hud-alpha':Math.max(.65,settings.hudOpacity/100)} as React.CSSProperties}>
    <canvas width={W} height={H} ref={canvas}/>
    {fault&&<p role="alert">{t.missing}</p>}
    {ready&&area&&!paused&&<>
      <button className="lake-pump" aria-label={t.pump} title={t.hint}
        onPointerDown={e=>{
          if(e.button!==0||!e.isPrimary)return;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.pointer='yes';
          press('p'+e.pointerId);
        }}
        onBlur={e=>{delete e.currentTarget.dataset.pointer}}
        onKeyDown={e=>{delete e.currentTarget.dataset.pointer}}
        onPointerUp={e=>clock.release('p'+e.pointerId)}
        onPointerCancel={e=>clock.release('p'+e.pointerId)}
        onLostPointerCapture={e=>clock.release('p'+e.pointerId)}
        onClick={e=>{if(e.detail===0){press('enter');clock.release('enter')}}}
        onContextMenu={e=>e.preventDefault()}/>
      <section className="vc-paper lake-note">
        <b>{task}</b>
        {started&&(!hired&&!canHire?<small>{t.hint}</small>:
          <small title={display(area.water)+' L'}>{t.stage} {area.index+1}/{marks.length} · {fmt(area.water)} L</small>)}
        {started&&(hired||canHire)&&<progress aria-label={t.water} value={area.water} max={area.capacity}/>}
      </section>
      {started&&<>
        <button className="pixel-btn lake-pause" aria-label={t.pause} title={t.pause+' · Esc'} onClick={toggle}><Pause/></button>
        <FleetReadout lake={lake} meter={meter}/>
        <footer>
          <span title={'$'+display(lake.cash)}>{t.cash} <strong>{"$"}{fmt(lake.cash)}</strong></span>
          {!!production(lake)&&<span title={t.rate+': '+display(production(lake))+' L/s · '+t.siphon+': '+display(siphon(lake))+' L/s'}>
            {t.rate} <em>{fmt(production(lake))} L/s</em>
          </span>}
          {hired&&<span data-rush={rushing}>{rushing?t.rush:t.pressure} <strong>
            {rushing?'×'+exact.format(2.5)+' · '+Math.ceil((lake.frenzyEnd-lake.tick)/HZ)+' s':lake.pressure+'%'}</strong>
          </span>}
        </footer>
        {!hired&&canHire&&<button className="pixel-btn lake-hire" onClick={()=>order(0,1)}>
          {t.items.crew} · $12 <em>+{fmt(offer.gain)} L/s</em>
        </button>}
        {hired&&!shop&&<button className="pixel-btn lake-open" onClick={()=>showShop(true)}>{t.shop}
          {fleet.some((_,i)=>quote(lake,i,1)?.affordable)?' !':''}</button>}
        {hired&&shop&&<Workshop lake={lake} order={order} close={()=>showShop(false)}/>}
        {notice&&<output className="lake-news hud-glass">{notice}</output>}
        {receipt.id>0&&<div className="lake-receipt" key={receipt.id}>+{fmt(receipt.amount)} L</div>}
      </>}
    </>}
    {ready&&(paused||!area)&&<div className="lake-modal">
      <section className="hud-glass">
        <h1>{area?t.pause:t.complete}</h1>
        {!area&&<p>{t.dry}</p>}
        <p>{t.cash} · ${display(lake.cash)}</p>
        <p>{t.total} · {display(extracted(lake))} L</p>
        <p>{t.water} · {display(remaining(lake))} L</p>
        <p>{t.time} · {time(lake.tick)}</p>
        {area&&<><p>{t.hint}</p><button className="pixel-btn" onClick={toggle}><Play/>{t.resume}</button></>}
        {!locked&&<button className="pixel-btn" onClick={restart}>{t.restart}</button>}
      </section>
    </div>}
    {locked&&<p role="alert">{t.warning}</p>}
  </main>;
}
if(import.meta.env.DEV){
  const root=createRoot(document.getElementById('root')!);
  root.render(<Pilot/>);
  import.meta.hot?.dispose(()=>root.unmount());
}
