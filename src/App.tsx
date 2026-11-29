import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Droplets,
  Flame,
  Footprints,
  Lock,
  Megaphone,
  MessageSquare,
  Rocket,
  RotateCcw,
  Store,
  Users,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { retroAudio } from './game/audio';
import { HudInsets, PixelSceneRenderer } from './game/pixelRenderer';
import {
  ActiveNpcDialogue,
  ActiveZone,
  computeDerivedStats,
  createInitialState,
  DerivedStats,
  FloatingPopup,
  GameState,
  getNpcDialogue,
  getUpgradeCost,
  getUpgradeStageBadge,
  getUpgradeVisualAnchor,
  isUpgradeUnlocked,
  NPCS,
  PlayerAvatarState,
  PRESTIGE_LITERS_GOAL,
  ProtesterEntity,
  SATIRICAL_HEADLINES,
  SAVE_STORAGE_KEY,
  ServerId,
  ServerNodeState,
  SOLID_RECTS,
  STATIONS,
  UPGRADE_TABS,
  UpgradeEffect,
  UpgradeId,
  UPGRADES,
  UpgradeTab,
  WORLD_H,
  WORLD_W,
} from './game/types';

function formatNum(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return Math.floor(value).toLocaleString('es-ES');
}

function getServerShortName(id: ServerId): string {
  return id === 'alpha' ? 'SRV A' : id === 'beta' ? 'SRV B' : 'SRV E';
}

function loadSavedState(): GameState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const savedUpgrades = (parsed.upgrades ?? {}) as Partial<Record<UpgradeId, number>>;
    const migratedHarvest =
      typeof savedUpgrades.harvest === 'number'
        ? Math.max(1, savedUpgrades.harvest)
        : (savedUpgrades.pipe ?? 0) > 0
        ? 5
        : 1;
    const migratedCats =
      typeof savedUpgrades.cats === 'number' ? Math.max(1, savedUpgrades.cats) : 1;

    const eastActive = migratedCats >= 3;
    const baseWater = typeof parsed.tankWater === 'number' ? parsed.tankWater : 55;
    const baseHeat = typeof parsed.heat === 'number' ? parsed.heat : 12;
    const savedSrvs = (parsed.servers ?? {}) as Partial<Record<ServerId, Partial<ServerNodeState>>>;

    const servers: Record<ServerId, ServerNodeState> = {
      alpha: {
        water: typeof savedSrvs.alpha?.water === 'number' ? savedSrvs.alpha.water : Math.max(10, baseWater - 6),
        heat: typeof savedSrvs.alpha?.heat === 'number' ? savedSrvs.alpha.heat : baseHeat,
        active: true,
      },
      beta: {
        water: typeof savedSrvs.beta?.water === 'number' ? savedSrvs.beta.water : Math.min(100, baseWater + 10),
        heat: typeof savedSrvs.beta?.heat === 'number' ? savedSrvs.beta.heat : Math.max(0, baseHeat - 4),
        active: true,
      },
      east: {
        water: typeof savedSrvs.east?.water === 'number' ? savedSrvs.east.water : 85,
        heat: typeof savedSrvs.east?.heat === 'number' ? savedSrvs.east.heat : 8,
        active: eastActive,
      },
    };

    return {
      ...fallback,
      ...parsed,
      carriedWater: typeof parsed.carriedWater === 'number' ? Math.max(0, parsed.carriedWater) : 0,
      servers,
      publicOpinion:
        typeof parsed.publicOpinion === 'number' ? parsed.publicOpinion : fallback.publicOpinion,
      upgrades: {
        ...fallback.upgrades,
        ...savedUpgrades,
        harvest: migratedHarvest,
        cats: migratedCats,
      },
    };
  } catch {
    return fallback;
  }
}

function detectActiveStation(
  x: number,
  y: number,
  radiusMult: number,
  servers: Record<ServerId, ServerNodeState>
): { zone: ActiveZone; serverId: ServerId | null } {
  for (const st of STATIONS) {
    if (st.serverId && !servers[st.serverId].active) continue;
    const dx = x - st.x;
    const dy = (y - st.y) * 1.25;
    if (Math.hypot(dx, dy) <= st.radius * radiusMult) {
      return { zone: st.zone, serverId: st.serverId ?? null };
    }
  }
  return { zone: 'none', serverId: null };
}

function isBlocked(x: number, y: number): boolean {
  const r = 6;
  for (const rect of SOLID_RECTS) {
    if (
      x + r > rect.x &&
      x - r < rect.x + rect.w &&
      y + r > rect.y &&
      y - r < rect.y + rect.h
    ) {
      return true;
    }
  }
  return false;
}

function moveWithSlide(av: PlayerAvatarState, nx: number, ny: number): void {
  const cx = Math.max(20, Math.min(WORLD_W - 20, nx));
  const cy = Math.max(22, Math.min(WORLD_H - 20, ny));
  if (!isBlocked(cx, av.y)) av.x = cx;
  if (!isBlocked(av.x, cy)) av.y = cy;
}

function detectNearbyNpc(
  x: number,
  y: number,
  state: GameState,
  stats: DerivedStats
): ActiveNpcDialogue | null {
  let best: ActiveNpcDialogue | null = null;
  let bestDist = 34;
  for (const npc of NPCS) {
    const d = Math.hypot(x - npc.x, y - npc.y);
    if (d <= bestDist) {
      bestDist = d;
      best = {
        id: npc.id,
        name: npc.name,
        role: npc.role,
        text: getNpcDialogue(npc, state, stats),
      };
    }
  }
  return best;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<UpgradeTab>('operator');
  const [activeZone, setActiveZone] = useState<ActiveZone>('none');
  const [activeServerId, setActiveServerId] = useState<ServerId | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<ActiveNpcDialogue | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [coolCooldown, setCoolCooldown] = useState(0);
  const [prCooldown, setPrCooldown] = useState(0);
  const [attackingCount, setAttackingCount] = useState(0);
  const [showResetModal, setShowResetModal] = useState(false);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const topHudRef = useRef<HTMLElement | null>(null);
  const bottomDockRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  const stateRef = useRef<GameState>(gameState);
  const activeTabRef = useRef<UpgradeTab>(activeTab);
  const drawerOpenRef = useRef<boolean>(drawerOpen);
  const rendererRef = useRef<PixelSceneRenderer>(new PixelSceneRenderer());
  const hudInsetsRef = useRef<HudInsets>({ top: 24, right: 132, bottom: 48, left: 4 });
  const popupsRef = useRef<FloatingPopup[]>([]);
  const upgradeEffectsRef = useRef<UpgradeEffect[]>([]);
  const protestersRef = useRef<ProtesterEntity[]>([]);
  const popupIdRef = useRef(1);
  const coolCooldownRef = useRef(0);
  const prCooldownRef = useRef(0);
  const protesterSpawnAccumRef = useRef(0);
  const officeFxAccumRef = useRef(0);

  const keysRef = useRef<{
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;
    space: boolean;
  }>({ up: false, down: false, left: false, right: false, space: false });

  const avatarRef = useRef<PlayerAvatarState>({
    x: 268,
    y: 236,
    targetX: null,
    targetY: null,
    facing: 'right',
    walking: false,
    working: false,
    walkTime: 0,
  });

  const pumpPulseAccumRef = useRef(0);
  const deliverPulseAccumRef = useRef(0);
  const serverFxAccumRef = useRef(0);
  const fullNoticeAccumRef = useRef(0);
  const prevZoneRef = useRef<ActiveZone>('none');
  const prevServerRef = useRef<ServerId | null>(null);
  const prevNpcKeyRef = useRef<string>('');

  stateRef.current = gameState;
  activeTabRef.current = activeTab;
  drawerOpenRef.current = drawerOpen;

  // Dynamic 100vw x 100vh 1080p+ canvas sizing (integer pixel-art scale) + HUD safe-area insets
  const syncViewportAndInsets = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cssW = Math.max(320, window.innerWidth);
    const cssH = Math.max(240, window.innerHeight);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const aspect = cssW / cssH;

    const isLandscape = cssW >= cssH;
    const viewH = isLandscape ? 360 : Math.max(320, Math.round(280 / aspect));
    const viewW = isLandscape ? Math.max(320, Math.round(viewH * aspect)) : 280;

    const minTargetH = isLandscape ? 1080 : Math.round(1080 / aspect);
    const targetPhysH = Math.max(minTargetH, Math.round(cssH * dpr));
    const renderScale = Math.max(3, Math.ceil(targetPhysH / viewH));

    const backingW = viewW * renderScale;
    const backingH = viewH * renderScale;

    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }
    rendererRef.current.setViewportSize(viewW, viewH, renderScale);

    const topRect = topHudRef.current?.getBoundingClientRect();
    const bottomRect = bottomDockRef.current?.getBoundingClientRect();
    const isDesktop = cssW >= 1024;
    const drawerClearPx = drawerOpenRef.current && isDesktop ? 416 : 16;

    const topPx = topRect ? topRect.bottom + 6 : 74;
    const bottomPx = bottomRect ? Math.max(24, cssH - bottomRect.top + 6) : 132;
    const toVirtX = viewW / cssW;
    const toVirtY = viewH / cssH;

    hudInsetsRef.current = {
      top: Math.ceil(topPx * toVirtY),
      right: Math.ceil(drawerClearPx * toVirtX),
      bottom: Math.ceil(bottomPx * toVirtY),
      left: Math.ceil(12 * toVirtX),
    };
  }, []);

  useEffect(() => {
    syncViewportAndInsets();
    window.addEventListener('resize', syncViewportAndInsets);

    const observer = new ResizeObserver(() => {
      syncViewportAndInsets();
    });
    if (topHudRef.current) observer.observe(topHudRef.current);
    if (bottomDockRef.current) observer.observe(bottomDockRef.current);
    if (drawerRef.current) observer.observe(drawerRef.current);

    return () => {
      window.removeEventListener('resize', syncViewportAndInsets);
      observer.disconnect();
    };
  }, [syncViewportAndInsets, drawerOpen]);

  useEffect(() => {
    retroAudio.setMuted(gameState.muted);
  }, [gameState.muted]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % SATIRICAL_HEADLINES.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const saveInterval = window.setInterval(() => {
      try {
        const snapshot: GameState = {
          ...stateRef.current,
          lastSavedAt: Date.now(),
        };
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota errors
      }
    }, 3000);
    return () => window.clearInterval(saveInterval);
  }, []);

  const spawnPopup = useCallback((x: number, y: number, text: string, color: string) => {
    popupsRef.current.push({
      id: popupIdRef.current++,
      x,
      y,
      vy: -18,
      text,
      color,
      life: 0,
      maxLife: 1.0,
    });
  }, []);

  const handleBuyUpgrade = useCallback(
    (id: UpgradeId) => {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const cur = stateRef.current;
      const level = cur.upgrades[id];
      if (level >= def.maxLevel) return;
      if (!isUpgradeUnlocked(def, cur.upgrades)) return;

      const cost = getUpgradeCost(def, level);
      if (cur.money < cost) return;

      const newLevel = level + 1;
      const nextServers =
        id === 'cats' && newLevel >= 3 && !cur.servers.east.active
          ? {
              ...cur.servers,
              east: { water: 68, heat: 8, active: true },
            }
          : cur.servers;

      const updated: GameState = {
        ...cur,
        money: cur.money - cost,
        servers: nextServers,
        upgrades: {
          ...cur.upgrades,
          [id]: newLevel,
        },
        lastSavedAt: Date.now(),
      };
      stateRef.current = updated;
      setGameState(updated);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));

      retroAudio.playUpgradeFanfare();
      const anchor = getUpgradeVisualAnchor(id, newLevel, avatarRef.current);
      upgradeEffectsRef.current.push({
        id: popupIdRef.current++,
        upgradeId: id,
        x: anchor.x,
        y: anchor.y,
        color: anchor.color,
        label: `${anchor.shortTag} NV.${newLevel}`,
        life: 0,
        maxLife: 2.2,
      });

      spawnPopup(anchor.x - 16, anchor.y - 18, `${anchor.shortTag} NV.${newLevel}`, anchor.color);

      const cam = rendererRef.current.camera;
      const ins = hudInsetsRef.current;
      const sx = anchor.x - cam.x;
      const sy = anchor.y - cam.y;
      if (
        sx < ins.left + 10 ||
        sx > rendererRef.current.viewW - ins.right - 10 ||
        sy < ins.top + 10 ||
        sy > rendererRef.current.viewH - ins.bottom - 10
      ) {
        spawnPopup(avatarRef.current.x - 22, avatarRef.current.y - 22, `VER ${anchor.shortTag}!`, '#ffcd75');
      }
    },
    [spawnPopup]
  );

  // Keyboard controls: WASD, Arrows, Spacebar, and 1-3 quick-buy in current tab when inside Office
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showResetModal) return;
      const key = e.key.toLowerCase();

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'w' || key === 'arrowup') keysRef.current.up = true;
      if (key === 's' || key === 'arrowdown') keysRef.current.down = true;
      if (key === 'a' || key === 'arrowleft') keysRef.current.left = true;
      if (key === 'd' || key === 'arrowright') keysRef.current.right = true;
      if (e.code === 'Space') {
        keysRef.current.space = true;
        setSpaceHeld(true);
      }

      if (prevZoneRef.current === 'office' && ['1', '2', '3', '4'].includes(key)) {
        const tabNodes = UPGRADES.filter((u) => u.tab === activeTabRef.current);
        const target = tabNodes[Number(key) - 1];
        if (target) handleBuyUpgrade(target.id);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') keysRef.current.up = false;
      if (key === 's' || key === 'arrowdown') keysRef.current.down = false;
      if (key === 'a' || key === 'arrowleft') keysRef.current.left = false;
      if (key === 'd' || key === 'arrowright') keysRef.current.right = false;
      if (e.code === 'Space') {
        keysRef.current.space = false;
        setSpaceHeld(false);
      }
    };

    const onBlur = () => {
      keysRef.current = { up: false, down: false, left: false, right: false, space: false };
      setSpaceHeld(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleBuyUpgrade, showResetModal]);

  // Main 60fps simulation + top-down movement + smooth camera + layered render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const cur = stateRef.current;
      const stats = computeDerivedStats(cur);
      const av = avatarRef.current;
      const k = keysRef.current;

      // 1. 2D Top-Down Character Movement
      const speed = 92 * stats.avatarSpeedMult;
      let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      let my = (k.down ? 1 : 0) - (k.up ? 1 : 0);

      if (mx !== 0 || my !== 0) {
        av.targetX = null;
        av.targetY = null;
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        moveWithSlide(av, av.x + mx * speed * dt, av.y + my * speed * dt);
        if (mx < 0) av.facing = 'left';
        if (mx > 0) av.facing = 'right';
        av.walking = true;
        av.walkTime += dt;
      } else if (av.targetX !== null && av.targetY !== null) {
        const dx = av.targetX - av.x;
        const dy = av.targetY - av.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 3) {
          av.targetX = null;
          av.targetY = null;
          av.walking = false;
        } else {
          const prevX = av.x;
          const prevY = av.y;
          moveWithSlide(av, av.x + (dx / dist) * speed * dt, av.y + (dy / dist) * speed * dt);
          if (Math.hypot(av.x - prevX, av.y - prevY) < 0.05) {
            av.targetX = null;
            av.targetY = null;
            av.walking = false;
          } else {
            if (dx < -0.5) av.facing = 'left';
            if (dx > 0.5) av.facing = 'right';
            av.walking = true;
            av.walkTime += dt;
          }
        }
      } else {
        av.walking = false;
      }

      // 2. Detect interactive station scaled by Operador aura upgrade
      const eastActive = cur.upgrades.cats >= 3;
      const serversState: Record<ServerId, ServerNodeState> = {
        alpha: { ...cur.servers.alpha, active: true },
        beta: { ...cur.servers.beta, active: true },
        east: { ...cur.servers.east, active: eastActive },
      };

      const detected = detectActiveStation(av.x, av.y, stats.zoneRadiusMult, serversState);
      const zone = detected.zone;
      const srvIdAtFeet = detected.serverId;
      if (zone !== prevZoneRef.current || srvIdAtFeet !== prevServerRef.current) {
        if (zone === 'office' && prevZoneRef.current !== 'office') {
          setDrawerOpen(true);
        }
        prevZoneRef.current = zone;
        prevServerRef.current = srvIdAtFeet;
        setActiveZone(zone);
        setActiveServerId(srvIdAtFeet);
      }

      // 3. Physical River-to-Server Water Hauling Loop + Station Interactions
      let manualPumping = false;
      let extraLiters = 0;
      let nextCarried = Math.min(stats.carryCapacity, cur.carriedWater);
      let deliveryMoneyBonus = 0;
      let manualOpinionDelta = 0;
      let serverTokenMult = 1;
      const serverWaterDeliveries: Record<ServerId, number> = { alpha: 0, beta: 0, east: 0 };
      const serverHeatCoolings: Record<ServerId, number> = { alpha: 0, beta: 0, east: 0 };
      av.working = false;

      const tankScaleL =
        18 +
        Math.min(5, cur.upgrades.cats) * 4 +
        Math.max(0, cur.upgrades.cats - 5) * 14;

      // 3A. At River: scoop water into carried inventory (NO direct teleport to servers)
      if (zone === 'pump') {
        if (nextCarried < stats.carryCapacity) {
          manualPumping = true;
          av.working = true;
          const interval = k.space ? 0.25 : 0.48;
          pumpPulseAccumRef.current += dt;
          if (pumpPulseAccumRef.current >= interval) {
            pumpPulseAccumRef.current = 0;
            const spaceLeft = stats.carryCapacity - nextCarried;
            const scooped = Math.min(spaceLeft, stats.pumpPerClick);
            if (scooped > 0) {
              nextCarried += scooped;
              extraLiters += scooped;
              retroAudio.playWaterBubble();
              rendererRef.current.triggerPumpEffect();
              spawnPopup(
                av.x - 14,
                av.y - 18,
                `+${Math.round(scooped)}L (${Math.round(nextCarried)}/${stats.carryCapacity})`,
                '#73eff7'
              );
            }
          }
          fullNoticeAccumRef.current = 0.8;
        } else {
          pumpPulseAccumRef.current = 0.2;
          fullNoticeAccumRef.current += dt;
          if (fullNoticeAccumRef.current >= 1.25) {
            fullNoticeAccumRef.current = 0;
            spawnPopup(
              av.x - 22,
              av.y - 18,
              `¡LLENO! → ${getServerShortName(stats.mostUrgentServerId)}`,
              '#a7f070'
            );
          }
        }
      } else {
        pumpPulseAccumRef.current = 0.2;
        fullNoticeAccumRef.current = 0.8;
      }

      // 3B. At a Data Center: deliver carried water to cool & refill THAT server
      if (zone === 'server' && srvIdAtFeet) {
        av.working = true;
        if (nextCarried > 0.05) {
          const deliverInterval = k.space ? 0.16 : 0.26;
          deliverPulseAccumRef.current += dt;
          if (deliverPulseAccumRef.current >= deliverInterval) {
            deliverPulseAccumRef.current = 0;
            const stepChunk = Math.max(3, Math.ceil(stats.carryCapacity * 0.34 * stats.manualPowerMult));
            const delivered = Math.min(nextCarried, stepChunk);
            nextCarried -= delivered;
            if (nextCarried < 0.05) nextCarried = 0;

            const waterPctGain = (delivered / tankScaleL) * 100;
            const heatCoolPct = (delivered / tankScaleL) * 72 * stats.manualPowerMult;
            const tokenBonus = delivered * (0.22 + cur.upgrades.cats * 0.08) * stats.prestigeMultiplier;

            serverWaterDeliveries[srvIdAtFeet] += waterPctGain;
            serverHeatCoolings[srvIdAtFeet] += heatCoolPct;
            deliveryMoneyBonus += tokenBonus;
            serverTokenMult = k.space ? 1.8 : 1.45;

            retroAudio.playSteamCool();
            spawnPopup(
              av.x - 20,
              av.y - 18,
              `+${Math.round(waterPctGain)}% H2O +$${tokenBonus.toFixed(1)}`,
              '#73eff7'
            );
          }
        } else {
          deliverPulseAccumRef.current = 0.16;
          // Empty-handed manual fanning cools gently but does NOT add water!
          const fanCool = (k.space ? 12 : 6) * stats.manualPowerMult * dt;
          serverHeatCoolings[srvIdAtFeet] += fanCool;
          serverTokenMult = k.space ? 1.5 : 1.25;
          serverFxAccumRef.current += dt;
          if (serverFxAccumRef.current >= 0.8) {
            serverFxAccumRef.current = 0;
            if (serversState[srvIdAtFeet].water <= 20) {
              spawnPopup(av.x - 18, av.y - 18, '¡FALTA AGUA!', '#ef4444');
            } else {
              spawnPopup(av.x - 14, av.y - 18, 'VENTILANDO', '#a7f070');
            }
          }
        }
      } else {
        deliverPulseAccumRef.current = 0.16;
        serverFxAccumRef.current = 0;
      }

      if (zone === 'office') {
        const prRate = (k.space ? 6.5 : 3.5) * stats.manualPowerMult;
        manualOpinionDelta += prRate * dt;
        officeFxAccumRef.current += dt;
        if (officeFxAccumRef.current >= 0.85) {
          officeFxAccumRef.current = 0;
          if (cur.publicOpinion < 99) {
            spawnPopup(av.x - 12, av.y - 18, k.space ? '+PR TURBO' : '+PR ECO', '#34d399');
          }
        }
      } else {
        officeFxAccumRef.current = 0;
      }

      // 4. Protesters spawning, marching to active Data Centers, attacking, & player dispersal
      const ACTIVE_SERVER_TARGETS: Array<{ id: ServerId; x: number; y: number }> = [
        { id: 'alpha', x: 416, y: 146 },
        { id: 'beta', x: 436, y: 352 },
      ];
      if (eastActive) {
        ACTIVE_SERVER_TARGETS.push({ id: 'east', x: 620, y: 312 });
      }
      const SHIRT_COLORS = ['#ef4444', '#f59e0b', '#fb7185', '#f97316'];
      const desiredProtesters =
        cur.publicOpinion >= 0
          ? 0
          : cur.publicOpinion > -35
          ? 2
          : cur.publicOpinion > -70
          ? 3
          : 5;

      const activeProtesters = protestersRef.current.filter((p) => !p.retreating);
      if (activeProtesters.length < desiredProtesters) {
        protesterSpawnAccumRef.current += dt;
        if (protesterSpawnAccumRef.current >= 1.8) {
          protesterSpawnAccumRef.current = 0;
          const idx = popupIdRef.current++;
          protestersRef.current.push({
            id: idx,
            x: 552 + (Math.random() * 24 - 12),
            y: 428 + (Math.random() * 10 - 5),
            targetServerIndex: idx % ACTIVE_SERVER_TARGETS.length,
            attacking: false,
            retreating: false,
            attackTimer: 0.6,
            hitFlash: 0,
            shirtColor: SHIRT_COLORS[idx % SHIRT_COLORS.length],
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else {
        protesterSpawnAccumRef.current = 0;
      }

      let attackingNow = 0;
      const serverAttackers: Record<ServerId, number> = { alpha: 0, beta: 0, east: 0 };
      const disperseRadius = (k.space ? 30 : 22) * stats.zoneRadiusMult;

      for (let i = protestersRef.current.length - 1; i >= 0; i--) {
        const pr = protestersRef.current[i];
        if (pr.hitFlash > 0) pr.hitFlash = Math.max(0, pr.hitFlash - dt);

        if (cur.publicOpinion >= 12 && !pr.retreating) {
          pr.retreating = true;
          pr.attacking = false;
        }

        if (pr.retreating) {
          const rx = 562 - pr.x;
          const ry = 428 - pr.y;
          const rDist = Math.hypot(rx, ry);
          if (rDist <= 10) {
            protestersRef.current.splice(i, 1);
            continue;
          }
          pr.x += (rx / rDist) * 66 * dt;
          pr.y += (ry / rDist) * 66 * dt;
          continue;
        }

        if (Math.hypot(av.x - pr.x, av.y - pr.y) <= disperseRadius) {
          pr.retreating = true;
          pr.attacking = false;
          pr.hitFlash = 0.25;
          const bonusOp = k.space ? 7 : 5;
          manualOpinionDelta += bonusOp;
          retroAudio.playPrChime();
          spawnPopup(pr.x - 18, pr.y - 16, `DISPERSADO +${bonusOp}`, '#34d399');
          continue;
        }

        const tgt = ACTIVE_SERVER_TARGETS[pr.targetServerIndex % ACTIVE_SERVER_TARGETS.length];
        const slotOffsetX = ((pr.id % 3) - 1) * 14;
        const dx = tgt.x + slotOffsetX - pr.x;
        const dy = tgt.y - pr.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 8) {
          pr.attacking = false;
          pr.x += (dx / dist) * 38 * dt;
          pr.y += (dy / dist) * 38 * dt;
        } else {
          pr.attacking = true;
          attackingNow++;
          serverAttackers[tgt.id]++;
          pr.attackTimer -= dt;
          if (pr.attackTimer <= 0) {
            pr.attackTimer = 1.1;
            retroAudio.playProtestAlert();
            if (Math.random() < 0.45) {
              spawnPopup(pr.x - 14, pr.y - 16, '¡BOICOT!', '#ef4444');
            }
          }
        }
      }

      // 5. Update per-server water & heat independently (0 passive water when pipe === 0)
      const passiveLiters = stats.litersPerSec * dt;
      const totalLitersGained = passiveLiters + extraLiters;
      const attackPenaltyMult = Math.max(0.35, 1 - attackingNow * 0.14);
      const moneyGained =
        stats.effectiveMoneyPerSec * serverTokenMult * attackPenaltyMult * dt +
        deliveryMoneyBonus;

      const passiveTankFill = cur.upgrades.pipe > 0 ? (stats.litersPerSec / 14) * dt : 0;
      const catsEarly = Math.min(5, cur.upgrades.cats);
      const catsIndustrial = Math.max(0, cur.upgrades.cats - 5);
      const baseDrainRate =
        0.34 +
        catsEarly * 0.15 +
        catsIndustrial * 0.46 +
        cur.upgrades.ecobot * 0.65 +
        cur.upgrades.gpucluster * 0.95;

      const loadFactors: Record<ServerId, number> = {
        alpha: 1.16,
        beta: 0.84,
        east: 0.96,
      };

      const nextServers: Record<ServerId, ServerNodeState> = {
        alpha: { ...serversState.alpha },
        beta: { ...serversState.beta },
        east: { ...serversState.east },
      };

      let activeSrvCount = 0;
      let sumWater = 0;
      let maxHeat = 0;
      const srvList: ServerId[] = ['alpha', 'beta', 'east'];
      for (const sid of srvList) {
        const sNode = nextServers[sid];
        if (!sNode.active) continue;
        activeSrvCount++;
        const lf = loadFactors[sid];
        const drain = (baseDrainRate * lf + (sNode.heat / 100) * 0.55) * dt;
        sNode.water = Math.max(
          0,
          Math.min(100, sNode.water + passiveTankFill + serverWaterDeliveries[sid] - drain)
        );
        const dryHeatBoost = sNode.water <= 0.5 ? 1.85 : 0;
        const atkHeat = serverAttackers[sid] * 1.45;
        const heatDelta = (stats.netHeatPerSec * lf + dryHeatBoost + atkHeat) * dt - serverHeatCoolings[sid];
        sNode.heat = Math.max(0, Math.min(100, sNode.heat + heatDelta));

        sumWater += sNode.water;
        if (sNode.heat > maxHeat) maxHeat = sNode.heat;
      }

      const nextTank = activeSrvCount > 0 ? sumWater / activeSrvCount : 0;
      let nextHeat = maxHeat;
      let nextOverheated = cur.overheated;
      if (nextHeat >= 100) {
        nextHeat = 100;
        nextOverheated = true;
        retroAudio.playHeatAlert();
      } else if (nextOverheated && nextHeat < 80) {
        nextOverheated = false;
      }

      const nextOpinion = Math.max(
        -100,
        Math.min(100, cur.publicOpinion + stats.netOpinionPerSec * dt + manualOpinionDelta)
      );

      const nextState: GameState = {
        ...cur,
        liters: cur.liters + totalLitersGained,
        totalLitersAllTime: cur.totalLitersAllTime + totalLitersGained,
        money: cur.money + moneyGained,
        tankWater: nextTank,
        carriedWater: nextCarried,
        servers: nextServers,
        heat: nextHeat,
        publicOpinion: nextOpinion,
        overheated: nextOverheated,
      };
      stateRef.current = nextState;

      if (coolCooldownRef.current > 0) {
        coolCooldownRef.current = Math.max(0, coolCooldownRef.current - dt);
      }
      if (prCooldownRef.current > 0) {
        prCooldownRef.current = Math.max(0, prCooldownRef.current - dt);
      }

      for (let i = popupsRef.current.length - 1; i >= 0; i--) {
        const p = popupsRef.current[i];
        p.life += dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          popupsRef.current.splice(i, 1);
        }
      }

      for (let i = upgradeEffectsRef.current.length - 1; i >= 0; i--) {
        const fx = upgradeEffectsRef.current[i];
        fx.life += dt;
        if (fx.upgradeId === 'boots' || fx.upgradeId === 'aura' || fx.upgradeId === 'gloves') {
          fx.x = av.x;
          fx.y = av.y;
        }
        if (fx.life >= fx.maxLife) {
          upgradeEffectsRef.current.splice(i, 1);
        }
      }

      const npcDialog = detectNearbyNpc(av.x, av.y, nextState, stats);
      const npcKey = npcDialog ? `${npcDialog.id}:${npcDialog.text}` : '';
      if (npcKey !== prevNpcKeyRef.current) {
        prevNpcKeyRef.current = npcKey;
        setNearbyNpc(npcDialog);
      }

      const insets = hudInsetsRef.current;
      rendererRef.current.update(dt, nextState, stats, av, manualPumping, insets);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          rendererRef.current.render(
            ctx,
            nextState,
            stats,
            popupsRef.current,
            upgradeEffectsRef.current,
            av,
            zone,
            npcDialog,
            protestersRef.current,
            manualPumping,
            insets
          );
        }
      }

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.066) {
        uiSyncAccum = 0;
        setGameState(nextState);
        setCoolCooldown(coolCooldownRef.current);
        setPrCooldown(prCooldownRef.current);
        setAttackingCount(attackingNow);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnPopup]);

  const stats = useMemo(() => computeDerivedStats(gameState), [gameState]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * rendererRef.current.viewW;
    const vy = ((e.clientY - rect.top) / rect.height) * rendererRef.current.viewH;

    const worldX = vx + rendererRef.current.camera.x;
    const worldY = vy + rendererRef.current.camera.y;

    let tx = Math.max(20, Math.min(WORLD_W - 20, worldX));
    let ty = Math.max(22, Math.min(WORLD_H - 20, worldY));

    for (const st of STATIONS) {
      if (st.serverId && !stateRef.current.servers[st.serverId].active) continue;
      if (Math.hypot(worldX - st.x, worldY - st.y) < 38) {
        tx = st.x;
        ty = st.y;
        break;
      }
    }
    avatarRef.current.targetX = tx;
    avatarRef.current.targetY = ty;
  };

  const walkToStationId = (stationId: string) => {
    const st = STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    avatarRef.current.targetX = st.x;
    avatarRef.current.targetY = st.y;
  };

  const walkToServerId = (srvId: ServerId) => {
    const stationId =
      srvId === 'alpha' ? 'server_alpha' : srvId === 'beta' ? 'server_beta' : 'server_east';
    walkToStationId(stationId);
  };

  const walkToCoords = (tx: number, ty: number) => {
    avatarRef.current.targetX = tx;
    avatarRef.current.targetY = ty;
  };

  // Contextual physical water action: NEVER pumps or delivers remotely!
  const handlePhysicalWaterAction = () => {
    const cur = stateRef.current;
    const derived = computeDerivedStats(cur);
    const detected = detectActiveStation(
      avatarRef.current.x,
      avatarRef.current.y,
      derived.zoneRadiusMult,
      cur.servers
    );

    if (detected.zone === 'pump') {
      if (cur.carriedWater >= derived.carryCapacity) {
        walkToServerId(derived.mostUrgentServerId);
        return;
      }
      const scooped = Math.min(derived.carryCapacity - cur.carriedWater, derived.pumpPerClick);
      const updated: GameState = {
        ...cur,
        liters: cur.liters + scooped,
        totalLitersAllTime: cur.totalLitersAllTime + scooped,
        carriedWater: Math.min(derived.carryCapacity, cur.carriedWater + scooped),
      };
      stateRef.current = updated;
      setGameState(updated);
      retroAudio.playWaterBubble();
      rendererRef.current.triggerPumpEffect();
      spawnPopup(
        avatarRef.current.x - 14,
        avatarRef.current.y - 18,
        `+${Math.round(scooped)}L (${Math.round(updated.carriedWater)}/${derived.carryCapacity})`,
        '#73eff7'
      );
      return;
    }

    if (detected.zone === 'server' && detected.serverId && cur.carriedWater > 0.05) {
      const sid = detected.serverId;
      const delivered = cur.carriedWater;
      const tankScaleL =
        18 +
        Math.min(5, cur.upgrades.cats) * 4 +
        Math.max(0, cur.upgrades.cats - 5) * 14;
      const waterPctGain = (delivered / tankScaleL) * 100;
      const heatCoolPct = (delivered / tankScaleL) * 72 * derived.manualPowerMult;
      const tokenBonus = delivered * (0.22 + cur.upgrades.cats * 0.08) * derived.prestigeMultiplier;

      const srv = cur.servers[sid];
      const nextSrv: ServerNodeState = {
        ...srv,
        water: Math.min(100, srv.water + waterPctGain),
        heat: Math.max(0, srv.heat - heatCoolPct),
      };
      const nextServers = { ...cur.servers, [sid]: nextSrv };
      const activeSrvs = Object.values(nextServers).filter((s) => s.active);
      const avgW = activeSrvs.reduce((acc, s) => acc + s.water, 0) / Math.max(1, activeSrvs.length);
      const maxH = Math.max(...activeSrvs.map((s) => s.heat));

      const updated: GameState = {
        ...cur,
        carriedWater: 0,
        money: cur.money + tokenBonus,
        servers: nextServers,
        tankWater: avgW,
        heat: maxH,
        overheated: cur.overheated && maxH >= 80,
      };
      stateRef.current = updated;
      setGameState(updated);
      retroAudio.playSteamCool();
      spawnPopup(
        avatarRef.current.x - 20,
        avatarRef.current.y - 18,
        `+${Math.round(waterPctGain)}% H2O +$${tokenBonus.toFixed(1)}`,
        '#73eff7'
      );
      return;
    }

    // Outside zones: walk physically to the required destination
    if (cur.carriedWater > 0.05) {
      walkToServerId(derived.mostUrgentServerId);
    } else {
      walkToStationId('pump');
    }
  };

  const handleCoolServers = () => {
    if (coolCooldownRef.current > 0) return;
    const cur = stateRef.current;
    const derived = computeDerivedStats(cur);
    const detected = detectActiveStation(
      avatarRef.current.x,
      avatarRef.current.y,
      derived.zoneRadiusMult,
      cur.servers
    );

    if (detected.zone !== 'server' || !detected.serverId) {
      walkToServerId(derived.mostUrgentServerId);
      return;
    }

    const sid = detected.serverId;
    const coolAmount = Math.round(28 * derived.manualPowerMult);
    const nextSrv = { ...cur.servers[sid], heat: Math.max(0, cur.servers[sid].heat - coolAmount) };
    const nextServers = { ...cur.servers, [sid]: nextSrv };
    const activeSrvs = Object.values(nextServers).filter((s) => s.active);
    const maxH = Math.max(...activeSrvs.map((s) => s.heat));

    const updated: GameState = {
      ...cur,
      servers: nextServers,
      heat: maxH,
      overheated: cur.overheated && maxH >= 80,
    };
    stateRef.current = updated;
    setGameState(updated);

    coolCooldownRef.current = 1.6;
    setCoolCooldown(1.6);
    retroAudio.playSteamCool();
    spawnPopup(avatarRef.current.x - 14, avatarRef.current.y - 20, `-${coolAmount}% CALOR`, '#a7f070');
  };

  const handlePrCampaign = () => {
    if (prCooldownRef.current > 0) return;
    const cur = stateRef.current;
    const derived = computeDerivedStats(cur);
    if (cur.money < derived.prCampaignCost) return;

    const nextOp = Math.min(100, cur.publicOpinion + derived.prCampaignBoost);
    const updated: GameState = {
      ...cur,
      money: cur.money - derived.prCampaignCost,
      publicOpinion: nextOp,
    };
    stateRef.current = updated;
    setGameState(updated);

    prCooldownRef.current = 2.5;
    setPrCooldown(2.5);
    retroAudio.playPrChime();
    spawnPopup(avatarRef.current.x - 16, avatarRef.current.y - 20, `+${derived.prCampaignBoost} OPINIÓN`, '#34d399');
  };

  const handlePrestige = () => {
    const cur = stateRef.current;
    if (cur.liters < PRESTIGE_LITERS_GOAL) return;

    const nextPrestige = cur.prestigeCount + 1;
    const resetBase = createInitialState();
    const updated: GameState = {
      ...resetBase,
      prestigeCount: nextPrestige,
      totalLitersAllTime: cur.totalLitersAllTime,
      muted: cur.muted,
      lastSavedAt: Date.now(),
    };

    stateRef.current = updated;
    setGameState(updated);
    upgradeEffectsRef.current = [];
    protestersRef.current = [];
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));

    retroAudio.playPrestigeFanfare();
    rendererRef.current.triggerShake();
    spawnPopup(avatarRef.current.x - 12, avatarRef.current.y - 22, `IA v${nextPrestige + 1}.0!`, '#73eff7');
    setSaveNotice(`Glaciar colonizado · IA v${nextPrestige + 1}.0 activa (x${Math.pow(2, nextPrestige)})`);
    window.setTimeout(() => setSaveNotice(null), 4000);
  };

  const handleToggleMute = () => {
    setGameState((prev) => {
      const updated = { ...prev, muted: !prev.muted };
      stateRef.current = updated;
      retroAudio.setMuted(updated.muted);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const handleConfirmReset = () => {
    const fresh = createInitialState();
    fresh.muted = stateRef.current.muted;
    stateRef.current = fresh;
    setGameState(fresh);
    upgradeEffectsRef.current = [];
    protestersRef.current = [];
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
    setShowResetModal(false);
    setSaveNotice('Partida reiniciada desde cero');
    window.setTimeout(() => setSaveNotice(null), 3000);
  };

  const prestigeProgressPct = Math.min(100, (gameState.liters / PRESTIGE_LITERS_GOAL) * 100);
  const canPrestige = gameState.liters >= PRESTIGE_LITERS_GOAL;
  const iaVersionLabel = `IA v${gameState.prestigeCount + 1}.0`;
  const attackPenaltyMult = Math.max(0.35, 1 - attackingCount * 0.14);
  const effectiveDisplayMps =
    (activeZone === 'server'
      ? stats.effectiveMoneyPerSec *
        (gameState.carriedWater > 0.05 ? (spaceHeld ? 1.8 : 1.45) : spaceHeld ? 1.5 : 1.25)
      : stats.effectiveMoneyPerSec) * attackPenaltyMult;

  const opinionRounded = Math.round(gameState.publicOpinion);
  const opinionStatusLabel =
    attackingCount > 0
      ? `ATAQUE (${attackingCount})`
      : opinionRounded < 0
      ? 'PROTESTAS'
      : opinionRounded < 30
      ? 'NEUTRA'
      : 'POSITIVA';

  const heatStatusLabel = gameState.overheated
    ? 'CRÍTICO · -50% $'
    : activeZone === 'server'
    ? 'ENFRIANDO'
    : gameState.heat >= 80
    ? 'ALTO'
    : gameState.heat >= 50
    ? 'TIBIO'
    : 'ESTABLE';

  const waterStatusLabel =
    gameState.tankWater <= 0.5
      ? 'SECO · SIN $'
      : activeZone === 'pump'
      ? 'RÍO'
      : stats.riverHealthPct < 20
      ? 'SEQUÍA'
      : 'ACTIVO';

  const hLvl = Math.max(1, gameState.upgrades.harvest || 1);
  const manualToolShort =
    hLvl === 1 ? 'Manos' : hLvl <= 3 ? 'Cubetas' : 'Carretilla';
  const carryPct = Math.min(100, (gameState.carriedWater / Math.max(1, stats.carryCapacity)) * 100);
  const urgentSrvId = stats.mostUrgentServerId;
  const urgentSrv = gameState.servers[urgentSrvId];
  const urgentSrvLabel = getServerShortName(urgentSrvId);
  const urgentReason = stats.serverNeeds[urgentSrvId].reason;

  const waterBtnTitle =
    activeZone === 'pump' && gameState.carriedWater < stats.carryCapacity
      ? `Recoger (${manualToolShort})`
      : activeZone === 'server' && activeServerId && gameState.carriedWater > 0.05
      ? `Entregar en ${getServerShortName(activeServerId)}`
      : gameState.carriedWater > 0.05
      ? `Llevar a ${urgentSrvLabel}`
      : `Ir al Río (${manualToolShort})`;

  const waterBtnMeta =
    activeZone === 'pump' && gameState.carriedWater < stats.carryCapacity
      ? `+${stats.pumpPerClick} L`
      : activeZone === 'server' && gameState.carriedWater > 0.05
      ? `${Math.round(gameState.carriedWater)} L`
      : gameState.carriedWater > 0.05
      ? `${Math.round(gameState.carriedWater)}/${stats.carryCapacity} L`
      : `Cap. ${stats.carryCapacity} L`;

  const zoneHintText =
    activeZone === 'pump'
      ? gameState.carriedWater >= stats.carryCapacity
        ? `Carga llena (${stats.carryCapacity} L) · Llévala a ${urgentSrvLabel}`
        : `Recogiendo agua (${Math.round(gameState.carriedWater)}/${stats.carryCapacity} L) · Espacio = turbo`
      : activeZone === 'server' && activeServerId
      ? gameState.carriedWater > 0.05
        ? `Entregando agua en ${getServerShortName(activeServerId)} · Espacio = turbo`
        : `${getServerShortName(activeServerId)} (${Math.round(gameState.servers[activeServerId].water)}% H2O) · Ve al Río por más agua`
      : activeZone === 'office'
      ? 'Tienda · Árbol de Mejoras abierto (teclas 1–4)'
      : gameState.carriedWater > 0.05
      ? `Llevas ${Math.round(gameState.carriedWater)}/${stats.carryCapacity} L · Destino urgente: ${urgentSrvLabel}`
      : `Ve al Río para recoger agua y llevarla a ${urgentSrvLabel}`;

  const currentTabDef = UPGRADE_TABS.find((t) => t.id === activeTab) ?? UPGRADE_TABS[0];
  const currentTabNodes = UPGRADES.filter((u) => u.tab === activeTab);

  const totalBuyableCount = UPGRADES.filter((u) => {
    const lvl = gameState.upgrades[u.id];
    return (
      lvl < u.maxLevel &&
      isUpgradeUnlocked(u, gameState.upgrades) &&
      gameState.money >= getUpgradeCost(u, lvl)
    );
  }).length;

  const hasAlert =
    gameState.overheated ||
    gameState.tankWater <= 0.5 ||
    stats.envPenaltyPct > 2 ||
    attackingCount > 0 ||
    opinionRounded < 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0d1117] text-[#e6edf3] select-none">
      {/* Fullscreen 100vw x 100vh Top-Down Pixel Art Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', display: 'block' }}
        className="pixel-canvas cursor-crosshair z-0"
      />

      {/* Non-blocking Floating HUD Root */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {/* 1. TOP HUD BAR */}
        <header
          ref={topHudRef}
          className="pointer-events-auto fixed top-3 left-3 right-3 z-30 hud-glass px-3.5 py-2"
        >
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
            {/* Left: Title, Version & Multiplier */}
            <div className="flex items-baseline gap-2.5 shrink-0">
              <span className="font-pixel-title text-xs sm:text-sm text-[#22d3ee] tracking-tight whitespace-nowrap">
                H2O.AI
              </span>
              <span className="text-base sm:text-lg text-[#9fb0c7] whitespace-nowrap tabular-nums">
                {iaVersionLabel}
                <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                <span className="text-[#34d399]">x{stats.prestigeMultiplier}</span>
              </span>
            </div>

            {/* Center: 5 Compact Live Metrics */}
            <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-[820px] grid grid-cols-2 sm:grid-cols-5 gap-1.5 min-w-0">
              <div className="bg-[#090f17]/75 border border-[#243244] px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>Agua</span>
                  <Droplets className="w-3.5 h-3.5 text-[#22d3ee] shrink-0" />
                </div>
                <div className="font-pixel-title text-[10px] sm:text-[11px] text-[#73eff7] mt-1 tabular-nums truncate">
                  {formatNum(gameState.liters)} L
                </div>
                <div className="text-xs text-[#7b8fa8] tabular-nums leading-none mt-0.5 truncate">
                  +{formatNum(stats.litersPerSec)} L/s
                </div>
              </div>

              <div className="bg-[#090f17]/75 border border-[#243244] px-2.5 py-1 min-w-0">
                <div className="text-xs text-[#9fb0c7] leading-none">Tokens ($)</div>
                <div className="font-pixel-title text-[10px] sm:text-[11px] text-[#34d399] mt-1 tabular-nums truncate">
                  ${formatNum(gameState.money)}
                </div>
                <div className="text-xs text-[#7b8fa8] tabular-nums leading-none mt-0.5 truncate">
                  +${effectiveDisplayMps.toFixed(1)}/s
                </div>
              </div>

              <div className="bg-[#090f17]/75 border border-[#243244] px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>Calor</span>
                  <Flame
                    className={`w-3.5 h-3.5 shrink-0 ${
                      gameState.heat >= 80 ? 'text-[#ef4444]' : 'text-[#f59e0b]'
                    }`}
                  />
                </div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    gameState.overheated
                      ? 'text-[#ef4444]'
                      : gameState.heat >= 75
                      ? 'text-[#f59e0b]'
                      : 'text-[#a7f070]'
                  }`}
                >
                  {Math.round(gameState.heat)}%
                </div>
                <div className="text-xs text-[#9fb0c7] leading-none mt-0.5 truncate">
                  {heatStatusLabel}
                </div>
              </div>

              <div className="bg-[#090f17]/75 border border-[#243244] px-2.5 py-1 min-w-0">
                <div className="text-xs text-[#9fb0c7] leading-none">Río</div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    stats.riverHealthPct < 25 ? 'text-[#f59e0b]' : 'text-[#22d3ee]'
                  }`}
                >
                  {Math.round(stats.riverHealthPct)}%
                </div>
                <div className="text-xs text-[#7b8fa8] leading-none mt-0.5 truncate">
                  {waterStatusLabel}
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 bg-[#090f17]/75 border border-[#243244] px-2.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs text-[#9fb0c7] leading-none">
                  <span>Opinión</span>
                  <Users
                    className={`w-3.5 h-3.5 shrink-0 ${
                      opinionRounded < 0 ? 'text-[#ef4444]' : 'text-[#34d399]'
                    }`}
                  />
                </div>
                <div
                  className={`font-pixel-title text-[10px] sm:text-[11px] mt-1 tabular-nums truncate ${
                    opinionRounded < -35
                      ? 'text-[#ef4444]'
                      : opinionRounded < 0
                      ? 'text-[#f59e0b]'
                      : opinionRounded < 30
                      ? 'text-[#fcd34d]'
                      : 'text-[#34d399]'
                  }`}
                >
                  {opinionRounded > 0 ? `+${opinionRounded}` : opinionRounded}
                </div>
                <div
                  className={`text-xs leading-none mt-0.5 truncate tabular-nums ${
                    attackingCount > 0 || opinionRounded < 0 ? 'text-[#fca5a5]' : 'text-[#7b8fa8]'
                  }`}
                >
                  {opinionStatusLabel} ({stats.netOpinionPerSec >= 0 ? '+' : ''}
                  {stats.netOpinionPerSec.toFixed(1)}/s)
                </div>
              </div>
            </div>

            {/* Right: Utility Buttons */}
            <div className="order-2 lg:order-3 flex items-center gap-1.5 shrink-0">
              <a
                href="/datacenter_h2o.html"
                download="datacenter_h2o.html"
                title="Descargar versión HTML independiente"
                className="pixel-btn bg-[#162332] text-[#73eff7] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">Backup HTML</span>
                <span className="xl:hidden">HTML</span>
              </a>

              <button
                type="button"
                onClick={handleToggleMute}
                className="pixel-btn bg-[#1f2937] text-[#e6edf3] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={gameState.muted ? 'Activar audio 8-bit' : 'Silenciar audio 8-bit'}
              >
                {gameState.muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#f87171] shrink-0" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
                )}
                <span>{gameState.muted ? 'OFF' : 'ON'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="pixel-btn bg-[#3b1d24] text-[#fca5a5] px-2.5 py-1 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>
            </div>
          </div>
        </header>

        {/* Floating Alerts & NPC Dialogue below Top HUD inside unobstructed area */}
        {(hasAlert || nearbyNpc) && (
          <div
            className={`pointer-events-none fixed top-[150px] sm:top-[126px] lg:top-[80px] left-3 z-20 flex flex-col gap-2 max-w-[640px] ${
              drawerOpen ? 'right-3 lg:right-[426px]' : 'right-3 lg:right-[68px]'
            }`}
          >
            {hasAlert && (
              <div className="pointer-events-auto hud-glass border-[#ef4444]/60 bg-[#281118]/85 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-base">
                <div className="flex items-center gap-2 text-[#fca5a5] min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#ef4444]" />
                  <span className="leading-tight">
                    {attackingCount > 0
                      ? `¡${attackingCount} manifestantes atacan los Data Centers (-${Math.round((1 - attackPenaltyMult) * 100)}% $ y +calor)! Acércate para dispersarlos o lanza PR.`
                      : gameState.tankWater <= 0.5
                      ? 'Sin agua en el circuito: los servidores dejaron de generar $.'
                      : gameState.overheated
                      ? 'Alerta térmica al 100%: producción al 50% hasta bajar de 80%.'
                      : opinionRounded < 0
                      ? 'Opinión pública negativa: vecinos marchando desde Villa Cuenca.'
                      : `Multa ambiental por sequía: -${Math.round(stats.envPenaltyPct)}% en $.`}
                  </span>
                </div>
                <span className="text-sm text-[#fcd34d] tabular-nums whitespace-nowrap shrink-0">
                  Circuito: {Math.round(gameState.tankWater)}%
                </span>
              </div>
            )}

            {nearbyNpc && (
              <div className="pointer-events-auto hud-glass border-[#ffcd75]/70 bg-[#151a24]/88 px-3 py-2 flex items-start gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#ffcd75] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-pixel-title text-[10px] text-[#ffcd75]">
                      {nearbyNpc.name}
                    </span>
                    <span className="text-sm text-[#9fb0c7]">· {nearbyNpc.role}</span>
                  </div>
                  <p className="text-lg text-[#f4f4f4] leading-tight mt-0.5">
                    &ldquo;{nearbyNpc.text}&rdquo;
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. COLLAPSIBLE RIGHT SIDE DRAWER */}
        <aside
          ref={drawerRef}
          className={`fixed top-[148px] sm:top-[126px] lg:top-[80px] bottom-3 right-3 z-30 w-[400px] max-w-[calc(100vw-24px)] transition-transform duration-200 ease-out ${
            drawerOpen ? 'translate-x-0' : 'translate-x-[calc(100%+12px)]'
          }`}
        >
          {/* Drawer Collapse/Expand Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            title={drawerOpen ? 'Colapsar panel lateral' : 'Expandir panel de mejoras y prestigio'}
            className={`pointer-events-auto absolute -left-11 top-2 w-10 py-2.5 hud-glass flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              activeZone === 'office'
                ? 'border-[#34d399] text-[#a7f070]'
                : 'text-[#73eff7] hover:border-[#73eff7]'
            }`}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'Ocultar panel lateral' : 'Mostrar panel lateral'}
          >
            {drawerOpen ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
            <Store className="w-3.5 h-3.5" />
            {!drawerOpen && totalBuyableCount > 0 && (
              <span className="font-pixel-title text-[8px] text-[#34d399] tabular-nums">
                {totalBuyableCount}
              </span>
            )}
          </button>

          {/* Drawer Content */}
          <div className="pointer-events-auto hud-glass h-full flex flex-col gap-3 p-3 overflow-hidden">
            {/* Prestige Card */}
            <div
              className={`shrink-0 border p-3 transition-colors ${
                canPrestige
                  ? 'bg-[#0f2b38]/90 border-[#73eff7]/70'
                  : 'bg-[#0e1a27]/85 border-[#257179]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-pixel-title text-[10px] text-[#73eff7] leading-tight">
                  {canPrestige ? 'PRESTIGIO DISPONIBLE' : 'Prestigio Corporativo'}
                </h2>
                <span className="text-sm text-[#9fb0c7] tabular-nums whitespace-nowrap shrink-0">
                  {formatNum(gameState.liters)} / {formatNum(PRESTIGE_LITERS_GOAL)} L
                </span>
              </div>

              <div className="w-full h-2.5 bg-[#090c10] border border-[#2d3a4b] mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#22d3ee] transition-all duration-150"
                  style={{ width: `${prestigeProgressPct}%` }}
                />
              </div>

              <p className="text-base text-[#cbd5e1] mt-2 leading-tight">
                Al secar 50,000 litros, coloniza un glaciar y duplica de forma permanente tu bombeo y tokens ($).
              </p>

              <button
                type="button"
                onClick={handlePrestige}
                disabled={!canPrestige}
                className={`pixel-btn mt-2.5 w-full px-3 py-2 flex items-center justify-center gap-2 cursor-pointer ${
                  canPrestige ? 'bg-[#0891b2] hover:bg-[#06b6d4] text-white' : 'bg-[#0369a1] text-white'
                }`}
              >
                <Rocket className="w-4 h-4 shrink-0" />
                <span className="font-pixel-title text-[10px] leading-snug text-center whitespace-normal">
                  Lanzar IA Versión {gameState.prestigeCount + 2}.0 (Colonizar Glaciar)
                </span>
              </button>
            </div>

            {/* Upgrade Tree Card */}
            <div
              className={`flex-1 min-h-0 flex flex-col gap-2.5 border p-3 transition-colors ${
                activeZone === 'office'
                  ? 'border-[#34d399]/75 bg-[#0f221b]/85'
                  : 'border-[#253346] bg-[#0b121c]/80'
              }`}
            >
              <div className="shrink-0 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Store
                    className={`w-4 h-4 shrink-0 ${
                      activeZone === 'office' ? 'text-[#a7f070]' : 'text-[#73eff7]'
                    }`}
                  />
                  <h2 className="font-pixel-title text-[10px] text-[#e6edf3] truncate">
                    {activeZone === 'office' ? 'Tienda Abierta (1-4)' : 'Tienda · Árbol de Mejoras'}
                  </h2>
                </div>
                <span className="text-sm text-[#9fb0c7] tabular-nums whitespace-nowrap shrink-0">
                  Circuito {Math.round(gameState.tankWater)}% · {stats.netHeatPerSec >= 0 ? '+' : ''}
                  {stats.netHeatPerSec.toFixed(1)}%/s
                </span>
              </div>

              {/* 4-column uniform tabs */}
              <div
                className="shrink-0 grid gap-1 p-1 bg-[#080c12]/90 border border-[#263547]"
                style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}
              >
                {UPGRADE_TABS.map((tab) => {
                  const isSelected = activeTab === tab.id;
                  const tabUpgrades = UPGRADES.filter((u) => u.tab === tab.id);
                  const buyableCount = tabUpgrades.filter((u) => {
                    const lvl = gameState.upgrades[u.id];
                    return (
                      lvl < u.maxLevel &&
                      isUpgradeUnlocked(u, gameState.upgrades) &&
                      gameState.money >= getUpgradeCost(u, lvl)
                    );
                  }).length;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-w-0 px-1 py-1.5 text-[14px] leading-none whitespace-nowrap cursor-pointer border transition-colors flex items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-[#1a2534] text-white border-[#475569]'
                          : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white hover:bg-[#131b24]'
                      }`}
                      style={
                        isSelected
                          ? { borderBottomColor: tab.accentColor, borderBottomWidth: '2px' }
                          : undefined
                      }
                      title={tab.label}
                    >
                      <span className="truncate">{tab.label}</span>
                      {buyableCount > 0 && (
                        <span className="text-xs tabular-nums shrink-0" style={{ color: tab.accentColor }}>
                          {buyableCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Upgrade Tree List */}
              <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pr-1 flex flex-col">
                {currentTabNodes.map((def, idx) => {
                  const level = gameState.upgrades[def.id];
                  const isMaxed = level >= def.maxLevel;
                  const unlocked = isUpgradeUnlocked(def, gameState.upgrades);
                  const cost = getUpgradeCost(def, level);
                  const affordable = unlocked && !isMaxed && gameState.money >= cost;
                  const parentDef = def.requires
                    ? UPGRADES.find((u) => u.id === def.requires?.id)
                    : undefined;

                  return (
                    <div key={def.id} className="flex flex-col items-stretch">
                      {idx > 0 && (
                        <div className="flex flex-col items-center py-0.5" aria-hidden="true">
                          <div
                            className="w-1 h-2.5"
                            style={{ backgroundColor: unlocked ? currentTabDef.accentColor : '#2d3a4b' }}
                          />
                          <div
                            className="w-2.5 h-1"
                            style={{ backgroundColor: unlocked ? currentTabDef.accentColor : '#2d3a4b' }}
                          />
                          <div
                            className="w-1 h-2"
                            style={{ backgroundColor: unlocked ? currentTabDef.accentColor : '#2d3a4b' }}
                          />
                        </div>
                      )}

                      <div
                        className={`border p-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                          !unlocked
                            ? 'border-[#1f2937] bg-[#090e14]/85 opacity-75'
                            : isMaxed
                            ? 'border-[#38b764] bg-[#0f211a]/90'
                            : affordable
                            ? 'border-[#475569] bg-[#121e2b]/90'
                            : 'border-[#253244] bg-[#0d141d]/85'
                        }`}
                        style={
                          unlocked && !isMaxed && affordable
                            ? { borderColor: currentTabDef.accentColor }
                            : undefined
                        }
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-sm text-[#7b8fa8] tabular-nums">[{idx + 1}]</span>
                            <span className="font-pixel-title text-[10px] text-[#f4f4f4] leading-snug">
                              {def.name}
                            </span>
                            <span
                              className="text-sm tabular-nums whitespace-nowrap"
                              style={{ color: isMaxed ? '#a7f070' : '#fcd34d' }}
                            >
                              Nv.{level}/{def.maxLevel}
                            </span>
                            {getUpgradeStageBadge(def.id, level) && (
                              <span className="text-xs text-[#73eff7] bg-[#090f17]/80 border border-[#243244] px-1.5 py-0.5 leading-none whitespace-nowrap">
                                {getUpgradeStageBadge(def.id, level)}
                              </span>
                            )}
                          </div>

                          <div
                            className="text-base leading-tight mt-0.5"
                            style={{ color: unlocked ? currentTabDef.accentColor : '#94a3b8' }}
                          >
                            {def.exactEffect}
                          </div>

                          <p className="text-sm text-[#9fb0c7] leading-tight mt-0.5">
                            {unlocked
                              ? def.description
                              : `Requiere: ${parentDef?.name ?? 'Anterior'} Nv.${def.requires?.level ?? 1}`}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBuyUpgrade(def.id)}
                          disabled={!affordable}
                          className={`pixel-btn px-2.5 py-1.5 shrink-0 text-base tabular-nums whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer min-w-[74px] ${
                            isMaxed
                              ? 'bg-[#1f4d3a] text-[#a7f070]'
                              : !unlocked
                              ? 'bg-[#161d26] text-[#64748b]'
                              : affordable
                              ? 'bg-[#15803d] text-white'
                              : 'bg-[#1e293b] text-[#94a3b8]'
                          }`}
                        >
                          {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                          <span>
                            {isMaxed ? 'MÁX' : !unlocked ? 'BLOQ' : `$${formatNum(cost)}`}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* 3. FLOATING BOTTOM DOCK */}
        <div
          ref={bottomDockRef}
          className={`pointer-events-none fixed bottom-3 left-3 z-20 transition-all duration-200 ${
            drawerOpen ? 'right-3 lg:right-[426px]' : 'right-3 lg:right-[68px]'
          }`}
        >
          <div className="pointer-events-auto hud-glass p-2.5 sm:p-3 max-w-[820px] flex flex-col gap-2">
            {/* Compact Press Ticker / Save Notice */}
            <div className="flex items-center justify-between gap-3 text-sm sm:text-base text-[#cbd5e1] border-b border-[#243346] pb-1.5">
              <div className="min-w-0 truncate">
                <span className="text-[#f59e0b]">Boletín</span>
                <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                <span>{SATIRICAL_HEADLINES[headlineIndex]}</span>
              </div>
              {saveNotice && (
                <span className="text-[#34d399] whitespace-nowrap shrink-0">{saveNotice}</span>
              )}
            </div>

            {/* Carry Inventory & Most Urgent Data Center Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-[#243346] pb-2">
              <div className="bg-[#090f17]/80 border border-[#243244] px-2.5 py-1.5 flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="text-xs text-[#9fb0c7] leading-none">
                    Carga ({manualToolShort})
                  </div>
                  <div className="font-pixel-title text-[10px] text-[#73eff7] mt-1 tabular-nums truncate">
                    {Math.round(gameState.carriedWater)} / {stats.carryCapacity} L
                  </div>
                </div>
                <div className="w-24 h-2.5 bg-[#05080d] border border-[#2d3a4b] shrink-0 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-100 ${
                      carryPct >= 99 ? 'bg-[#a7f070]' : 'bg-[#22d3ee]'
                    }`}
                    style={{ width: `${carryPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => walkToServerId(urgentSrvId)}
                className={`bg-[#090f17]/80 border px-2.5 py-1.5 flex items-center justify-between gap-2 min-w-0 text-left cursor-pointer transition-colors hover:brightness-110 ${
                  urgentSrv.water <= 20 || urgentSrv.heat >= 80
                    ? 'border-[#ef4444]/80'
                    : gameState.carriedWater > 0.05
                    ? 'border-[#73eff7]/75'
                    : 'border-[#243244]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#9fb0c7] leading-none">
                    Más urgente ({urgentReason})
                  </div>
                  <div className="font-pixel-title text-[10px] text-[#fcd34d] mt-1 tabular-nums truncate">
                    {urgentSrvLabel} · H2O {Math.round(urgentSrv.water)}% · {Math.round(urgentSrv.heat)}°
                  </div>
                </div>
                <span className="text-xs text-[#73eff7] whitespace-nowrap shrink-0">Ir →</span>
              </button>
            </div>

            {/* Status Hint & Quick Waypoints */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base text-[#e6edf3] min-w-0">
                <Footprints className="w-4 h-4 text-[#73eff7] shrink-0" />
                <span className="truncate">{zoneHintText}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={() => walkToStationId('pump')}
                  className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                    activeZone === 'pump' ? 'bg-[#0891b2]' : 'bg-[#1e293b]'
                  }`}
                >
                  Río
                </button>
                <button
                  type="button"
                  onClick={() => walkToStationId('server_alpha')}
                  className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                    activeServerId === 'alpha'
                      ? 'bg-[#b45309]'
                      : urgentSrvId === 'alpha'
                      ? 'bg-[#7c2d12]'
                      : 'bg-[#1e293b]'
                  }`}
                >
                  Srv A{urgentSrvId === 'alpha' ? '!' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => walkToStationId('server_beta')}
                  className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                    activeServerId === 'beta'
                      ? 'bg-[#b45309]'
                      : urgentSrvId === 'beta'
                      ? 'bg-[#7c2d12]'
                      : 'bg-[#1e293b]'
                  }`}
                >
                  Srv B{urgentSrvId === 'beta' ? '!' : ''}
                </button>
                {gameState.servers.east.active && (
                  <button
                    type="button"
                    onClick={() => walkToStationId('server_east')}
                    className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                      activeServerId === 'east'
                        ? 'bg-[#b45309]'
                        : urgentSrvId === 'east'
                        ? 'bg-[#7c2d12]'
                        : 'bg-[#1e293b]'
                    }`}
                  >
                    Srv E{urgentSrvId === 'east' ? '!' : ''}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => walkToStationId('office')}
                  className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                    activeZone === 'office' ? 'bg-[#15803d]' : 'bg-[#1e293b]'
                  }`}
                >
                  Tienda
                </button>
                <button
                  type="button"
                  onClick={() => walkToCoords(567, 434)}
                  className="pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer bg-[#4d2b32]"
                >
                  Poblado
                </button>
              </div>
            </div>

            {/* Primary Actions Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handlePhysicalWaterAction}
                className="pixel-btn bg-[#0e7490] hover:bg-[#0891b2] text-white px-3 py-2 flex items-center justify-between gap-2 cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Droplets className="w-4 h-4 text-[#a5f3fc] shrink-0" />
                  <span className="font-pixel-title text-[10px] truncate">
                    {waterBtnTitle}
                  </span>
                </div>
                <span className="text-sm sm:text-base text-[#cffafe] tabular-nums whitespace-nowrap shrink-0">
                  {waterBtnMeta}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCoolServers}
                disabled={coolCooldown > 0}
                className="pixel-btn bg-[#1f4d3a] hover:bg-[#25634a] text-white px-3 py-2 flex items-center justify-between gap-2 cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Wind className="w-4 h-4 text-[#a7f070] shrink-0" />
                  <span className="font-pixel-title text-[10px] truncate">
                    {coolCooldown > 0
                      ? `${coolCooldown.toFixed(1)}s`
                      : activeZone === 'server'
                      ? 'Purgar'
                      : `Ir a ${urgentSrvLabel}`}
                  </span>
                </div>
                <span className="text-sm sm:text-base text-[#d1fae5] tabular-nums whitespace-nowrap shrink-0">
                  -{Math.round(28 * stats.manualPowerMult)}% Calor
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrCampaign}
                disabled={prCooldown > 0 || gameState.money < stats.prCampaignCost}
                className="pixel-btn bg-[#7c2d12] hover:bg-[#9a3412] text-white px-3 py-2 flex items-center justify-between gap-2 cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Megaphone className="w-4 h-4 text-[#fcd34d] shrink-0" />
                  <span className="font-pixel-title text-[10px] whitespace-nowrap">
                    {prCooldown > 0 ? `${prCooldown.toFixed(1)}s` : 'Campaña PR'}
                  </span>
                </div>
                <span className="text-sm sm:text-base text-[#fde68a] tabular-nums whitespace-nowrap shrink-0">
                  +{stats.prCampaignBoost} Op · ${formatNum(stats.prCampaignCost)}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="hud-glass max-w-md w-full p-5">
            <h3 id="reset-dialog-title" className="font-pixel-title text-sm text-[#fca5a5]">
              ¿Reiniciar partida?
            </h3>
            <p className="text-xl text-[#cbd5e1] mt-3 leading-snug">
              Se borrarán todos los litros bombeados, mejoras, dólares y glaciares colonizados guardados en este navegador.
            </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="pixel-btn bg-[#26303d] text-[#e6edf3] px-4 py-2 text-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="pixel-btn bg-[#b91c1c] text-white px-4 py-2 text-lg cursor-pointer"
              >
                Borrar y reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
