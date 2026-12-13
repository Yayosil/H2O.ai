import {useEffect,useRef,useState} from 'react';
import {SkipBack,SkipForward,Play,Pause} from 'lucide-react';
import {translator, type Language} from '../game/i18n';
import {price,tracks,type Action,type Onda} from '../game/onda';
import type {GameSettings, GameState} from '../game/types';
import './onda.css';

export function Offer({state,operator,language,act}:{state:GameState;operator:boolean;language:Language;act:(a:Action)=>void}){
  const t=translator(language);
  if(operator&&!state.onda)return null;
  return <div className="onda-offer">
    <svg width="38" height="54" viewBox="0 0 18 26" aria-hidden shapeRendering="crispEdges">
      <path fill="#bc90ff" d="M2 1h14v2h1v21H2z"/>
      <path fill="#413376" d="M3 2h12v21H3z"/>
      <path fill="#0c1933" d="M4 4h10v8H4zM5 15h8v6H5z"/>
      <path fill="#55fadc" d="M5 8h1v3H5zm2-2h1v5H7zm2 3h1v2H9zm2-4h1v6h-1z"/>
      <path fill="#ff85c7" d="M8 16h2v1h1v2h-1v1H8v-1H7v-2h1z"/>
    </svg>
    <div className="flex-1"> <strong>ONDA 99</strong> {!state.onda&&<b>{t('onda.sale')}</b>}
      <div>{state.onda&&!operator?t('onda.hint'):t('onda.desc')}</div>
    </div>
    {operator?<button onClick={()=>act('equip')}>{t(state.onda?.equipped?'onda.off':'onda.on')}</button>:
      state.onda?<span>✓</span>:<button disabled={state.money<price} onClick={()=>act('buy')}>{t('onda.buy')}<br/>${price.toLocaleString(language==='es'?'es-VE':'en-US')}</button>}
  </div>;
}

export function Deck({player,settings,act,onVolume}:{onVolume:(volume:number)=>void;player:Onda;settings:GameSettings;act:(a:Action)=>void}){
  const {index,paused}=player;
  const t=translator(settings.language);
  const ref=useRef<HTMLAudioElement>(null);
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    const audio=ref.current!;
    audio.muted=settings.muted;
    audio.volume=settings.masterVolume*settings.musicVolume/10000;
  },[settings.muted,settings.masterVolume,settings.musicVolume]);
  useEffect(()=>{
    const audio=ref.current!;
    let active=true;
    const sync=()=>{
      if(document.hidden||paused){audio.pause();return}
      setFailed(false);
      audio.play().catch(err=>{if(active&&err.name!=='AbortError')setFailed(true)});
    };
    sync();
    document.addEventListener('visibilitychange',sync);
    return ()=>{active=false;audio.pause();document.removeEventListener('visibilitychange',sync)};
  },[index,paused,retry]);
  const play=paused||failed;
  return <div className="onda-deck pointer-events-auto" role="group" aria-label="Onda 99"
    onKeyDown={e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()}}>
    <audio ref={ref} src={import.meta.env.BASE_URL+'music/'+tracks[index]+'.mp3'}
      onEnded={()=>act('next')} onError={()=>setFailed(true)} />
    <div><strong>ONDA 99 · 0{index+1} / 0{tracks.length}</strong>
      <div aria-live="polite">{tracks[index].replaceAll('_',' ')}</div>
      <label className="flex items-center gap-2 mt-1 text-xs text-[#70f5df]">
        {t('onda.volume')}
        <input type="range" className="pixel-range flex-1 min-w-0" min={0} max={100}
          value={settings.musicVolume} aria-label={t('onda.volume')} aria-valuetext={settings.musicVolume+'%'}
          onChange={e=>onVolume(e.currentTarget.valueAsNumber)}
          onKeyDown={e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()}}/>
        <span className="tabular-nums text-right w-9">{settings.musicVolume}%</span>
      </label>
    </div>
    <button aria-label={t('onda.prev')} onClick={()=>act('prev')}><SkipBack/></button>
    <button aria-label={t(play?'onda.play':'onda.pause')} onClick={()=>{
      if(failed){ref.current!.load();setRetry(r=>r+1)}
      act(play?'play':'pause');
    }}>{play?<Play/>:<Pause/>}</button>
    <button aria-label={t('onda.next')} onClick={()=>act('next')}><SkipForward/></button>
  </div>;
}
