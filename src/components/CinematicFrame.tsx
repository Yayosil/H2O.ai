import {translator as localize, type Language as Locale} from '../game/i18n';
import type { ReactNode } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';

export const cinematicDialoguePilot = import.meta.env?.MODE==='demo'||typeof window === 'undefined' ||
  new URLSearchParams(window.location.search).get('dialogos') !== 'clasico';

interface CinematicFrameProps {
  language?:Locale;
  chapter: number;
  title: string;
  children: ReactNode;
  speaker: string;
  text: string;
  tone?: string;
  sound?: string;
  onNext?: () => void;
  nextLabel?: string;
  onSkip?: () => void;
  mission?: boolean;
  suitBought?: boolean;
  walking?: boolean;
}

/** The artwork, text and navigation occupy distinct, stable regions. */
export function CinematicFrame({ language='es', chapter, title, children, speaker, text, tone = 'narrator',
  sound, onNext, nextLabel, onSkip, mission, suitBought, walking }: CinematicFrameProps) {
  const tr=localize(language);
  nextLabel??=tr('comic.51');
  return (
    <div className="cinematic-premium" role={onSkip ? "dialog" : "region"} aria-modal={onSkip ? true : undefined} aria-label={tr('cinema.89', {v0:chapter,v1:title})}>
      <main className="cine-layout">
        <header className="cine-header">
          <div className="cine-brand"><span>H2O<span className="cine-brand-accent">.AI</span></span></div>
          <div className="cine-chapter"><span>{tr('cinema.90')} {String(chapter).padStart(2,'0')} / 07</span><strong>— {title}</strong></div>
          <div className="cine-progress" aria-label={tr('cinema.91', {v0:chapter})}>{Array.from({length:7},(_,i)=><span key={i} data-state={i+1===chapter?'current':i+1<chapter?'done':'future'}/>)}</div>
        </header>
        <div className="cine-art">{children}</div>
        <footer className="cine-footer">
          <div className="cine-dialogue" data-tone={tone}>
            <div className="cine-dialogue-top">
              <span className="cine-speaker">{speaker}</span>
              {sound && <span className="cine-sound"><Volume2 size={14} aria-hidden="true"/>{sound}</span>}
            </div>
            <p key={speaker} className="cine-line" aria-live="polite">{text}</p>
          </div>
          {mission && <aside className="cine-mission" aria-label={tr('cinema.92')}>
            <strong>{tr('cinema.93')}</strong>
            <span data-done={suitBought}><b>{suitBought?'✓':'01'}</b> {tr('cinema.94')}</span>
            <span><b>02</b> {tr('cinema.95')}</span>
            <span><b>03</b> {tr('cinema.96')}</span>
          </aside>}
          <div className="cine-actions">
            {onNext ? <button type="button" className="cine-next" onClick={onNext} aria-label={nextLabel}>{nextLabel}<ArrowRight size={20}/></button> :
              <span className="cine-status">{walking?tr('cinema.97'):tr('cinema.98')}<span aria-hidden="true"> ···</span></span>}
            <div className="cine-secondary">{onSkip && <button type="button" onClick={onSkip}>{tr('cinema.99')}</button>}
              {onNext && <span><kbd>Enter</kbd> <kbd>→</kbd></span>}
              {walking && <span><kbd>A</kbd> <kbd>←</kbd> / {language==='en'?'Click':'Clic'}</span>}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
