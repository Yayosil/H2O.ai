import { visualPolish } from '../game/render/rasterSampling';
import { CinematicFrame, cinematicDialoguePilot } from './CinematicFrame';
import { cinematicPilot, cinematicDetail, CINEMATIC_PIXEL_SCALE } from "../game/comicPilot";
import { interfacePilot } from '../game/interfacePilot';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ComicVoiceCharacter, retroAudio } from '../game/audio';
import { loadComicPilotAssets, renderComicPilot, canContinuePilotArrival, hasRoadArrival, roadArrivalPose, ROAD_BUS } from '../game/comicPilot';
import { comicTypingTimeline, comicTypingState } from '../game/comicTyping';
import { comicCuesCrossed } from '../game/comicAudio';
import { CrayonTodoList } from './CrayonTodoList';

interface IntroComicModalProps {
  onComplete: (arrived: boolean) => void;
}

interface ComicBubble {
  speaker: string;
  text: string;
  tone: 'hero' | 'robot' | 'rabbit' | 'parents' | 'villain' | 'tailor';
  voice: ComicVoiceCharacter;
  appearAtSec: number;
  /** Anchor position over the character inside the 320x180 comic stage (percentages) */
  anchorX: number;
  anchorBottom: number;
  tailAlign: 'left' | 'center' | 'right';
}

interface ComicPanelDef {
  id:
    | 'childhood'
    | 'rabbit_attack'
    | 'robot_death'
    | 'oath'
    | 'plan'
    | 'suit_shop'
    | 'launch';
  narration: string;
  narrationAtSec: number;
  sfxBadge: string;
  sfxAtSec: number;
  bubbles: ComicBubble[];
}

const COMIC_PANELS: readonly ComicPanelDef[] = [
  {
    id: 'childhood',
    narrationAtSec: 0.35,
    narration:
      'Años atrás, junto al pacífico Río Churupitono, el futuro fundador de H2O.AI disfrutaba de su robot a control remoto de $19.99.',
    sfxBadge: '*BIP-BOP*',
    sfxAtSec: 4.5,
    bubbles: [
      {
        speaker: 'NIÑO',
        text: '¡Corre, Robo-Amigo 3000! ¡Somos invencibles!',
        tone: 'hero',
        voice: 'kid',
        appearAtSec: 4.5,
        anchorX: 20,
        anchorBottom: 42,
        tailAlign: 'center',
      },
      {
        speaker: 'ROBO-AMIGO',
        text: 'BIP. AMO VIVIR Y NO MOJARME JAMÁS.',
        tone: 'robot',
        voice: 'robot',
        appearAtSec: 9.2,
        anchorX: 57,
        anchorBottom: 41,
        tailAlign: 'center',
      },
    ],
  },
  {
    id: 'rabbit_attack',
    narrationAtSec: 0.35,
    narration:
      'Sin previo aviso, un conejo salvaje salió de los arbustos y aplicó una patada voladora digna de película de acción.',
    sfxBadge: '¡ZAS! ¡BOING!',
    sfxAtSec: 4.4,
    bubbles: [
      {
        speaker: 'CONEJO',
        text: '*SNIFF* Nada personal contra la robótica, chaval.',
        tone: 'rabbit',
        voice: 'rabbit',
        appearAtSec: 4.4,
        anchorX: 59,
        anchorBottom: 55,
        tailAlign: 'center',
      },
      {
        speaker: 'NIÑO',
        text: '¡NOOO! ¡ESE CONEJO NI SIQUIERA PAGA IMPUESTOS!',
        tone: 'hero',
        voice: 'kid',
        appearAtSec: 9.0,
        anchorX: 11,
        anchorBottom: 40,
        tailAlign: 'left',
      },
    ],
  },
  {
    id: 'robot_death',
    narrationAtSec: 0.35,
    narration:
      'Una sola gota tocó sus circuitos chinos sin IP67. Bastaba meterlo en arroz... pero explotó como Windows 98 apagándose en un reactor.',
    sfxBadge: '¡SPLASH!',
    sfxAtSec: 4.3,
    bubbles: [
      {
        speaker: 'ROBO-AMIGO (Q.E.P.D.)',
        text: 'Dile... a mi pila AA... que la amé... *APAGANDO SISTEMA*',
        tone: 'robot',
        voice: 'robot',
        appearAtSec: 6.4,
        anchorX: 60,
        anchorBottom: 52,
        tailAlign: 'center',
      },
      {
        speaker: 'NIÑO',
        text: '¿POR QUÉ EXPLOTÓ COMO UN REACTOR?! ¡COSTÓ $19.99!',
        tone: 'hero',
        voice: 'kid',
        appearAtSec: 12.6,
        anchorX: 20,
        anchorBottom: 46,
        tailAlign: 'left',
      },
    ],
  },
  {
    id: 'oath',
    narrationAtSec: 0.35,
    narration:
      'Ignorando al conejo y a la lógica básica, el niño juró venganza eterna contra el agua ante la profunda decepción de sus padres.',
    sfxBadge: '*TRUENO DRAMÁTICO*',
    sfxAtSec: 5.0,
    bubbles: [
      {
        speaker: 'NIÑO',
        text: '¡JURO SECAR TODA EL AGUA DE LA EXISTENCIA!',
        tone: 'villain',
        voice: 'kid',
        appearAtSec: 5.0,
        anchorX: 24,
        anchorBottom: 48,
        tailAlign: 'left',
      },
      {
        speaker: 'PADRES',
        text: 'Hijo, eres 70% agua... mejor te compramos otro robot.',
        tone: 'parents',
        voice: 'parents',
        appearAtSec: 10.6,
        anchorX: 76,
        anchorBottom: 60,
        tailAlign: 'right',
      },
    ],
  },
  {
    id: 'plan',
    narrationAtSec: 0.35,
    narration:
      'Diez años después, ya adulto en su casa y con $1,000 ahorrados, vio una noticia reveladora en televisión mientras armaba su plan.',
    sfxBadge: '*EN VIVO: PROTESTA*',
    sfxAtSec: 5.2,
    bubbles: [
      {
        speaker: 'PROTAGONISTA',
        text: '¿Qué son estas máquinas mágicas para desaparecer agua?',
        tone: 'villain',
        voice: 'villain',
        appearAtSec: 5.2,
        anchorX: 71,
        anchorBottom: 57,
        tailAlign: 'center',
      },
    ],
  },
  {
    id: 'suit_shop',
    narrationAtSec: 0.35,
    narration:
      'Con $900 de sus $1,000 compró su primer objetivo de la lista: un traje ejecutivo carísimo.',
    sfxBadge: '¡-$900! *TACHADO*',
    sfxAtSec: 5.0,
    bubbles: [
      {
        speaker: 'SASTRE',
        text: '¿$900 por un traje para "secar nubes"? ¡Le regalo la corbata verde eco!',
        tone: 'tailor',
        voice: 'tailor',
        appearAtSec: 5.0,
        anchorX: 54,
        anchorBottom: 57,
        tailAlign: 'center',
      },
      {
        speaker: 'CEO ADULTO',
        text: '¡Paso 1 tachado! Ahora toca buscar un sitio con demasiada agua...',
        tone: 'villain',
        voice: 'villain',
        appearAtSec: 11.2,
        anchorX: 80,
        anchorBottom: 59,
        tailAlign: 'right',
      },
    ],
  },
  {
    id: 'launch',
    narrationAtSec: 0.35,
    narration:
      'Con el traje puesto, $100 de cambio, un balde oxidado y cero ética ambiental, llega a Villa Cuenca para iniciar su plan.',
    sfxBadge: '¡PLAN EN MARCHA!',
    sfxAtSec: 5.2,
    bubbles: [
      {
        speaker: 'CEO ADULTO',
        text: '¡Primero encontrar el río y luego preguntar en el pueblo por terrenos libres!',
        tone: 'villain',
        voice: 'villain',
        appearAtSec: 5.2,
        anchorX: 77,
        anchorBottom: 62,
        tailAlign: 'right',
      },
    ],
  },
];

const W = 320;
const H = 180;

function drawKid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  pose: 'happy' | 'shock' | 'oath'
) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x - 6, y + 18, 12, 3);

  if (pose === 'oath') {
    const flap = Math.round(Math.sin(t * 9) * 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x - 10, y + 5, 7, 13 + flap);
    ctx.fillRect(x - 13, y + 7, 4, 10 + flap);
  }

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x - 4, y + 12, 3, 7);
  ctx.fillRect(x + 1, y + 12, 3, 7);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 5, y + 18, 4, 2);
  ctx.fillRect(x + 1, y + 18, 4, 2);

  ctx.fillStyle = pose === 'oath' ? '#0f172a' : '#2563eb';
  ctx.fillRect(x - 5, y + 4, 10, 9);

  ctx.fillStyle = '#f4ccb8';
  ctx.fillRect(x - 5, y - 5, 10, 9);

  ctx.fillStyle = '#783f28';
  if (pose === 'shock') {
    const hop = Math.round(Math.abs(Math.sin(t * 10)) * 3);
    ctx.fillRect(x - 7, y - 10 - hop, 10, 4);
    ctx.fillRect(x - 9, y - 7 - hop, 5, 2);
  } else {
    ctx.fillRect(x - 5, y - 8, 11, 4);
    ctx.fillRect(x + 3, y - 6, 5, 2);
  }

  ctx.fillStyle = '#0f172a';
  if (pose === 'shock') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, y - 3, 3, 3);
    ctx.fillRect(x + 1, y - 3, 3, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 2, y - 2, 1, 1);
    ctx.fillRect(x + 2, y - 2, 1, 1);
    ctx.fillRect(x - 1, y + 1, 3, 3);
  } else if (pose === 'oath') {
    ctx.fillRect(x - 3, y - 3, 2, 1);
    ctx.fillRect(x + 2, y - 3, 2, 1);
    ctx.fillRect(x - 3, y - 2, 2, 2);
    ctx.fillRect(x + 2, y - 2, 2, 2);
    ctx.fillStyle = '#73eff7';
    const tearOff = Math.floor(t * 8) % 3;
    ctx.fillRect(x - 3, y + tearOff, 1, 4);
    ctx.fillRect(x + 3, y + ((tearOff + 1) % 3), 1, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 1, y + 1, 4, 2);
  } else {
    ctx.fillRect(x - 2, y - 2, 1, 2);
    ctx.fillRect(x + 2, y - 2, 1, 2);
    ctx.fillRect(x - 1, y + 1, 3, 1);
  }

  // Signature goggles and backpack connect the child to the playable founder.
  if (pose === 'happy') {
    ctx.fillStyle = '#172554';
    ctx.fillRect(x - 5, y - 4, 10, 4);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(x - 4, y - 3, 3, 2);
    ctx.fillRect(x + 1, y - 3, 3, 2);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x - 7, y + 5, 2, 7);
  }
  ctx.fillStyle = '#f4ccb8';
  if (pose === 'happy') {
    ctx.fillRect(x + 5, y + 6, 4, 3);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 8, y + 4, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 10, y - 2, 1, 6);
    ctx.fillStyle = Math.floor(t * 6) % 2 === 0 ? '#ef4444' : '#73eff7';
    ctx.fillRect(x + 10, y - 3, 2, 2);
  } else if (pose === 'shock') {
    ctx.fillRect(x - 8, y + 1, 3, 4);
    ctx.fillRect(x + 5, y + 1, 3, 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 9, y + 14, 6, 5);
    if (Math.floor(t * 10) % 2 === 0) {
      ctx.fillStyle = '#fcd34d';
      ctx.fillRect(x + 11, y + 11, 2, 2);
    }
  } else {
    ctx.fillRect(x + 5, y - 2, 3, 7);
    ctx.fillRect(x - 8, y + 5, 3, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 9, y - 2, 1, 8);
    ctx.fillStyle = 'rgba(203,213,225,0.75)';
    const sm = Math.floor(t * 5) % 4;
    ctx.fillRect(x - 10, y - 5 - sm, 3, 2);
  }
}

function drawToyRobot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  panicking: boolean
) {
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x - 1, y - 10, 2, 5);
  ctx.fillStyle = panicking
    ? Math.floor(t * 16) % 2 === 0
      ? '#ef4444'
      : '#fef08a'
    : Math.floor(t * 4) % 2 === 0
    ? '#22d3ee'
    : '#a7f070';
  ctx.fillRect(x - 2, y - 12, 4, 2);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(x - 6, y - 6, 12, 7);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 5, y - 4, 10, 4);
  if (panicking) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 4, y - 4, 3, 3);
    ctx.fillRect(x + 1, y - 4, 3, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - 3, y - 3, 1, 1);
    ctx.fillRect(x + 2, y - 3, 1, 1);
  } else {
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(x - 4, y - 3, 2, 2);
    ctx.fillRect(x + 2, y - 3, 2, 2);
  }

  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 7, y + 1, 14, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x - 3, y + 4, 2, 2);
  ctx.fillRect(x + 1, y + 4, 2, 2);
  ctx.fillRect(x - 2, y + 5, 4, 2);
  ctx.fillRect(x - 1, y + 7, 2, 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x - 6, y + 2, 1, 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x - 10, y + 2, 3, 6);
  ctx.fillRect(x + 7, y + 2, 3, 6);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 7, y + 11, 14, 4);
  const roll = Math.floor(t * 12) % 3;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x - 6 + roll, y + 12, 2, 2);
  ctx.fillRect(x + 1 + roll, y + 12, 2, 2);
}

function drawRabbit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  kicking: boolean,
  facing: 'left' | 'right' = 'right'
) {
  ctx.save();
  ctx.translate(x, y);
  if (facing === 'left') ctx.scale(-1, 1);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-4, -13, 3, 8);
  ctx.fillRect(1, -13, 3, 8);
  ctx.fillStyle = '#fda4af';
  ctx.fillRect(-3, -11, 1, 5);
  ctx.fillRect(2, -11, 1, 5);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-6, -5, 12, 9);
  ctx.fillRect(-7, 2, 14, 10);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-3, -2, 2, 2);
  ctx.fillRect(1, -2, 2, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-4, -3, 3, 1);
  ctx.fillRect(1, -3, 3, 1);
  ctx.fillRect(-1, 1, 3, 1);

  if (kicking) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(5, 4, 9, 4);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(13, 4, 2, 4);
  } else if (Math.floor(t * 6) % 2 === 0) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-8, 7, 3, 3);
    ctx.fillRect(4, 10, 4, 2);
  } else {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-8, 6, 3, 3);
    ctx.fillRect(-4, 10, 4, 2);
  }
  ctx.restore();
}

function renderPanelCanvas(
  ctx: CanvasRenderingContext2D,
  panelId: ComicPanelDef['id'],
  elapsed: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);

  if (panelId === 'childhood') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, W, 90);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 64, W, 26);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(264, 14, 24, 24);
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(260, 18, 32, 16);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(38, 28, 42, 10);
    ctx.fillRect(46, 22, 24, 6);
    ctx.fillRect(156, 30, 36, 9);
    ctx.fillRect(164, 24, 20, 6);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 78, W, 16);
    ctx.fillStyle = '#2d5a3c';
    ctx.fillRect(0, 90, 214, 90);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(0, 90, 214, 6);

    ctx.fillStyle = '#785a40';
    ctx.fillRect(212, 90, 8, 90);
    ctx.fillStyle = '#1f6fb2';
    ctx.fillRect(218, 90, 102, 90);
    ctx.fillStyle = '#2992d6';
    ctx.fillRect(226, 90, 88, 90);
    const sh = Math.floor(elapsed * 22);
    ctx.fillStyle = '#73eff7';
    for (let ry = 96; ry < H; ry += 16) {
      const yy = 92 + ((ry + sh) % 84);
      ctx.fillRect(244, yy, 2, 5);
      ctx.fillRect(280, yy + 3, 2, 5);
    }

    // World-anchored meadow details, behind all actors.
    for (let i = 0; i < 48; i++) {
      const gx = 4 + (i * 47) % 204;
      const gy = 96 + (i * 31) % 80;
      ctx.fillStyle = i % 3 === 0 ? '#68a65a' : '#347a45';
      ctx.fillRect(gx, gy, 2, 2);
      if (i % 5 === 0) {
        ctx.fillStyle = i % 2 ? '#f6ce69' : '#eaa0bd';
        ctx.fillRect(gx, gy - 1, 2, 1);
      }
    }

    // Background Parents having a lively BBQ picnic by the riverbank
    // Wooden picnic bench
    ctx.fillStyle = '#78350f';
    ctx.fillRect(108, 102, 18, 5);
    ctx.fillRect(110, 107, 2, 4);
    ctx.fillRect(122, 107, 2, 4);
    // Charcoal BBQ grill + glowing embers + rising smoke puffs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(92, 94, 12, 6);
    ctx.fillRect(93, 100, 2, 7);
    ctx.fillRect(101, 100, 2, 7);
    ctx.fillStyle = Math.floor(elapsed * 8) % 2 === 0 ? '#ef4444' : '#f97316';
    ctx.fillRect(93, 93, 10, 2);
    ctx.fillStyle = '#fef08a';
    if (Math.floor(elapsed * 6) % 2 === 0) ctx.fillRect(96, 92, 3, 1);
    for (let sm = 0; sm < 3; sm++) {
      const sy = 90 - ((Math.floor(elapsed * 14) + sm * 6) % 16);
      const sx = 96 + Math.round(Math.sin(elapsed * 4 + sm * 2) * 2);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.fillRect(sx, sy, 3, 3);
    }
    // Dad at BBQ flipping a burger with spatula
    const flipArm = Math.round(Math.sin(elapsed * 5.5) * 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(79, 98, 3, 8);
    ctx.fillRect(84, 98, 3, 8);
    ctx.fillStyle = '#f8fafc'; // BBQ apron
    ctx.fillRect(78, 88, 10, 11);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(80, 90, 6, 2);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(79, 80, 8, 8);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(78, 78, 10, 3);
    ctx.fillStyle = '#94a3b8'; // Spatula
    ctx.fillRect(88, 91 - flipArm, 6, 2);
    ctx.fillStyle = '#78350f'; // Burger flip
    if (flipArm > 1) ctx.fillRect(96, 86, 4, 2);
    // Mom cheering & holding picnic plate
    const momBob = Math.floor(elapsed * 3) % 2;
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(108, 89 - momBob, 9, 12);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(109, 81 - momBob, 8, 8);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(107, 79 - momBob, 12, 4);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(104, 93 - momBob, 5, 2);

    // Suspicious bush with rabbit peeking out
    ctx.fillStyle = '#14532d';
    ctx.fillRect(126, 100, 38, 20);
    ctx.fillStyle = '#166534';
    ctx.fillRect(130, 94, 30, 12);
    const twitch = Math.floor(elapsed * 5) % 4 === 0 ? 1 : 0;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(138, 86 - twitch, 3, 9);
    ctx.fillRect(145, 85 + twitch, 3, 9);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(140, 97, 2, 2);
    ctx.fillRect(145, 97, 2, 2);

    drawKid(ctx, 64, 124, elapsed, 'happy');
    const rx = 178 + Math.round(Math.sin(elapsed * 3) * 8);
    drawToyRobot(ctx, rx, 128, elapsed, false);
  } else if (panelId === 'rabbit_attack') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 18; i++) {
      const y = ((i * 14 + Math.floor(elapsed * 80)) % (H + 20)) - 10;
      ctx.fillRect(0, y, W, 3);
    }
    ctx.fillStyle = '#2d5a3c';
    ctx.fillRect(0, 118, 198, 62);
    ctx.fillStyle = '#1f6fb2';
    ctx.fillRect(198, 118, 122, 62);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(198, 118, 6, 62);

    // Single flying kick sequence, then rabbit calmly walks off-screen to the left
    const kickStart = 3.55;
    const kickImpact = 4.15;
    const kickEnd = 4.95;

    let rabX = 108;
    let rabY = 114;
    let rabKicking = false;
    let rabFacing: 'left' | 'right' = 'right';
    let rabVisible = true;

    if (elapsed < kickStart) {
      const approach = Math.min(1, elapsed / kickStart);
      rabX = Math.round(72 + approach * 36);
      rabY = 114 - Math.round(Math.abs(Math.sin(elapsed * 6)) * 3);
    } else if (elapsed < kickEnd) {
      const leap = Math.min(1, (elapsed - kickStart) / 0.85);
      rabX = Math.round(108 + leap * 38);
      rabY = Math.round(112 - Math.sin(leap * Math.PI) * 18);
      rabKicking = true;
    } else {
      const walkT = elapsed - kickEnd;
      rabFacing = 'left';
      rabX = Math.round(146 - walkT * 34);
      rabY = 114 - Math.round(Math.abs(Math.sin(walkT * 9)) * 4);
      if (rabX < -18) rabVisible = false;
    }

    if (rabVisible && elapsed >= kickEnd) {
      drawRabbit(ctx, rabX, rabY, elapsed, false, rabFacing);
    }

    drawKid(ctx, 44, 120, elapsed, elapsed >= kickImpact ? 'shock' : 'happy');

    if (rabVisible && elapsed < kickEnd) {
      drawRabbit(ctx, rabX, rabY, elapsed, rabKicking, rabFacing);
    }

    if (elapsed >= kickImpact && elapsed <= kickEnd + 0.15) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rabX + 14, rabY - 4, 18, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(rabX + 17, rabY - 1, 12, 8);
    }

    if (elapsed < kickImpact) {
      drawToyRobot(ctx, 166, 114, elapsed, false);
    } else {
      const flyT = elapsed - kickImpact;
      if (flyT < 1.25) {
        const flyProg = flyT / 1.25;
        const flyX = Math.round(166 + flyProg * 94);
        const flyY = Math.round(114 - Math.sin(flyProg * Math.PI) * 34 + flyProg * 20);
        drawToyRobot(ctx, flyX, flyY, elapsed, true);
      } else if (flyT < 1.95) {
        const sp = flyT - 1.25;
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(252 - Math.round(sp * 16), Math.round(118 - sp * 18), 4, 4);
        ctx.fillRect(264 + Math.round(sp * 16), Math.round(116 - sp * 20), 4, 4);
        ctx.fillStyle = '#73eff7';
        ctx.fillRect(250, 124, 22, 4);
      }
    }
  } else if (panelId === 'robot_death') {
    const sx = Math.round((Math.random() - 0.5) * (elapsed < 6 ? 4 : 1.5));
    const sy = Math.round((Math.random() - 0.5) * (elapsed < 6 ? 4 : 1.5));
    ctx.save();
    ctx.translate(sx, sy);

    const flash = Math.floor(elapsed * 14) % 2 === 0;
    ctx.fillStyle = flash && elapsed < 1.2 ? '#fef08a' : '#1e1b4b';
    ctx.fillRect(-10, -10, W + 20, H + 20);

    ctx.fillStyle = '#4c1d95';
    for (let i = 0; i < 12; i++) {
      const bx = Math.round(188 + Math.cos(i * 0.52 + elapsed) * 150);
      const by = Math.round(122 + Math.sin(i * 0.52 + elapsed) * 120);
      ctx.fillRect(Math.min(188, bx), Math.min(122, by), 4, 4);
    }

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 130, W, 58);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(0, 130, W, 4);

    const plumeH = Math.min(82, 24 + elapsed * 14);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(162, 130 - plumeH * 0.65, 52, plumeH * 0.65);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(150, 124, 76, 12);

    const cloudBob = Math.round(Math.sin(elapsed * 6) * 2);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(176, 62 + cloudBob, 24, 68);
    ctx.fillRect(152, 42 + cloudBob, 72, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(160, 32 + cloudBob, 56, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(172, 38 + cloudBob, 32, 12);

    ctx.fillStyle = Math.floor(elapsed * 20) % 2 === 0 ? '#73eff7' : '#fef08a';
    ctx.fillRect(122, 100, 22, 3);
    ctx.fillRect(134, 90, 3, 18);
    ctx.fillRect(230, 96, 24, 3);
    ctx.fillRect(240, 86, 3, 20);

    for (let p = 0; p < 8; p++) {
      const ang = p * 0.8 + elapsed * 3.2;
      const dist = 26 + ((elapsed * 32 + p * 14) % 72);
      const px = Math.round(188 + Math.cos(ang) * dist);
      const py = Math.round(112 - Math.abs(Math.sin(ang)) * dist * 0.8);
      ctx.fillStyle = p % 2 === 0 ? '#cbd5e1' : '#f97316';
      ctx.fillRect(px, py, 4, 4);
    }

    const ghostY = Math.round(98 - ((elapsed * 9) % 58));
    ctx.fillStyle = 'rgba(224,242,254,0.88)';
    ctx.fillRect(180, ghostY, 16, 18);
    ctx.fillRect(172, ghostY + 4, 8, 5);
    ctx.fillRect(196, ghostY + 4, 8, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(183, ghostY + 5, 3, 2);
    ctx.fillRect(190, ghostY + 5, 3, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(182, ghostY - 5, 12, 2);

    const pigX = Math.round(98 + ((elapsed * 18) % 130));
    const pigY = 48 + Math.round(Math.sin(elapsed * 8) * 3);
    ctx.fillStyle = elapsed > 2.2 ? '#18181b' : '#cbd5e1';
    ctx.fillRect(pigX, pigY, 9, 5);
    ctx.fillRect(pigX + 2, pigY - 3, 4, 3);
    if (elapsed > 2.2 && Math.floor(elapsed * 8) % 2 === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(pigX - 4, pigY + 6, 3, 2);
      ctx.fillRect(pigX + 10, pigY + 4, 3, 2);
    }

    ctx.fillStyle = '#2d5a3c';
    ctx.fillRect(0, 122, 68, 62);
    drawKid(ctx, 36, 122, elapsed, 'shock');

    ctx.restore();
  } else if (panelId === 'oath') {
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7f1d1d';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(i * 44, 0, 18, H);
    }
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 134, W, 46);

    drawKid(ctx, 74, 118, elapsed, 'oath');

    // Crossed-out water drop icon
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(136, 44, 48, 44);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(158, 51, 4, 7);
    ctx.fillRect(154, 58, 12, 15);
    ctx.fillRect(156, 73, 8, 4);
    ctx.fillStyle = '#ef4444';
    for (let d = 0; d < 24; d += 2) {
      ctx.fillRect(148 + d, 51 + d, 3, 3);
      ctx.fillRect(172 - d, 51 + d, 3, 3);
    }

    // Deadpan Parents: father has olive cardigan, moustache and grey temples.
    ctx.fillStyle = '#53643b';
    ctx.fillRect(224, 98, 14, 36);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(225, 84, 12, 13);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(224, 80, 14, 5);
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(224, 84, 2, 5);
    ctx.fillRect(236, 84, 2, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(227, 89, 3, 1);
    ctx.fillRect(232, 89, 3, 1);
    ctx.fillRect(228, 93, 5, 1);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(228, 92, 6, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(218, 108, 5, 6);

    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(258, 100, 14, 34);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(259, 86, 12, 13);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(257, 82, 16, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(261, 91, 3, 1);
    ctx.fillRect(266, 91, 3, 1);
    ctx.fillRect(263, 95, 4, 1);
    ctx.fillStyle = '#73eff7';
    if (Math.floor(elapsed * 4) % 2 === 0) ctx.fillRect(273, 85, 2, 4);
  } else if (panelId === 'plan') {
    // Cozy Living Room at Home (+10 years later) watching TV protest while planning
    ctx.fillStyle = '#1e2436';
    ctx.fillRect(0, 0, W, 132);
    ctx.fillStyle = '#252d44';
    for (let wx = 0; wx < W; wx += 22) {
      ctx.fillRect(wx, 0, 8, 132);
    }
    // Baseboard & wooden floor + cozy red rug
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 128, W, 5);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 132, W, 48);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 132, W, 6);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(24, 148, 272, 24);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(26, 150, 268, 2);
    ctx.fillRect(26, 168, 268, 2);

    // Framed +10 ANOS calendar + crossed-out water-drop sketch on back wall
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(248, 38, 58, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 6px "Press Start 2P", monospace';
    ctx.fillText('+10 ANOS', 252, 49);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(148, 46, 28, 32);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(160, 54, 4, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(154, 54, 16, 2);
    ctx.fillRect(154, 62, 16, 2);

    // Living-Room TV Stand & Big TV showing live protest against Data Centers
    ctx.fillStyle = '#78350f';
    ctx.fillRect(22, 118, 108, 26);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(28, 124, 96, 14);
    // TV antenna
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(62, 42, 2, 12);
    ctx.fillRect(84, 40, 2, 14);
    // TV casing & bezel
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(22, 52, 108, 68);
    ctx.fillStyle = '#334155';
    ctx.fillRect(25, 55, 102, 62);
    // TV Screen: News broadcast of a protest outside a Data Center
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(29, 59, 88, 52);
    ctx.fillStyle = '#334155';
    ctx.fillRect(78, 67, 34, 30); // Data center building on TV
    ctx.fillStyle = Math.floor(elapsed * 6) % 2 === 0 ? '#22d3ee' : '#ef4444';
    ctx.fillRect(83, 73, 5, 3);
    ctx.fillRect(92, 73, 5, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(29, 92, 88, 10);
    // Animated TV protesters with protest signs!
    for (let pr = 0; pr < 3; pr++) {
      const px = 36 + pr * 16 + Math.round(Math.sin(elapsed * 5 + pr) * 2);
      const bob = Math.round(Math.abs(Math.sin(elapsed * 7 + pr)) * 2);
      ctx.fillStyle = pr === 1 ? '#dc2626' : '#f59e0b';
      ctx.fillRect(px, 84 - bob, 7, 10);
      ctx.fillStyle = '#f4ccb8';
      ctx.fillRect(px + 1, 79 - bob, 5, 5);
      // Protest placard waving
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px - 2, 70 - bob, 11, 7);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px, 72 - bob, 7, 2);
    }
    // Live broadcast dot & scrolling red ticker inside TV
    if (Math.floor(elapsed * 3) % 2 === 0) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(32, 62, 12, 5);
    }
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(29, 102, 88, 9);
    ctx.fillStyle = '#fef08a';
    const tickX = 98 - (Math.floor(elapsed * 24) % 72);
    ctx.fillRect(Math.max(31, tickX), 105, 18, 3);
    // TV side dials
    ctx.fillStyle = '#64748b';
    ctx.fillRect(120, 64, 4, 4);
    ctx.fillRect(120, 72, 4, 4);

    // Home Desk / Table with his sketched plan & $1,000 stack
    ctx.fillStyle = '#92400e';
    ctx.fillRect(156, 116, 134, 24);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(160, 124, 126, 16);
    // Blueprint / Plan paper on table
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(168, 108, 46, 12);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(172, 111, 18, 2);
    ctx.fillRect(172, 115, 28, 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(198, 110, 8, 5);
    // $1,000 savings briefcase on desk
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(248, 104, 30, 14);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(252, 107, 10, 6);
    ctx.fillRect(264, 107, 10, 6);

    // Adult Protagonist at home (casual hoodie, facing left toward TV with wide revelation eyes!)
    ctx.fillStyle = '#334155';
    ctx.fillRect(212, 88, 30, 32);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(214, 90, 26, 28);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(217, 66, 20, 22);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(215, 60, 24, 9);
    // Eyes fixed on the TV protest
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(218, 74, 7, 5);
    ctx.fillRect(227, 74, 7, 5);
    const glint = Math.floor(elapsed * 4) % 2 === 0;
    ctx.fillStyle = glint ? '#ffffff' : '#73eff7';
    ctx.fillRect(219, 75, 4, 3);
    ctx.fillRect(228, 75, 4, 3);
    // Holding pen/marker toward his plan
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(204, 102, 10, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(200, 105, 5, 3);
  } else if (panelId === 'suit_shop') {
    // Boutique Suit Shop ("SASTRERÍA EL CORBATÍN")
    ctx.fillStyle = '#291d2b';
    ctx.fillRect(0, 0, W, 134);
    ctx.fillStyle = '#3b2838';
    for (let sx = 0; sx < W; sx += 28) {
      ctx.fillRect(sx, 0, 12, 134);
    }
    // Shop Mirror & Suit Rack on right half (left side frames the Crayon To-Do list)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(148, 34, 48, 86);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(152, 38, 40, 78);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(156, 44, 6, 28);

    // Suit hanger bar & extra suits
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(120, 60, 26, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(122, 62, 10, 24);
    ctx.fillStyle = '#334155';
    ctx.fillRect(134, 62, 10, 24);

    // Price tag $900 banner
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(204, 42, 46, 18);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.fillText('$900', 211, 54);

    // Wooden boutique counter & floor
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 134, W, 46);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(130, 116, 180, 22);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(130, 134, 180, 8);

    // Cash Register showing -$900
    ctx.fillStyle = '#475569';
    ctx.fillRect(198, 96, 26, 20);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(202, 99, 18, 7);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(204, 101, 10, 3);

    // Tailor NPC behind counter (center-right, x=172)
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(160, 84, 24, 32);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(168, 86, 8, 16);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(169, 87, 6, 3); // bowtie
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(164, 66, 16, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(162, 62, 20, 6);
    ctx.fillRect(166, 79, 12, 3); // mustache
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(167, 72, 3, 2);
    ctx.fillRect(174, 72, 3, 2);

    // Adult CEO in his brand-new $900 shiny suit (right, x=258)
    const bounce = Math.round(Math.abs(Math.sin(elapsed * 4)) * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(238, 94 - bounce, 36, 48);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(240, 96 - bounce, 32, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(252, 96 - bounce, 8, 20);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(254, 100 - bounce, 4, 22);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(246, 70 - bounce, 20, 24);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(244, 64 - bounce, 24, 9);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(248, 78 - bounce, 6, 4);
    ctx.fillRect(258, 78 - bounce, 6, 4);
    // Sparkles on new $900 suit
    if (Math.floor(elapsed * 6) % 2 === 0) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(233, 92, 4, 4);
      ctx.fillRect(276, 106, 4, 4);
    }
    // Single $100 bill change in hand
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(228, 108 - bounce, 10, 6);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 72);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 52, W, 24);

    ctx.fillStyle = '#2d5a3c';
    ctx.fillRect(0, 74, W, 106);
    ctx.fillStyle = '#1f6fb2';
    ctx.fillRect(22, 74, 62, 106);
    ctx.fillStyle = '#73eff7';
    const fSh = Math.floor(elapsed * 32);
    for (let y = 76; y < H; y += 14) {
      ctx.fillRect(38, 74 + ((y + fSh) % 100), 3, 6);
      ctx.fillRect(62, 74 + ((y + fSh + 5) % 100), 3, 6);
    }

    ctx.fillStyle = '#334155';
    ctx.fillRect(108, 92, 42, 34);
    ctx.fillRect(160, 92, 42, 34);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(114, 110, 30, 12);
    ctx.fillRect(166, 110, 30, 12);
    ctx.fillStyle = Math.floor(elapsed * 6) % 2 === 0 ? '#38b764' : '#73eff7';
    ctx.fillRect(118, 114, 6, 4);
    ctx.fillRect(170, 114, 6, 4);

    ctx.fillStyle = '#064e3b';
    ctx.fillRect(104, 40, 108, 32);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(104, 40, 108, 4);
    ctx.fillRect(104, 68, 108, 4);
    ctx.fillStyle = '#73eff7';
    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText('H2O.AI', 119, 62);

    // Adult CEO standing at right with bucket
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(244, 102, 36, 56);
    ctx.fillStyle = '#38b764';
    ctx.fillRect(260, 104, 4, 24);
    ctx.fillStyle = '#f4ccb8';
    ctx.fillRect(252, 78, 20, 24);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(250, 72, 24, 9);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(254, 86, 6, 4);
    ctx.fillRect(264, 86, 6, 4);
    const bob = Math.round(Math.sin(elapsed * 5) * 1.5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(222, 116 + bob, 20, 18);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(220, 114 + bob, 24, 4);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(225, 119 + bob, 14, 4);
  }
  // Subtle cinematic fade and vignette, applied to every panel.
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 65, W / 2, H / 2, 185);
  vignette.addColorStop(0, 'rgba(5,8,15,0)');
  vignette.addColorStop(1, 'rgba(5,8,15,0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  if (elapsed < 0.45) {
    ctx.fillStyle = 'rgba(5,8,15,' + (1 - elapsed / 0.45) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

export function IntroComicModal({ onComplete }: IntroComicModalProps) {
  const [panelIndex, setPanelIndex] = useState(0);
  const [stageStep, setStageStep] = useState(0); // 0=none, 1=narration, 2=bubble1, 3=bubble2
  const [sfxVisible, setSfxVisible] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [typedCount, setTypedCount] = useState(0);

  const panel = COMIC_PANELS[panelIndex];
  const [pilotRendered, setPilotRendered] = useState(false);
  const isLastPanel = panelIndex === COMIC_PANELS.length - 1;

  const handleNextPanel = useCallback(() => {
    if (!canAdvance) return;
    retroAudio.playUiClick();
    if (!isLastPanel) {
      setCanAdvance(false);
      setStageStep(0);
      setTypedCount(0);
      setPanelIndex((prev) => prev + 1);
    } else {
      onComplete(pilotRendered && canContinuePilotArrival(loadComicPilotAssets()));
    }
  }, [canAdvance, isLastPanel, onComplete, pilotRendered]);

  // Timed sequential narrative + character dialogue reveal + character voices (waits for user arrow click to advance)
  useEffect(() => {
    setPilotRendered(false);
    setStageStep(0);
    setTypedCount(0);
    setSfxVisible(false);
    setCanAdvance(false);
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    const pilot = cinematicPilot
      ? loadComicPilotAssets() : null;
    const isRoad = () => panel.id === 'launch' && !!pilot && hasRoadArrival(pilot);
    const dialogueTime = (at:number) => isRoad() ? Math.max(at,9.7) : at;
    let previousTyping = {index:-1,count:0};
    const timeline = (road:boolean) => comicTypingTimeline([
      {text:panel.narration, earliest:.2},
      ...panel.bubbles.map((bubble,index)=>({text:bubble.text,
        earliest:index===0?(road?9.7:bubble.appearAtSec):panel.id==='oath'?7.2:0}))
    ], panel.id==='robot_death'&&cinematicPilot?9.8:panel.id==='plan'?6.7:panel.id==='suit_shop'?6.3:panel.id==='launch'&&road?9.7:0);
    const regularTimeline=timeline(false), roadTimeline=timeline(true);

    const frame = (now: number) => {
      const dt = Math.min(0.08, (now - lastNow) / 1000);
      lastNow = now;
      const previousElapsed = elapsed;
      elapsed += dt;
      for (const cue of comicCuesCrossed(panel.id, previousElapsed, elapsed, !!pilot, !!pilot && hasRoadArrival(pilot), !!pilot?.transitionActors?.complete && pilot.transitionActors.naturalWidth===720)) retroAudio.playComicCue(cue);

      if(isRoad()){
        const r=roadArrivalPose(elapsed);
        const presence=r.busVisible?Math.max(0,Math.min(1,(r.busX+ROAD_BUS.width+35)/100,(355-r.busX)/100)):0;
        retroAudio.updateArrivalMotor(r.speed,presence);
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(cinematicDetail && pilot ? CINEMATIC_PIXEL_SCALE : 1,0,0,cinematicDetail && pilot ? CINEMATIC_PIXEL_SCALE : 1,0,0);
          const rendered = !!pilot && renderComicPilot(ctx, panel.id, elapsed, pilot);
          setPilotRendered(prev => prev === rendered ? prev : rendered);
          if (!rendered) renderPanelCanvas(ctx, panel.id, elapsed);
        }
      }

      const nextSfxVisible = elapsed >= dialogueTime(panel.sfxAtSec) && (!interfacePilot || elapsed < dialogueTime(panel.sfxAtSec) + 2.1);
      setSfxVisible((prev) => (prev === nextSfxVisible ? prev : nextSfxVisible));

      const beats=isRoad()?roadTimeline:regularTimeline;
      const typing=comicTypingState(beats,elapsed);
      const nextStep=typing.index+1;
      setStageStep(prev=>prev===nextStep?prev:nextStep);
      setTypedCount(prev=>prev===typing.count?prev:typing.count);
      if(typing.index>=0 && typing.count>0) {
        const prior=previousTyping.index===typing.index?previousTyping.count:0;
        const chars=Array.from(beats[typing.index].text);
        if(Math.floor(typing.count/3)>Math.floor(prior/3) &&
          chars.slice(prior,typing.count).some(c=>/[\p{L}\p{N}]/u.test(c))) {
          retroAudio.playComicTyping(typing.index===0?'narrator':panel.bubbles[typing.index-1].voice);
        }
      }
      previousTyping=typing;
      setCanAdvance(prev=>prev===typing.done?prev:typing.done);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(rafId); retroAudio.stopArrivalMotor(); };
  }, [panel, panelIndex]);

  useEffect(() => {
    if (!canAdvance) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextPanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canAdvance, handleNextPanel]);

  const showNarration = stageStep >= 1;
  const showSfx = sfxVisible;
  const premium = cinematicDialoguePilot;
  const typed = (text:string) => Array.from(text).slice(0,typedCount).join('');
  const activeBubble = stageStep >= 2 ? panel.bubbles[stageStep - 2] : undefined;
  if (premium) return (
    <CinematicFrame chapter={panelIndex+1} title={['El origen','El incidente','El adiós','El juramento','La idea','El traje','Villa Cuenca'][panelIndex]}
      speaker={activeBubble?.speaker ?? 'NARRADOR'} text={typed(activeBubble?.text ?? (showNarration ? panel.narration : ''))}
      tone={activeBubble?.tone ?? 'narrator'} sound={showSfx ? panel.sfxBadge : undefined}
      mission={panel.id==='suit_shop'&&showNarration} suitBought={stageStep>=2}
      onNext={canAdvance?handleNextPanel:undefined} nextLabel={isLastPanel?'Comenzar juego':'Siguiente viñeta'} onSkip={()=>onComplete(false)}>
      <canvas ref={canvasRef} width={W*(cinematicDetail&&cinematicPilot?CINEMATIC_PIXEL_SCALE:1)}
        height={H*(cinematicDetail&&cinematicPilot?CINEMATIC_PIXEL_SCALE:1)}
        data-raster-sampling={visualPolish&&cinematicDetail&&cinematicPilot?"smooth":undefined} className="pixel-canvas" aria-label={panel.narration}/>
    </CinematicFrame>
  );

  return (
    <div
      className="fixed inset-0 z-50 w-screen h-screen bg-[#05080f] flex items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Cinemática de historia H2O.AI"
    >
      {/* Fullscreen 16:9 Comic Stage — exact alignment between characters and floating speech bubbles */}
      <div
        className={`comic-stage relative overflow-hidden border-[4px] border-[#090c10] bg-[#070b11] ${interfacePilot ? "comic-panel-pilot" : ""}`}
        style={{
          width: 'min(100vw, 177.78vh)',
          height: 'min(100vh, 56.25vw)',
        }}
      >
        <canvas
          ref={canvasRef}
          width={W * (cinematicDetail && cinematicPilot ? CINEMATIC_PIXEL_SCALE : 1)}
          height={H * (cinematicDetail && cinematicPilot ? CINEMATIC_PIXEL_SCALE : 1)}
          data-raster-sampling={visualPolish&&cinematicDetail&&cinematicPilot?"smooth":undefined} className="w-full h-full pixel-canvas block"
        />

        {/* Comic Halftone Vignette Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          hidden={cinematicDetail}
          style={{
            backgroundImage: 'radial-gradient(#090c10 1px, transparent 1px)',
            backgroundSize: '10px 10px',
          }}
        />

        {/* Crayon & Random-Sticker To-Do List inside the $900 Suit panel */}
        {panel.id === 'suit_shop' && showNarration && (
          <div className="comic-checklist pointer-events-none absolute left-3 sm:left-6 bottom-5 sm:bottom-8 z-10 animate-[bulletinSlideIn_280ms_ease-out]">
            <CrayonTodoList
              variant="comic"
              progress={{
                step1Suit: stageStep >= 2,
                step2River: false,
                step3PacoTour: false,
                enteredTown: false,
              }}
            />
          </div>
        )}

        {/* 1. Top Comic Yellow Narration Box (appears first) */}
        {showNarration && (!interfacePilot || stageStep < 2) && (
          <div className="comic-narration pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-6 max-w-[min(86%,680px)] bg-[#fef08a] text-[#090c10] border-[3px] border-[#090c10] px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-[5px_5px_0_#090c10] animate-[bulletinSlideIn_260ms_ease-out]">
            <p className="text-lg sm:text-2xl lg:text-[26px] leading-tight font-bold">
              {stageStep===1?typed(panel.narration):panel.narration}
            </p>
          </div>
        )}

        {/* Comic SFX Burst Stamp */}
        {showSfx && (
          <div className="pointer-events-none absolute top-3 right-3 sm:top-5 sm:right-6 rotate-[-4deg] bg-[#ef4444] text-[#fef08a] border-[3px] border-[#090c10] px-3 py-1.5 shadow-[4px_4px_0_#090c10] font-pixel-title text-[10px] sm:text-sm animate-[bulletinSlideIn_200ms_ease-out]">
            {panel.sfxBadge}
          </div>
        )}

        {/* 2. Character Speech Bubbles anchored directly above each speaker, revealed 1 by 1 */}
        {panel.bubbles.map((b, idx) => {
          const isVisible = interfacePilot ? stageStep === idx + 2 : stageStep >= idx + 2;
          if (!isVisible) return null;

          const badgeColor =
            b.tone === 'robot'
              ? 'bg-[#0e7490] text-white'
              : b.tone === 'rabbit'
              ? 'bg-[#dc2626] text-[#fef08a]'
              : b.tone === 'villain'
              ? 'bg-[#065f46] text-[#a7f070]'
              : b.tone === 'tailor'
              ? 'bg-[#9a3412] text-[#fef08a]'
              : b.tone === 'parents'
              ? 'bg-[#475569] text-[#e2e8f0]'
              : 'bg-[#1d4ed8] text-white';

          const tailLeft =
            b.tailAlign === 'left'
              ? 'left-6'
              : b.tailAlign === 'right'
              ? 'right-6'
              : 'left-1/2 -translate-x-1/2';

          return (
            <div
              key={`${panel.id}-${idx}`}
              className={`comic-speech ${cinematicDetail && panel.id === "launch" ? "comic-speech-clear-hero" : ""} pointer-events-none absolute max-w-[min(36vw,310px)] min-w-[170px] bg-[#f8fafc] text-[#090c10] border-[3px] border-[#090c10] px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-[5px_5px_0_#090c10] animate-[bulletinSlideIn_240ms_ease-out]`}
              style={interfacePilot ? {left:'50%',...(cinematicDetail && panel.id === 'launch' ? {top:'15%',bottom:'auto'} : {bottom:'9%'}),transform:'translateX(-50%)'} : {
                left: `${pilotRendered && panel.id === 'plan' ? 24 : pilotRendered && panel.id === 'suit_shop' ? (idx === 0 ? 27 : 60) : pilotRendered && panel.id === 'launch' ? 52 : b.anchorX}%`,
                bottom: `${b.anchorBottom}%`,
                transform:
                  b.tailAlign === 'left'
                    ? 'translateX(-18%)'
                    : b.tailAlign === 'right'
                    ? 'translateX(-82%)'
                    : 'translateX(-50%)',
              }}
            >
              <span
                className={`inline-block font-pixel-title text-[8px] sm:text-[9px] px-1.5 py-0.5 mb-1 border border-[#090c10] ${badgeColor}`}
              >
                {b.speaker}
              </span>
              <p className="text-base sm:text-xl lg:text-2xl leading-tight font-bold">
                &ldquo;{stageStep===idx+2?typed(b.text):b.text}&rdquo;
              </p>

              {/* Speech bubble comic pointer pointing down to character */}
              <div
                aria-hidden="true"
                className={`absolute -bottom-[11px] ${tailLeft} w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[11px] border-t-[#090c10]`}
              />
              <div
                aria-hidden="true"
                className={`absolute -bottom-[7px] ${tailLeft} w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#f8fafc]`}
              />
            </div>
          );
        })}

        {interfacePilot && <div className="comic-chapter-tag">CAPÍTULO {String(panelIndex+1).padStart(2,'0')} / 07 <span>{['El origen','El incidente','El adiós','El juramento','La idea','El traje','Villa Cuenca'][panelIndex]}</span></div>}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#090c10]/80 px-2 py-1" aria-label={`Viñeta ${panelIndex + 1} de ${COMIC_PANELS.length}`}>
          {COMIC_PANELS.map((p, i) => (
            <span key={p.id} className={`h-1.5 w-3 ${i === panelIndex ? 'bg-[#fef08a]' : i < panelIndex ? 'bg-[#73eff7]' : 'bg-[#475569]'}`} />
          ))}
        </div>
        <button type="button" onClick={() => onComplete(false)} className="absolute bottom-2 left-2 z-30 border border-[#64748b] bg-[#090c10]/90 px-2 py-1 text-xs text-white hover:bg-[#334155]">
          Saltar intro
        </button>

        {/* Next-Panel Arrow Button (appears once all dialogues of the current panel have finished) */}
        {canAdvance && (
          <button
            type="button"
            onClick={handleNextPanel}
            aria-label={isLastPanel ? 'Comenzar juego' : 'Siguiente viñeta'}
            title={isLastPanel ? 'Comenzar juego' : 'Siguiente viñeta'}
            className={`pointer-events-auto absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 border-[3px] border-[#090c10] shadow-[4px_4px_0_#090c10] cursor-pointer transition-transform hover:scale-105 active:translate-y-0.5 animate-[bulletinSlideIn_240ms_ease-out] ${
              isLastPanel
                ? 'bg-[#a7f070] hover:bg-[#bef264] text-[#090c10]'
                : 'bg-[#fef08a] hover:bg-[#fde047] text-[#090c10]'
            }`}
          >
            <ArrowRight className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3]" />
          </button>
        )}
      </div>
    </div>
  );
}
