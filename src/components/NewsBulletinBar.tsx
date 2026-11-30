import { useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { BulletinItem } from '../game/newsBulletins';

interface NewsBulletinBarProps {
  bulletin: BulletinItem;
  cycleKey: number;
  compact?: boolean;
  onNext: () => void;
}

export function NewsBulletinBar({
  bulletin,
  cycleKey,
  compact = false,
  onNext,
}: NewsBulletinBarProps) {
  const iconCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = iconCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    let last = performance.now();

    const drawIcon = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      tick += dt;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 18, 14);

      const blink = Math.floor(tick * 5) % 2 === 0;
      const fastBlink = Math.floor(tick * 10) % 2 === 0;

      // Retro TV / Studio Monitor frame (18x14)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 2, 18, 12);
      ctx.fillStyle =
        bulletin.tone === 'farandula'
          ? '#f472b6'
          : bulletin.tone === 'alerta'
          ? '#ef4444'
          : '#22d3ee';
      ctx.fillRect(0, 2, 18, 1);
      ctx.fillRect(0, 13, 18, 1);
      ctx.fillRect(0, 2, 1, 12);
      ctx.fillRect(17, 2, 1, 12);

      // Bunny-ear antenna on top
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(5, 0, 1, 2);
      ctx.fillRect(6, 1, 1, 1);
      ctx.fillRect(12, 0, 1, 2);
      ctx.fillRect(11, 1, 1, 1);

      // Screen interior
      ctx.fillStyle = '#09101a';
      ctx.fillRect(1, 3, 16, 10);

      if (bulletin.tone === 'farandula') {
        // Glamorous star + paparazzi camera flashes
        ctx.fillStyle = '#be185d';
        ctx.fillRect(1, 10, 16, 3);
        ctx.fillStyle = '#fde047';
        // Center pixel star
        ctx.fillRect(8, 4, 2, 6);
        ctx.fillRect(6, 6, 6, 2);
        ctx.fillRect(7, 5, 4, 4);
        // Animated camera flash sparkles
        if (fastBlink) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(3, 4, 2, 1);
          ctx.fillRect(3, 4, 1, 2);
          ctx.fillRect(14, 7, 2, 1);
          ctx.fillRect(15, 6, 1, 2);
        } else {
          ctx.fillStyle = '#f9a8d4';
          ctx.fillRect(13, 4, 2, 1);
          ctx.fillRect(2, 8, 2, 1);
        }
      } else if (bulletin.tone === 'alerta') {
        // Flashing emergency beacon + audio waveform bars
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(1, 10, 16, 3);
        ctx.fillStyle = blink ? '#ef4444' : '#f59e0b';
        ctx.fillRect(3, 5, 3, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, 6, 1, 1);
        // Animated waveform
        const bars = [
          2 + (Math.floor(tick * 9) % 4),
          2 + (Math.floor(tick * 9 + 1) % 4),
          2 + (Math.floor(tick * 9 + 2) % 4),
          2 + (Math.floor(tick * 9 + 3) % 4),
        ];
        ctx.fillStyle = blink ? '#fcd34d' : '#fca5a5';
        bars.forEach((h, i) => {
          ctx.fillRect(8 + i * 2, 9 - h, 1, h);
        });
      } else {
        // Satirical News Desk + Animated Pixel Anchor
        ctx.fillStyle = '#0e7490';
        ctx.fillRect(1, 10, 16, 3);
        // Suit & tie
        ctx.fillStyle = '#334155';
        ctx.fillRect(4, 8, 6, 2);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(6, 8, 2, 2);
        // Hair & Head
        ctx.fillStyle = '#3a261e';
        ctx.fillRect(5, 3, 4, 2);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(5, 5, 4, 3);
        // Talking mouth animation
        if (fastBlink) {
          ctx.fillStyle = '#181e28';
          ctx.fillRect(6, 7, 2, 1);
        }
        // Live ticker graphic on right side of TV screen
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(11, 5, 5, 1);
        ctx.fillStyle = blink ? '#a7f070' : '#475569';
        ctx.fillRect(11, 7, 4, 1);
        // Blinking red LIVE dot
        if (blink) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(2, 4, 2, 2);
        }
      }

      rafId = window.requestAnimationFrame(drawIcon);
    };

    rafId = window.requestAnimationFrame(drawIcon);
    return () => window.cancelAnimationFrame(rafId);
  }, [bulletin.tone]);

  const badgeColors =
    bulletin.tone === 'farandula'
      ? 'bg-[#831843]/90 text-[#fbcfe8] border-[#f472b6]/70'
      : bulletin.tone === 'alerta'
      ? 'bg-[#7f1d1d]/90 text-[#fecaca] border-[#ef4444]/75'
      : 'bg-[#083344]/90 text-[#73eff7] border-[#22d3ee]/65';

  const borderTone =
    bulletin.tone === 'farandula'
      ? 'border-[#f472b6]/45'
      : bulletin.tone === 'alerta'
      ? 'border-[#ef4444]/55'
      : 'border-[#22d3ee]/40';

  return (
    <button
      type="button"
      onClick={onNext}
      title="Boletín informativo · Clic para ver otro anuncio"
      className={`pointer-events-auto hud-glass ${borderTone} text-left flex items-center gap-2.5 overflow-hidden relative group cursor-pointer ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      }`}
    >
      {/* Subtle animated broadcast scanline */}
      <span
        aria-hidden="true"
        className="bulletin-scanline pointer-events-none absolute inset-0"
      />

      {/* Animated Pixel TV Reporter / Paparazzi / Alert Sprite */}
      <canvas
        ref={iconCanvasRef}
        width={18}
        height={14}
        className="pixel-canvas shrink-0"
        style={{ width: compact ? '27px' : '36px', height: compact ? '21px' : '28px' }}
      />

      {/* Animated Headline Content */}
      <div
        key={`${bulletin.id}-${cycleKey}`}
        className="bulletin-enter min-w-0 flex-1 flex flex-col gap-0.5"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1 border px-1.5 py-0.25 font-pixel-title text-[8px] leading-tight shrink-0 ${badgeColors}`}
          >
            <span
              className={`w-1.5 h-1.5 inline-block live-dot-pulse ${
                bulletin.tone === 'farandula'
                  ? 'bg-[#f472b6]'
                  : bulletin.tone === 'alerta'
                  ? 'bg-[#ef4444]'
                  : 'bg-[#73eff7]'
              }`}
            />
            {bulletin.tag}
          </span>
          <span className="text-xs text-[#9fb0c7] truncate">
            {bulletin.tone === 'farandula'
              ? 'Distracción Mediática H2O'
              : bulletin.tone === 'alerta'
              ? 'Boletín de Crisis'
              : 'Noticiero Corporativo'}
          </span>
        </div>

        <p
          className={`text-[#f4f4f4] leading-tight ${
            compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
          }`}
        >
          {bulletin.text}
        </p>
      </div>

      <ChevronRight className="w-4 h-4 text-[#9fb0c7] group-hover:text-[#73eff7] shrink-0 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}
