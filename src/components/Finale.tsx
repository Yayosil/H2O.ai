import {useEffect,useRef,useState} from 'react';
import type {GameSettings} from '../game/types';
import './finale.css';
import {activeSeconds,clockText,fareText} from '../game/closeout';
import {translator} from '../game/i18n';
import type {Course} from '../game/entry';
export function Finale({settings,exit,course}:{settings:GameSettings;exit:()=>void;course:Course}){
 const [end,setEnd]=useState(false),music=useRef<HTMLAudioElement>(null),t=translator(settings.language);
 const active=activeSeconds(course);
 useEffect(()=>{
  const audio=music.current!;
  audio.volume=settings.masterVolume*settings.musicVolume/10000;audio.muted=settings.muted;
  if(end){audio.pause();return}
  audio.play().catch(()=>{});
  const timer=setTimeout(()=>setEnd(true),14300);
  const key=(e:KeyboardEvent)=>{e.stopImmediatePropagation();if(e.code==='Escape')setEnd(true)};
  window.addEventListener('keydown',key,true);
  return ()=>{clearTimeout(timer);audio.pause();window.removeEventListener('keydown',key,true)};
 },[end]);
 return <div className="flight"><audio ref={music} src={import.meta.env.BASE_URL+'finale/ultima-gota.mp3'}/>
 <div className="flight-frame"><img src={import.meta.env.BASE_URL+'finale/vuelo.webp'} alt={t('close.leaving')}/>
 <i className="blades"/><i className="blast"/>
 {Array.from({length:40},(_,i)=><b key={i} style={{left:56+i*17%42+'%',top:42+i%12+'%',animationDelay:-i*.19+'s'}}/>)}</div>
 {end?<div className="flight-end"><strong>VILLA CUENCA</strong><h1>{t('close.level')}</h1>
 <p>{t('close.motto')}</p>
 <dl>{[[t('close.active'),clockText(active)],[t('close.total'),clockText(Math.max(active,course.totalSeconds??0))],
   ...(course.sale?[[t('close.saleTotal'),fareText(course.sale.amount,settings.language)]]:[])].map(([label,value])=>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
 {course.partialClock&&<small>{t('close.partial')}</small>}
 <button onClick={exit}>{t('close.exit')}</button></div>:<button className="skip-flight" onClick={()=>setEnd(true)}>{t('close.skip')} · Esc</button>}</div>
}
