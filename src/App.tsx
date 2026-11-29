import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Droplets,
  Eye,
  Fan,
  Flame,
  Footprints,
  Lock,
  Maximize2,
  Megaphone,
  MessageSquare,
  Minimize2,
  Monitor,
  RefreshCw,
  Rocket,
  RotateCcw,
  Server,
  Settings,
  Sliders,
  Store,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { retroAudio } from './game/audio';
import { HudInsets, PixelSceneRenderer, RenderDisplayOptions } from './game/pixelRenderer';
import {
  ActiveNpcDialogue,
  ActiveZone,
  computeDerivedStats,
  createInitialPlots,
  createInitialState,
  DEFAULT_GAME_SETTINGS,
  DerivedStats,
  detectRecommendedResolution,
  FloatingPopup,
  GameSettings,
  GameState,
  getNpcDialogue,
  getPlotCoolingCost,
  getPlotHardwareCost,
  getPlotStageLabel,
  getPlotTankCost,
  getUpgradeCost,
  getUpgradeStageBadge,
  getUpgradeVisualAnchor,
  HudStyle,
  isPlotBuyUnlocked,
  isUpgradeUnlocked,
  loadGameSettings,
  MAX_PLOT_COOLING,
  MAX_PLOT_HARDWARE,
  MAX_PLOT_TANK,
  NPCS,
  PlayerAvatarState,
  PLOT_CONFIG_MAP,
  PLOT_IDS,
  PlotId,
  PlotState,
  PlotUpgradeKind,
  PRESTIGE_LITERS_GOAL,
  ProtesterEntity,
  RESOLUTION_PRESETS,
  ResolutionPresetId,
  resolveTargetResolution,
  SAVE_STORAGE_KEY,
  saveGameSettings,
  ScaleMode,
  SERVER_PLOTS,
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

function getPlotShortName(id: PlotId): string {
  return PLOT_CONFIG_MAP[id]?.shortLabel ?? 'S1';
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

    const basePlots = createInitialPlots();
    const savedPlots = (parsed.plots ?? {}) as Partial<Record<PlotId, Partial<PlotState>>>;
    const plots = {} as Record<PlotId, PlotState>;
    for (const pid of PLOT_IDS) {
      const sp = savedPlots[pid];
      const def = basePlots[pid];
      plots[pid] = {
        id: pid,
        built: pid === 'plot_1' ? true : Boolean(sp?.built ?? def.built),
        water: typeof sp?.water === 'number' ? Math.max(0, Math.min(100, sp.water)) : def.water,
        heat: typeof sp?.heat === 'number' ? Math.max(0, Math.min(100, sp.heat)) : def.heat,
        hardwareLevel:
          typeof sp?.hardwareLevel === 'number'
            ? Math.max(1, Math.min(MAX_PLOT_HARDWARE, sp.hardwareLevel))
            : def.hardwareLevel,
        coolingLevel:
          typeof sp?.coolingLevel === 'number'
            ? Math.max(0, Math.min(MAX_PLOT_COOLING, sp.coolingLevel))
            : def.coolingLevel,
        tankLevel:
          typeof sp?.tankLevel === 'number'
            ? Math.max(0, Math.min(MAX_PLOT_TANK, sp.tankLevel))
            : def.tankLevel,
      };
    }

    return {
      ...fallback,
      ...parsed,
      carriedWater: typeof parsed.carriedWater === 'number' ? Math.max(0, parsed.carriedWater) : 0,
      plots,
      publicOpinion:
        typeof parsed.publicOpinion === 'number' ? parsed.publicOpinion : fallback.publicOpinion,
      upgrades: {
        ...fallback.upgrades,
        ...savedUpgrades,
        harvest: migratedHarvest,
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
  plots: Record<PlotId, PlotState>
): { zone: ActiveZone; plotId: PlotId | null } {
  for (const st of STATIONS) {
    if (st.plotId && !plots[st.plotId]?.built) continue;
    const dx = x - st.x;
    const dy = (y - st.y) * 1.25;
    if (Math.hypot(dx, dy) <= st.radius * radiusMult) {
      return { zone: st.zone, plotId: st.plotId ?? null };
    }
  }
  return { zone: 'none', plotId: null };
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
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const [activeTab, setActiveTab] = useState<UpgradeTab>('operator');
  const [inspectedPlotId, setInspectedPlotId] = useState<PlotId | null>(null);
  const [activeZone, setActiveZone] = useState<ActiveZone>('none');
  const [activePlotId, setActivePlotId] = useState<PlotId | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<ActiveNpcDialogue | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [prCooldown, setPrCooldown] = useState(0);
  const [attackingCount, setAttackingCount] = useState(0);
  const [attackedPlotId, setAttackedPlotId] = useState<PlotId | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [optionsTab, setOptionsTab] = useState<'audio' | 'display' | 'hud'>('audio');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [resizeNotice, setResizeNotice] = useState<string | null>(null);
  const [canvasDiag, setCanvasDiag] = useState(() => ({
    viewW: 640,
    viewH: 360,
    backingW: 1920,
    backingH: 1080,
    scale: 3,
    cssW: typeof window !== 'undefined' ? window.innerWidth : 1920,
    cssH: typeof window !== 'undefined' ? window.innerHeight : 1080,
    dpr: typeof window !== 'undefined' ? Number((window.devicePixelRatio || 1).toFixed(2)) : 1,
  }));
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const topHudRef = useRef<HTMLElement | null>(null);
  const bottomDockRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  const stateRef = useRef<GameState>(gameState);
  const settingsRef = useRef<GameSettings>(settings);
  const activeTabRef = useRef<UpgradeTab>(activeTab);
  const drawerOpenRef = useRef<boolean>(drawerOpen);
  const inspectedPlotRef = useRef<PlotId | null>(inspectedPlotId);
  const rendererRef = useRef<PixelSceneRenderer>(new PixelSceneRenderer());
  const hudInsetsRef = useRef<HudInsets>({ top: 24, right: 132, bottom: 48, left: 4 });
  const popupsRef = useRef<FloatingPopup[]>([]);
  const upgradeEffectsRef = useRef<UpgradeEffect[]>([]);
  const protestersRef = useRef<ProtesterEntity[]>([]);
  const popupIdRef = useRef(1);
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
    x: 264,
    y: 266,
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
  const prevPlotRef = useRef<PlotId | null>(null);
  const prevNpcKeyRef = useRef<string>('');

  stateRef.current = gameState;
  settingsRef.current = settings;
  activeTabRef.current = activeTab;
  drawerOpenRef.current = drawerOpen;
  inspectedPlotRef.current = inspectedPlotId;

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      settingsRef.current = next;
      saveGameSettings(next);
      return next;
    });
  }, []);

  const syncViewportAndInsets = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const curSettings = settingsRef.current;
    const targetRes = resolveTargetResolution(curSettings.resolutionPreset);

    const cssW = Math.max(320, window.innerWidth);
    const cssH = Math.max(240, window.innerHeight);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const aspect = cssW / cssH;
    const isLandscape = cssW >= cssH;

    let viewH: number;
    if (curSettings.scaleMode === 'wide_view') {
      viewH = isLandscape ? 440 : Math.max(360, Math.round(330 / aspect));
    } else {
      viewH = isLandscape ? 360 : Math.max(320, Math.round(280 / aspect));
    }
    const viewW = isLandscape ? Math.max(320, Math.round(viewH * aspect)) : Math.round(viewH * aspect);

    const targetResH = isLandscape ? targetRes.height : Math.round(targetRes.height / aspect);
    let renderScale: number;
    if (curSettings.scaleMode === 'pixel_crisp') {
      renderScale = Math.max(1, Math.round(targetResH / viewH));
    } else {
      const minTargetH =
        curSettings.resolutionPreset === 'recommended'
          ? Math.max(targetResH, Math.round(cssH * dpr))
          : targetResH;
      renderScale = Math.max(1, Math.ceil(minTargetH / viewH));
    }

    const backingW = Math.max(320, Math.round(viewW * renderScale));
    const backingH = Math.max(240, Math.round(viewH * renderScale));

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

    setCanvasDiag({
      viewW,
      viewH,
      backingW,
      backingH,
      scale: renderScale,
      cssW: Math.round(cssW),
      cssH: Math.round(cssH),
      dpr: Number(dpr.toFixed(2)),
    });
  }, []);

  const handleForceResize = useCallback(() => {
    syncViewportAndInsets();
    rendererRef.current.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
    const target = resolveTargetResolution(settingsRef.current.resolutionPreset);
    setResizeNotice(`Reajustado (${target.label} · ${Math.round(window.innerWidth)}×${Math.round(window.innerHeight)})`);
    window.setTimeout(() => setResizeNotice(null), 2600);
  }, [syncViewportAndInsets]);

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
  }, [syncViewportAndInsets, drawerOpen, settings.resolutionPreset, settings.scaleMode, settings.hudStyle, gameState.upgrades.fastnav]);

  useEffect(() => {
    retroAudio.setAudioConfig({
      muted: gameState.muted,
      masterVolume: settings.masterVolume,
      sfxVolume: settings.sfxVolume,
      ambientVolume: settings.ambientVolume,
    });
  }, [gameState.muted, settings.masterVolume, settings.sfxVolume, settings.ambientVolume]);

  useEffect(() => {
    const unlock = () => retroAudio.unlockOnGesture();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => {
        syncViewportAndInsets();
        rendererRef.current.snapCameraClamp(avatarRef.current, hudInsetsRef.current);
      }, 60);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [syncViewportAndInsets]);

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

  const triggerWorldUpgradeFx = useCallback(
    (key: string, x: number, y: number, color: string, label: string, followAvatar = false) => {
      upgradeEffectsRef.current.push({
        id: popupIdRef.current++,
        key,
        x,
        y,
        color,
        label,
        life: 0,
        maxLife: 2.0,
        followAvatar,
      });
      spawnPopup(x - 16, y - 16, label, color);

      const cam = rendererRef.current.camera;
      const ins = hudInsetsRef.current;
      const sx = x - cam.x;
      const sy = y - cam.y;
      if (
        sx < ins.left + 10 ||
        sx > rendererRef.current.viewW - ins.right - 10 ||
        sy < ins.top + 10 ||
        sy > rendererRef.current.viewH - ins.bottom - 10
      ) {
        spawnPopup(avatarRef.current.x - 22, avatarRef.current.y - 22, `VER ${label}!`, '#ffcd75');
      }
    },
    [spawnPopup]
  );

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
      const updated: GameState = {
        ...cur,
        money: cur.money - cost,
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
      triggerWorldUpgradeFx(
        id,
        anchor.x,
        anchor.y,
        anchor.color,
        `${anchor.shortTag} NV.${newLevel}`,
        anchor.followAvatar
      );
    },
    [triggerWorldUpgradeFx]
  );

  const handleBuildPlot = useCallback(
    (plotId: PlotId) => {
      const cfg = PLOT_CONFIG_MAP[plotId];
      const cur = stateRef.current;
      const plot = cur.plots[plotId];
      if (!cfg || !plot || plot.built) return;
      if (!isPlotBuyUnlocked(plotId, cur.plots)) return;
      if (cur.money < cfg.buildCost) return;

      const updated: GameState = {
        ...cur,
        money: cur.money - cfg.buildCost,
        plots: {
          ...cur.plots,
          [plotId]: {
            ...plot,
            built: true,
            water: 76,
            heat: 6,
            hardwareLevel: 1,
            coolingLevel: 0,
            tankLevel: 0,
          },
        },
        lastSavedAt: Date.now(),
      };
      stateRef.current = updated;
      setGameState(updated);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));

      retroAudio.playUpgradeFanfare();
      triggerWorldUpgradeFx(
        plotId,
        cfg.x + cfg.w / 2,
        cfg.y + cfg.h / 2,
        '#f59e0b',
        `SRV #${cfg.index} LISTO`
      );
    },
    [triggerWorldUpgradeFx]
  );

  const handleUpgradePlot = useCallback(
    (plotId: PlotId, kind: PlotUpgradeKind) => {
      const cfg = PLOT_CONFIG_MAP[plotId];
      const cur = stateRef.current;
      const plot = cur.plots[plotId];
      if (!cfg || !plot || !plot.built) return;

      let cost = 0;
      let nextPlot: PlotState = plot;
      let tag = '';
      let color = '#f59e0b';

      if (kind === 'hardware') {
        if (plot.hardwareLevel >= MAX_PLOT_HARDWARE) return;
        cost = getPlotHardwareCost(plot);
        if (cur.money < cost) return;
        const nl = plot.hardwareLevel + 1;
        nextPlot = { ...plot, hardwareLevel: nl };
        tag = `${cfg.shortLabel} HW NV.${nl}`;
        color = '#f59e0b';
      } else if (kind === 'cooling') {
        if (plot.coolingLevel >= MAX_PLOT_COOLING) return;
        cost = getPlotCoolingCost(plot);
        if (cur.money < cost) return;
        const nl = plot.coolingLevel + 1;
        nextPlot = { ...plot, coolingLevel: nl };
        tag = `${cfg.shortLabel} FRÍO NV.${nl}`;
        color = '#73eff7';
      } else {
        if (plot.tankLevel >= MAX_PLOT_TANK) return;
        cost = getPlotTankCost(plot);
        if (cur.money < cost) return;
        const nl = plot.tankLevel + 1;
        nextPlot = { ...plot, tankLevel: nl };
        tag = `${cfg.shortLabel} TANQUE NV.${nl}`;
        color = '#22d3ee';
      }

      const updated: GameState = {
        ...cur,
        money: cur.money - cost,
        plots: {
          ...cur.plots,
          [plotId]: nextPlot,
        },
        lastSavedAt: Date.now(),
      };
      stateRef.current = updated;
      setGameState(updated);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));

      retroAudio.playUpgradeFanfare();
      triggerWorldUpgradeFx(plotId, cfg.x + cfg.w / 2, cfg.y + cfg.h / 2, color, tag);
    },
    [triggerWorldUpgradeFx]
  );

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'escape') {
        if (showOptionsModal) {
          setShowOptionsModal(false);
          return;
        }
        if (showResetModal) {
          setShowResetModal(false);
          return;
        }
        if (inspectedPlotRef.current) {
          setInspectedPlotId(null);
        }
        return;
      }

      if (showResetModal || showOptionsModal) return;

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

      if (
        prevZoneRef.current === 'office' &&
        !inspectedPlotRef.current &&
        activeTabRef.current !== 'servers' &&
        ['1', '2', '3', '4'].includes(key)
      ) {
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
  }, [handleBuyUpgrade, showResetModal, showOptionsModal]);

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
      const speed = 94 * stats.avatarSpeedMult;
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

      // 2. Detect active station
      const detected = detectActiveStation(av.x, av.y, stats.zoneRadiusMult, cur.plots);
      const zone = detected.zone;
      const plotAtFeet = detected.plotId;
      if (zone !== prevZoneRef.current || plotAtFeet !== prevPlotRef.current) {
        if (zone === 'office' && prevZoneRef.current !== 'office') {
          setInspectedPlotId(null);
          setDrawerOpen(true);
        }
        prevZoneRef.current = zone;
        prevPlotRef.current = plotAtFeet;
        setActiveZone(zone);
        setActivePlotId(plotAtFeet);
      }

      // 3. Physical River-to-Server Water Hauling Loop
      let manualPumping = false;
      let extraLiters = 0;
      let nextCarried = Math.min(stats.carryCapacity, cur.carriedWater);
      let deliveryMoneyBonus = 0;
      let manualOpinionDelta = 0;
      let serverTokenMult = 1;
      const plotWaterDeliveries: Partial<Record<PlotId, number>> = {};
      const plotHeatCoolings: Partial<Record<PlotId, number>> = {};
      av.working = false;

      // 3A. At River: scoop into carriedWater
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
              `¡LLENO! → ${getPlotShortName(stats.mostUrgentPlotId)}`,
              '#a7f070'
            );
          }
        }
      } else {
        pumpPulseAccumRef.current = 0.2;
        fullNoticeAccumRef.current = 0.8;
      }

      // 3B. At a Built Data Center Plot: deliver carriedWater specifically to THIS plot
      if (zone === 'server' && plotAtFeet && cur.plots[plotAtFeet]?.built) {
        av.working = true;
        const targetPlot = cur.plots[plotAtFeet];
        const targetStats = stats.plotStats[plotAtFeet];
        if (nextCarried > 0.05) {
          const deliverInterval = k.space ? 0.16 : 0.26;
          deliverPulseAccumRef.current += dt;
          if (deliverPulseAccumRef.current >= deliverInterval) {
            deliverPulseAccumRef.current = 0;
            const stepChunk = Math.max(3, Math.ceil(stats.carryCapacity * 0.34 * stats.manualPowerMult));
            const delivered = Math.min(nextCarried, stepChunk);
            nextCarried -= delivered;
            if (nextCarried < 0.05) nextCarried = 0;

            const tankCap = targetStats.tankCapacityLiters;
            const waterPctGain = (delivered / tankCap) * 100;
            const heatCoolPct = (delivered / tankCap) * 76 * stats.manualPowerMult;
            const tokenBonus =
              delivered * (0.2 + targetPlot.hardwareLevel * 0.1) * stats.prestigeMultiplier;

            plotWaterDeliveries[plotAtFeet] = (plotWaterDeliveries[plotAtFeet] ?? 0) + waterPctGain;
            plotHeatCoolings[plotAtFeet] = (plotHeatCoolings[plotAtFeet] ?? 0) + heatCoolPct;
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
          const fanCool = (k.space ? 12 : 6) * stats.manualPowerMult * dt;
          plotHeatCoolings[plotAtFeet] = (plotHeatCoolings[plotAtFeet] ?? 0) + fanCool;
          serverTokenMult = k.space ? 1.5 : 1.25;
          serverFxAccumRef.current += dt;
          if (serverFxAccumRef.current >= 0.85) {
            serverFxAccumRef.current = 0;
            if (targetPlot.water <= 20) {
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

      // 4. Protesters targeting currently BUILT plots
      const builtPlotConfigs = SERVER_PLOTS.filter((cfg) => cur.plots[cfg.id]?.built);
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
      if (activeProtesters.length < desiredProtesters && builtPlotConfigs.length > 0) {
        protesterSpawnAccumRef.current += dt;
        if (protesterSpawnAccumRef.current >= 1.8) {
          protesterSpawnAccumRef.current = 0;
          const idx = popupIdRef.current++;
          protestersRef.current.push({
            id: idx,
            x: 662 + (Math.random() * 24 - 12),
            y: 470 + (Math.random() * 10 - 5),
            targetPlotIndex: idx % builtPlotConfigs.length,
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
      const plotAttackers: Partial<Record<PlotId, number>> = {};
      const disperseRadius = (k.space ? 30 : 22) * stats.zoneRadiusMult;

      for (let i = protestersRef.current.length - 1; i >= 0; i--) {
        const pr = protestersRef.current[i];
        if (pr.hitFlash > 0) pr.hitFlash = Math.max(0, pr.hitFlash - dt);

        if (cur.publicOpinion >= 12 && !pr.retreating) {
          pr.retreating = true;
          pr.attacking = false;
        }

        if (pr.retreating) {
          const rx = 662 - pr.x;
          const ry = 470 - pr.y;
          const rDist = Math.hypot(rx, ry);
          if (rDist <= 10) {
            protestersRef.current.splice(i, 1);
            continue;
          }
          pr.x += (rx / rDist) * 68 * dt;
          pr.y += (ry / rDist) * 68 * dt;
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

        const tgtCfg = builtPlotConfigs[pr.targetPlotIndex % builtPlotConfigs.length];
        if (!tgtCfg) continue;
        const slotOffsetX = ((pr.id % 3) - 1) * 12;
        const dx = tgtCfg.stationX + slotOffsetX - pr.x;
        const dy = tgtCfg.y + tgtCfg.h + 12 - pr.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 8) {
          pr.attacking = false;
          pr.x += (dx / dist) * 38 * dt;
          pr.y += (dy / dist) * 38 * dt;
        } else {
          pr.attacking = true;
          attackingNow++;
          plotAttackers[tgtCfg.id] = (plotAttackers[tgtCfg.id] ?? 0) + 1;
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

      // 5. Update all 10 Plots independently (with slow early heating & per-plot upgrades)
      const passiveLiters = stats.litersPerSec * dt;
      const totalLitersGained = passiveLiters + extraLiters;
      const attackPenaltyMult = Math.max(0.35, 1 - attackingNow * 0.14);
      const moneyGained =
        stats.effectiveMoneyPerSec * serverTokenMult * attackPenaltyMult * dt +
        deliveryMoneyBonus;

      const builtCount = Math.max(1, stats.builtPlotCount);
      const passivePerPlotPct =
        cur.upgrades.pipe > 0 ? ((stats.litersPerSec / builtCount) / 14) * dt : 0;

      const nextPlots = { ...cur.plots };
      let sumWater = 0;
      let maxHeat = 0;
      let activeCount = 0;

      for (const cfg of SERVER_PLOTS) {
        const oldPlot = cur.plots[cfg.id];
        if (!oldPlot.built) continue;
        activeCount++;
        const ps = stats.plotStats[cfg.id];
        const wGain = passivePerPlotPct + (plotWaterDeliveries[cfg.id] ?? 0);
        const hCool = plotHeatCoolings[cfg.id] ?? 0;
        const atkHeat = (plotAttackers[cfg.id] ?? 0) * 1.1;

        const nextWater = Math.max(
          0,
          Math.min(100, oldPlot.water + wGain - ps.drainPerSec * dt)
        );
        const nextHeatVal = Math.max(
          0,
          Math.min(100, oldPlot.heat + (ps.heatPerSec + atkHeat) * dt - hCool)
        );

        nextPlots[cfg.id] = {
          ...oldPlot,
          water: nextWater,
          heat: nextHeatVal,
        };
        sumWater += nextWater;
        if (nextHeatVal > maxHeat) maxHeat = nextHeatVal;
      }

      const nextTank = activeCount > 0 ? sumWater / activeCount : 0;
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
        plots: nextPlots,
        heat: nextHeat,
        publicOpinion: nextOpinion,
        overheated: nextOverheated,
      };
      stateRef.current = nextState;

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
        if (fx.followAvatar) {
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
      const curSet = settingsRef.current;
      const displayOpts: RenderDisplayOptions = {
        showMapLabels: curSet.showMapLabels,
        showMapHints: curSet.showMapHints,
      };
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
            inspectedPlotRef.current,
            insets,
            displayOpts
          );
        }
      }

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.066) {
        uiSyncAccum = 0;
        const firstAttacked =
          (Object.keys(plotAttackers) as PlotId[]).find((pid) => (plotAttackers[pid] ?? 0) > 0) ??
          null;
        setGameState(nextState);
        setPrCooldown(prCooldownRef.current);
        setAttackingCount(attackingNow);
        setAttackedPlotId(firstAttacked);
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

    // 1. Check if clicking directly on any of the 10 Data Center Plots
    for (const cfg of SERVER_PLOTS) {
      if (
        worldX >= cfg.x - 3 &&
        worldX <= cfg.x + cfg.w + 3 &&
        worldY >= cfg.y - 6 &&
        worldY <= cfg.y + cfg.h + 3
      ) {
        const plot = stateRef.current.plots[cfg.id];
        setDrawerOpen(true);
        if (plot.built) {
          setInspectedPlotId(cfg.id);
        } else {
          setInspectedPlotId(null);
          setActiveTab('servers');
        }
        return;
      }
    }

    // 2. Otherwise walk to nearest station or clicked coordinate
    let tx = Math.max(20, Math.min(WORLD_W - 20, worldX));
    let ty = Math.max(22, Math.min(WORLD_H - 20, worldY));

    for (const st of STATIONS) {
      if (st.plotId && !stateRef.current.plots[st.plotId]?.built) continue;
      if (Math.hypot(worldX - st.x, worldY - st.y) < 30) {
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

  const walkToPlotId = (plotId: PlotId) => {
    const cfg = PLOT_CONFIG_MAP[plotId];
    if (!cfg) return;
    avatarRef.current.targetX = cfg.stationX;
    avatarRef.current.targetY = cfg.stationY;
  };

  const walkToCoords = (tx: number, ty: number) => {
    avatarRef.current.targetX = tx;
    avatarRef.current.targetY = ty;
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
    setInspectedPlotId(null);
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
      retroAudio.setAudioConfig({
        muted: updated.muted,
        masterVolume: settingsRef.current.masterVolume,
        sfxVolume: settingsRef.current.sfxVolume,
        ambientVolume: settingsRef.current.ambientVolume,
      });
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleFullscreen = async () => {
    setFullscreenError(null);
    try {
      if (!document.fullscreenEnabled) {
        setFullscreenError('Pantalla completa no soportada o bloqueada en este entorno.');
        return;
      }
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setFullscreenError('El navegador o iframe bloqueó el modo pantalla completa.');
    }
  };

  const handleResetSettings = () => {
    const freshSettings = { ...DEFAULT_GAME_SETTINGS };
    settingsRef.current = freshSettings;
    setSettings(freshSettings);
    saveGameSettings(freshSettings);
    setGameState((prev) => {
      if (!prev.muted) return prev;
      const updated = { ...prev, muted: false };
      stateRef.current = updated;
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    setResizeNotice('Valores por defecto restaurados');
    window.setTimeout(() => setResizeNotice(null), 2400);
  };

  const handleConfirmReset = () => {
    const fresh = createInitialState();
    fresh.muted = stateRef.current.muted;
    stateRef.current = fresh;
    setGameState(fresh);
    setInspectedPlotId(null);
    upgradeEffectsRef.current = [];
    protestersRef.current = [];
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
    setShowResetModal(false);
    setSaveNotice('Partida reiniciada desde cero');
    window.setTimeout(() => setSaveNotice(null), 3000);
  };

  const cycleInspectedPlot = (dir: -1 | 1) => {
    const builtIds = PLOT_IDS.filter((pid) => gameState.plots[pid].built);
    if (builtIds.length === 0) return;
    if (!inspectedPlotId) {
      setInspectedPlotId(builtIds[0]);
      return;
    }
    const idx = builtIds.indexOf(inspectedPlotId);
    const nextIdx = (idx + dir + builtIds.length) % builtIds.length;
    setInspectedPlotId(builtIds[nextIdx]);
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
  const manualToolShort = hLvl === 1 ? 'Manos' : hLvl <= 3 ? 'Cubetas' : 'Carretilla';
  const carryPct = Math.min(100, (gameState.carriedWater / Math.max(1, stats.carryCapacity)) * 100);
  const urgentPlotId = stats.mostUrgentPlotId;
  const urgentPlot = gameState.plots[urgentPlotId];
  const urgentPlotLabel = getPlotShortName(urgentPlotId);
  const hasFastNav = (gameState.upgrades.fastnav ?? 0) >= 1;

  // Identify which built server has problems for the minimal bottom-left alert
  let problemServerCount = 0;
  for (const cfg of SERVER_PLOTS) {
    const p = gameState.plots[cfg.id];
    if (!p.built) continue;
    if (p.water <= 45 || p.heat >= 55 || cfg.id === attackedPlotId) {
      problemServerCount++;
    }
  }

  let serverAlertText = 'Sin problemas en servidores';
  let serverAlertColor = '#cbd5e1';
  if (attackedPlotId && gameState.plots[attackedPlotId]?.built) {
    const ap = gameState.plots[attackedPlotId];
    serverAlertText = `⚠ Alerta ${getPlotShortName(attackedPlotId)}: ¡bajo ataque! (${Math.round(ap.water)}% H2O · ${Math.round(ap.heat)}°)`;
    serverAlertColor = '#f87171';
  } else if (urgentPlot.water <= 0.5) {
    serverAlertText = `⚠ Alerta ${urgentPlotLabel}: ¡SIN AGUA! (0% H2O · ${Math.round(urgentPlot.heat)}°)`;
    serverAlertColor = '#f87171';
  } else if (urgentPlot.heat >= 75) {
    serverAlertText = `⚠ Alerta ${urgentPlotLabel}: ¡SOBRECALENTADO! (${Math.round(urgentPlot.heat)}° · ${Math.round(urgentPlot.water)}% H2O)`;
    serverAlertColor = '#f87171';
  } else if (urgentPlot.water <= 35) {
    serverAlertText = `⚠ Alerta ${urgentPlotLabel}: agua baja (${Math.round(urgentPlot.water)}% H2O · ${Math.round(urgentPlot.heat)}°)`;
    serverAlertColor = '#fcd34d';
  } else if (urgentPlot.heat >= 55 || urgentPlot.water <= 45) {
    serverAlertText = `⚠ Atención ${urgentPlotLabel}: ${Math.round(urgentPlot.water)}% H2O · ${Math.round(urgentPlot.heat)}°`;
    serverAlertColor = '#fde68a';
  }
  if (problemServerCount > 1 && serverAlertColor !== '#cbd5e1') {
    serverAlertText += ` (+${problemServerCount - 1} más)`;
  }

  const currentTabDef = UPGRADE_TABS.find((t) => t.id === activeTab) ?? UPGRADE_TABS[0];
  const currentTabNodes = UPGRADES.filter((u) => u.tab === activeTab);

  const buildablePlotCount = SERVER_PLOTS.filter(
    (cfg) =>
      !gameState.plots[cfg.id].built &&
      isPlotBuyUnlocked(cfg.id, gameState.plots) &&
      gameState.money >= cfg.buildCost
  ).length;

  const totalBuyableCount =
    UPGRADES.filter((u) => {
      const lvl = gameState.upgrades[u.id];
      return (
        lvl < u.maxLevel &&
        isUpgradeUnlocked(u, gameState.upgrades) &&
        gameState.money >= getUpgradeCost(u, lvl)
      );
    }).length + buildablePlotCount;

  const inspectedCfg = inspectedPlotId ? PLOT_CONFIG_MAP[inspectedPlotId] : null;
  const inspectedPlot = inspectedPlotId ? gameState.plots[inspectedPlotId] : null;
  const inspectedStats = inspectedPlotId ? stats.plotStats[inspectedPlotId] : null;

  const hasAlert =
    gameState.overheated ||
    gameState.tankWater <= 0.5 ||
    stats.envPenaltyPct > 2 ||
    attackingCount > 0 ||
    opinionRounded < 0;

  const recommendedDevice = useMemo(
    () => detectRecommendedResolution(),
    [canvasDiag.cssW, canvasDiag.cssH, canvasDiag.dpr]
  );

  const hudAlphaNum =
    settings.hudStyle === 'high_contrast'
      ? Math.max(0.9, settings.hudOpacity / 100)
      : settings.hudOpacity / 100;
  const hudCssVars = {
    '--hud-alpha': hudAlphaNum.toFixed(2),
    '--hud-panel-alpha': Math.min(0.98, hudAlphaNum + 0.06).toFixed(2),
    '--hud-blur': `${settings.hudBlur}px`,
    '--hud-border-color':
      settings.hudStyle === 'high_contrast'
        ? 'rgba(115, 239, 247, 0.68)'
        : 'rgba(34, 211, 238, 0.26)',
  } as CSSProperties;

  const isCompactHud = settings.hudStyle === 'compact';

  return (
    <div
      style={hudCssVars}
      className={`relative w-screen h-screen overflow-hidden bg-[#0d1117] text-[#e6edf3] select-none hud-style-${settings.hudStyle}`}
    >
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
          className={`pointer-events-auto fixed top-3 left-3 right-3 z-30 hud-glass ${
            isCompactHud ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
          }`}
        >
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-2">
            {/* Top-Left: Discrete Options Button + Brand Title & Version */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFullscreenError(null);
                  setShowOptionsModal(true);
                }}
                title="Abrir Opciones (Audio, Pantalla, HUD)"
                aria-label="Opciones"
                className="pixel-btn bg-[#162332] text-[#73eff7] px-2 py-1 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 shrink-0" />
                <span>Opciones</span>
              </button>

              <div className="flex items-baseline gap-2 shrink-0">
                <span className="font-pixel-title text-xs sm:text-sm text-[#22d3ee] tracking-tight whitespace-nowrap">
                  H2O.AI
                </span>
                <span className="text-base sm:text-lg text-[#9fb0c7] whitespace-nowrap tabular-nums">
                  {iaVersionLabel}
                  <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                  <span className="text-[#34d399]">x{stats.prestigeMultiplier}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#475569]">·</span>
                  <span className="text-[#fcd34d]">{stats.builtPlotCount}/10</span>
                </span>
              </div>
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
                  <span>Calor Máx</span>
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

        {/* Floating Alerts, Save Notice & NPC Dialogue */}
        {(hasAlert || nearbyNpc || saveNotice) && (
          <div
            className={`pointer-events-none fixed top-[150px] sm:top-[126px] lg:top-[80px] left-3 z-20 flex flex-col gap-2 max-w-[640px] ${
              drawerOpen ? 'right-3 lg:right-[426px]' : 'right-3 lg:right-[68px]'
            }`}
          >
            {saveNotice && (
              <div className="pointer-events-auto hud-glass border-[#34d399]/60 bg-[#0d241c]/88 px-3 py-1.5 text-base text-[#a7f070]">
                {saveNotice}
              </div>
            )}

            {hasAlert && (
              <div className="pointer-events-auto hud-glass border-[#ef4444]/60 bg-[#281118]/85 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-base">
                <div className="flex items-center gap-2 text-[#fca5a5] min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#ef4444]" />
                  <span className="leading-tight">
                    {attackingCount > 0
                      ? `¡${attackingCount} manifestantes atacan las parcelas (-${Math.round((1 - attackPenaltyMult) * 100)}% $ y +calor)! Acércate para dispersarlos o lanza PR.`
                      : gameState.tankWater <= 0.5
                      ? 'Sin agua en las parcelas activas: dejaron de generar $.'
                      : gameState.overheated
                      ? 'Alerta térmica al 100%: producción reducida hasta bajar de 80%.'
                      : opinionRounded < 0
                      ? 'Opinión pública negativa: vecinos marchando desde Villa Cuenca.'
                      : `Multa ambiental por sequía: -${Math.round(stats.envPenaltyPct)}% en $.`}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {(opinionRounded < 0 || attackingCount > 0) && (
                    <button
                      type="button"
                      onClick={handlePrCampaign}
                      disabled={prCooldown > 0 || gameState.money < stats.prCampaignCost}
                      className="pixel-btn bg-[#7c2d12] hover:bg-[#9a3412] text-[#fde68a] px-2 py-0.5 text-sm whitespace-nowrap cursor-pointer"
                    >
                      {prCooldown > 0
                        ? `PR ${prCooldown.toFixed(1)}s`
                        : `PR +${stats.prCampaignBoost} ($${formatNum(stats.prCampaignCost)})`}
                    </button>
                  )}
                  <span className="text-sm text-[#fcd34d] tabular-nums whitespace-nowrap">
                    Prom. H2O: {Math.round(gameState.tankWater)}%
                  </span>
                </div>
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
            title={drawerOpen ? 'Colapsar panel lateral' : 'Expandir tienda e inspector'}
            className={`pointer-events-auto absolute -left-11 top-2 w-10 py-2.5 hud-glass flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              inspectedPlot
                ? 'border-[#73eff7] text-[#73eff7]'
                : activeZone === 'office'
                ? 'border-[#34d399] text-[#a7f070]'
                : 'text-[#73eff7] hover:border-[#73eff7]'
            }`}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'Ocultar panel lateral' : 'Mostrar panel lateral'}
          >
            {drawerOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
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

            {/* Contextual Server Inspector OR Global Upgrade Tree */}
            {inspectedCfg && inspectedPlot && inspectedPlot.built && inspectedStats ? (
              <div className="flex-1 min-h-0 flex flex-col gap-2.5 border border-[#73eff7]/65 bg-[#0b1522]/90 p-3">
                {/* Inspector Header */}
                <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[#243346] pb-2">
                  <button
                    type="button"
                    onClick={() => setInspectedPlotId(null)}
                    className="pixel-btn bg-[#1e293b] text-[#cbd5e1] px-2 py-1 text-sm flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Tienda</span>
                  </button>

                  <div className="min-w-0 text-center">
                    <div className="font-pixel-title text-[10px] text-[#73eff7] truncate">
                      {inspectedCfg.name}
                    </div>
                    <div className="text-xs text-[#fcd34d] leading-none mt-1">
                      {getPlotStageLabel(inspectedPlot)} · Nv.{inspectedStats.overallLevel}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleInspectedPlot(-1)}
                      title="Servidor anterior"
                      className="pixel-btn bg-[#1e293b] px-1.5 py-1 text-sm cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleInspectedPlot(1)}
                      title="Siguiente servidor"
                      className="pixel-btn bg-[#1e293b] px-1.5 py-1 text-sm cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Live Server Status Strip */}
                <div className="shrink-0 grid grid-cols-3 gap-1.5 bg-[#080d14]/85 border border-[#243244] p-2">
                  <div>
                    <div className="text-xs text-[#9fb0c7] leading-none">Generación</div>
                    <div className="font-pixel-title text-[10px] text-[#34d399] mt-1 tabular-nums">
                      +${inspectedStats.moneyPerSec.toFixed(2)}/s
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9fb0c7] leading-none">
                      Agua ({inspectedStats.tankCapacityLiters}L)
                    </div>
                    <div className="font-pixel-title text-[10px] text-[#73eff7] mt-1 tabular-nums">
                      {Math.round(inspectedPlot.water)}%
                    </div>
                    <div className="w-full h-1.5 bg-[#05080d] mt-1 overflow-hidden">
                      <div
                        className="h-full bg-[#22d3ee]"
                        style={{ width: `${Math.round(inspectedPlot.water)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9fb0c7] leading-none">
                      Calor ({inspectedStats.heatPerSec >= 0 ? '+' : ''}
                      {inspectedStats.heatPerSec.toFixed(2)}%/s)
                    </div>
                    <div
                      className={`font-pixel-title text-[10px] mt-1 tabular-nums ${
                        inspectedPlot.heat >= 80
                          ? 'text-[#ef4444]'
                          : inspectedPlot.heat >= 50
                          ? 'text-[#f59e0b]'
                          : 'text-[#a7f070]'
                      }`}
                    >
                      {Math.round(inspectedPlot.heat)}%
                    </div>
                    <div className="w-full h-1.5 bg-[#05080d] mt-1 overflow-hidden">
                      <div
                        className={`h-full ${
                          inspectedPlot.heat >= 80
                            ? 'bg-[#ef4444]'
                            : inspectedPlot.heat >= 50
                            ? 'bg-[#f59e0b]'
                            : 'bg-[#a7f070]'
                        }`}
                        style={{ width: `${Math.round(inspectedPlot.heat)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Travel / Deliver shortcut for this server */}
                <div className="shrink-0 flex items-center justify-between gap-2">
                  <span className="text-sm text-[#9fb0c7]">
                    Estado: <strong className="text-[#fcd34d]">{inspectedStats.reason}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => walkToPlotId(inspectedCfg.id)}
                    className="pixel-btn bg-[#0e7490] px-2.5 py-1 text-sm cursor-pointer"
                  >
                    {gameState.carriedWater > 0.05
                      ? `Entregar en ${inspectedCfg.shortLabel} →`
                      : `Ir a ${inspectedCfg.shortLabel} →`}
                  </button>
                </div>

                {/* Per-Server Individual Upgrades List */}
                <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pr-1 flex flex-col gap-2">
                  {(() => {
                    const hwMax = inspectedPlot.hardwareLevel >= MAX_PLOT_HARDWARE;
                    const hwCost = getPlotHardwareCost(inspectedPlot);
                    const hwAff = !hwMax && gameState.money >= hwCost;

                    const coolMax = inspectedPlot.coolingLevel >= MAX_PLOT_COOLING;
                    const coolCost = getPlotCoolingCost(inspectedPlot);
                    const coolAff = !coolMax && gameState.money >= coolCost;

                    const tankMax = inspectedPlot.tankLevel >= MAX_PLOT_TANK;
                    const tankCost = getPlotTankCost(inspectedPlot);
                    const tankAff = !tankMax && gameState.money >= tankCost;

                    const items = [
                      {
                        kind: 'hardware' as const,
                        icon: <Cpu className="w-4 h-4 text-[#f59e0b] shrink-0" />,
                        title: 'Clúster / Hardware IA',
                        level: inspectedPlot.hardwareLevel,
                        max: MAX_PLOT_HARDWARE,
                        effect: 'Aumenta $/s de este servidor y añade racks',
                        desc: 'Sube el rendimiento individual y hace crecer físicamente esta parcela.',
                        cost: hwCost,
                        maxed: hwMax,
                        affordable: hwAff,
                        accent: '#f59e0b',
                      },
                      {
                        kind: 'cooling' as const,
                        icon: <Fan className="w-4 h-4 text-[#73eff7] shrink-0" />,
                        title: 'Aislamiento y Ventilación',
                        level: inspectedPlot.coolingLevel,
                        max: MAX_PLOT_COOLING,
                        effect: '-16% calor generado + disipación activa / nv',
                        desc: 'Añade extractores en el techo para que este servidor se caliente aún más lento.',
                        cost: coolCost,
                        maxed: coolMax,
                        affordable: coolAff,
                        accent: '#73eff7',
                      },
                      {
                        kind: 'tank' as const,
                        icon: <Droplets className="w-4 h-4 text-[#22d3ee] shrink-0" />,
                        title: 'Depósito Hídrico Local',
                        level: inspectedPlot.tankLevel,
                        max: MAX_PLOT_TANK,
                        effect: '+10 L capacidad tanque y -8% vaciado / nv',
                        desc: 'Instala un tanque azul lateral que retiene más agua en esta parcela.',
                        cost: tankCost,
                        maxed: tankMax,
                        affordable: tankAff,
                        accent: '#22d3ee',
                      },
                    ];

                    return items.map((item) => (
                      <div
                        key={item.kind}
                        className={`border p-2.5 flex items-center justify-between gap-2.5 ${
                          item.maxed
                            ? 'border-[#38b764] bg-[#0f211a]/90'
                            : item.affordable
                            ? 'bg-[#121e2b]/90'
                            : 'border-[#253244] bg-[#0d141d]/85'
                        }`}
                        style={!item.maxed && item.affordable ? { borderColor: item.accent } : undefined}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.icon}
                            <span className="font-pixel-title text-[10px] text-[#f4f4f4] leading-snug">
                              {item.title}
                            </span>
                            <span
                              className="text-sm tabular-nums whitespace-nowrap"
                              style={{ color: item.maxed ? '#a7f070' : '#fcd34d' }}
                            >
                              Nv.{item.level}/{item.max}
                            </span>
                          </div>
                          <div className="text-base leading-tight mt-0.5" style={{ color: item.accent }}>
                            {item.effect}
                          </div>
                          <p className="text-sm text-[#9fb0c7] leading-tight mt-0.5">{item.desc}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleUpgradePlot(inspectedCfg.id, item.kind)}
                          disabled={!item.affordable}
                          className={`pixel-btn px-2.5 py-1.5 shrink-0 text-base tabular-nums whitespace-nowrap cursor-pointer min-w-[74px] ${
                            item.maxed
                              ? 'bg-[#1f4d3a] text-[#a7f070]'
                              : item.affordable
                              ? 'bg-[#15803d] text-white'
                              : 'bg-[#1e293b] text-[#94a3b8]'
                          }`}
                        >
                          {item.maxed ? 'MÁX' : `$${formatNum(item.cost)}`}
                        </button>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            ) : (
              /* Global Upgrade Tree Card */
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
                      {activeZone === 'office' ? 'Tienda Abierta' : 'Tienda · Árbol Global'}
                    </h2>
                  </div>
                  <span className="text-sm text-[#9fb0c7] tabular-nums whitespace-nowrap shrink-0">
                    {stats.builtPlotCount}/10 Parcelas · {stats.avgNetHeatPerSec >= 0 ? '+' : ''}
                    {stats.avgNetHeatPerSec.toFixed(2)}%/s
                  </span>
                </div>

                {/* 4-column uniform tabs */}
                <div
                  className="shrink-0 grid gap-1 p-1 bg-[#080c12]/90 border border-[#263547]"
                  style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}
                >
                  {UPGRADE_TABS.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    const buyableCount =
                      tab.id === 'servers'
                        ? buildablePlotCount
                        : UPGRADES.filter((u) => {
                            if (u.tab !== tab.id) return false;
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

                {/* Tab Content: Either 10 Individual Plots OR Global Upgrade Nodes */}
                <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pr-1 flex flex-col gap-2">
                  {activeTab === 'servers' ? (
                    SERVER_PLOTS.map((cfg) => {
                      const plot = gameState.plots[cfg.id];
                      const pStats = stats.plotStats[cfg.id];
                      const unlocked = isPlotBuyUnlocked(cfg.id, gameState.plots);
                      const affordable = !plot.built && unlocked && gameState.money >= cfg.buildCost;

                      return (
                        <div
                          key={cfg.id}
                          className={`border p-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                            plot.built
                              ? 'border-[#38b764]/80 bg-[#0f211a]/85'
                              : !unlocked
                              ? 'border-[#1f2937] bg-[#090e14]/85 opacity-75'
                              : affordable
                              ? 'border-[#f59e0b] bg-[#1a1812]/90'
                              : 'border-[#253244] bg-[#0d141d]/85'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Server
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  plot.built ? 'text-[#a7f070]' : unlocked ? 'text-[#f59e0b]' : 'text-[#64748b]'
                                }`}
                              />
                              <span className="font-pixel-title text-[10px] text-[#f4f4f4] leading-snug">
                                Comprar {cfg.name}
                              </span>
                              {plot.built && (
                                <span className="text-xs text-[#a7f070] bg-[#090f17]/80 border border-[#243244] px-1.5 py-0.5 leading-none whitespace-nowrap">
                                  Nv.{pStats.overallLevel}
                                </span>
                              )}
                            </div>

                            {plot.built ? (
                              <div className="text-sm text-[#cbd5e1] mt-1 leading-tight tabular-nums">
                                +${pStats.moneyPerSec.toFixed(2)}/s · H2O {Math.round(plot.water)}% ·{' '}
                                {Math.round(plot.heat)}° ({pStats.reason})
                              </div>
                            ) : (
                              <p className="text-sm text-[#9fb0c7] leading-tight mt-0.5">
                                {unlocked
                                  ? 'Parcela libre en el campus. Constrúyela y haz clic en el edificio para mejorarlo.'
                                  : `Requiere construir Servidor #${cfg.index - 1} primero.`}
                              </p>
                            )}
                          </div>

                          {plot.built ? (
                            <button
                              type="button"
                              onClick={() => setInspectedPlotId(cfg.id)}
                              className="pixel-btn bg-[#0e7490] hover:bg-[#0891b2] text-white px-2.5 py-1.5 shrink-0 text-sm whitespace-nowrap cursor-pointer"
                            >
                              Inspeccionar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleBuildPlot(cfg.id)}
                              disabled={!affordable}
                              className={`pixel-btn px-2.5 py-1.5 shrink-0 text-base tabular-nums whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer min-w-[76px] ${
                                !unlocked
                                  ? 'bg-[#161d26] text-[#64748b]'
                                  : affordable
                                  ? 'bg-[#b45309] text-white'
                                  : 'bg-[#1e293b] text-[#94a3b8]'
                              }`}
                            >
                              {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                              <span>{!unlocked ? 'BLOQ' : `$${formatNum(cfg.buildCost)}`}</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <>
                      {activeTab === 'greenwashing' && (
                        <div className="border border-[#f59e0b]/40 bg-[#1c1410]/85 p-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-pixel-title text-[9px] text-[#fcd34d]">
                              Campaña PR Instantánea
                            </div>
                            <div className="text-xs text-[#cbd5e1] tabular-nums">
                              +{stats.prCampaignBoost} Opinión Pública
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handlePrCampaign}
                            disabled={prCooldown > 0 || gameState.money < stats.prCampaignCost}
                            className="pixel-btn bg-[#7c2d12] hover:bg-[#9a3412] text-[#fde68a] px-2.5 py-1 text-sm tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
                          >
                            <Megaphone className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {prCooldown > 0 ? `${prCooldown.toFixed(1)}s` : `$${formatNum(stats.prCampaignCost)}`}
                            </span>
                          </button>
                        </div>
                      )}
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
                                className="w-1 h-2"
                                style={{ backgroundColor: unlocked ? currentTabDef.accentColor : '#2d3a4b' }}
                              />
                              <div
                                className="w-2.5 h-1"
                                style={{ backgroundColor: unlocked ? currentTabDef.accentColor : '#2d3a4b' }}
                              />
                              <div
                                className="w-1 h-1.5"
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
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* 3. MINIMAL BOTTOM-LEFT HUD (Text only, no background) + Late-Game Fast Nav */}
        <div
          ref={bottomDockRef}
          className="pointer-events-none fixed bottom-3 left-3 z-20 flex flex-col items-start gap-1 max-w-[calc(100vw-24px)] lg:max-w-[560px]"
        >
          {hasFastNav && (
            <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap mb-1">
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
                onClick={() => walkToPlotId(urgentPlotId)}
                className={`pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                  activePlotId === urgentPlotId ? 'bg-[#b45309]' : 'bg-[#7c2d12]'
                }`}
              >
                Urgente ({urgentPlotLabel})
              </button>
              {activePlotId && gameState.plots[activePlotId]?.built && (
                <button
                  type="button"
                  onClick={() => {
                    setInspectedPlotId(activePlotId);
                    setDrawerOpen(true);
                  }}
                  className="pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer bg-[#0e7490]"
                >
                  Mejoras {getPlotShortName(activePlotId)}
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
                onClick={() => walkToCoords(662, 470)}
                className="pixel-btn px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap cursor-pointer bg-[#4d2b32]"
              >
                Poblado
              </button>
            </div>
          )}

          <div
            className="font-pixel-title text-[10px] sm:text-[11px] leading-snug tabular-nums"
            style={{
              color: carryPct >= 99 ? '#a7f070' : '#73eff7',
              textShadow: '0 2px 0 #05080d, 0 0 6px rgba(0, 0, 0, 0.95)',
            }}
          >
            Carga ({manualToolShort}): {Math.round(gameState.carriedWater)} / {stats.carryCapacity} L
          </div>

          <div
            className="text-base sm:text-lg leading-tight font-medium tabular-nums"
            style={{
              color: serverAlertColor,
              textShadow: '0 2px 0 #05080d, 0 0 6px rgba(0, 0, 0, 0.95)',
            }}
          >
            {serverAlertText}
          </div>
        </div>
      </div>

      {/* Options Modal */}
      {showOptionsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="options-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowOptionsModal(false);
          }}
        >
          <div className="hud-glass max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#243346] bg-[#0a1019]/90">
              <div className="flex items-center gap-2 min-w-0">
                <Settings className="w-4 h-4 text-[#73eff7] shrink-0" />
                <h3
                  id="options-dialog-title"
                  className="font-pixel-title text-xs sm:text-sm text-[#73eff7] truncate"
                >
                  Opciones del Sistema
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOptionsModal(false)}
                title="Cerrar (Esc)"
                aria-label="Cerrar opciones"
                className="pixel-btn bg-[#1f2937] text-[#e6edf3] px-2.5 py-1 text-base flex items-center gap-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Esc</span>
              </button>
            </div>

            {/* Section Tabs */}
            <div className="shrink-0 grid grid-cols-3 gap-1.5 p-2 bg-[#080c12]/90 border-b border-[#243346]">
              <button
                type="button"
                onClick={() => setOptionsTab('audio')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'audio'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setOptionsTab('display')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'display'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Monitor className="w-4 h-4 shrink-0" />
                <span>Pantalla y Resize</span>
              </button>
              <button
                type="button"
                onClick={() => setOptionsTab('hud')}
                className={`px-3 py-1.5 text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  optionsTab === 'hud'
                    ? 'bg-[#162332] text-[#73eff7] border-[#22d3ee]'
                    : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
                }`}
              >
                <Sliders className="w-4 h-4 shrink-0" />
                <span>HUD y Mapa</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-4 flex flex-col gap-4">
              {optionsTab === 'audio' && (
                <>
                  {/* Global Mute Switch */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-pixel-title text-[10px] text-[#f4f4f4]">
                        Audio General (Motor 8-bit)
                      </div>
                      <p className="text-base text-[#9fb0c7] mt-0.5 leading-tight">
                        Activa o silencia al instante todos los efectos y el ambiente sintetizado.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={`pixel-btn px-3 py-1.5 text-base flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        gameState.muted ? 'bg-[#7f1d1d] text-[#fecaca]' : 'bg-[#15803d] text-white'
                      }`}
                    >
                      {gameState.muted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                      <span>{gameState.muted ? 'OFF (Silenciado)' : 'ON (Activo)'}</span>
                    </button>
                  </div>

                  {/* Sliders */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3.5">
                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-master-vol" className="text-[#e6edf3]">
                          Volumen Maestro
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#73eff7] tabular-nums">
                          {settings.masterVolume}%
                        </span>
                      </div>
                      <input
                        id="opt-master-vol"
                        type="range"
                        min={0}
                        max={100}
                        value={settings.masterVolume}
                        onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-sfx-vol" className="text-[#e6edf3]">
                          Efectos / SFX (acarreo, compras, alertas)
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#34d399] tabular-nums">
                          {settings.sfxVolume}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <input
                          id="opt-sfx-vol"
                          type="range"
                          min={0}
                          max={100}
                          value={settings.sfxVolume}
                          onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
                          className="pixel-range flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            retroAudio.unlockOnGesture();
                            retroAudio.playTestBeep();
                          }}
                          className="pixel-btn bg-[#1e293b] text-[#73eff7] px-2.5 py-1 text-sm whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Probar SFX
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-amb-vol" className="text-[#e6edf3]">
                          Ambiente / Música Sintetizada
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#fcd34d] tabular-nums">
                          {settings.ambientVolume}%
                        </span>
                      </div>
                      <input
                        id="opt-amb-vol"
                        type="range"
                        min={0}
                        max={100}
                        value={settings.ambientVolume}
                        onChange={(e) => updateSettings({ ambientVolume: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                      <p className="text-sm text-[#9fb0c7] mt-1 leading-tight">
                        Pulso ambiental suave de baja frecuencia para el cuarto de servidores y el río.
                      </p>
                    </div>
                  </div>
                </>
              )}

              {optionsTab === 'display' && (
                <>
                  {/* Auto-Detected Device Recommendation */}
                  <div className="border border-[#22d3ee]/55 bg-[#0d1f2d]/85 p-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="font-pixel-title text-[10px] text-[#73eff7]">
                          Recomendada para este dispositivo
                        </div>
                        <p className="text-base text-[#cbd5e1] mt-1 leading-tight">
                          Detectado: <strong className="text-white">{recommendedDevice.deviceLabel}</strong> ·
                          Ventana {recommendedDevice.viewportW}×{recommendedDevice.viewportH} · DPR {recommendedDevice.dpr}x
                        </p>
                        <p className="text-sm text-[#34d399] mt-0.5 tabular-nums">
                          Sugerencia automática: {recommendedDevice.preset.label} ({recommendedDevice.preset.tag})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ resolutionPreset: 'recommended' })}
                        className={`pixel-btn px-3 py-1.5 text-sm whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.resolutionPreset === 'recommended'
                            ? 'bg-[#0891b2] text-white'
                            : 'bg-[#1e293b] text-[#73eff7]'
                        }`}
                      >
                        {settings.resolutionPreset === 'recommended' ? 'Activa (Auto)' : 'Usar Recomendada'}
                      </button>
                    </div>
                  </div>

                  {/* 6 Selectable Resolution Options */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-pixel-title text-[10px] text-[#f4f4f4]">
                        Resolución Interna del Canvas
                      </span>
                      <span className="text-sm text-[#9fb0c7] tabular-nums">
                        Buffer: {canvasDiag.backingW}×{canvasDiag.backingH} ({canvasDiag.scale}x)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {RESOLUTION_PRESETS.map((res) => {
                        const selected = settings.resolutionPreset === res.id;
                        const isRec = recommendedDevice.preset.id === res.id;
                        return (
                          <button
                            key={res.id}
                            type="button"
                            onClick={() => updateSettings({ resolutionPreset: res.id })}
                            className={`border p-2 text-left cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#22d3ee] bg-[#10293a] text-white'
                                : 'border-[#253244] bg-[#090f17] text-[#cbd5e1] hover:border-[#475569]'
                            }`}
                          >
                            <div className="font-pixel-title text-[10px] tabular-nums">
                              {res.label}
                            </div>
                            <div className="text-sm text-[#9fb0c7] mt-0.5 flex items-center justify-between gap-1">
                              <span>{res.tag}</span>
                              {isRec && <span className="text-[#34d399]">★ Rec.</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Resize / Scaling Mode & Actions */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3">
                    <div className="font-pixel-title text-[10px] text-[#f4f4f4]">
                      Ajuste de Ventana y Escalado
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'auto',
                            title: 'Ajustar a Ventana',
                            desc: 'Auto-resize fluido 100vw×100vh según DPR.',
                          },
                          {
                            id: 'pixel_crisp',
                            title: 'Nítido Pixel-Art',
                            desc: 'Escalado entero exacto sin suavizado.',
                          },
                          {
                            id: 'wide_view',
                            title: 'Vista Amplia',
                            desc: 'Aleja la cámara para ver más parcelas.',
                          },
                        ] as Array<{ id: ScaleMode; title: string; desc: string }>
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => updateSettings({ scaleMode: mode.id })}
                          className={`border p-2 text-left cursor-pointer ${
                            settings.scaleMode === mode.id
                              ? 'border-[#34d399] bg-[#0f241d] text-white'
                              : 'border-[#253244] bg-[#090f17] text-[#cbd5e1] hover:border-[#475569]'
                          }`}
                        >
                          <div className="font-pixel-title text-[9px]">{mode.title}</div>
                          <div className="text-sm text-[#9fb0c7] mt-1 leading-tight">
                            {mode.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleForceResize}
                        className="pixel-btn bg-[#0e7490] text-white px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" />
                        <span>Recalcular / Forzar Resize</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleFullscreen()}
                        className="pixel-btn bg-[#1e293b] text-[#73eff7] px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
                      >
                        {isFullscreen ? (
                          <Minimize2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <Maximize2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>{isFullscreen ? 'Salir de Pantalla Completa' : 'Pantalla Completa'}</span>
                      </button>
                    </div>

                    {resizeNotice && (
                      <div className="text-sm text-[#34d399]">{resizeNotice}</div>
                    )}
                    {fullscreenError && (
                      <div className="text-sm text-[#fca5a5]">{fullscreenError}</div>
                    )}
                  </div>
                </>
              )}

              {optionsTab === 'hud' && (
                <>
                  {/* HUD Opacity & Blur */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-3.5">
                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-hud-opacity" className="text-[#e6edf3]">
                          Opacidad / Transparencia del HUD
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#73eff7] tabular-nums">
                          {settings.hudOpacity}%
                        </span>
                      </div>
                      <input
                        id="opt-hud-opacity"
                        type="range"
                        min={45}
                        max={100}
                        value={settings.hudOpacity}
                        onChange={(e) => updateSettings({ hudOpacity: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-base mb-1">
                        <label htmlFor="opt-hud-blur" className="text-[#e6edf3]">
                          Desenfoque de Fondo (Backdrop Blur)
                        </label>
                        <span className="font-pixel-title text-[10px] text-[#22d3ee] tabular-nums">
                          {settings.hudBlur} px
                        </span>
                      </div>
                      <input
                        id="opt-hud-blur"
                        type="range"
                        min={0}
                        max={20}
                        value={settings.hudBlur}
                        onChange={(e) => updateSettings({ hudBlur: Number(e.target.value) })}
                        className="pixel-range w-full"
                      />
                    </div>

                    <div>
                      <div className="text-base text-[#e6edf3] mb-1.5">Estilo y Densidad del HUD</div>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'standard', label: 'Estándar' },
                            { id: 'compact', label: 'Compacto' },
                            { id: 'high_contrast', label: 'Alto Contraste' },
                          ] as Array<{ id: HudStyle; label: string }>
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => updateSettings({ hudStyle: st.id })}
                            className={`border px-2.5 py-1.5 text-base cursor-pointer ${
                              settings.hudStyle === st.id
                                ? 'border-[#22d3ee] bg-[#10293a] text-white'
                                : 'border-[#253244] bg-[#090f17] text-[#9fb0c7] hover:text-white'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Map Visibility Toggles */}
                  <div className="border border-[#243346] bg-[#0b131e]/85 p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <Eye className="w-4 h-4 text-[#73eff7] shrink-0 mt-1" />
                        <div>
                          <div className="text-base text-[#f4f4f4] leading-tight">
                            Etiquetas de parcelas y zonas en el mapa
                          </div>
                          <div className="text-sm text-[#9fb0c7] leading-tight">
                            Muestra carteles S1–S10, Río y Tienda flotando en el escenario.
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showMapLabels: !settings.showMapLabels })}
                        className={`pixel-btn px-3 py-1 text-sm shrink-0 cursor-pointer ${
                          settings.showMapLabels ? 'bg-[#15803d] text-white' : 'bg-[#1e293b] text-[#94a3b8]'
                        }`}
                      >
                        {settings.showMapLabels ? 'Visible' : 'Oculto'}
                      </button>
                    </div>

                    <div className="border-t border-[#1e293b] pt-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <Footprints className="w-4 h-4 text-[#fcd34d] shrink-0 mt-1" />
                        <div>
                          <div className="text-base text-[#f4f4f4] leading-tight">
                            Guías de urgencia, flechas y ayudas
                          </div>
                          <div className="text-sm text-[#9fb0c7] leading-tight">
                            Muestra balizas de entrega, flechas fuera de cámara y boletín inferior.
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showMapHints: !settings.showMapHints })}
                        className={`pixel-btn px-3 py-1 text-sm shrink-0 cursor-pointer ${
                          settings.showMapHints ? 'bg-[#15803d] text-white' : 'bg-[#1e293b] text-[#94a3b8]'
                        }`}
                      >
                        {settings.showMapHints ? 'Visible' : 'Oculto'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#243346] bg-[#0a1019]/90">
              <button
                type="button"
                onClick={handleResetSettings}
                className="pixel-btn bg-[#273244] text-[#fcd34d] px-3 py-1.5 text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Restaurar valores por defecto</span>
              </button>
              <button
                type="button"
                onClick={() => setShowOptionsModal(false)}
                className="pixel-btn bg-[#0e7490] text-white px-4 py-1.5 text-base cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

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
              Se borrarán todos los litros bombeados, parcelas, mejoras, dólares y glaciares colonizados guardados en este navegador.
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
