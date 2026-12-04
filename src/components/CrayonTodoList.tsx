import { MissionProgress } from '../game/types';

interface CrayonTodoListProps {
  progress: MissionProgress;
  firstPlotHint?: string;
  variant?: 'comic' | 'hud';
}

export function CrayonTodoList({ progress, firstPlotHint, variant = 'hud' }: CrayonTodoListProps) {
  const isComic = variant === 'comic';

  const steps: Array<{ key: string; label: string; done: boolean; crayonColor: string }> = [
    {
      key: 'step1',
      label: 'Paso 1: Necesito un traje ($900)',
      done: progress.step1Suit,
      crayonColor: '#dc2626',
    },
    {
      key: 'step2',
      label: 'Paso 2: Buscar un sitio con agua',
      done: progress.step2River,
      crayonColor: '#0284c7',
    },
    {
      key: 'step3',
      label: 'Paso 3: Preguntar a alguien del pueblo sobre terrenos libres para trabajar',
      done: progress.step3PacoTour,
      crayonColor: '#16a34a',
    },
  ];

  const nextHint = progress.step3PacoTour
    ? firstPlotHint ?? 'El primer lote espera junto al camino.'
    : progress.step2River
    ? 'Pista: Habla con Don Paco en el muelle norte del río.'
    : 'Pista: Ve al oeste (izquierda) para encontrar el Río Churupitono.';

  return (
    <div
      className={`relative select-none text-[#1e1b18] ${
        isComic
          ? 'w-[min(46vw,350px)] px-4 py-3.5 sm:px-5 sm:py-4 rotate-[-2.2deg] shadow-[6px_6px_0_#090c10]'
          : 'w-[min(72vw,224px)] px-2.5 py-1.5 rotate-[-0.7deg] shadow-[3px_3px_0_#090c10]'
      }`}
      style={{
        backgroundColor: '#fef3c7',
        backgroundImage: isComic
          ? 'repeating-linear-gradient(to bottom, transparent 0px, transparent 20px, rgba(59, 130, 246, 0.22) 21px)'
          : 'repeating-linear-gradient(to bottom, transparent 0px, transparent 15px, rgba(59, 130, 246, 0.2) 16px)',
        border: isComic ? '3px dashed #334155' : '2px dashed #334155',
        borderRadius: '4px 10px 6px 12px',
      }}
    >
      {/* Masking tape holding the messy paper */}
      <div
        aria-hidden="true"
        className={`absolute left-1/2 -translate-x-1/2 bg-[#fde68a]/85 border border-[#b45309]/50 rotate-[1.5deg] ${
          isComic ? '-top-2.5 w-14 h-4' : '-top-2 w-10 h-3'
        }`}
      />

      {/* Random Crayon/Sticker Doodles scattered around the corners */}
      {/* Sticker 1: Lopsided Gold Star (top-left) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`absolute ${isComic ? '-top-3 -left-3 w-7 h-7' : '-top-2 -left-2 w-4 h-4'} -rotate-12 drop-shadow-[1px_1px_0_#090c10]`}
      >
        <polygon
          points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9"
          fill="#facc15"
          stroke="#090c10"
          strokeWidth="2"
        />
        <circle cx="10" cy="11" r="1" fill="#090c10" />
        <circle cx="14" cy="11" r="1" fill="#090c10" />
        <path d="M10 14 Q12 16 14 14" stroke="#090c10" strokeWidth="1.5" fill="none" />
      </svg>

      {/* Sticker 2: Banana / Weird Alien Cat Sticker (top-right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 26 26"
        className={`absolute ${isComic ? '-top-3 -right-3 w-8 h-8' : '-top-2 -right-2 w-4.5 h-4.5'} rotate-12 drop-shadow-[1px_1px_0_#090c10]`}
      >
        <circle cx="13" cy="13" r="11" fill="#f472b6" stroke="#090c10" strokeWidth="2" />
        <polygon points="6,8 9,2 11,7" fill="#f472b6" stroke="#090c10" strokeWidth="1.5" />
        <polygon points="15,7 18,2 20,8" fill="#f472b6" stroke="#090c10" strokeWidth="1.5" />
        <circle cx="9.5" cy="13" r="1.5" fill="#090c10" />
        <circle cx="16.5" cy="13" r="1.5" fill="#090c10" />
        <path d="M9 17 L13 15 L17 17" stroke="#090c10" strokeWidth="1.5" fill="none" />
      </svg>

      {/* Sticker 3: Crossed-out Water Drop (bottom-right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`absolute ${isComic ? '-bottom-3 -right-2 w-7 h-7' : '-bottom-2 -right-1.5 w-4 h-4'} rotate-[-10deg] drop-shadow-[1px_1px_0_#090c10]`}
      >
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#ffffff" stroke="#090c10" strokeWidth="2" />
        <path d="M12 5 C15 10, 16 12, 16 14 A4 4 0 0 1 8 14 C8 12, 9 10, 12 5 Z" fill="#38bdf8" />
        <line x1="5" y1="5" x2="19" y2="19" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="19" y1="5" x2="5" y2="19" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
      </svg>

      {/* Sticker 4: Silly Smiley / Rocket Doodle (bottom-left on comic) */}
      {isComic && (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="absolute -bottom-3 -left-2.5 w-6 h-6 rotate-6 drop-shadow-[1px_1px_0_#090c10]"
        >
          <circle cx="12" cy="12" r="10" fill="#a3e635" stroke="#090c10" strokeWidth="2" />
          <circle cx="9" cy="10" r="1.4" fill="#090c10" />
          <circle cx="15" cy="9" r="1.8" fill="#090c10" />
          <path d="M7 15 Q12 19 17 14" stroke="#090c10" strokeWidth="1.8" fill="none" />
        </svg>
      )}

      {/* Messy Red/Blue Crayon Header */}
      <div
        className={`flex items-center justify-between gap-1.5 border-b-2 border-dashed border-[#ef4444]/60 ${
          isComic ? 'mb-1.5 pb-1' : 'mb-1 pb-0.5'
        }`}
      >
        <span
          className={`font-bold uppercase tracking-wide text-[#b91c1c] ${
            isComic ? 'text-lg sm:text-2xl' : 'text-xs sm:text-[13px]'
          }`}
          style={{
            fontFamily: '"Comic Sans MS", "Chalkboard SE", "VT323", cursive, sans-serif',
            transform: 'rotate(-1.2deg)',
          }}
        >
          MISIÓN: NO MÁS AGUA
        </span>
        <span
          className={`font-bold bg-[#fde047] border border-[#090c10] rotate-[3deg] shrink-0 ${
            isComic ? 'text-[11px] px-1.5 py-0.5' : 'text-[9px] px-1 py-0'
          }`}
        >
          LISTA VIP
        </span>
      </div>

      {/* Hand-drawn Crayon Checklist Items */}
      <ul className={`flex flex-col ${isComic ? 'gap-2' : 'gap-0.5'}`}>
        {steps.map((step, i) => (
          <li
            key={step.key}
            className="relative flex items-start gap-1.5 leading-tight"
            style={{
              fontFamily: '"Comic Sans MS", "Chalkboard SE", "VT323", cursive, sans-serif',
              transform: i % 2 === 0 ? 'rotate(-0.4deg)' : 'rotate(0.5deg)',
            }}
          >
            {/* Crooked crayon checkbox */}
            <span
              className={`mt-0.5 shrink-0 flex items-center justify-center border-2 border-[#1e293b] bg-white/75 font-black ${
                isComic ? 'w-5 h-5 text-sm' : 'w-3.5 h-3.5 text-[10px]'
              }`}
              style={{ borderRadius: '3px 5px 2px 4px', color: step.crayonColor }}
            >
              {step.done ? '✕' : ''}
            </span>

            <span
              className={`relative font-bold ${
                isComic ? 'text-base sm:text-lg' : 'text-xs sm:text-[13px] leading-snug'
              } ${step.done ? 'text-[#64748b]' : 'text-[#0f172a]'}`}
            >
              {step.label}
              {step.done && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[-2px] right-[-2px] top-1/2 h-[2.5px] -translate-y-1/2 rounded-full opacity-85"
                  style={{
                    backgroundColor: step.crayonColor,
                    transform: i % 2 === 0 ? 'rotate(-1.4deg)' : 'rotate(1.1deg)',
                  }}
                />
              )}
            </span>
          </li>
        ))}
      </ul>

      {!isComic && (
        <div
          className={`mt-1.5 pt-1 border-t border-dashed border-[#92400e]/45 text-[11px] font-bold leading-tight ${
            progress.step3PacoTour ? 'text-[#15803d]' : 'text-[#9a3412]'
          }`}
          style={{
            fontFamily: '"Comic Sans MS", "Chalkboard SE", "VT323", cursive, sans-serif',
          }}
        >
          {nextHint}
        </div>
      )}
    </div>
  );
}
