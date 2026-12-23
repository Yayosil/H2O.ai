import {bench,hasBench} from './stern';
import {hasTitan} from './titan';
import {hasFactory} from './factory';
import {port} from './relief';
import {berths,Speaker} from './crew';
import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Pause,Play,X} from 'lucide-react';
import '../../index.css';
import '../../components/entry.css';
import './pilot.css';
import {retroAudio as audio} from '../audio';
import {startFrameLoop} from '../frameClock';
import {loadGameSettings} from '../types';
import {confirmSale,sale,Sale,contributions,depth,extracted,fleet,HZ,intake,Lake,Lot,marks,milestones,nextUpgrade,
  production,quote,remaining,siphon,onDisplay,unlockVolume,
  setValve,sign,Valve,valvePreview,assignment,completed,earnings,commissions,
  catchDrop,dropReady,purging,purgeRate,DROP_DURATION,DROP_PERCENT} from './economy';
import {money,volume,rate,receipt as receiptText} from './numbers';
import {tourism} from './tourism';
import {Valves,ValveTag,Envelope,Contract} from './Equipment';
import {Coach,Review} from './Coach';
import {isEncounter,SchoolBell} from './shore';
import {availableTopics,script} from './lessons';
import {mooring} from './basin';
import {copy} from './copy';
import {deckRenderer,loadDeck,W,H} from './deck';
import {stationArt} from './fleetArt';
import {addStroke,FleetMeter,jump,receiptTicks,siphonIndex,stations,type Stroke,tier} from './fleetMotion';
import {openPilot,PilotClock,PILOT_KEY} from './session';

const settings=loadGameSettings();
const lang=settings.language;
const t=copy[lang],brief=tourism[lang];
document.documentElement.lang=lang;
const time=(ticks:number)=>[Math.floor(ticks/HZ/60),Math.floor(ticks/HZ)%60]
  .map(x=>String(x).padStart(2,'0')).join(':');

function crewTarget({x,y,height}:typeof berths[keyof typeof berths]){
  return {left:(x-54)/W*100+'%',top:(y-height-6)/H*100+'%',width:104/W*100+'%',height:(height+12)/H*100+'%'};
}

type Panel='workshop'|'tourism'|number|null;
const extraStroke=(n:number)=>n?' · +'+volume(n)+brief.perStroke:'';

function animateLitres(root:HTMLElement,tick:number,calm:boolean){
  root.querySelectorAll<HTMLElement>('[data-credit]').forEach(node=>{
    const {height,scale,opacity}=jump(tick-Number(node.dataset.credit),calm);
    node.style.opacity=String(opacity);
    node.style.transform=`translate(-50%,calc(var(--rise) * ${-height})) scale(${scale})`;
  });
}

function FleetReadout({lake,meter,select,panel}:{lake:Lake;meter:FleetMeter;select:(key:Panel)=>void;panel:Panel}){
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
    const value=t.supplies+' '+rate(now);
    const spec=valvePreview(lake,i);
    const mode=spec?.active;
    const tuning=mode?brief[mode]+' +'+(mode==='flow'?rate(spec.flow):volume(spec.stroke)+brief.perStroke):'';
    const gain=next?t.nextUnit+' +'+rate(next.gain)+extraStroke(next.strokeGain):'';
    return <div className="station" key={i} data-tier={rank} data-mode={mode??undefined} data-machine={fleet[i]?.id??'siphon'}
      style={{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'}}>
      <button type="button" className="station-target" aria-label={[label,value,tuning,gain].join(' ')}
        onMouseEnter={()=>inspect(i)} onMouseLeave={()=>inspect(null)}
        onFocus={()=>inspect(i)} onBlur={()=>inspect(null)}
        aria-expanded={passive?undefined:panel===i}
        onClick={()=>{if(passive)inspect(i);else select(panel===i?null:i)}}/>
      {!passive&&<span key={n} className="station-qty">{mode&&<ValveTag mode={mode}/>}×{n}
        {rank>0&&<span className="station-grade">{rank>3?'◆'+rank:'◆'.repeat(rank)}</span>}
      </span>}
      {rec.litresML>0&&lake.tick-rec.tick<receiptTicks&&(hover!==i||panel===i)&&
        <span className="station-litres" data-credit={rec.tick} key={'L'+rec.tick}>+{receiptText(rec.litresML)}</span>}
      {hover===i&&panel!==i&&<div className="station-info" role="tooltip">
        <b>{label}</b>
        <em>{value}</em>
        {n>1&&<span>{t.each} · {rate(now/n)}</span>}
        {tuning&&<span>{tuning}</span>}
        {next&&<strong>{gain}</strong>}
        {next&&i>0&&lake.count[i-1]>0&&n<100&&<small>{t.link}</small>}
        {passive&&<small>{t.idle}</small>}
      </div>}
    </div>;
  })}</>;
}

function MachineIcon({index,count}:{index:number;count:number}){
  const {url,cell:[x,y,w,h]}=stationArt(index,count);
  return <i className="station-thumb" aria-hidden style={{backgroundImage:'url('+url+')',
    aspectRatio:w+'/'+h,backgroundSize:1536/w*100+'% '+1024/h*100+'%',
    backgroundPosition:x/(1536-w)*100+'% '+y/(1024-h)*100+'%'}}/>;
}

function Workshop({lake,panel,order,close,choose}:{
  lake:Lake; panel:'workshop'|number; choose:(i:number,m:Valve)=>void; order:(offer:Sale)=>void; close:()=>void;
}){
  const {sources}=contributions(lake);
  const [lot,select]=useState<Lot>(1);
  const install=panel==='workshop';
  const list=fleet.flatMap((_,i)=>install
    ? onDisplay(lake,i)?[i]:[]
    : panel===i?[i]:[]);
  const next=fleet.findIndex((_,i)=>lake.count[i]===0);
  return <aside className="lake-shop hud-glass" data-panel={install?'workshop':'station'}>
    <header><strong>{install?t.shop:t.upgrade}</strong><span>${money(lake.cash)}</span>
      <button className="pixel-btn" autoFocus onClick={close} aria-label={t.close}><X/></button></header>
    {!install&&<nav>{([1,10,25,100,'max'] as const).map(q=>
      <button className="pixel-btn" key={q} aria-pressed={lot===q}
        onClick={()=>select(q)}>{q==='max'?t.max:'×'+q}</button>)}</nav>}
    <div className="lake-orders">
    {!list.length&&<p>{next<0?t.noNew:t.untilNext+' '+volume(unlockVolume(next)-extracted(lake),'left')+'.'}</p>}
    {list.map(i=>{
      const {id}=fleet[i],n=lake.count[i];
      const offer=sale(lake,install?'workshop':'station',i,install?1:lot);
      const upgrade=install?undefined:nextUpgrade(lake,i);
      return <button key={id} className="pixel-btn lake-deal" disabled={!offer?.affordable}
        title={offer?t.nextPrice+': $'+money(offer.price)+' · '+t.gain+': +'+rate(offer.gain)+extraStroke(offer.strokeGain)+(i>0&&n<100&&lake.count[i-1]?' · '+t.link:''):''}
        onClick={()=>offer&&order(offer)}>
        <MachineIcon key={n} index={i} count={n}/>
        <b>{t.items[id]}</b><span aria-label={t.held}>{install?(i<2?t.roster:t.install):'×'+n}</span>
        {!install&&<em>{t.supplies} · {rate(sources[i])}</em>}
        <span>{offer?t.gain+' +'+rate(offer.gain):'—'}</span>
        <strong>{offer?'×'+offer.units+' · $'+money(offer.price):'—'}</strong>
        {!!offer?.strokeGain&&<small>+{volume(offer.strokeGain)}{brief.perStroke}</small>}
        {upgrade&&<small>{t.next} · {upgrade.goal} (+45%) · ${money(upgrade.price)}</small>}
      </button>;
    })}
    {typeof panel==='number'&&<Valves lake={lake} index={panel} lang={lang} choose={choose}/>}
    </div>
  </aside>;
}

function PressureDrop({lake,tap}:{lake:Lake;tap:(due:number)=>void}){
  const d=lake.drop;
  if(!d)return null;
  const loc={left:port.x/W*100+'%',top:(port.y-92)/H*100+'%'};
  const desc=t.bonus+' +'+DROP_PERCENT+'% · '+DROP_DURATION/HZ+' s';
  if(dropReady(lake))return <button className="lake-drop" type="button" style={loc}
    aria-label={t.collect+' · '+desc} title={t.collect+' · '+desc} aria-keyshortcuts="G"
    onClick={()=>tap(d.due)}><kbd>G</kbd></button>;
  if(!purging(lake))return null;
  const ticks=d.hit!+DROP_DURATION-lake.tick;
  const amount='+'+rate(purgeRate(lake));
  return <div className="lake-purge" style={loc} title={t.bonus+' · '+amount}>
    <b>+{DROP_PERCENT}%</b> · {Math.ceil(ticks/HZ)} s
    <i style={{width:ticks/DROP_DURATION*100+'%'}}/>
  </div>;
}

function Pilot(){
  const [slot]=useState(()=>openPilot(()=>localStorage,crypto.getRandomValues(new Uint32Array(1))[0]));
  const s=slot.lake;
  const canvas=useRef<HTMLCanvasElement>(null);
  const speaking=useRef<Speaker|null>(null);
  const activePanel=useRef<Panel>(null);
  const [lake,project]=useState(()=>({...s,count:s.count.slice()}));
  const [fault,error]=useState(false);
  const [locked,lock]=useState(slot.locked);
  const [panel,setPanel]=useState<Panel>(null);
  function selectPanel(next:Panel){
    if(next!==null)clock.release();
    activePanel.current=next;setPanel(next);
  }
  const [review,setReview]=useState<Review|null>(null);
  const history=useRef({lucas:0,solis:0});
  function consult(person:'lucas'|'solis'|'rack'){
    selectPanel(null);audio.unlockOnGesture();
    const known=availableTopics(s,true);
    const topics=known.filter(id=>script[id][0][0]===person).reverse();
    // Shore stories stay accessible even after a bulk refit fills the log.
    const list=[...topics.filter(isEncounter),...topics.filter(id=>!isEncounter(id))];
    // Replay the newest installed hull changes before the machine catalog.
    for(const key of ['factory','titan'] as const){
      const at=list.indexOf(key);
      if(at>0)list.unshift(...list.splice(at,1));
    }
    const topic=person==='rack'?(extracted(s)?'control':'landing'):
      list.length?list[history.current[person]++%list.length]:'landing';
    setReview(prev=>({topic,start:person==='lucas'&&topic==='landing'?1:0,id:(prev?.id??0)+1}));
  }
  const [paused,setPaused]=useState(false);
  const pausedRef=useRef(false);
  const [ready,loaded]=useState(false);
  const vessel=useRef<HTMLDivElement>(null);
  const [receipts,setReceipts]=useState<Stroke[]>([]);
  const lastSound=useRef(-10);
  const settled=useRef(completed(s));
  const save=()=>{if(!slot.save())lock(true)};
  const publish=()=>project({...s,count:s.count.slice()});
  const [bell]=useState(()=>new SchoolBell());
  const [meter]=useState(()=>new FleetMeter(s));
  const [clock]=useState(()=>new PilotClock(s,amount=>{
    if(!s.tick||!remaining(s))save();
    if(s.tick-lastSound.current>=3){
      audio.playWaterBubble(s.pressure/100);
      if(lastSound.current<0)audio.playDeposit(true);
      lastSound.current=s.tick;
    }
    const tick=s.tick;
    setReceipts(prev=>addStroke(prev,amount,tick));
    publish();
  },(lake,paid)=>meter.sample(lake,paid)));
  const [notice,announce]=useState('');
  const until=useRef(0);
  function say(line:string){announce(line);until.current=s.tick+HZ*3}
  function choose(i:number,mode:Valve){
    if(pausedRef.current||activePanel.current!==i||!setValve(s,i,mode))return;
    audio.unlockOnGesture();audio.playPanelAction(mode==='flow'?'cooling':'hardware');
    save();publish();
  }
  function tap(due:number){
    if(pausedRef.current||document.hidden||!catchDrop(s,due))return;
    audio.unlockOnGesture();audio.playPanelAction('cooling');
    say(t.bonus+' · +'+rate(purgeRate(s)));
    save();publish();
  }
  function accept(index:number){
    if(pausedRef.current||activePanel.current!=='tourism'||!sign(s,index))return;
    audio.unlockOnGesture();audio.playPanelAction('purchase');
    save();publish();
  }
  const toggle=()=>{
    if(!remaining(s))return;
    selectPanel(null);clock.release();save();pausedRef.current=!pausedRef.current;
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
      if(!disposed){render=deckRenderer(canvas.current!,assets,meter);render(s,0);loaded(true)}
    }).catch(()=>{if(!disposed)error(true)});
    let visibleDrop=dropReady(s),boosted=purging(s);
    let previous=0,saved=s.tick,snapshot=s.tick,d=depth(s);
    const suspend=()=>{clock.release();previous=0;save()};
    const keyDown=(e:KeyboardEvent)=>{
      if(!render||e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.code==='KeyG'&&!e.repeat&&dropReady(s)){
        e.preventDefault();tap(s.drop!.due);return;
      }
      if(e.code==='Escape'&&!e.repeat){
        if(activePanel.current!==null&&!pausedRef.current)selectPanel(null);
        else toggle();
      }
      if(e.code==='Enter'&&e.repeat&&e.target instanceof HTMLElement&&e.target.closest('button'))e.preventDefault();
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
    const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop=startFrameLoop(now=>{
      if(!render||document.hidden||pausedRef.current){previous=0;return}
      const delta=previous?Math.max(0,now-previous):0;
      previous=now;
      if(d===marks.length)return;
      clock.advance(delta);
      if(vessel.current)animateLitres(vessel.current,clock.displayTick,calm.matches);
      const focus=activePanel.current;
      const swing=bell.update(clock.displayTick);
      if(swing.strike&&remaining(s))audio.playLakeSignal('bell');
      render(s,Math.min(.1,delta/1000),typeof focus==='number'?focus:-1,speaking.current,swing.angle);
      const changed=d!==depth(s);

      if(changed){
        d=depth(s);audio.playUpgradeFanfare();
        if(d<marks.length)say(t.places[d]);
      }
      const available=dropReady(s),active=purging(s);
      if(available!==visibleDrop||active!==boosted){
        if(available)audio.playPrChime();
        visibleDrop=available;boosted=active;
        save();publish();
      }
      const paid=completed(s);
      if(paid>settled.current){
        const order=commissions[paid-1];
        settled.current=paid;
        if(focus==='tourism')selectPanel(null);
        if(!changed)audio.playUpgradeFanfare();
        say(brief.paid+' · +$'+money(order.reward));
        save();publish();
      }
      else if(focus==='tourism'&&!assignment(s))selectPanel(null);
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
  },[clock,slot,bell]);

  function order(offer:Sale){
    const {i,counter}=offer;
    if(pausedRef.current||activePanel.current!==(counter==='workshop'?'workshop':i))return;
    audio.unlockOnGesture();
    const n=s.count[i];
    if(!confirmSale(s,offer))return;
    if(milestones.some(m=>n<m&&s.count[i]>=m))audio.playUpgradeFanfare();
    else audio.playPanelAction('purchase');
    if(!n){
      if(fleet[i].id==='reactor'||fleet[i].id==='vortex')history.current.lucas=0;
      selectPanel(null);
      if(i===0)say(t.working);
    }
    save();publish();
  }
  function restart(){
    if(locked||!window.confirm(t.confirm)||!slot.save())return;
    try{localStorage.removeItem(PILOT_KEY);location.reload()}catch{lock(true)}
  }
  const {x,y,scale}=mooring(lake);
  const area=intake(lake);
  const output=production(lake);
  const rateHint=t.rate+': '+rate(output)+' · '+t.siphon+': '+rate(siphon(lake))+
    (purging(lake)?' · '+t.bonus+' +'+rate(purgeRate(lake)):'');
  const job=assignment(lake);
  const started=!!extracted(lake);
  const hired=lake.count.some(Boolean);
  const offer=sale(lake,'workshop',0);
  const canHire=!!offer?.affordable;
  const rushing=lake.frenzyEnd>lake.tick;
  const task=!started?t.pump:!hired?(canHire?t.hire:t.saveUp):
    (lake.count[0]<5&&depth(lake)===0?t.first:t.places[area?.index??0]);
  return <main className="lake" style={{'--hud-alpha':Math.max(.65,settings.hudOpacity/100)} as React.CSSProperties}>
    <canvas width={W} height={H} ref={canvas} onClick={()=>selectPanel(null)}/>
    {fault&&<p role="alert">{t.missing}</p>}
    {ready&&area&&<Coach key={review?.id??0} lake={lake} lang={lang} review={review}
      read={slot.read} speaking={speaking} save={save} ring={()=>bell.ring(clock.displayTick)} hidden={paused||(panel!==null&&panel!=='tourism')}/>}
    {ready&&area&&!paused&&<>
      <div ref={vessel} className="lake-vessel" data-factory={hasFactory(lake)} data-titan={hasTitan(lake)} style={{left:x/W*100+'%',top:y/H*100+'%',width:100*scale+'%',height:100*scale+'%'}}>
      <button className="lake-pump" aria-label={t.pump} title={t.hint}
        onPointerDown={e=>{
          if(e.button!==0||!e.isPrimary)return;
          selectPanel(null);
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
      {hasBench(lake)&&<button className="lake-contact bench" aria-label={t.bench} title={t.bench}
        style={{left:bench.x/W*100+'%',top:bench.y/H*100+'%',width:bench.w/W*100+'%',height:bench.h/H*100+'%'}}
        aria-expanded={panel==='workshop'} onClick={()=>selectPanel(panel==='workshop'?null:'workshop')}/>}
      <button className="lake-contact lucas" style={crewTarget(berths.lucas)} aria-label={t.manual} title={t.manual} onClick={()=>consult('lucas')}/>
      <button className="lake-contact solis" style={crewTarget(berths.solis)} aria-label={t.review} title={t.review} onClick={()=>consult('solis')}/>
      <button className="lake-contact rack" aria-label={t.route} title={t.route} onClick={()=>consult('rack')}/>
      {panel!=='workshop'&&job&&<Envelope job={job} lang={lang} open={panel==='tourism'}
        toggle={()=>selectPanel(panel==='tourism'?null:'tourism')}/>}
      <PressureDrop lake={lake} tap={tap}/>
      {started&&<FleetReadout lake={lake} meter={meter} select={selectPanel} panel={panel}/>}
      {receipts.map(({tick,lane,amount})=>lake.tick-tick<receiptTicks&&
        <div className="lake-receipt" data-credit={tick} data-lane={lane} key={tick}>+{receiptText(amount)}</div>)}
      </div>
      <section className="vc-paper lake-note">
        <b>{task}</b>
        {started&&(!hired&&!canHire?<small>{t.hint}</small>:
          <small title={volume(area.water,'left')}>{t.stage} {area.index+1}/{marks.length} · {volume(area.water,'left')}</small>)}
        {started&&(hired||canHire)&&<progress aria-label={t.water} value={area.water} max={area.capacity}/>}
      </section>
      {started&&<>
        <button className="pixel-btn lake-pause" aria-label={t.pause} title={t.pause+' · Esc'} onClick={toggle}><Pause/></button>

        <footer>
          <span title={'$'+money(lake.cash)}>{t.cash} <strong>{"$"}{money(lake.cash)}</strong></span>
          {!!output&&<span title={rateHint}>
            {t.rate} <em>{rate(output)}</em>
          </span>}
          {hired&&<span data-rush={rushing}>{rushing?t.rush:t.pressure} <strong>
            {rushing?'+150% · '+Math.ceil((lake.frenzyEnd-lake.tick)/HZ)+' s':lake.pressure+'%'}</strong>
          </span>}
        </footer>
        {(hired||canHire)&&panel===null&&<button className="pixel-btn lake-open" onClick={()=>selectPanel('workshop')}>{t.shop}
          {fleet.some((_,i)=>sale(lake,'workshop',i)?.affordable)?' !':''}</button>}
        {panel==='tourism'&&job&&<Contract key={job.index} job={job} lang={lang} accept={accept} close={()=>selectPanel(null)}/>}
        {panel!==null&&panel!=='tourism'&&<Workshop key={panel} panel={panel} lake={lake} order={order} choose={choose} close={()=>selectPanel(null)}/>}
        {notice&&<output className="lake-news hud-glass">{notice}</output>}

      </>}
    </>}
    {ready&&(paused||!area)&&<div className="lake-modal" data-dry={!area}>
      <section className="hud-glass">
        <h1>{area?t.pause:t.complete}</h1>
        {!area&&<><p>{t.dry}</p><p>{t.echo}</p></>}
        <p>{t.cash} · ${money(lake.cash)}</p>
        {completed(lake)>0&&<p>{brief.orders} · +${money(earnings(lake))}</p>}
        <p>{t.total} · {volume(extracted(lake),'done')}</p>
        <p>{t.water} · {volume(remaining(lake),'left')}</p>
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
