import {useEffect,useRef,useState} from 'react';
import type {GameSettings} from '../game/types';
import './finale.css';
export function Finale({settings,exit}:{settings:GameSettings;exit:()=>void}){
 const [end,setEnd]=useState(false),music=useRef<HTMLAudioElement>(null),es=settings.language==='es';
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
 <div className="flight-frame"><img src={import.meta.env.BASE_URL+'finale/vuelo.webp'} alt={es?'Salida de Villa Cuenca':'Leaving Villa Cuenca'}/>
 <i className="blades"/><i className="blast"/>
 {Array.from({length:40},(_,i)=><b key={i} style={{left:56+i*17%42+'%',top:42+i%12+'%',animationDelay:-i*.19+'s'}}/>)}</div>
 {end?<div className="flight-end"><strong>VILLA CUENCA</strong><h1>{es?'¡NIVEL COMPLETADO!':'LEVEL COMPLETE!'}</h1>
 <p>{es?'Consumo de agua reducido a cero. La dirección se ha ido en helicóptero.':'Water consumption reduced to zero. Management left by helicopter.'}</p>
 <button onClick={exit}>{es?'Volver al menú':'Return to menu'}</button></div>:<button className="skip-flight" onClick={()=>setEnd(true)}>{es?'Saltar':'Skip'} · Esc</button>}</div>
}
