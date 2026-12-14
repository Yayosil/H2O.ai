import {translator as localize, type Language as Locale} from '../game/i18n';
import {headlines} from '../game/locales/news.en';
import { startFrameLoop } from '../game/frameClock';
import { broadcastCandidates } from '../game/hudArt';
import { useEffect, useRef } from 'react';
import { BulletinItem } from '../game/newsBulletins';

export const BULLETIN_VISIBLE_MS = 5 * 60 * 1000;
export const BULLETIN_COOLDOWN_MS = 5 * 60 * 1000;
export const BULLETIN_FADE_MS = 4000;

interface NewsBulletinBarProps {
  language?:Locale;
  bulletin: BulletinItem;
  cycleKey: number;
  remainingMs: number;
  totalDurationMs?: number;
  fadeOutMs?: number;
  compact?: boolean;
  onNext: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function NewsBulletinBar({ language='es',
  bulletin,
  cycleKey,
  remainingMs,
  totalDurationMs = BULLETIN_VISIBLE_MS,
  fadeOutMs = BULLETIN_FADE_MS,
  compact = false,
  onNext,
}: NewsBulletinBarProps) {
  const tr=localize(language);
  const iconCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glitchTimerRef = useRef(0.38);

  useEffect(() => {
    glitchTimerRef.current = 0.38;
  }, [bulletin.id, cycleKey]);

  useEffect(() => {
    const canvas = iconCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const useArt = canvas.closest('[data-h2o-hud="reboot"]') !== null;
    const frames = new Map<string,HTMLImageElement>();
    if(useArt) for(const name of ['tv-anchor','tv-anchor-talk','tv-celebrity','tv-celebrity-alt','tv-alert','tv-alert-alt']){
      const img=new Image();img.src=import.meta.env.BASE_URL+'art/reboot/'+name+'.png';frames.set(name,img);
    }
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let previousArtKey='';
    let tick = 0;
    let last = performance.now();

    const drawIcon = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      tick += dt;
      if (glitchTimerRef.current > 0) {
        glitchTimerRef.current = Math.max(0, glitchTimerRef.current - dt);
      }

      const motion = !reducedMotion.matches;
      const art=broadcastCandidates(bulletin.tone,motion?tick:0).map(name=>frames.get(name)).find(img=>img?.complete && img.naturalWidth>0);
      if(art?.complete && art.naturalWidth){
        const artKey=art.src+':'+Math.floor((motion?tick:0)*18);
        if(artKey===previousArtKey){return;}
        previousArtKey=artKey;
        if(canvas.width!==96){canvas.width=96;canvas.height=72;}
        ctx.imageSmoothingEnabled=false;
        ctx.clearRect(0,0,96,72);
        ctx.drawImage(art,0,0,96,72);
        // A quiet moving scanline/LED instead of an aggressive full-screen flash.
        ctx.fillStyle=bulletin.tone==='alerta'?'#e3a34d':'#8cd6d4';
        ctx.globalAlpha=.12;
        ctx.fillRect(0,Math.floor((motion?tick:0)*18)%72,96,1);
        ctx.globalAlpha=1;
        return;
      }
      previousArtKey='';
      if(canvas.width!==18){canvas.width=18;canvas.height=14;}
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 18, 14);

      const blink = motion && Math.floor(tick * 5) % 2 === 0;
      const fastBlink = motion && Math.floor(tick * 10) % 2 === 0;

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
        ctx.fillRect(8, 4, 2, 6);
        ctx.fillRect(6, 6, 6, 2);
        ctx.fillRect(7, 5, 4, 4);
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
        ctx.fillStyle = '#334155';
        ctx.fillRect(4, 8, 6, 2);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(6, 8, 2, 2);
        ctx.fillStyle = '#3a261e';
        ctx.fillRect(5, 3, 4, 2);
        ctx.fillStyle = '#f4ccb8';
        ctx.fillRect(5, 5, 4, 3);
        if (fastBlink) {
          ctx.fillStyle = '#181e28';
          ctx.fillRect(6, 7, 2, 1);
        }
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(11, 5, 5, 1);
        ctx.fillStyle = blink ? '#a7f070' : '#475569';
        ctx.fillRect(11, 7, 4, 1);
        if (blink) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(2, 4, 2, 2);
        }
      }

      // Brief TV static / digital glitch interference when message switches
      if (motion && glitchTimerRef.current > 0) {
        const gt = Math.floor(tick * 45);
        ctx.fillStyle = gt % 2 === 0 ? 'rgba(115, 239, 247, 0.72)' : 'rgba(244, 114, 182, 0.72)';
        ctx.fillRect(1, 4 + (gt % 7), 16, 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(2 + ((gt * 3) % 8), 3 + ((gt * 5) % 9), 5, 1);
      }

    };

    return startFrameLoop(drawIcon);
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

  const progress = Math.max(0, Math.min(1, remainingMs / Math.max(1, totalDurationMs)));
  const fadeOpacity =
    remainingMs <= fadeOutMs ? Math.max(0, remainingMs / Math.max(1, fadeOutMs)) : 1;

  const radius = 8.5;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const ringStroke =
    remainingMs <= 30_000
      ? '#fbbf24'
      : bulletin.tone === 'farandula'
      ? '#f472b6'
      : bulletin.tone === 'alerta'
      ? '#ef4444'
      : '#22d3ee';

  const countdownLabel = formatCountdown(remainingMs);

  return (
    <button
      type="button"
      onClick={onNext}
      title={tr('tv.911', {v0:countdownLabel})}
      style={{
        opacity: fadeOpacity,
        transform:
          fadeOpacity < 1 ? `translateY(${((1 - fadeOpacity) * 4).toFixed(1)}px)` : undefined,
      }}
      className={`bulletin-timer-shell pointer-events-auto hud-glass ${borderTone} text-left flex items-center gap-2.5 overflow-hidden relative group cursor-pointer ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      }`}
    >
      {/* Subtle animated broadcast scanline */}
      <span
        aria-hidden="true"
        className="bulletin-scanline pointer-events-none absolute inset-0"
      />

      {/* Digital glitch tear slice on new bulletin */}
      <span
        key={`glitch-${bulletin.id}-${cycleKey}`}
        aria-hidden="true"
        className="bulletin-glitch-slice pointer-events-none absolute left-0 right-0 top-0 h-[3px]"
      />

      {/* Animated Pixel TV Reporter / Paparazzi / Alert Sprite */}
      <div className="reboot-tv"><span>H2O TV</span><canvas
        ref={iconCanvasRef}
        width={18}
        height={14}
        className="pixel-canvas shrink-0"
        style={{ width: compact ? '27px' : '36px', height: compact ? '21px' : '28px' }}
      /><i aria-hidden="true"/></div>

      {/* Animated Headline Content */}
      <div
        key={`${bulletin.id}-${cycleKey}`}
        className="bulletin-enter bulletin-bar-glitch min-w-0 flex-1 flex flex-col gap-0.5"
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
            {language==='es'?bulletin.tag:bulletin.tone==='alerta'?'ALERT':bulletin.tone==='farandula'?'BUZZ':'NEWS'}
          </span>
          <span className="text-xs text-[#9fb0c7] truncate">
            {bulletin.tone === 'farandula'
              ? tr('tv.920')
              : bulletin.tone === 'alerta'
              ? tr('tv.921')
              : tr('tv.922')}
          </span>
        </div>

        <p
          className={`text-[#f4f4f4] leading-tight ${
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-sm'
          }`}
        >
          {language==='en'?headlines[bulletin.id]??bulletin.text:bulletin.text}
        </p>
      </div>

      {/* Circular Countdown Timer Ring */}
      <div
        className="shrink-0 flex flex-col items-center justify-center gap-0.5 pl-1"
        aria-label={tr('tv.923', {v0:countdownLabel})}
      >
        <svg
          width={compact ? 20 : 22}
          height={compact ? 20 : 22}
          viewBox="0 0 22 22"
          className="block"
        >
          <circle
            cx="11"
            cy="11"
            r={radius}
            fill="rgba(7, 12, 20, 0.72)"
            stroke="rgba(148, 163, 184, 0.25)"
            strokeWidth="2.4"
          />
          <circle
            cx="11"
            cy="11"
            r={radius}
            fill="none"
            stroke={ringStroke}
            strokeWidth="2.4"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
            transform="rotate(-90 11 11)"
            style={{ transition: 'stroke-dashoffset 220ms linear, stroke 200ms ease' }}
          />
          {/* Small stopwatch center dot */}
          <circle cx="11" cy="11" r="1.4" fill={ringStroke} />
        </svg>
        <span className="text-[11px] leading-none text-[#9fb0c7] tabular-nums">
          {countdownLabel}
        </span>
      </div>
    </button>
  );
}
