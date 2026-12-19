import {portraitCell, type Mood} from '../game/expressions';
import {useEffect,useRef,useState} from 'react';
import {retroAudio} from '../game/audio';
import {translator,type Language} from '../game/i18n';
import './calls.css';
import {village} from '../game/types';

export function Phone({speaker,mood,language,text,site,close,advance,label,silent=false,disabled=false,mandatory=false,outgoing=false}:{
 mandatory?:boolean; outgoing?:boolean; mood:Mood; speaker:'lucas'|'solis'|'hero'|typeof import('../game/visits').visitors[number];language:Language;text:string;site?:string;close:()=>void;advance:()=>void;label?:string;silent?:boolean;disabled?:boolean
}){
 const t=translator(language),[count,setCount]=useState(0),rang=useRef(false);
 const cell=portraitCell(speaker,mood);
 const name=speaker==='solis'?t('phone.solis'):speaker==='hero'?t('arrival.hero'):speaker==='lucas'?t('arrival.lucas'):village[language].find(n=>n.id===speaker)?.name;
 const done=count>=text.length,button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   if(!silent&&!site&&!rang.current){rang.current=true;retroAudio.phoneSound('ring')}
   button.current?.focus();
 },[]);
 useEffect(()=>{
   if(done)return;
   let i=0;
   const timer=window.setInterval(()=>{
     if(document.hidden)return;
     i++;setCount(i);
     if(i%3===1&&text[i-1]?.trim())retroAudio.phoneSound(speaker==='hero'?'hero':speaker==='solis'?'solis':'lucas');
     if(i>=text.length)clearInterval(timer);
   },30);
   return ()=>clearInterval(timer);
 },[done,text,speaker]);
 const next=()=>{if(!done)setCount(text.length);else if(!disabled)advance()};
 useEffect(()=>{
   const key=(e:KeyboardEvent)=>{
     if(!['Escape','Space','Enter'].includes(e.code))return;
     e.preventDefault();e.stopImmediatePropagation();
     if(e.repeat)return;
     if(e.code==='Escape'){if(!mandatory)close()}
     else if(e.code==='Enter'&&document.activeElement===button.current?.previousElementSibling)close();
     else next();
   };
   window.addEventListener('keydown',key,true);
   return ()=>window.removeEventListener('keydown',key,true);
 });
 return <div className="vc-phone"><article className={speaker+(mandatory?' boarding':'')} role="dialog" aria-modal="true" aria-label={name}>
 {cell?<div className="vc-expression" style={{
    backgroundImage:`url("${import.meta.env.BASE_URL}art/reboot/${cell.name}.png")`,
    backgroundSize:`${51200/cell.size}% auto`,
    backgroundPosition:`${100*cell.x/(512-cell.size)}% ${100*cell.y/(512-cell.size)}%`,
 }} />:speaker==='hero'?<div className="vc-hero-face"/>:<img alt="" src={import.meta.env.BASE_URL+'art/reboot/dialogue-'+(speaker==='solis'?'inspectora':speaker)+'.png'}/>}
 <div><header>{name}<small>{site||t(outgoing?'phone.outgoing':'phone.active')}</small></header>
 <p aria-label={text} onClick={()=>setCount(text.length)}><span aria-hidden>{text.slice(0,count)}<span style={{visibility:'hidden'}}>{text.slice(count)}</span></span></p>
 <footer>{!mandatory&&<button className="quiet" onClick={close}>{site?t('arrival.cancel'):t('phone.hang')}</button>}
 <button ref={button} disabled={done&&disabled} onClick={next}>{!done?t('phone.reveal'):label||t('phone.next')}</button></footer></div></article></div>
}
