import {X} from 'lucide-react';
import art from './art/tourism.png';
import {assignment,commissions,Lake,Valve,valvePreview} from './economy';
import {tourism} from './tourism';
import {copy} from './copy';

type Lang=keyof typeof tourism;
type Job=NonNullable<ReturnType<typeof assignment>>;
type Format=(n:number)=>string;

// Six 512 px cells. Keep the offer, the installed part and the station
// badge on the same sheet, regardless of UI language.
function Icon({cell}:{cell:number}){
  return <i className="lake-icon" aria-hidden style={{backgroundImage:'url('+art+')',
    backgroundPosition:(cell%3)*50+'% '+(cell>=3?100:0)+'%'}}/>;
}
export function ValveTag({mode}:{mode:Valve}){
  return <span className="valve-tag" data-mode={mode}><Icon cell={mode==='flow'?0:1}/></span>;
}

export function Valves({lake,index,choose,lang,format,exact}:{
  lake:Lake;index:number;choose:(index:number,mode:Valve)=>void;lang:Lang;format:Format;exact:Format;
}){
  const t=tourism[lang],spec=valvePreview(lake,index);
  if(!spec)return null;
  return <fieldset className="lake-valves">
    <legend>{t.valve}</legend>
    {(['flow','stroke'] as const).map((mode,i)=>{
      const unit=mode==='flow'?'L/s':t.perStroke;
      return <button key={mode} type="button" className="pixel-btn" data-mode={mode}
        title={t[mode]+' +'+exact(spec[mode])+' '+unit} aria-pressed={spec.active===mode}
        onClick={()=>choose(index,mode)}>
        <Icon cell={i}/>{t[mode]}<b>+{format(spec[mode])} {unit}</b>
      </button>;
    })}
    <small>{t.switchMode}</small>
  </fieldset>;
}

export function Envelope({job,open,toggle,lang}:{job:Job;open:boolean;toggle:()=>void;lang:Lang}){
  const t=tourism[lang],desc=t.open+': '+t.ads[job.id].title;
  return <button type="button" className="lake-envelope" data-signed={job.signed}
    onClick={toggle} aria-expanded={open} aria-label={desc} title={desc}>
    <Icon cell={2}/>
    {job.signed&&<progress max={job.goal} value={job.progress} aria-label={t.target}/>}
  </button>;
}

export function Contract({job,lang,accept,close,exact}:{
  job:Job;lang:Lang;accept:(index:number)=>void;close:()=>void;exact:Format;
}){
  const t=tourism[lang],ad=t.ads[job.id];
  return <aside className="lake-shop lake-contract hud-glass" data-panel="tourism">
    <header><strong>{t.name} · {job.index+1}/{commissions.length}</strong>
      <button type="button" className="pixel-btn" autoFocus onClick={close} aria-label={copy[lang].close}><X/></button>
    </header>
    <section className="lake-card">
      <Icon cell={3+job.index}/>
      <div><b>{ad.title}</b><p>{ad.brief}</p></div>
    </section>
    <div className="lake-fee">
      <img src="/art/reboot/hud-coin.png" alt=""/>
      <div>{t.target} <em>{exact(job.goal)} L</em></div>
      <div>{t.premium} <strong>+${exact(job.reward)}</strong></div>
    </div>
    {job.signed?<div className="lake-job-progress">
      <progress max={job.goal} value={job.progress} aria-label={t.target}/>
      <span>{exact(job.progress)} / {exact(job.goal)} L</span>
    </div>:<>
      <small>{t.terms}</small>
      <button type="button" className="pixel-btn lake-sign" onClick={()=>accept(job.index)}>{t.sign}</button>
    </>}
  </aside>;
}
