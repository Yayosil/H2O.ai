import { Play, Power, RotateCcw, Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { retroAudio } from '../game/audio';

export interface SavedGameSummary {
  iaVersion: number;
  liters: number;
  money: number;
  builtPlots: number;
  riverHealthPct: number;
  lastSavedAt: number;
}

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return Math.floor(value).toLocaleString('es-ES');
}

interface MainMenuOverlayProps {
  savedSummary: SavedGameSummary | null;
  muted: boolean;
  onContinue: () => void;
  onRequestNewGame: () => void;
  onOpenOptions: () => void;
  onExitGame: () => void;
  onToggleMute: () => void;
}

export function MainMenuOverlay({
  savedSummary,
  muted,
  onContinue,
  onRequestNewGame,
  onOpenOptions,
  onExitGame,
  onToggleMute,
}: MainMenuOverlayProps) {
  const action=(fn:()=>void)=>{retroAudio.playUiClick();fn();};
  return (
    <div className="h2o-menu fixed inset-0 z-30 overflow-auto select-none">
      <div aria-hidden="true" className="h2o-menu-shade pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#04070c] menu-cinema-curtain" />
      <header className="h2o-menu-header relative flex items-center justify-between gap-4">
        <span className="h2o-menu-kicker"><span className="h2o-menu-light" /> H2O INDUSTRIES / SISTEMA EN LÍNEA</span>
        <button type="button" onClick={()=>action(onToggleMute)} className="h2o-menu-audio" aria-label={muted?'Activar audio 8-bit':'Silenciar audio 8-bit'}>
          {muted?<VolumeX size={18}/>:<Volume2 size={18}/>} {muted?'Audio OFF':'Audio ON'}
        </button>
      </header>
      <main className="h2o-menu-content relative">
        <section className="h2o-menu-panel menu-actions-enter" aria-label="Inicio">
          <div className="h2o-menu-kicker text-[#a7f070]">SIMULADOR CORPORATIVO · VILLA CUENCA</div>
          <h1 className="h2o-menu-logo font-pixel-title">H2O<span>.AI</span></h1>
          <p className="h2o-menu-tagline">Salvando el planeta,<br/><span>un río a la vez.</span></p>
          <p className="h2o-menu-copy">La innovación no tiene límites.<br/>El agua, lamentablemente, sí.</p>
          <nav aria-label="Menú principal" className="h2o-menu-actions">
            {savedSummary && <button type="button" className="h2o-menu-action h2o-menu-primary" onClick={()=>action(onContinue)}>
              <Play size={21}/><span>Continuar operación<small>Retomar partida guardada</small></span><span aria-hidden="true">›</span>
            </button>}
            <button type="button" className={'h2o-menu-action '+(!savedSummary?'h2o-menu-primary':'')} onClick={()=>action(onRequestNewGame)}>
              <Sparkles size={21}/><span>Nueva partida<small>Iniciar una brillante idea</small></span><span aria-hidden="true">›</span>
            </button>
            <button type="button" className="h2o-menu-action" onClick={()=>action(onOpenOptions)}><Settings size={21}/><span>Opciones<small>Configuración del sistema</small></span><span aria-hidden="true">›</span></button>
            <button type="button" className="h2o-menu-action h2o-menu-exit" onClick={()=>{retroAudio.playShutdown();onExitGame();}}><Power size={21}/><span>Salir del juego</span><span aria-hidden="true">›</span></button>
          </nav>
        </section>
        <aside className="h2o-menu-side menu-actions-enter" aria-label="Estado de operación">
          <div className="h2o-menu-kicker"><span className="h2o-menu-light"/> VILLA CUENCA · VISTA EN DIRECTO</div>
          {savedSummary ? <section className="h2o-menu-save">
            <h2>Operación guardada</h2>
            <div className="h2o-menu-stats">
              <div><small>SISTEMA</small><strong>IA v{savedSummary.iaVersion}.0</strong></div>
              <div><small>CAPITAL</small><strong>${formatCompact(savedSummary.money)}</strong></div>
              <div><small>AGUA</small><strong>{formatCompact(savedSummary.liters)} L</strong></div>
              <div><small>PARCELAS</small><strong>{savedSummary.builtPlots}/10</strong></div>
            </div>
            <div className="h2o-menu-river"><span>Salud del río</span><strong>{Math.round(savedSummary.riverHealthPct)}%</strong></div>
            <div role="meter" aria-label="Salud del río" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0,Math.min(100,savedSummary.riverHealthPct))} className="h2o-menu-river-track"><div style={{width:Math.max(0,Math.min(100,savedSummary.riverHealthPct))+'%',background:savedSummary.riverHealthPct<30?'#ed766b':savedSummary.riverHealthPct<60?'#e5b854':'#a7f070'}}/></div>
          </section>:<section className="h2o-menu-save"><h2>Sin operaciones guardadas</h2><p>Una cuenca virgen. Una idea cuestionable. Un traje de $900.</p></section>}
        </aside>
      </main>
      <footer className="h2o-menu-footer relative"><span>ACCESO CORPORATIVO · DESARROLLO</span><span>El futuro fluye. Por ahora.</span></footer>
    </div>
  );
}

interface NewGameConfirmModalProps {
  savedSummary: SavedGameSummary;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NewGameConfirmModal({
  savedSummary,
  onCancel,
  onConfirm,
}: NewGameConfirmModalProps) {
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
          ¿Triturar progreso anterior?
        </h3>
        <p className="text-lg sm:text-xl text-[#cbd5e1] mt-3 leading-snug">
          Ya existe una operación guardada (IA v{savedSummary.iaVersion}.0 ·{' '}
          {formatCompact(savedSummary.liters)} L · ${formatCompact(savedSummary.money)} ·{' '}
          {savedSummary.builtPlots}/10 parcelas).
        </p>
        <p className="text-base text-[#9fb0c7] mt-2 leading-snug">
          Al iniciar una Nueva Partida, se sobrescribirá de inmediato ese archivo en este navegador.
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
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              onConfirm();
            }}
            className="pixel-btn bg-[#b91c1c] text-white px-4 py-2 text-base sm:text-lg cursor-pointer"
          >
            Sobrescribir e iniciar
          </button>
        </div>
      </div>
    </div>
  );
}

interface ExitScreenOverlayProps {
  onReturnToMenu: () => void;
}

export function ExitScreenOverlay({ onReturnToMenu }: ExitScreenOverlayProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#06090f] overflow-hidden">
      <div className="modal-glass max-w-lg w-full p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 border-b border-[#243346] pb-2">
          <span className="font-pixel-title text-[10px] sm:text-xs text-[#fca5a5]">
            SESIÓN TERMINADA
          </span>
          <span className="text-sm sm:text-base text-[#9fb0c7]">
            MODO AHORRO DE RÍO
          </span>
        </div>

        <div>
          <h2 className="font-pixel-title text-sm sm:text-base text-[#73eff7] leading-relaxed">
            Desconectando servidores &ldquo;verdes&rdquo;
          </h2>
          <p className="text-lg sm:text-xl text-[#cbd5e1] mt-1.5 leading-snug">
            Todos los bucles de bombeo e intervalos de monetización han sido detenidos.
          </p>
        </div>

        <div className="border border-[#243346] bg-[#080d14] p-3 flex flex-col gap-1 text-base text-[#9fb0c7]">
          <div>Río Churupitono puesto temporalmente en pausa ecológica.</div>
          <div className="text-[#fcd34d]">
            El navegador bloqueó el cierre automático de la pestaña; puedes cerrarla manualmente o volver al menú.
          </div>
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
            <span>Volver al Menú Principal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
