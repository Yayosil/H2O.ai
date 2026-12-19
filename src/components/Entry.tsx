import { drawOnda } from '../game/ondaArt';
import { rewardFrame, startFrameLoop } from '../game/frameClock';
import {useEffect,useRef,useState} from 'react';
import {translator} from '../game/i18n';
import {goals,journalTasks,stageList,sites} from '../game/entry';
import {getPlotNatureRemaining,type GameSettings,type GameState} from '../game/types';
import './entry.css';

const url=import.meta.env.BASE_URL+'entrada/';
const atlases=new Map<string,HTMLImageElement>();
function atlas(name:string){
 let a=atlases.get(name);
 if(!a){a=new Image();a.src=url+'sprites/'+name+'.png';atlases.set(name,a)}
 return a;
}
const sounds=new Map<string,HTMLAudioElement>();
export function cue(key:string,settings:GameSettings){
 if(settings.muted)return;
 let audio=sounds.get(key);
 if(!audio){audio=new Audio(url+'audio/'+key+'.wav');sounds.set(key,audio)}
 audio.volume=settings.masterVolume*settings.sfxVolume/10000;
 audio.currentTime=0;void audio.play().catch(()=>{});
}
export function warmEntry(){
 for(const id of ['baile','destellos','hallazgo','saludo','machete','pico','hacha','cubeta','carretilla','guia','tachado','obra','mejora'])atlas(id);
}
export type Reward={sprite:string;title:string;level?:number};
export function effect(ctx:CanvasRenderingContext2D,id:string,i:number,x:number,y:number,scale:number){
 const a=atlas(id);if(!a.naturalWidth)return;
 const w=a.naturalWidth/6,h=id==='mejora'?64:id==='guia'?32:150;
 ctx.drawImage(a,(i%6)*w,Math.floor(i/6)*h,w,h,Math.round(x-w*scale/2),Math.round(y-(w===180?117:h/2)*scale),Math.round(w*scale),Math.round(h*scale));
}
export function RewardView({gift,scene,x,y,close,settings,onda}:{onda?:boolean;gift:Reward;scene:HTMLCanvasElement;x:number;y:number;close:()=>void;settings:GameSettings}){
 const t=translator(settings.language);
 const ref=useRef<HTMLCanvasElement>(null);
 const [leaving,setLeaving]=useState(false);
 const exitTime=useRef<number|null>(null);
 function leave(){
  if(exitTime.current!==null)return;
  exitTime.current=performance.now();
  setLeaving(true);
 }
 const done=useRef(close);done.current=close;
 useEffect(()=>{
  const canvas=ref.current!,ctx=canvas.getContext('2d')!;
  let stop=()=>{},start=0,elapsed=0;
  const image=atlas(gift.sprite);
  function paint(now:number){
   if(!start){start=now;cue(gift.level?'nivel':'hallazgo',settings)}
   if(document.hidden){start=now;return}
   if(exitTime.current===null||gift.level)elapsed+=Math.min(65,now-start);
   start=now;
   const t=elapsed,w=canvas.width,h=canvas.height;
   const v=Math.min(1,t/440),f=v*v*(3-2*v);
   const z=1+1.4*f;
   const cx=w*(x+(0.5-x)*f),cy=h*(y+(.555-y)*f)
   ctx.imageSmoothingEnabled=false;
   ctx.fillStyle='#09162d';ctx.fillRect(0,0,w,h);
   ctx.drawImage(scene,cx-x*w*z,cy-y*h*z,w*z,h*z);
   ctx.fillStyle='rgba(9,22,45,'+(.72*f)+')';ctx.fillRect(0,0,w,h);
   const size=h/720;
   effect(ctx,'destellos',Math.floor(t/65)%18,cx,cy-100*size,2.1*f*size);
   const i=rewardFrame(!!gift.level,t,exitTime.current===null?undefined:Math.max(0,now-exitTime.current));
   effect(ctx,gift.sprite,i,cx,cy,(.75+1.65*f)*size);
   if(onda){
     const scale=(.75+1.65*f)*size;
     ctx.save();ctx.translate(Math.round(cx-90*scale),Math.round(cy-117*scale));ctx.scale(scale,scale);
     drawOnda(ctx,gift.sprite,i,false,now/1000);ctx.restore();
   }
  }
  function resize(){canvas.width=window.innerWidth;canvas.height=window.innerHeight}
  resize();window.addEventListener('resize',resize);
  let alive=true;image.decode().catch(()=>{}).then(()=>{if(alive)stop=startFrameLoop(paint)});
  return ()=>{alive=false;stop();window.removeEventListener('resize',resize);sounds.get(gift.level?'nivel':'hallazgo')?.pause()}
 },[gift,scene]);
 useEffect(()=>{
  if(leaving){const id=setTimeout(()=>done.current(),175);return()=>clearTimeout(id)}
  function key(e:KeyboardEvent){if(['Space','Enter','Escape'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)leave()}}
  window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true)
 },[leaving])
 return <div className={'vc-reward'+(leaving?' vc-out':'')} role="dialog" aria-modal="true" aria-label={gift.title}>
  <canvas ref={ref}/>
  <div className="vc-top"><b>VILLA CUENCA {gift.level?t('journal.105')+gift.level:''}</b><h1>{gift.level?t('journal.106'):t('journal.107')}</h1></div>
  <div className="vc-info"><strong>{gift.title}</strong>
  {gift.level&&<><b>{t('journal.108')}</b><div>{stageList('es')[gift.level-1].slice(1).map((s,i)=>{
   const icon=/Pico/.test(s)?'pick':/Hacha/.test(s)?'axe':/Cubeta/.test(s)?'bucket':/Carretilla/.test(s)?'cart':/Guantes/.test(s)?'hands':/Subsidio/.test(s)?'coin':null;
   return <span key={s} style={{animationDelay:(.25+i*.13)+'s'}}>{icon?<img alt="" src={import.meta.env.BASE_URL+'art/reboot/hud-'+icon+'.png'}/>:<i>✦</i>}{stageList(settings.language)[gift.level!-1][i+1]}</span>})}</div></>}
  </div><button onClick={leave}>{t('journal.109')}</button>
 </div>
}
export function Journal({state,settings,onLucas}:{state:GameState;settings:GameSettings;onLucas:()=>void}){
 const t=translator(settings.language);
 const c=state.course!,n=c.level,rows=journalTasks(state,getPlotNatureRemaining('plot_1',state).length,settings.language);
 const [hint,setHint]=useState(0);
 const key=n+':'+rows[0]?.id;
 const last=useRef({key,row:rows[0]?.text});
 const [cross,setCross]=useState('');
 useEffect(()=>{
  setHint(0);
  if(last.current.key!==key&&last.current.row){setCross(last.current.row);cue('tarea',settings)}
  last.current={key,row:rows[0]?.text};
  const finish=setTimeout(()=>setCross(''),850);
  if(c.dry)return ()=>clearTimeout(finish);
  const a=setTimeout(()=>{setHint(1);cue('guia',settings)},20000),b=setTimeout(()=>setHint(2),45000);
  return()=>{clearTimeout(finish);clearTimeout(a);clearTimeout(b)}
 },[key]);
 const hintKey=rows[0]?.hint;
 const advice=hintKey?t(hintKey):state.carriedWater>0?t('journal.114'):t('journal.115');
 return <section className="vc-paper"><strong>{t('journal.116')} {n}</strong>
 {cross&&<div className="vc-cross">{cross}</div>}
 {rows.slice(0,cross?2:3).map(r=><div key={r.id}>{r.lucas
   ?<button className="pointer-events-auto text-left underline cursor-pointer" onClick={onLucas}>{r.text}</button>:r.text}</div>)}
 {!c.dry&&n<10&&state.plots.plot_1.built&&<small>{t('journal.117')} {Math.floor(c.delivered+1e-7)} / {goals[n-1]} L{n>1&&<> · {Math.min(c.served.length,sites[n-1])}/{sites[n-1]} {t('goal.sites')}</>}</small>}
 {hint>0&&!c.dry&&<small>{hint===1&&!hintKey?t('journal.seconds'):advice}</small>}
 </section>
}
