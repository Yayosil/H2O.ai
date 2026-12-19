import {translator as localize, type Language as Locale} from '../game/i18n';
import { startFrameLoop } from '../game/frameClock';
import { fitCinema } from '../game/render/cinematicRaster';
import { visualPolish } from '../game/render/rasterSampling';
import { CinematicFrame, cinematicDialoguePilot } from './CinematicFrame';
import { cinematicDetail, CINEMATIC_PIXEL_SCALE } from "../game/comicPilot";
import { ConceptArt } from '../game/render/ConceptArt';
import { useEffect, useRef, useState } from 'react';
import { ARRIVAL_FEET, ARRIVAL_X, canContinuePilotArrival, drawArrivalHero, loadComicPilotAssets, drawArrivalBackground, hasRoadArrival, ROAD_HERO_SCALE } from '../game/comicPilot';
import { retroAudio } from '../game/audio';

interface TownEntranceSceneProps {
  language?:Locale;
  onEnterMainMap: () => void;
  alreadyArrived?: boolean;
}

type ScenePhase = 'bus_travel' | 'disembark' | 'dialogue' | 'walkable';

const BUS_STOP_SEC = 6.0;
const DISEMBARK_END_SEC = 7.3;

const makeEntranceLines=(tr:ReturnType<typeof localize>): ReadonlyArray<{ text: string; durationSec: number }> => [
  {
    text: tr('arrival.71'),
    durationSec: 3.9,
  },
  {
    text: tr('arrival.72'),
    durationSec: 6.2,
  },
  {
    text: tr('arrival.73'),
    durationSec: 3.3,
  },
];
const scripts={es:makeEntranceLines(localize('es')),en:makeEntranceLines(localize('en'))};


const entranceArt = new ConceptArt();

function drawProtagonistSprite(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 'left' | 'right',
  walking: boolean,
  walkTime: number
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  const stride = walking ? Math.round(Math.sin(walkTime * 12) * 1.4) : 0;
  const bob = walking ? -Math.round(Math.abs(Math.sin(walkTime * 12)) * 1) : 0;

  // Shadow
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.fillRect(px - 6, py + 12, 12, 3);

  if (entranceArt.hero(c, px, py + 13, facing, walking, walkTime, false)) return;

  // Legs & shiny shoes
  c.fillStyle = '#0f172a';
  c.fillRect(px - 4 + stride, py + 7 + bob, 3, 6);
  c.fillRect(px + 1 - stride, py + 7 + bob, 3, 6);
  c.fillStyle = '#334155';
  c.fillRect(px - 5 + stride, py + 12 + bob, 4, 2);
  c.fillRect(px + 1 - stride, py + 12 + bob, 4, 2);

  // $900 Executive Suit + Green Tie
  c.fillStyle = '#1e293b';
  c.fillRect(px - 6, py - 2 + bob, 12, 10);
  c.fillStyle = '#0f172a';
  c.fillRect(px - 5, py - 1 + bob, 10, 8);
  c.fillStyle = '#f8fafc';
  c.fillRect(px - 2, py - 2 + bob, 4, 5);
  c.fillStyle = '#38b764';
  c.fillRect(px - 1, py - 1 + bob, 2, 7);

  // Head + Hair + Cool CEO Sunglasses
  c.fillStyle = '#f4ccb8';
  c.fillRect(px - 4, py - 10 + bob, 8, 8);
  c.fillStyle = '#1e293b';
  c.fillRect(px - 5, py - 12 + bob, 10, 3);
  c.fillStyle = '#090c10';
  if (facing === 'left') {
    c.fillRect(px - 4, py - 8 + bob, 3, 2);
    c.fillRect(px, py - 8 + bob, 3, 2);
    c.fillRect(px - 1, py - 8 + bob, 1, 1);
  } else {
    c.fillRect(px - 3, py - 8 + bob, 3, 2);
    c.fillRect(px + 1, py - 8 + bob, 3, 2);
    c.fillRect(px, py - 8 + bob, 1, 1);
  }

  // Rusty bucket in hand
  const bx = facing === 'left' ? px - 10 : px + 6;
  c.fillStyle = '#f4ccb8';
  c.fillRect(facing === 'left' ? px - 8 : px + 5, py + 2 + bob, 3, 3);
  c.fillStyle = '#94a3b8';
  c.fillRect(bx, py + 4 + bob, 5, 5);
  c.fillStyle = '#cbd5e1';
  c.fillRect(bx - 1, py + 3 + bob, 7, 1);
}

function drawRuralBus(
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  wheelRot: number,
  bounceY: number,
  doorOpenFrac: number,
  showProtagonistInside: boolean
): void {
  const x = Math.round(bx);
  const y = Math.round(by + bounceY);

  // Undercarriage shadow
  c.fillStyle = 'rgba(9,12,16,0.45)';
  c.fillRect(x - 4, y + 36, 98, 5);

  // Main bus body (retro yellow/teal rural coach)
  c.fillStyle = '#0f172a';
  c.fillRect(x - 1, y - 1, 92, 34);
  c.fillStyle = '#eab308';
  c.fillRect(x, y, 90, 32);
  c.fillStyle = '#fef08a';
  c.fillRect(x + 2, y + 1, 86, 3);

  // Roof luggage rack & spare suitcase
  c.fillStyle = '#475569';
  c.fillRect(x + 12, y - 3, 56, 2);
  c.fillRect(x + 16, y - 1, 2, 2);
  c.fillRect(x + 40, y - 1, 2, 2);
  c.fillRect(x + 62, y - 1, 2, 2);
  c.fillStyle = '#7c2d12';
  c.fillRect(x + 22, y - 7, 14, 5);

  // Turquoise corporate stripe
  c.fillStyle = '#0e7490';
  c.fillRect(x, y + 19, 90, 5);
  c.fillStyle = '#1e293b';
  c.fillRect(x, y + 29, 90, 4);

  // Windows
  for (let wi = 0; wi < 4; wi++) {
    const wx = x + 16 + wi * 17;
    c.fillStyle = '#1e293b';
    c.fillRect(wx, y + 6, 13, 11);
    c.fillStyle = '#bae6fd';
    c.fillRect(wx + 1, y + 7, 11, 9);
    c.fillStyle = '#e0f2fe';
    c.fillRect(wx + 2, y + 8, 2, 4);

    if (showProtagonistInside && wi === 1) {
      // Tiny CEO silhouette peeking out window
      c.fillStyle = '#f4ccb8';
      c.fillRect(wx + 4, y + 10, 5, 5);
      c.fillStyle = '#090c10';
      c.fillRect(wx + 4, y + 9, 5, 2);
      c.fillRect(wx + 4, y + 11, 4, 2);
    }
  }

  // Front windshield (bus facing LEFT)
  c.fillStyle = '#1e293b';
  c.fillRect(x + 1, y + 6, 11, 12);
  c.fillStyle = '#7dd3fc';
  c.fillRect(x + 2, y + 7, 9, 10);
  // Headlight
  c.fillStyle = '#fef08a';
  c.fillRect(x - 1, y + 23, 3, 4);
  // Taillight
  c.fillStyle = '#ef4444';
  c.fillRect(x + 89, y + 23, 2, 4);

  // Folding Door (near front-left side x+82? Better at x+4..x+14? Wait: passenger door beside driver)
  const dx = x + 76;
  c.fillStyle = '#0f172a';
  c.fillRect(dx, y + 8, 10, 22);
  const doorSlide = Math.round(doorOpenFrac * 5);
  c.fillStyle = '#ca8a04';
  c.fillRect(dx + doorSlide, y + 9, Math.max(1, 5 - doorSlide), 20);
  c.fillStyle = '#334155';
  c.fillRect(dx + 1, y + 10, Math.max(0, 3 - doorSlide), 8);

  // Exhaust pipe & smoke puff
  c.fillStyle = '#475569';
  c.fillRect(x + 90, y + 28, 4, 3);

  // Wheels
  const drawWheel = (cx: number, cy: number) => {
    c.fillStyle = '#090c10';
    c.fillRect(cx - 6, cy - 6, 12, 12);
    c.fillStyle = '#334155';
    c.fillRect(cx - 4, cy - 4, 8, 8);
    c.fillStyle = '#cbd5e1';
    c.fillRect(cx - 2, cy - 2, 4, 4);
    const sp = wheelRot % 2 === 0 ? 1 : -1;
    c.fillStyle = '#0f172a';
    c.fillRect(cx + sp, cy - 1, 1, 2);
  };
  drawWheel(x + 19, y + 32);
  drawWheel(x + 71, y + 32);
}

export function TownEntranceScene({ language='es', onEnterMainMap, alreadyArrived=false }: TownEntranceSceneProps) {
  const tr=localize(language);
  const ENTRANCE_LINES=scripts[language];
  const pilotAssets=alreadyArrived?loadComicPilotAssets():null;
  const continued=!!pilotAssets&&canContinuePilotArrival(pilotAssets);
  const minY=continued?151:114,maxY=continued?153:144,maxX=continued?ARRIVAL_X:258;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onEnterRef = useRef(onEnterMainMap);
  onEnterRef.current = onEnterMainMap;

  const [phase, setPhase] = useState<ScenePhase>(continued?'disembark':'bus_travel');
  const [lineIdx, setLineIdx] = useState(0);
  const [bubblePos, setBubblePos] = useState<{ leftPct: number; bottomPct: number }>({
    leftPct: 70,
    bottomPct: 38,
  });

  const phaseRef = useRef<ScenePhase>(continued?'disembark':'bus_travel');
  const lineIdxRef = useRef(0);
  const lineElapsedRef = useRef(0);
  const keysRef = useRef({ left: false, right: false, up: false, down: false });
  const playerRef = useRef({
    x: continued?ARRIVAL_X:224,
    y: continued?ARRIVAL_FEET-13:122,
    facing: (continued?'right':'left') as 'left' | 'right',
    walking: false,
    walkTime: 0,
    targetX: null as number | null,
    targetY: null as number | null,
  });
  const enteredRef = useRef(false);

  const advanceDialogue = () => {
    if (phaseRef.current !== 'dialogue') return;
    if (lineElapsedRef.current < 0.4) return;
    retroAudio.playUiClick();
    if (lineIdxRef.current < ENTRANCE_LINES.length - 1) {
      lineIdxRef.current += 1;
      lineElapsedRef.current = 0;
      setLineIdx(lineIdxRef.current);
      retroAudio.playComicVoice('villain');
    } else {
      phaseRef.current = 'walkable';
      setPhase('walkable');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (phaseRef.current === 'dialogue') {
        if (k === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
          advanceDialogue();
        }
        return;
      }
      if (phaseRef.current !== 'walkable') return;
      if (k === 'a' || k === 'arrowleft') keysRef.current.left = true;
      if (k === 'd' || k === 'arrowright') keysRef.current.right = true;
      if (k === 'w' || k === 'arrowup') keysRef.current.up = true;
      if (k === 's' || k === 'arrowdown') keysRef.current.down = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') keysRef.current.left = false;
      if (k === 'd' || k === 'arrowright') keysRef.current.right = false;
      if (k === 'w' || k === 'arrowup') keysRef.current.up = false;
      if (k === 's' || k === 'arrowdown') keysRef.current.down = false;
    };

    const onBlur = () => {
      keysRef.current = { left: false, right: false, up: false, down: false };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    let lastT = performance.now();
    let elapsed = continued?DISEMBARK_END_SEC:0;
    let scrollX = 0;
    let chugAccum = 0;
    let brakePlayed = false;
    let busX = 164;
    let busGone = continued;
    let exitElapsed=0;

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastT) / 1000);
      lastT = now;
      elapsed += dt;

      // 1. Update state machine
      let speed = 0;
      if (elapsed < BUS_STOP_SEC) {
        phaseRef.current = 'bus_travel';
        // Constant highway cruise then smooth braking in the final 1.4s -> stops at 6.0s
        const rem = BUS_STOP_SEC - elapsed;
        const brakeFrac = rem < 1.4 ? Math.max(0, rem / 1.4) : 1;
        speed = 118 * brakeFrac * brakeFrac;
        scrollX += speed * dt;

        if (elapsed < BUS_STOP_SEC - 0.9) {
          chugAccum += dt;
          if (chugAccum >= 0.28) {
            chugAccum = 0;
            retroAudio.playBusEngineChug();
          }
        } else if (!brakePlayed) {
          brakePlayed = true;
          retroAudio.playBusAirBrake();
        }

        // Bus slides smoothly into the stop position (x = 178) during the final second
        busX = elapsed < 4.8 ? 144 : 144 + Math.min(1, (elapsed - 4.8) / 1.2) * 34;
      } else if (elapsed < DISEMBARK_END_SEC) {
        if (phaseRef.current !== 'disembark') {
          phaseRef.current = 'disembark';
          setPhase('disembark');
        }
        busX = 178;
        const sub = elapsed - BUS_STOP_SEC;
        if (sub < 0.7) {
          playerRef.current.x = 248 - (sub / 0.7) * 24;
          playerRef.current.y = 122;
          playerRef.current.walking = true;
          playerRef.current.walkTime += dt;
        } else {
          playerRef.current.x = 224;
          playerRef.current.y = 122;
          playerRef.current.walking = false;
        }
      } else {
        // Bus drives away to the left/right off-screen after dropping off protagonist
        const awayT = elapsed - DISEMBARK_END_SEC;
        if (!busGone) {
          busX = 178 - awayT * awayT * 90;
          if (busX < -120) busGone = true;
        }

        if (phaseRef.current === 'disembark') {
          phaseRef.current = 'dialogue';
          lineIdxRef.current = 0;
          lineElapsedRef.current = 0;
          setPhase('dialogue');
          setLineIdx(0);
          setBubblePos({
            leftPct: Math.max(18, Math.min(82, (playerRef.current.x / 320) * 100)),
            bottomPct: continued?50:Math.max(26, ((180 - playerRef.current.y) / 180) * 100 + 8),
          });
          retroAudio.playComicVoice('villain');
        } else if (phaseRef.current === 'dialogue') {
          lineElapsedRef.current += dt;
          const activeLine = ENTRANCE_LINES[lineIdxRef.current];
          if (activeLine && lineElapsedRef.current >= activeLine.durationSec) {
            if (lineIdxRef.current < ENTRANCE_LINES.length - 1) {
              lineIdxRef.current += 1;
              lineElapsedRef.current = 0;
              setLineIdx(lineIdxRef.current);
              retroAudio.playComicVoice('villain');
            } else {
              phaseRef.current = 'walkable';
              setPhase('walkable');
            }
          }
        } else if (phaseRef.current === 'walkable') {
          const p = playerRef.current;
          const k = keysRef.current;
          let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
          let my = (k.down ? 1 : 0) - (k.up ? 1 : 0);
          const walkSpeed = continued?48:78;

          if(enteredRef.current){p.walking=false;} else if (mx !== 0 || my !== 0) {
            p.targetX = null;
            p.targetY = null;
            const len = Math.hypot(mx, my);
            mx /= len;
            my /= len;
            p.x = Math.max(6, Math.min(maxX, p.x + mx * walkSpeed * dt));
            p.y = Math.max(minY, Math.min(maxY, p.y + my * walkSpeed * dt));
            if (mx < 0) p.facing = 'left';
            if (mx > 0) p.facing = 'right';
            p.walking = true;
            p.walkTime += dt;
          } else if (p.targetX !== null && p.targetY !== null) {
            const dx = p.targetX - p.x;
            const dy = p.targetY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= 2) {
              p.targetX = null;
              p.targetY = null;
              p.walking = false;
            } else {
              p.x = Math.max(6, Math.min(maxX, p.x + (dx / dist) * Math.min(dist,walkSpeed * dt)));
              p.y = Math.max(minY, Math.min(maxY, p.y + (dy / dist) * Math.min(dist,walkSpeed * dt)));
              if (dx < -0.3) p.facing = 'left';
              if (dx > 0.3) p.facing = 'right';
              p.walking = true;
              p.walkTime += dt;
            }
          } else {
            p.walking = false;
          }

          if (p.x <= 18 && !enteredRef.current) {
            enteredRef.current = true;
            retroAudio.playUiClick();
          }
          if(enteredRef.current){
            p.walking=false;
            exitElapsed+=dt;
            if(!continued||exitElapsed>=.46){onEnterRef.current();return;}
          }
        }
      }

      // 2. Render 320x180 retro town entrance & highway canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const c = canvas.getContext('2d');
        if (c) {
          c.setTransform(canvas.width / 320, 0, 0, canvas.height / 180, 0, 0);
          c.imageSmoothingEnabled = false;
          c.clearRect(0, 0, 320, 180);

          if(continued&&pilotAssets?.launch){
            drawArrivalBackground(c,pilotAssets);
            const p=playerRef.current;
            drawArrivalHero(c,pilotAssets,p.x,p.y+13,p.walking,p.walkTime,p.facing,hasRoadArrival(pilotAssets)?ROAD_HERO_SCALE:.85);
            if(enteredRef.current){c.fillStyle='rgba(5,8,15,'+Math.min(1,exitElapsed/.38)+')';c.fillRect(0,0,320,180);}
          }else{
          // Sky
          c.fillStyle = '#38bdf8';
          c.fillRect(0, 0, 320, 86);
          c.fillStyle = '#bae6fd';
          c.fillRect(0, 60, 320, 26);

          // Sun
          c.fillStyle = '#fef08a';
          c.fillRect(268, 14, 18, 18);
          c.fillStyle = '#fde047';
          c.fillRect(265, 17, 24, 12);

          // Parallax clouds
          const cOff = scrollX * 0.14;
          const drawCloud = (baseX: number, cy: number, w: number) => {
            const x = (((baseX - cOff) % 380) + 380) % 380 - 50;
            c.fillStyle = '#ffffff';
            c.fillRect(Math.round(x), cy, w, 8);
            c.fillRect(Math.round(x) + 6, cy - 4, w - 12, 4);
          };
          drawCloud(40, 22, 34);
          drawCloud(160, 16, 42);
          drawCloud(285, 28, 30);

          // Distant hills (parallax)
          const hOff = scrollX * 0.25;
          c.fillStyle = '#15803d';
          c.fillRect(0, 74, 320, 16);
          for (let i = 0; i < 9; i++) {
            const hx = Math.round((((i * 52 - hOff) % 468) + 468) % 468 - 52);
            c.fillStyle = '#166534';
            c.fillRect(hx, 68, 36, 12);
            c.fillRect(hx + 6, 63, 24, 6);
          }

          // Valley greenery & foreground meadow
          c.fillStyle = '#2d5a3c';
          c.fillRect(0, 86, 320, 94);
          c.fillStyle = '#38b764';
          c.fillRect(0, 86, 320, 5);

          // While bus is moving (t < 6s), draw continuous scrolling rural highway across whole screen.
          // Around arrival & after stopping, transition smoothly into the Villa Cuenca Town Entrance layout!
          const arrivalReveal = elapsed < 4.8 ? 0 : Math.min(1, (elapsed - 4.8) / 1.2);
          const pathLeftStop = Math.round((1 - arrivalReveal) * 320);

          // Rural Highway Road (x: pathLeftStop -> 320, or full 0..320 while moving)
          const roadStart = elapsed < 4.8 ? 0 : Math.round(arrivalReveal * 168);
          c.fillStyle = '#334155';
          c.fillRect(roadStart, 118, 320 - roadStart, 42);
          c.fillStyle = '#475569';
          c.fillRect(roadStart, 116, 320 - roadStart, 3);
          c.fillRect(roadStart, 159, 320 - roadStart, 3);
          // Scrolling road dashes
          c.fillStyle = '#facc15';
          const dashOff = Math.floor(scrollX) % 28;
          for (let dx = roadStart - dashOff; dx < 320; dx += 28) {
            if (dx + 12 >= roadStart) {
              c.fillRect(Math.max(roadStart, dx), 137, 14, 3);
            }
          }

          // Passing roadside pines & utility poles while traveling
          if (elapsed < BUS_STOP_SEC) {
            const pOff = scrollX * 0.85;
            for (let i = 0; i < 6; i++) {
              const tx = Math.round((((i * 76 - pOff) % 456) + 456) % 456 - 40);
              // Wooden utility pole
              c.fillStyle = '#78350f';
              c.fillRect(tx, 76, 3, 40);
              c.fillRect(tx - 4, 78, 11, 2);
              // Roadside bush
              c.fillStyle = '#14532d';
              c.fillRect(tx + 22, 102, 16, 14);
              c.fillStyle = '#22c55e';
              c.fillRect(tx + 24, 99, 12, 6);
            }
          }

          // Left Dirt Sendero (appears smoothly as bus arrives at town entrance!)
          if (arrivalReveal > 0.01) {
            const trailEnd = Math.min(172, Math.round(arrivalReveal * 172));
            c.fillStyle = '#6b5344';
            c.fillRect(0, 118, trailEnd, 28);
            c.fillStyle = '#574133';
            c.fillRect(0, 117, trailEnd, 2);
            c.fillRect(0, 145, trailEnd, 2);
            // Pebbles & flowers along sendero
            for (let sx = 12; sx < trailEnd - 8; sx += 24) {
              c.fillStyle = '#856a58';
              c.fillRect(sx, 126 + (sx % 7), 4, 2);
              c.fillRect(sx + 10, 134, 3, 2);
              c.fillStyle = sx % 48 === 12 ? '#facc15' : '#f472b6';
              c.fillRect(sx + 4, 112, 2, 2);
              c.fillRect(sx + 14, 150, 2, 2);
            }

            // Wooden directional arrow post pointing LEFT ("← VALLE / RÍO")
            if (trailEnd >= 110) {
              c.fillStyle = '#451a03';
              c.fillRect(92, 92, 3, 24);
              c.fillStyle = '#92400e';
              c.fillRect(70, 94, 24, 9);
              c.fillStyle = '#fde68a';
              c.fillRect(72, 98, 16, 1);
              c.fillRect(74, 96, 2, 5);
            }

            // Villa Cuenca Bus Stop Shelter & Welcome Sign (on right side near arrival)
            const stopX = 204 + pathLeftStop * 0.2;
            if (stopX < 316) {
              // Shelter bench & wooden roof
              c.fillStyle = '#451a03';
              c.fillRect(Math.round(stopX), 84, 3, 32);
              c.fillRect(Math.round(stopX + 34), 84, 3, 32);
              c.fillStyle = '#78350f';
              c.fillRect(Math.round(stopX - 4), 78, 46, 7);
              c.fillStyle = '#92400e';
              c.fillRect(Math.round(stopX + 6), 104, 24, 5);

              // Town Welcome Sign: "VILLA CUENCA"
              const signX = Math.round(stopX - 38);
              c.fillStyle = '#451a03';
              c.fillRect(signX + 14, 90, 3, 26);
              c.fillStyle = '#fef3c7';
              c.fillRect(signX - 4, 72, 40, 20);
              c.fillStyle = '#1e293b';
              c.fillRect(signX - 4, 72, 40, 1);
              c.fillRect(signX - 4, 91, 40, 1);
              c.font = 'bold 5px "Press Start 2P", monospace';
              c.fillStyle = '#15803d';
              c.fillText('VILLA', signX + 2, 81);
              c.fillText('CUENCA', signX - 1, 88);
            }

            // Road end guardrail on far right blocking walking east on highway
            if (elapsed >= DISEMBARK_END_SEC) {
              c.fillStyle = '#cbd5e1';
              c.fillRect(272, 118, 4, 42);
              c.fillStyle = '#ef4444';
              c.fillRect(272, 124, 4, 6);
              c.fillRect(272, 140, 4, 6);
            }
          }

          // Draw Bus
          if (!busGone) {
            const busMoving = elapsed < BUS_STOP_SEC || elapsed >= DISEMBARK_END_SEC;
            const wheelRot = busMoving ? Math.floor(elapsed * (speed > 20 ? 18 : 8)) : 0;
            const bounce = busMoving ? Math.round(Math.sin(elapsed * 22) * 0.9) : 0;
            const doorFrac =
              elapsed >= BUS_STOP_SEC && elapsed < DISEMBARK_END_SEC
                ? Math.min(1, Math.sin(((elapsed - BUS_STOP_SEC) / (DISEMBARK_END_SEC - BUS_STOP_SEC)) * Math.PI) * 1.4)
                : 0;
            const showInWindow = elapsed < BUS_STOP_SEC + 0.15;
            drawRuralBus(c, busX, 92, wheelRot, bounce, doorFrac, showInWindow);

            // Exhaust / brake smoke puffs
            if (busMoving || (elapsed >= 4.8 && elapsed <= 6.3)) {
              for (let s = 0; s < 3; s++) {
                const age = ((elapsed * 2.5 + s * 0.33) % 1);
                c.fillStyle = elapsed >= 4.8 && elapsed <= 6.3 ? 'rgba(226,232,240,0.85)' : 'rgba(148,163,184,0.65)';
                c.fillRect(
                  Math.round(busX + 94 + age * 18),
                  Math.round(118 - age * 12),
                  Math.round(3 + age * 3),
                  Math.round(2 + age * 2)
                );
              }
            }
          }

          // Draw Protagonist once disembarking / dialogue / walkable
          if (elapsed >= BUS_STOP_SEC + 0.25) {
            const p = playerRef.current;
            drawProtagonistSprite(c, p.x, p.y, p.facing, p.walking, p.walkTime);
          }

          // Animated chevrons along left end of sendero when walkable
          if (phaseRef.current === 'walkable') {
            const pulse = Math.floor(elapsed * 4) % 3;
            for (let i = 0; i < 3; i++) {
              const ax = 30 - i * 8 - pulse * 2;
              c.fillStyle = i === pulse ? '#fef08a' : '#73eff7';
              c.fillRect(ax, 130, 2, 2);
              c.fillRect(ax + 2, 128, 2, 2);
              c.fillRect(ax + 2, 132, 2, 2);
            }
          }

          // Foreground roadside tufts
          c.fillStyle = '#14532d';
          c.fillRect(0, 160, 320, 20);
          c.fillStyle = '#22c55e';
          for (let gx = 10; gx < 310; gx += 26) {
            c.fillRect(gx, 163, 4, 3);
            c.fillRect(gx + 12, 169, 3, 2);
          }
          }
        }
      }

    };

    const release = fitCinema(canvasRef.current, visualPolish && cinematicDetail && continued);
    const stop = startFrameLoop(tick);
    return () => { stop(); release(); };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    retroAudio.unlockOnGesture();
    if (phaseRef.current === 'dialogue') {
      advanceDialogue();
      return;
    }
    if (phaseRef.current !== 'walkable'||enteredRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * 320;
    const wy = ((e.clientY - rect.top) / rect.height) * 180;
    playerRef.current.targetX = Math.max(6, Math.min(maxX, wx));
    playerRef.current.targetY = Math.max(minY, Math.min(maxY, wy- (continued?13:0)));
  };

  const activeLine = ENTRANCE_LINES[lineIdx];
  if (cinematicDialoguePilot) return (
    <CinematicFrame language={language} chapter={7} title={tr('arrival.78')} speaker={phase==='walkable'?tr('arrival.79'):tr('arrival.80')}
      tone={phase==='walkable'?'narrator':'villain'}
      text={phase==='walkable'?tr('arrival.81'):phase==='dialogue'&&activeLine?activeLine.text:''}
      onNext={phase==='dialogue'&&activeLine?advanceDialogue:undefined} nextLabel={tr('arrival.82')} walking={phase==='walkable'}>
      <canvas ref={canvasRef} width={320*(continued&&cinematicDetail?CINEMATIC_PIXEL_SCALE:1)}
        height={180*(continued&&cinematicDetail?CINEMATIC_PIXEL_SCALE:1)} onClick={handleCanvasClick}
        className={phase==='dialogue'||phase==='walkable'?'cursor-pointer':''} style={{imageRendering:visualPolish&&continued&&cinematicDetail?'auto':'pixelated'}}/>
    </CinematicFrame>
  );

  return (
    <div
      className="fixed inset-0 z-40 bg-[#0d1117] select-none overflow-hidden flex items-center justify-center"
      role="region"
      aria-label={tr('arrival.83')}
    >
      <div className="relative" style={continued?{width:"min(100vw, 177.777vh)",height:"min(100vh, 56.25vw)"}:{width:"100%",height:"100%"}}>
      <canvas
        ref={canvasRef}
        width={320 * (continued && cinematicDetail ? CINEMATIC_PIXEL_SCALE : 1)}
        height={180 * (continued && cinematicDetail ? CINEMATIC_PIXEL_SCALE : 1)}
        onClick={handleCanvasClick}
        className={`w-full h-full block ${
          phase === 'walkable'
            ? 'cursor-pointer'
            : phase === 'dialogue'
            ? 'cursor-pointer'
            : 'cursor-default'
        }`}
        style={{ imageRendering: visualPolish&&continued&&cinematicDetail?'auto':'pixelated' }}
      />

      {/* Protagonist Speech Bubble on Bus Arrival */}
      {phase === 'dialogue' && activeLine && (
        <div
          onClick={advanceDialogue}
          className="absolute z-20 max-w-[min(86vw,380px)] cursor-pointer"
          style={{
            left: `${bubblePos.leftPct}%`,
            bottom: `${bubblePos.bottomPct}%`,
            transform: 'translateX(-62%)',
          }}
        >
          <div className="relative bg-[#fffdf5] text-[#0f172a] border-2 border-[#090c10] shadow-[4px_4px_0_#090c10] px-3.5 py-2.5">
            <span className="font-pixel-title inline-block text-[8px] px-1.5 py-0.5 mb-1 border border-[#090c10] bg-[#065f46] text-[#a7f070]">
              {tr('arrival.86')} </span>
            <p className="text-lg sm:text-xl leading-snug font-bold text-[#0f172a]">
              “{activeLine.text}”
            </p>
            <div
              aria-hidden="true"
              className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[10px] border-t-[#090c10] absolute -bottom-[10px] right-10"
            />
            <div
              aria-hidden="true"
              className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#fffdf5] absolute -bottom-[7px] right-[42px]"
            />
          </div>
        </div>
      )}

      {/* Subtle directional prompt once playable */}
      {phase === 'walkable' && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-20 bg-[#0d1117]/88 border-2 border-[#73eff7] px-4 py-1.5 shadow-[3px_3px_0_#090c10] flex items-center gap-2">
          <span className="font-pixel-title text-[10px] sm:text-xs text-[#fef08a] animate-pulse">
            ←
          </span>
          <span className="text-base sm:text-lg text-[#e6edf3]">
            {tr('arrival.87')} </span>
        </div>
      )}
      </div>
    </div>
  );
}
