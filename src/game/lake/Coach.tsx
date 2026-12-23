import {useEffect,useRef,useState,type RefObject} from 'react';
import locals from './art/locals.png';
import type {Voice} from './refitTalk';
import {isEncounter} from './shore';
import operator from './art/operator.png';
import {availableTopics,script,Topic} from './lessons';
import type {Speaker} from './crew';
import {Lake} from './economy';
import {retroAudio as audio} from '../audio';
import {copy} from './copy';

// Reuse the fisher's first cel and Paco's existing expressions. No second
// cast member on deck and no dependence on the number of hired helpers.
function Portrait({actor,page}:{actor:Voice;page:number}){
  if(actor==='boss')return <span className="lake-boss" aria-hidden style={{backgroundImage:'url('+operator+')'}}/>;
  if(actor==='marina')return <span className="lake-marina" aria-hidden style={{backgroundImage:'url('+locals+')'}}/>;
  if(actor==='paco')return <span className="lake-paco" aria-hidden style={{backgroundPosition:page===1?'100% 0':'66.67% 0'}}/>;
  return <img src={'/art/reboot/dialogue-'+(actor==='lucas'?'lucas':'inspectora')+'.png'} alt=""/>;
}
const voices={boss:'villain',lucas:'tailor',solis:'kid',marina:'parents',paco:'paco'} as const;

export type Review={topic:Topic;id:number;start:number};
export function Coach({lake,lang,review,read,hidden,speaking,save,ring}:{
  speaking:RefObject<Speaker|null>;save:()=>void;ring:()=>void;
  lake:Lake;lang:'es'|'en';review:Review|null;read:Set<string>;hidden:boolean;
}){
  const options=availableTopics(lake);
  const [,redraw]=useState(0);
  const [page,turn]=useState(review?.start??0);
  const [done,finish]=useState(0);
  const [index,write]=useState(0);
  const active=useRef<Topic|null>(null);
  const timing=useRef({elapsed:0,spoken:0});
  const sounded=useRef<Topic|null>(null);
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
    timing.current={elapsed:0,spoken:0};write(0);
    if(!close&&page+1<script[topic].length){turn(page+1);return}
    if(!read.has(topic)){read.add(topic);save()}
    active.current=null;turn(0);
    if(request)finish(request.id);
    // Ensure a one-page automatic lesson can close even during idle.
    else redraw(n=>n+1);
  }
  useEffect(()=>{
    if(!topic||hidden||!actor)return;
    active.current=topic;
    speaking.current=actor==='lucas'||actor==='solis'?actor:null;
    if(!request&&!page&&sounded.current!==topic){
      sounded.current=topic;
      if(topic==='bell')ring();
      if(topic==='paco')audio.playLakeSignal('paco');
    }
    const timer=timing.current;
    let previous=performance.now();
    const id=window.setInterval(()=>{
      const now=performance.now(),ms=now-previous;
      previous=now;
      if(document.hidden)return;
      timer.elapsed+=Math.min(ms,120);
      const pos=Math.min(value.length,Math.floor(timer.elapsed/21));
      if(timer.spoken<pos){
        if(lake.tick&&pos%4<2&&timer.spoken%4>=2)audio.playComicTyping(voices[actor]);
        timer.spoken=pos;
        write(n=>Math.max(n,pos));
      }
      // A silent reaction is a comic beat, not a full page of reading.
      const minimum=isEncounter(topic)?3200:6200;
      if(!request&&timer.elapsed>(value==='…'?1100:Math.max(minimum,value.length*68)))advance();
    },42);
    return ()=>{clearInterval(id);speaking.current=null};
  },[topic,page,key,hidden,value]);
  if(!topic||hidden||!actor)return null;
  const t=copy[lang];
  const name={boss:t.boss,lucas:'Lucas',solis:'Solís',paco:'Don Paco',marina:'Marina'}[actor];
  return <aside className="lake-coach hud-glass" data-topic={topic} data-speaker={actor}>
    <button className="lake-talk" aria-label={name+': '+value} onClick={()=>{
      if(index<value.length){timing.current.spoken=value.length;write(value.length)}else advance();
    }}>
      <Portrait actor={actor} page={page}/>
      <span><b>{name}</b>{value.slice(0,index)}<i aria-hidden> ▸</i></span>
    </button>
    <button className="coach-close" aria-label={t.close} onClick={()=>advance(true)}>×</button>
  </aside>;
}
