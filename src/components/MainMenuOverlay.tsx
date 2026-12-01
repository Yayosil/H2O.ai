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
  return (
    <div className="fixed inset-0 z-30 overflow-hidden select-none flex flex-col items-center justify-center p-4">
      {/* Edge-less soft vignette so the live panoramic campus stays vivid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 menu-vignette" />

      {/* Brief cinematic opening curtain & shutters (compositor-only, non-blocking) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#04070c] menu-cinema-curtain"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-8 sm:h-11 bg-[#04070c] menu-cinema-bar-top"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 sm:h-11 bg-[#04070c] menu-cinema-bar-bottom"
      />

      {/* Minimal corner audio toggle */}
      <button
        type="button"
        onClick={() => {
          retroAudio.playUiClick();
          onToggleMute();
        }}
        className="pixel-btn fixed top-3 right-3 sm:top-4 sm:right-4 z-40 bg-[#0d1724]/85 text-[#e6edf3] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        aria-label={muted ? 'Activar audio 8-bit' : 'Silenciar audio 8-bit'}
      >
        {muted ? (
          <VolumeX className="w-3.5 h-3.5 text-[#f87171]" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-[#34d399]" />
        )}
        <span>{muted ? 'Audio OFF' : 'Audio ON'}</span>
      </button>

      {/* Clean center composition: floating text with zero background box + compact actions */}
      <div className="relative z-10 w-full max-w-[680px] flex flex-col items-center text-center">
        <div className="menu-hero-enter flex flex-col items-center">
          <h1
            data-text="H2O.AI"
            className="menu-title-glitch font-pixel-title text-[clamp(2.15rem,6vw,4.35rem)] leading-none tracking-tight"
          >
            H2O.AI
          </h1>

          <p className="menu-subtitle-clean mt-3 sm:mt-4 text-[clamp(1.25rem,2.4vw,1.85rem)] text-[#f1f5f9] leading-snug max-w-[34ch]">
            Salvando el planeta,{' '}
            <span className="text-[#a7f070]">un río a la vez.</span>
          </p>
        </div>

        <nav
          aria-label="Menú principal"
          className="menu-actions-enter mt-5 sm:mt-7 w-full max-w-[340px] sm:max-w-[360px] flex flex-col gap-2"
        >
          {savedSummary && (
            <button
              type="button"
              onClick={() => {
                retroAudio.playUiClick();
                onContinue();
              }}
              className="pixel-btn w-full bg-[#0e7490]/95 hover:bg-[#0891b2] text-white px-4 py-2 text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Play className="w-4 h-4 text-[#73eff7] shrink-0" />
                <div className="min-w-0">
                  <div className="font-pixel-title text-[11px] sm:text-xs text-white whitespace-nowrap">
                    Continuar
                  </div>
                  <div className="text-sm text-[#cffafe] tabular-nums truncate leading-tight mt-0.5">
                    IA v{savedSummary.iaVersion}.0 · {formatCompact(savedSummary.liters)} L · $
                    {formatCompact(savedSummary.money)} · {savedSummary.builtPlots}/10 · Río{' '}
                    {Math.round(savedSummary.riverHealthPct)}%
                  </div>
                </div>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              onRequestNewGame();
            }}
            className={`pixel-btn w-full px-4 py-2 text-left flex items-center justify-between gap-3 cursor-pointer ${
              savedSummary
                ? 'bg-[#0f1a28]/92 hover:bg-[#17283c] text-[#e6edf3]'
                : 'bg-[#0e7490]/95 hover:bg-[#0891b2] text-white'
            }`}
          >
            <span className="flex items-center gap-2.5 font-pixel-title text-[11px] sm:text-xs whitespace-nowrap">
              <Sparkles className="w-4 h-4 text-[#fcd34d] shrink-0" />
              <span>Nueva Partida</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              onOpenOptions();
            }}
            className="pixel-btn w-full bg-[#0f1a28]/92 hover:bg-[#17283c] text-[#e6edf3] px-4 py-2 text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-pixel-title text-[11px] sm:text-xs whitespace-nowrap">
              <Settings className="w-4 h-4 text-[#73eff7] shrink-0" />
              <span>Opciones</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.playShutdown();
              onExitGame();
            }}
            className="pixel-btn w-full bg-[#2e161d]/92 hover:bg-[#411d27] text-[#fecaca] px-4 py-2 text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-pixel-title text-[11px] sm:text-xs whitespace-nowrap">
              <Power className="w-4 h-4 text-[#f87171] shrink-0" />
              <span>Salir del Juego</span>
            </span>
          </button>
        </nav>
      </div>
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
