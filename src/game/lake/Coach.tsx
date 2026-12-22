import {useEffect,useRef,useState,type RefObject} from 'react';
import operator from './art/operator.png';
import {availableTopics,script,Topic} from './lessons';
import type {Speaker} from './crew';
import {Lake} from './economy';
import {retroAudio as audio} from '../audio';
import {copy} from './copy';

export type Review={topic:Topic;id:number;start:number};
export function Coach({lake,lang,review,read,hidden,speaking}:{
  speaking:RefObject<Speaker|null>;
  lake:Lake;lang:'es'|'en';review:Review|null;read:Set<string>;hidden:boolean;
}){
  const options=availableTopics(lake);
  const [,redraw]=useState(0);
  const [page,turn]=useState(review?.start??0);
  const [done,finish]=useState(0);
  const [index,write]=useState(0);
  const active=useRef<Topic|null>(null);
  const request=review&&review.id!==done?review:null;
  // A newer purchase cannot steal the current line. Deriving the remaining
  // queue from thresholds also handles crossing multiple marks in one stroke.
  const topic=request?.topic??active.current??options.find(id=>!read.has(id));
  const key=request?.id??0;
  const line=topic?script[topic][page]??script[topic][0]:null;
  const value=line?.[lang==='es'?1:2]??'';
  const actor=line?.[0];
  function advance(close=false){
    if(!topic)return;
    write(0);
    if(!close&&page+1<script[topic].length){turn(page+1);return}
    read.add(topic);
    active.current=null;turn(0);
    if(request)finish(request.id);
    // Ensure a one-page automatic lesson can close even during idle.
    else redraw(n=>n+1);
  }
  useEffect(()=>{
    if(!topic||hidden||!actor)return;
    active.current=topic;
    speaking.current=actor==='boss'?null:actor;
    let elapsed=0,previous=performance.now(),spoken=0;
    const id=window.setInterval(()=>{
      const now=performance.now(),ms=now-previous;
      previous=now;
      if(document.hidden)return;
      elapsed+=Math.min(ms,120);
      const pos=Math.min(value.length,Math.floor(elapsed/21));
      if(spoken<pos){
        if(lake.tick&&pos%4<2&&spoken%4>=2)audio.playComicTyping(actor==='boss'?'villain':actor==='lucas'?'tailor':'kid');
        spoken=pos;
        write(n=>Math.max(n,pos));
      }
      // A silent reaction is a comic beat, not a full page of reading.
      if(!request&&elapsed>(value==='…'?1100:Math.max(6200,value.length*68)))advance();
    },42);
    return ()=>{clearInterval(id);speaking.current=null};
  },[topic,page,key,hidden,value]);
  if(!topic||hidden||!actor)return null;
  const t=copy[lang];
  const name=actor==='boss'?t.boss:actor==='lucas'?'Lucas':'Solís';
  return <aside className="lake-coach hud-glass" data-topic={topic} data-speaker={actor}>
    <button className="lake-talk" aria-label={name+': '+value} onClick={()=>{
      if(index<value.length)write(value.length);else advance();
    }}>
      {actor==='boss'
        ?<span className="lake-boss" aria-hidden style={{backgroundImage:'url('+operator+')'}}/>
        :<img src={'/art/reboot/dialogue-'+(actor==='lucas'?'lucas':'inspectora')+'.png'} alt=""/>}
      <span><b>{name}</b>{value.slice(0,index)}<i aria-hidden> ▸</i></span>
    </button>
    <button className="coach-close" aria-label={t.close} onClick={()=>advance(true)}>×</button>
  </aside>;
}
