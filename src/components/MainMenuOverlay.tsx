import {riverLabel} from '../game/riverBudget';
import { translator, formatLocalizedNumber, type Language } from '../game/i18n';
import { Play, Power, RotateCcw, Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { retroAudio } from '../game/audio';

export interface SavedGameSummary {
  iaVersion: number;
  courseLevel?: number;
  liters: number;
  money: number;
  builtPlots: number;
  riverHealthPct: number;
  lastSavedAt: number;
}

function formatCompact(value: number, language: Language): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return formatLocalizedNumber(language, Math.floor(value));
}

interface MainMenuOverlayProps {
  language: Language;
  savedSummary: SavedGameSummary | null;
  muted: boolean;
  onContinue: () => void;
  onRequestNewGame: () => void;
  onOpenOptions: () => void;
  onExitGame: () => void;
  onToggleMute: () => void;
}

export function MainMenuOverlay({
  language,
  savedSummary,
  muted,
  onContinue,
  onRequestNewGame,
  onOpenOptions,
  onExitGame,
  onToggleMute,
}: MainMenuOverlayProps) {
  const t=translator(language);
  const action=(fn:()=>void)=>{retroAudio.playUiClick();fn();};
  return (
    <div lang={language} className="h2o-menu fixed inset-0 z-30 overflow-auto select-none">
      <div aria-hidden="true" className="h2o-menu-shade pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#04070c] menu-cinema-curtain" />
      <header className="h2o-menu-header relative flex items-center justify-between gap-4">
        <span className="h2o-menu-kicker"><span className="h2o-menu-light" /> {t('menu.online')}</span>
        <button type="button" onClick={()=>action(onToggleMute)} className="h2o-menu-audio" aria-label={muted?t('menu.audio.on'):t('menu.audio.off')}>
          {muted?<VolumeX size={18}/>:<Volume2 size={18}/>} {muted?'Audio OFF':'Audio ON'}
        </button>
      </header>
      <main className="h2o-menu-content relative">
        <section className="h2o-menu-panel menu-actions-enter" aria-label={t('menu.aria.start')}>
          <div className="h2o-menu-kicker text-[#a7f070]">{t('menu.simulator')}</div>
          <h1 className="h2o-menu-logo font-pixel-title">H2O<span>.AI</span></h1>
          <p className="h2o-menu-tagline">{t('menu.tagline.1')}<br/><span>{t('menu.tagline.2')}</span></p>
          <p className="h2o-menu-copy">{t('menu.copy.1')}<br/>{t('menu.copy.2')}</p>
          <nav aria-label={t('menu.aria.nav')} className="h2o-menu-actions">
            {savedSummary && <button type="button" className="h2o-menu-action h2o-menu-primary" onClick={()=>action(onContinue)}>
              <Play size={21}/><span>{t('menu.continue')}<small>{t('menu.continue.desc')}</small></span><span aria-hidden="true">›</span>
            </button>}
            <button type="button" className={'h2o-menu-action '+(!savedSummary?'h2o-menu-primary':'')} onClick={()=>action(onRequestNewGame)}>
              <Sparkles size={21}/><span>{t('menu.new')}<small>{t('menu.new.desc')}</small></span><span aria-hidden="true">›</span>
            </button>
            <button type="button" className="h2o-menu-action" onClick={()=>action(onOpenOptions)}><Settings size={21}/><span>{t('menu.options')}<small>{t('menu.options.desc')}</small></span><span aria-hidden="true">›</span></button>
            <button type="button" className="h2o-menu-action h2o-menu-exit" onClick={()=>{retroAudio.playShutdown();onExitGame();}}><Power size={21}/><span>{t('menu.exit')}</span><span aria-hidden="true">›</span></button>
          </nav>
        </section>
        <aside className="h2o-menu-side menu-actions-enter" aria-label={t('menu.aria.status')}>
          <div className="h2o-menu-kicker"><span className="h2o-menu-light"/> {t('menu.live')}</div>
          {savedSummary ? <section className="h2o-menu-save">
            <h2>{t('menu.saved')}</h2>
            <div className="h2o-menu-stats">
              <div><small>{t('menu.system')}</small><strong>{savedSummary.courseLevel?t('hud.272')+savedSummary.courseLevel:'IA v'+savedSummary.iaVersion+'.0'}</strong></div>
              <div><small>{t('menu.capital')}</small><strong>${formatCompact(savedSummary.money,language)}</strong></div>
              <div><small>{t('menu.water')}</small><strong>{formatCompact(savedSummary.liters,language)} L</strong></div>
              <div><small>{t('menu.plots')}</small><strong>{savedSummary.builtPlots}/10</strong></div>
            </div>
            <div className="h2o-menu-river"><span>{t('menu.river')}</span><strong>{riverLabel(savedSummary.riverHealthPct)}</strong></div>
            <div role="meter" aria-label={t('menu.river')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0,Math.min(100,savedSummary.riverHealthPct))} className="h2o-menu-river-track"><div style={{width:Math.max(0,Math.min(100,savedSummary.riverHealthPct))+'%',background:savedSummary.riverHealthPct<30?'#ed766b':savedSummary.riverHealthPct<60?'#e5b854':'#a7f070'}}/></div>
          </section>:<section className="h2o-menu-save"><h2>{t('menu.noSave')}</h2><p>{t('menu.noSave.desc')}</p></section>}
        </aside>
      </main>
      <footer className="h2o-menu-footer relative"><span>{import.meta.env?.MODE==='demo'?'VILLA CUENCA · DEMO':t('menu.footer')}</span><span>{t('menu.future')}</span></footer>
    </div>
  );
}

interface NewGameConfirmModalProps {
  language: Language;
  savedSummary: SavedGameSummary;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NewGameConfirmModal({
  language,
  savedSummary,
  onCancel,
  onConfirm,
}: NewGameConfirmModalProps) {
  const t=translator(language);
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newgame-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-glass max-w-md w-full p-5">
        <h3 id="newgame-confirm-title" className="font-pixel-title text-xs sm:text-sm text-[#fcd34d]">
          {t('menu.confirm.title')}
        </h3>
        <p className="text-lg sm:text-xl text-[#cbd5e1] mt-3 leading-snug">
          {t(savedSummary.courseLevel?'menu.confirm.course':'menu.confirm.summary',{version:savedSummary.courseLevel??savedSummary.iaVersion,liters:formatCompact(savedSummary.liters,language),money:formatCompact(savedSummary.money,language),plots:savedSummary.builtPlots})}
        </p>
        <p className="text-base text-[#9fb0c7] mt-2 leading-snug">
          {t('menu.confirm.warning')}
        </p>
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              onCancel();
            }}
            className="pixel-btn bg-[#26303d] text-[#e6edf3] px-4 py-2 text-base sm:text-lg cursor-pointer"
          >
            {t('menu.confirm.cancel')}
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              onConfirm();
            }}
            className="pixel-btn bg-[#b91c1c] text-white px-4 py-2 text-base sm:text-lg cursor-pointer"
          >
            {t('menu.confirm.start')}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ExitScreenOverlayProps {language?:Language;
  onReturnToMenu: () => void;
}

export function ExitScreenOverlay({ language='es',onReturnToMenu }: ExitScreenOverlayProps) {
  const tr=translator(language);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#06090f] overflow-hidden">
      <div className="modal-glass max-w-lg w-full p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 border-b border-[#243346] pb-2">
          <span className="font-pixel-title text-[10px] sm:text-xs text-[#fca5a5]">
            {tr('exit.958')} </span>
          <span className="text-sm sm:text-base text-[#9fb0c7]">
            {tr('exit.959')} </span>
        </div>

        <div>
          <h2 className="font-pixel-title text-sm sm:text-base text-[#73eff7] leading-relaxed">
            {tr('exit.960')} </h2>
          <p className="text-lg sm:text-xl text-[#cbd5e1] mt-1.5 leading-snug">
            {tr('exit.961')} </p>
        </div>

        <div className="border border-[#243346] bg-[#080d14] p-3 flex flex-col gap-1 text-base text-[#9fb0c7]">
          <div>{tr('exit.962')}</div>
          <div className="text-[#fcd34d]">
            {tr('exit.963')} </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              retroAudio.resumeAudio();
              retroAudio.playUiClick();
              onReturnToMenu();
            }}
            className="pixel-btn bg-[#0e7490] hover:bg-[#0891b2] text-white px-4 py-2 text-base sm:text-lg flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>{tr('exit.964')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
