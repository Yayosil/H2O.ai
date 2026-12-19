import {useEffect,useRef,useState} from 'react';
import {translator,type Language} from '../game/i18n';
import type {GameState} from '../game/types';
import {FARE,fareText} from '../game/closeout';
import {serverSpriteName} from '../game/render/ConceptArt';
import {closeLines} from '../game/storyCalls';
import {retroAudio} from '../game/audio';
import {Phone} from './Phone';
import './closeout.css';

function Sale({state,language,settle}:{state:GameState;language:Language;settle:()=>void}){
 const sale=state.course!.sale!,t=translator(language);
 const [fraction,setFraction]=useState(0);
 const done=useRef(false);
 const settleRef=useRef(settle);
 settleRef.current=settle;
 useEffect(()=>{
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?900:4400;
   let elapsed=0,last=performance.now(),stamps=0;
   const timer=setInterval(()=>{
     const now=performance.now();
     if(!document.hidden)elapsed+=Math.min(now-last,100);
     last=now;
     const progress=Math.min(1,elapsed/duration);
     setFraction(progress);
     const count=Math.floor(progress*sale.sites.length);
     if(count>stamps){stamps=count;retroAudio.playDeposit(true,0)}
     if(elapsed>=duration+650&&!done.current){
       done.current=true;
       clearInterval(timer);
       settleRef.current();
     }
   },1000/30);
   return ()=>clearInterval(timer);
 },[sale]);
 const count=Math.floor(fraction*sale.sites.length);
 const value=fraction===1?FARE:Math.floor(state.money+sale.amount*fraction);
 return <div className="vc-liquidation" role="dialog" aria-modal="true" aria-label={t('close.selling')}>
   <section>
    <h2>{t('close.selling')}</h2>
    <div className="vc-auction">{sale.sites.map((id,i)=>
      <div key={id} className={i<count?'sold':''}><img alt="" src={import.meta.env.BASE_URL+'art/reboot/'+serverSpriteName(state.plots[id].hardwareLevel)+'.png'}/>
      {i<count&&<><strong>{t('close.sold')}</strong><i/><i/></>}<small>{id.replace('plot_','S')}</small></div>)}</div>
    <div className="vc-takeoff"><b>${value.toLocaleString(language==='es'?'es-AR':'en-US')}</b>
    <img alt="" src={import.meta.env.BASE_URL+'art/reboot/corporate-helicopter.png'}/></div>
    <progress max={FARE} value={value}/>
   </section>
 </div>
}

export function Closeout({state,language,saveFailed,cancel,advance,fly}:{
  state:GameState;language:Language;saveFailed:boolean;cancel:()=>void;advance:()=>void;fly:()=>void
}){
 const [page,setPage]=useState(0);
 const stage=state.course!.closing;
 const t=translator(language);
 if(stage==='selling')return <Sale state={state} language={language} settle={advance}/>;
 const {cost,lines}=closeLines(state,language);
 const current=lines[page],last=page===lines.length-1, boarding=stage==='boarding';
 const label=last&&boarding?t('close.escape'):last&&state.money<FARE?t('close.confirm',{cost}):t('arrival.next');
 return <>
  {boarding&&<div className="vc-board-scene">
    <img alt="" src={import.meta.env.BASE_URL+'art/reboot/corporate-helicopter.png'}/>
    <strong>{t('close.fare',{cost:fareText(FARE,language)})}</strong>
  </div>}
  {saveFailed&&<div className="vc-save-alert" role="alert">{t('save.failed')}</div>}
  <Phone language={language} {...current} key={page} site="Villa Cuenca" mandatory={boarding}
    close={cancel} advance={!last?()=>setPage(page+1):boarding?fly:advance} label={label}/>
 </>;
}
