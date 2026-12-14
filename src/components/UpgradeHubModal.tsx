import {OperatorKit} from './OperatorKit';
import { corporateAction, corporateRemaining, cooldownLabel } from '../game/progressionBalance';
import { Offer } from './Onda';
import { translator, type Language } from '../game/i18n';
import { startFrameLoop } from '../game/frameClock';
import {FARE,limits} from '../game/entry';
import { visualPolish } from '../game/render/rasterSampling';
import { approvedPanelArt } from '../game/interfacePilot';
import { serverSpriteName } from '../game/render/ConceptArt';
import { useEffect, useRef } from 'react';
import {
  Droplets,
  Lock,
  Megaphone,
  Navigation,
  Rocket,
  Server,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { PORTRAIT_SIZE, renderDetailedPixelPortrait } from '../game/pixelPortraits';
import {
  DerivedStats,
  GameState,
  getHaulerSpecs,
  getPlotBlowerStageLabel,
  getPlotCoolingCost,
  getPlotHardwareCost,
  getPlotStageLabel,
  getPlotTankCost,
  getUpgradeCost,
  getUpgradeStageBadge,
  isPlotBuyUnlocked,
  getPlotNatureRemaining,
  getRemovedObstacleSet,
  isUpgradeUnlocked,
  MAX_PLOT_COOLING,
  MAX_PLOT_HARDWARE,
  MAX_PLOT_TANK,
  PLOT_CONFIG_MAP,
  PlotId,
  PlotUpgradeKind,
  PRESTIGE_LITERS_GOAL,
  UpgradeHubContext,
  UpgradeId,
  UPGRADES,
  WORLD_OBSTACLES,
} from '../game/types';

interface UpgradeHubModalProps {
  context: UpgradeHubContext;
  gameState: GameState;
  stats: DerivedStats;
  prCooldown: number;
  onChangeContext: (next: UpgradeHubContext) => void;
  onClose: () => void;
  onOnda: (action:import('../game/onda').Action)=>void;
  onBuyUpgrade: (id: UpgradeId) => void;
  language?: Language;
  onBuildPlot: (plotId: PlotId) => void;
  onUpgradePlot: (plotId: PlotId, kind: PlotUpgradeKind) => void;
  onPrCampaign: () => void;
  onPrestige: () => void;
  onWalkToPlot: (plotId: PlotId) => void;
  onWalkToStation: (stationId: 'pump' | 'office') => void;
}

function fmt(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return Math.floor(value).toLocaleString('es-ES');
}

interface OrbitalNodeCardProps {
  title: string;
  levelLabel: string;
  badgeText?: string | null;
  effectText: string;
  descText: string;
  costLabel: string;
  accentColor: string;
  unlocked: boolean;
  maxed: boolean;
  affordable: boolean;
  onAction: () => void;
  hotkey?: string;
  art?: string;
  artGrid?: [number, number, number?, number?];
}

function OrbitalNodeCard({
  title,
  levelLabel,
  badgeText,
  effectText,
  descText,
  costLabel,
  accentColor,
  unlocked,
  maxed,
  affordable,
  onAction,
  hotkey,
  art,
  artGrid,
}: OrbitalNodeCardProps) {
  return (
    <div
      data-status={maxed ? "max" : !unlocked ? "locked" : affordable ? "ready" : "funds"}
      className={`hub-card border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
        !unlocked
          ? 'border-[#1f2937] bg-[#090e15]/90 opacity-75'
          : maxed
          ? 'border-[#38b764] bg-[#0f211a]/92'
          : affordable
          ? 'bg-[#101c2a]/95'
          : 'border-[#253346] bg-[#0c141f]/90'
      }`}
      style={unlocked && !maxed && affordable ? { borderColor: accentColor } : undefined}
    >
      <div>
        {approvedPanelArt && art && (artGrid ? <div className="hub-art-tray"><div className="hub-atlas-cell" style={{
          ...(visualPolish ? {width: art === 'hauler-lv1' ? 100 : art?.startsWith('hero-tools-') ? 96 : 100,
          height: art === 'hauler-lv1' ? 75 : 80,
          imageRendering: 'auto' as const} : {}),
          backgroundImage: `url(${import.meta.env.BASE_URL}art/reboot/${art}.png)`,
          backgroundSize: `${artGrid[0] * 100}% ${artGrid[1] * 100}%`,
          backgroundPosition: `${(artGrid[2] ?? 0) * 100 / Math.max(1, artGrid[0] - 1)}% ${(artGrid[3] ?? 0) * 100 / Math.max(1, artGrid[1] - 1)}%`
        }} /></div> : <img className="hub-item-art" src={import.meta.env.BASE_URL + 'art/reboot/' + art + '.png'} alt="" />)}
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-pixel-title text-[10px] text-[#f4f4f4] leading-snug">
            {hotkey ? `[${hotkey}] ` : ''}
            {title}
          </span>
          <span
            className="text-sm tabular-nums whitespace-nowrap shrink-0"
            style={{ color: maxed ? '#a7f070' : '#fcd34d' }}
          >
            {levelLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#9fb0c7] mt-0.5 flex-wrap">
          {badgeText && (
            <>
              <span style={{ color: accentColor }}>{badgeText}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span style={{ color: unlocked ? accentColor : '#94a3b8' }}>{effectText}</span>
        </div>

        <p className="text-sm text-[#9fb0c7] leading-tight mt-1.5">{descText}</p>
      </div>

      <button
        type="button"
        onClick={onAction}
        disabled={!affordable}
        className={`pixel-btn w-full px-3 py-1.5 text-base tabular-nums whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
          maxed
            ? 'bg-[#1f4d3a] text-[#a7f070]'
            : !unlocked
            ? 'bg-[#161d26] text-[#64748b]'
            : affordable
            ? 'bg-[#15803d] text-white'
            : 'bg-[#1e293b] text-[#94a3b8]'
        }`}
      >
        {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
        <span>{costLabel}</span>
      </button>
    </div>
  );
}

export function UpgradeHubModal({
  context,
  gameState,
  stats,
  prCooldown,
  onChangeContext,
  onClose,
  onOnda, onBuyUpgrade,
  language='es',
  onBuildPlot,
  onUpgradePlot,
  onPrCampaign,
  onPrestige,
  onWalkToPlot,
  onWalkToStation,
}: UpgradeHubModalProps) {
  const portraitCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const latestRef = useRef({ context, gameState, stats });
  latestRef.current = { context, gameState, stats };

  useEffect(() => {
    if (context.mode === 'plot') return;
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = portraitCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const cur = latestRef.current;
          renderDetailedPixelPortrait(
            ctx,
            cur.context,
            cur.gameState,
            cur.stats,
            (now - start) / 1000
          );
        }
      }

    };

    return startFrameLoop(draw);
  }, [context.mode]);

  const t=translator(language);
  const course=gameState.course;
  const cap=course?limits(course.level):null;
  const maxHardware=cap?.hardware??MAX_PLOT_HARDWARE;
  const maxTank=cap?.tank??MAX_PLOT_TANK;
  const maxCooling=cap?.cooling??MAX_PLOT_COOLING;
  const effects:Partial<Record<UpgradeId,string>>={
    tears:'−0,01 calor/s por nivel',greenwash:'Reduce la multa y ayuda a la reputación',subsidy:'×1,09 ingresos por nivel',
    harvest:'Amplía la capacidad de reparto'
  };
  const renderGlobalNode = (id: UpgradeId, accent: string, hotkey?: string) => {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return null;
    const level = gameState.upgrades[id];
    const ceiling=Math.min(def.maxLevel,cap?.global[id]??def.maxLevel);
    if(!ceiling||course&&((id==='harvest'&&course.level===1)||(id==='scythe'&&!gameState.mission.step3PacoTour)))return null;
    const maxed = level >= ceiling;
    const unlocked = isUpgradeUnlocked(def, gameState.upgrades);
    const cost = getUpgradeCost(def, level);
    const waiting=corporateAction(id)?corporateRemaining(gameState,id):0;
    const affordable = unlocked && !maxed && !waiting && gameState.money >= cost;
    const parent = def.requires ? UPGRADES.find((u) => u.id === def.requires?.id) : undefined;

    return (
      <OrbitalNodeCard
        key={id}
        title={def.name}
        levelLabel={`Nv.${level}/${ceiling}`}
        badgeText={getUpgradeStageBadge(id, level)}
        effectText={course&&effects[id]||def.exactEffect}
        descText={
          waiting ? t('arrival.cooldown',{time:cooldownLabel(waiting)}) : unlocked
            ? course&&effects[id] ? (id==='harvest'?'Reparte el sobrante entre varios servidores.':'Mejora de la operación en Villa Cuenca.') : def.description
            : `Requiere: ${parent?.name ?? 'Anterior'} Nv.${def.requires?.level ?? 1}`
        }
        costLabel={maxed ? 'MÁX' : !unlocked ? 'BLOQ' : waiting?cooldownLabel(waiting): `$${fmt(cost)}`}
        accentColor={accent}
        unlocked={unlocked}
        maxed={maxed}
        affordable={affordable}
        onAction={() => onBuyUpgrade(id)}
        art={['boots','aura','gloves','fastnav'].includes(id)?'gear-'+id:['scythe','pickaxe','axe'].includes(id) ? 'hero-tools-front' : undefined}
        artGrid={['scythe','pickaxe','axe'].includes(id) ? [4, 3, 2, ['scythe','pickaxe','axe'].indexOf(id)] : undefined}
        hotkey={hotkey}
      />
    );
  };

  const activePlotCfg = context.mode === 'plot' ? PLOT_CONFIG_MAP[context.plotId] : null;
  const activePlot = context.mode === 'plot' ? gameState.plots[context.plotId] : null;
  const remainingNature = activePlotCfg ? getPlotNatureRemaining(activePlotCfg.id, gameState) : [];
  const clearingTasks = [
    ['tall_grass', 'Hierba', 'machete'],
    ['rock', 'Roca', 'pico'],
    ['tree', 'Árbol', 'hacha'],
  ].flatMap(([kind, label, tool]) => {
    const count = remainingNature.filter(o => o.kind === kind).length;
    return count ? [`${label} ×${count} · ${tool}`] : [];
  });
  const activePlotStats = context.mode === 'plot' ? stats.plotStats[context.plotId] : null;
  const activeHaulerSpecs = activePlot ? getHaulerSpecs(activePlot.tankLevel,!!course) : null;

  const prestigePct = course?100-gameState.riverWaterPct:Math.min(100, (gameState.liters / PRESTIGE_LITERS_GOAL) * 100);
  const canPrestige = course?course.dry&&gameState.money>=FARE&&!course.finished:gameState.liters >= PRESTIGE_LITERS_GOAL;

  if(cap&&activePlotCfg&&activePlotCfg.index>cap.lots)return (
    <div className="fixed inset-0 z-50 bg-black/70 grid place-items-center" onClick={onClose}>
      <button className="pixel-btn p-4 text-white bg-slate-900">Terreno reservado · Sigue las tareas del cuaderno · Cerrar</button>
    </div>
  );
  const headerTitle =
    context.mode === 'operator'
      ? 'Operador · Equipamiento Personal'
      : context.mode === 'plot' && activePlotCfg
      ? `${activePlotCfg.name} · ${activePlot ? getPlotStageLabel(activePlot) : ''}`
      : context.mode === 'extraction'
      ? 'Cuenca y Extracción Hídrica'
      : context.mode === 'utilities'
      ? 'Utilidades · Herramientas de Campo'
      : 'Tienda · Corporativo y Greenwashing';

  const removedSet = getRemovedObstacleSet(gameState);
  const remainingGrass = WORLD_OBSTACLES.filter(
    (o) => o.kind === 'tall_grass' && !removedSet.has(o.id)
  ).length;
  const remainingRocks = WORLD_OBSTACLES.filter(
    (o) => o.kind === 'rock' && !removedSet.has(o.id)
  ).length;
  const remainingTrees = WORLD_OBSTACLES.filter(
    (o) => o.kind === 'tree' && !removedSet.has(o.id)
  ).length;

  return (
    <div
      className={`fixed inset-0 z-40 bg-black/72 flex items-center justify-center p-2.5 sm:p-4 ${approvedPanelArt ? "panel-pilot" : ""}`}
      data-mode={context.mode}
      data-built={activePlot?.built ?? false}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-hub-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="upgrade-workbench modal-glass max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#243346] bg-[#090f18]/95">
          <div className="flex items-center gap-2.5 min-w-0">
            {context.mode === 'operator' ? (
              <User className="w-4 h-4 text-[#73eff7] shrink-0" />
            ) : context.mode === 'plot' ? (
              <Server className="w-4 h-4 text-[#f59e0b] shrink-0" />
            ) : context.mode === 'extraction' ? (
              <Droplets className="w-4 h-4 text-[#22d3ee] shrink-0" />
            ) : context.mode === 'utilities' ? (
              <Wrench className="w-4 h-4 text-[#a3e635] shrink-0" />
            ) : (
              <Megaphone className="w-4 h-4 text-[#34d399] shrink-0" />
            )}
            <h2
              id="upgrade-hub-title"
              className="font-pixel-title text-[11px] sm:text-xs text-[#e6edf3] truncate"
            >
              {headerTitle}
            </h2>
            <span className="text-base text-[#34d399] tabular-nums whitespace-nowrap">
              · ${fmt(gameState.money)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mejoras"
            className="pixel-btn bg-[#1f2937] text-[#e6edf3] px-2.5 py-1 text-base flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Esc</span>
          </button>
        </div>

        {/* Context Switcher Bar (sin sección de Parcelas: solo clicando cada parcela en el mapa) */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-3 py-2 bg-[#070b11]/95 border-b border-[#243346]">
          <button
            type="button"
            onClick={() => onChangeContext({ mode: 'operator' })}
            className={`px-2.5 py-1.5 text-sm sm:text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              context.mode === 'operator'
                ? 'bg-[#10293a] text-[#73eff7] border-[#22d3ee]'
                : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span>Operador</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeContext({ mode: 'extraction' })}
            className={`px-2.5 py-1.5 text-sm sm:text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              context.mode === 'extraction'
                ? 'bg-[#0f2636] text-[#22d3ee] border-[#22d3ee]'
                : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 shrink-0" />
            <span>Río y Extracción</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeContext({ mode: 'corporate' })}
            className={`px-2.5 py-1.5 text-sm sm:text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              context.mode === 'corporate'
                ? 'bg-[#0e261f] text-[#34d399] border-[#34d399]'
                : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
            <span>Corporativo y PR</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeContext({ mode: 'utilities' })}
            className={`px-2.5 py-1.5 text-sm sm:text-base border cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              context.mode === 'utilities'
                ? 'bg-[#1b2b12] text-[#a3e635] border-[#a3e635]'
                : 'bg-transparent text-[#9fb0c7] border-transparent hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>Utilidades</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-3 sm:p-5">
          {(
            /* ORBITAL / RADIAL PIXEL-ART SHOWCASE SURROUNDED BY UPGRADES */
            <div className="hub-layout grid grid-cols-1 md:grid-cols-[1fr_248px_1fr] gap-4 items-center">
              {/* LEFT SURROUNDING UPGRADES */}
              <div className="hub-left flex flex-col gap-3 order-2 md:order-1">
                {context.mode === 'operator' && (
                  <>
                    {renderGlobalNode('boots', '#73eff7', '1')}
                    {renderGlobalNode('aura', '#73eff7', '2')}
                  </>
                )}

                {context.mode === 'extraction' && (
                  <>
                    {renderGlobalNode('harvest', '#22d3ee', '1')}
                    {renderGlobalNode('pipe', '#22d3ee', '2')}
                  </>
                )}

                {context.mode === 'corporate' && (
                  <>
                    {renderGlobalNode('tears', '#34d399', '1')}
                    {renderGlobalNode('greenwash', '#34d399', '2')}
                  </>
                )}

                {context.mode === 'utilities' && (
                  <>
                    {renderGlobalNode('scythe', '#a3e635', '1')}
                    {renderGlobalNode('pickaxe', '#cbd5e1', '2')}
                  </>
                )}

                {context.mode === 'plot' && activePlot && activePlotCfg && (
                  <>
                    {activePlot.built ? (
                      (maxHardware>1 ? <OrbitalNodeCard
                        art={serverSpriteName(Math.min(maxHardware, activePlot.hardwareLevel + 1))}
                        title='Agrega más "if" al código'
                        levelLabel={`Nv.${activePlot.hardwareLevel}/${maxHardware}`}
                        badgeText={getPlotStageLabel(activePlot)}
                        effectText="Aumenta $/s y añade más racks"
                        descText='Metes otros 500 bloques if/else para fingir "IA avanzada" y cobrar más tokens.'
                        costLabel={
                          activePlot.hardwareLevel >= maxHardware
                            ? 'MÁX'
                            : `$${fmt(getPlotHardwareCost(activePlot))}`
                        }
                        accentColor="#f59e0b"
                        unlocked={true}
                        maxed={activePlot.hardwareLevel >= maxHardware}
                        affordable={
                          activePlot.hardwareLevel < maxHardware &&
                          gameState.money >= getPlotHardwareCost(activePlot)
                        }
                        onAction={() => onUpgradePlot(activePlotCfg.id, 'hardware')}
                        hotkey="1"
                      /> : null)
                    ) : (
                      <div className="border border-[#243346] bg-[#0b131e]/90 p-3 flex flex-col gap-2">
                        <div className="font-pixel-title text-[10px] text-[#fcd34d]">
                          {isPlotBuyUnlocked(activePlotCfg.id, gameState.plots) ? 'Concesión municipal' : 'Concesión pendiente'}
                        </div>
                        <p className="text-sm text-[#9fb0c7] leading-snug">
                          {activePlotCfg.index === 1 ? 'S1 · Caseta de segunda mano' : `${activePlotCfg.shortLabel} · Ampliación del centro de datos`}
                        </p>
                      </div>
                    )}

                    {activePlot.built && maxTank>0 && activeHaulerSpecs && (
                      <OrbitalNodeCard
                        art={`hauler-lv${Math.min(6, activePlot.tankLevel + 1)}`}
                        artGrid={[[2,3,6].includes(Math.min(6, activePlot.tankLevel + 1)) ? 4 : 3, 2, 0, 1]}
                        title="Asalariado Acarreador"
                        levelLabel={`Nv.${activePlot.tankLevel}/${maxTank}`}
                        badgeText={activeHaulerSpecs.modeLabel}
                        effectText="Trae agua del río automáticamente"
                        descText={
                          activePlot.tankLevel === 0
                            ? 'Contrata un NPC que gatea desde el río trayendo agua a esta parcela.'
                            : activePlot.tankLevel === 1
                            ? 'Siguiente: aprende a caminar erguido cargando cubetas de agua.'
                            : activePlot.tankLevel <= 3
                            ? 'Siguiente: corre por el campus trayendo agua mucho más rápido.'
                            : activePlot.tankLevel < maxTank
                            ? 'Siguiente: salta acrobáticamente con un bidón gigante.'
                            : '¡Acróbata hídrico al máximo nivel saltando sin parar!'
                        }
                        costLabel={
                          activePlot.tankLevel >= maxTank
                            ? 'MÁX'
                            : `$${fmt(getPlotTankCost(activePlot))}`
                        }
                        accentColor="#22d3ee"
                        unlocked={true}
                        maxed={activePlot.tankLevel >= maxTank}
                        affordable={
                          activePlot.tankLevel < maxTank &&
                          gameState.money >= getPlotTankCost(activePlot)
                        }
                        onAction={() => onUpgradePlot(activePlotCfg.id, 'tank')}
                        hotkey="3"
                      />
                    )}
                  </>
                )}
              </div>

              {/* CENTER: DETAILED ANIMATED PIXEL-ART SPRITE + LIVE STATS + CENTER CONNECTOR */}
              <div className="hub-specimen flex flex-col items-center gap-2.5 order-1 md:order-2">
                {context.mode === 'plot' && activePlotCfg && (
                  <div className="w-full text-center font-pixel-title text-[10px] text-[#fcd34d] tabular-nums">
                    {activePlotCfg.name} ({activePlotCfg.shortLabel})
                  </div>
                )}

                <div className="relative p-2 border border-[#22d3ee]/45 bg-[#070c14]">
                  {context.mode==='operator'?<OperatorKit state={gameState}/>:activePlot ? (
                    <figure className="plot-plate">
                      <img src={import.meta.env.BASE_URL + 'art/reboot/' + serverSpriteName(activePlot.hardwareLevel) + '.png'}
                        alt={activePlot.built ? 'Instalación actual' : 'Caseta prevista tras la construcción'} />
                      <figcaption>{activePlot.built ? 'Instalación en servicio' : 'Proyecto de obra'}</figcaption>
                    </figure>
                  ) : context.mode === 'extraction' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL+'art/reboot/'+(gameState.upgrades.pipe?'extraction-automatic':'gear-pump')+'.png'} alt={t('arrival.extractionArt')} />
                    <figcaption>{t('arrival.extractionArt')}</figcaption>
                  </figure> : context.mode === 'corporate' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL+'art/reboot/corporate-vault.png'} alt={t('arrival.corporateArt')} />
                    <figcaption>{t('arrival.corporateArt')}</figcaption>
                  </figure> : approvedPanelArt && context.mode === 'utilities' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL + 'art/reboot/tools-kiosk.png'} alt="Kiosco de herramientas de Villa Cuenca" />
                    <figcaption>Comercio local · herramientas de campo</figcaption>
                  </figure> : <canvas
                    ref={portraitCanvasRef}
                    width={PORTRAIT_SIZE}
                    height={PORTRAIT_SIZE}
                    className="pixel-canvas block w-[200px] h-[200px] sm:w-[224px] sm:h-[224px]"
                  />}
                </div>

                {approvedPanelArt && <div className="hub-section-label">{activePlot ? activePlot.built ? '01 / ESTADO OPERATIVO' : '01 / EXPEDIENTE DE OBRA' : '01 / EQUIPAMIENTO LOCAL'}</div>}
                {/* Live Telemetry Under the Detailed Sprite */}
                {context.mode === 'operator' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#cbd5e1]">
                      Vel. x{stats.avatarSpeedMult.toFixed(2)} · Radio x
                      {stats.zoneRadiusMult.toFixed(2)}
                    </div>
                    <div className="text-sm text-[#73eff7]">
                      Capacidad: {stats.carryCapacity} L · ×{stats.manualPowerMult.toFixed(2)} · Herramienta: {stats.extractionStageName}
                    </div>
                  </div>
                )}

                {context.mode === 'plot' && activePlot && activePlotCfg && activePlotStats && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 tabular-nums">
                    {activePlot.built ? (
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div>
                          <div className="text-xs text-[#9fb0c7]">Ingreso</div>
                          <div className="font-pixel-title text-[9px] text-[#34d399] mt-0.5">
                            +${activePlotStats.moneyPerSec.toFixed(2)}/s
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#9fb0c7]">Agua</div>
                          <div className="font-pixel-title text-[9px] text-[#73eff7] mt-0.5">
                            {Math.round(activePlot.water)}%
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#9fb0c7]">Calor</div>
                          <div
                            className={`font-pixel-title text-[9px] mt-0.5 ${
                              activePlot.heat >= 80
                                ? 'text-[#ef4444]'
                                : activePlot.heat >= 50
                                ? 'text-[#f59e0b]'
                                : 'text-[#a7f070]'
                            }`}
                          >
                            {Math.round(activePlot.heat)}%
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-sm text-[#fcd34d]">
                        {isPlotBuyUnlocked(activePlotCfg.id, gameState.plots)
                          ? `Costo de construcción: $${fmt(activePlotCfg.buildCost)}`
                          : `Bloqueada: construye Servidor #${activePlotCfg.index - 1}`}
                      </div>
                    )}
                  </div>
                )}

                {approvedPanelArt && activePlot?.built && <div className="hub-gauges">
                  <label>Reserva hídrica <strong>{Math.round(activePlot.water)}%</strong></label>
                  <progress value={activePlot.water} max={100} />
                  <label>Temperatura local <strong>{Math.round(activePlot.heat)}%</strong></label>
                  <progress className={`heat ${activePlot.heat >= 80 ? "critical" : activePlot.heat >= 50 ? "warm" : ""}`} value={activePlot.heat} max={100} />
                </div>}
                {approvedPanelArt && activePlot && !activePlot.built && activePlotCfg && <div className="hub-gauges">
                  <div className="hub-section-label">LISTA DE REQUISITOS</div>
                  {[[isPlotBuyUnlocked(activePlotCfg.id, gameState.plots), 'Concesión habilitada'], [!!gameState.mission?.step3PacoTour, 'Paseo con Don Paco'], [remainingNature.length === 0, 'Terreno despejado'], [gameState.money >= activePlotCfg.buildCost, 'Presupuesto disponible']].map(([ok, label]) => <div key={String(label)} className={ok ? 'req-ok' : 'req-pending'}>{ok ? '✓' : '□'} {label}</div>)}
                </div>}
                {context.mode === 'extraction' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#73eff7]">
                      Recogida: +{stats.pumpPerClick} L/ciclo · {course?'Carga: '+stats.carryCapacity+' L':'Pasivo: +'+fmt(stats.litersPerSec)+' L/s'}
                    </div>
                    <div className="text-sm text-[#9fb0c7]">
                      Salud del Río: {Math.round(stats.riverHealthPct)}%
                    </div>
                  </div>
                )}

                {context.mode === 'corporate' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#34d399]">
                      Opinión: {Math.round(gameState.publicOpinion)} ({stats.netOpinionPerSec >= 0 ? '+' : ''}
                      {stats.netOpinionPerSec.toFixed(1)}/s)
                    </div>
                    <div className="text-sm text-[#9fb0c7]">
                      Mitigación multa: {Math.round(stats.greenwashMitigationPct)}%
                    </div>
                  </div>
                )}

                {context.mode === 'utilities' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#a3e635]">
                      Grama: {remainingGrass} · Piedras: {remainingRocks} · Árboles: {remainingTrees}
                    </div>
                    <div className="text-xs text-[#9fb0c7] mt-0.5">
                      Haz clic sobre cualquier obstáculo del mapa para despejarlo.
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT SURROUNDING UPGRADES */}
              <div className="hub-right flex flex-col gap-3 order-3">
                {context.mode === 'operator' && (
                  <>
                    <Offer state={gameState} operator language={language} act={onOnda}/>
                    {renderGlobalNode('gloves', '#73eff7', '3')}
                    {renderGlobalNode('fastnav', '#73eff7', '4')}
                  </>
                )}

                {context.mode === 'extraction' && (
                  <>
                    {renderGlobalNode('aquifer', '#22d3ee', '3')}
                  </>
                )}

                {context.mode === 'corporate' && (
                  <>
                    {renderGlobalNode('subsidy', '#34d399', '3')}
                    <div className="border border-[#f59e0b]/45 bg-[#1a130e]/92 p-3 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-pixel-title text-[10px] text-[#fcd34d]">
                            Campaña PR Instantánea
                          </span>
                          <span className="text-sm text-[#34d399] tabular-nums">
                            +{stats.prCampaignBoost} Op.
                          </span>
                        </div>
                        <p className="text-sm text-[#cbd5e1] mt-1 leading-tight">
                          Distribuye comunicados ecológicos para frenar protestas y ataques de inmediato.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onPrCampaign}
                        disabled={prCooldown > 0 || gameState.money < stats.prCampaignCost}
                        className="pixel-btn w-full bg-[#7c2d12] hover:bg-[#9a3412] text-[#fde68a] px-3 py-1.5 text-base tabular-nums flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Megaphone className="w-4 h-4 shrink-0" />
                        <span>
                          {prCooldown > 0
                            ? t('arrival.cooldown',{time:cooldownLabel(prCooldown)})
                            : `Lanzar PR ($${fmt(stats.prCampaignCost)})`}
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {context.mode === 'utilities' && (
                  <>
                    <Offer state={gameState} operator={false} language={language} act={onOnda}/>
                    {renderGlobalNode('axe', '#fbbf24', '3')}
                    <div className="border border-[#a3e635]/35 bg-[#121a0f]/92 p-3 flex flex-col gap-1.5">
                      <div className="font-pixel-title text-[10px] text-[#bef264]">
                        Despeje del Campus
                      </div>
                      <p className="text-sm text-[#cbd5e1] leading-snug">
                        La grama alta frena al operador al cruzar las zonas verdes, mientras que rocas y árboles bloquean rutas directas.
                      </p>
                    </div>
                  </>
                )}

                {context.mode === 'plot' && activePlot && activePlotCfg && (
                  <>
                    {activePlot.built ? (
                      <>
                        {maxCooling>0 && <OrbitalNodeCard
                          art={activePlot.coolingLevel < 2 ? "cooling-lv1-2" : activePlot.coolingLevel < 4 ? "cooling-lv3-4" : "cooling-lv5-6"}
                          artGrid={[4, 2, 2, (Math.min(6, activePlot.coolingLevel + 1) - 1) % 2]}
                          title="Sopladores de Aire"
                          levelLabel={`Nv.${activePlot.coolingLevel}/${maxCooling}`}
                          badgeText={getPlotBlowerStageLabel(activePlot.coolingLevel)}
                          effectText="-16% calor + aire soplado / nv"
                          descText={
                            activePlot.coolingLevel <= 0
                              ? 'Contrata un NPC que sopla aire con la boca hacia los servidores.'
                              : activePlot.coolingLevel <= 2
                              ? 'Evoluciona de soplar con la boca a usar un abanico de mano.'
                              : activePlot.coolingLevel <= 4
                              ? 'Siguiente: reemplaza el abanico por un ventilador USB recargable.'
                              : 'Ventilador recargable portátil enfriando a máxima potencia.'
                          }
                          costLabel={
                            activePlot.coolingLevel >= maxCooling
                              ? 'MÁX'
                              : `$${fmt(getPlotCoolingCost(activePlot))}`
                          }
                          accentColor="#73eff7"
                          unlocked={true}
                          maxed={activePlot.coolingLevel >= maxCooling}
                          affordable={
                            activePlot.coolingLevel < maxCooling &&
                            gameState.money >= getPlotCoolingCost(activePlot)
                          }
                          onAction={() => onUpgradePlot(activePlotCfg.id, 'cooling')}
                          hotkey="2"
                        />}

                        <button
                          type="button"
                          onClick={() => {
                            onWalkToPlot(activePlotCfg.id);
                            onClose();
                          }}
                          className="pixel-btn bg-[#0e7490] hover:bg-[#0891b2] text-white px-3 py-2 text-base flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Navigation className="w-4 h-4 shrink-0" />
                          <span>
                            {gameState.carriedWater > 0.05
                              ? `Entregar agua en ${activePlotCfg.shortLabel}`
                              : `Caminar hacia ${activePlotCfg.shortLabel}`}
                          </span>
                        </button>
                      </>
                    ) : (
                      <div className="border border-[#f59e0b]/55 bg-[#18130c]/92 p-3 flex flex-col gap-3">
                        <div className="font-pixel-title text-[10px] text-[#fcd34d]">
                          Construir {activePlotCfg.name}
                        </div>
                        <p className="text-sm text-[#cbd5e1] leading-snug">
                          {isPlotBuyUnlocked(activePlotCfg.id, gameState.plots)
                            ? !gameState.mission?.step3PacoTour
                              ? 'Termina el paseo con Don Paco para recibir el machete inicial.'
                              : remainingNature.length > 0
                                ? clearingTasks.join('  /  ')
                                : course ? t('arrival.quote') : activePlotCfg.index===1
                                  ? 'Concesión municipal gratuita: terreno limpio y caseta de segunda mano. La inspectora agradece su confianza en el progreso.'
                                  : 'Terreno despejado. Abona la habilitación y el montaje. La inspección ambiental está convenientemente incluida.'
                            : `El municipio exige que S${activePlotCfg.index - 1} funcione antes de habilitar este lote. Hay que demostrar crecimiento, no necesariamente sensatez.`}
                        </p>
                        <button
                          type="button"
                          disabled={
                            !isPlotBuyUnlocked(activePlotCfg.id, gameState.plots) ||
                            !gameState.mission?.step3PacoTour || remainingNature.length > 0 ||
                            (!course && gameState.money < activePlotCfg.buildCost)
                          }
                          onClick={() => onBuildPlot(activePlotCfg.id)}
                          className="pixel-btn w-full bg-[#b45309] hover:bg-[#d97706] text-white px-3 py-2 text-base tabular-nums flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {!isPlotBuyUnlocked(activePlotCfg.id, gameState.plots) && (
                            <Lock className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            {!isPlotBuyUnlocked(activePlotCfg.id, gameState.plots)
                              ? 'Bloqueado'
                              : !gameState.mission?.step3PacoTour ? 'Completar el paseo'
                              : remainingNature.length > 0 ? 'Limpiar terreno primero'
                              : course ? t('arrival.visit') : gameState.money < activePlotCfg.buildCost ? `Faltan $${fmt(Math.ceil(activePlotCfg.buildCost - gameState.money))}`
                              : activePlotCfg.buildCost === 0 ? 'Construir gratis' : `Construir · $${fmt(activePlotCfg.buildCost)}`}
                          </span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* BOTTOM CENTER / FULL-ROW COMPLEMENTARY UPGRADE OR ACTION */}
              {context.mode === 'operator' && (
                <div className="md:col-span-3 order-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch pt-1">
                  <div className="md:col-start-2">
                    {renderGlobalNode('harvest', '#22d3ee', '5')}
                  </div>
                </div>
              )}

              {context.mode === 'extraction' && (
                <div className="md:col-span-3 order-4 flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onWalkToStation('pump');
                      onClose();
                    }}
                    className="pixel-btn bg-[#0e7490] hover:bg-[#0891b2] text-white px-4 py-2 text-base flex items-center gap-2 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4 shrink-0" />
                    <span>Ir al Río a recoger agua</span>
                  </button>
                </div>
              )}

              {context.mode === 'corporate' && (!course||course.level>=9||course.dry) && (
                <div className="md:col-span-3 order-4 border border-[#257179]/65 bg-[#0c1a28]/90 p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel-title text-[10px] text-[#73eff7]">
                        {course?'Helicóptero · $210.000':'Prestigio Corporativo · Colonizar Glaciar'}
                      </span>
                      <span className="text-sm text-[#9fb0c7] tabular-nums">
                        {course?(course.dry?'Río agotado':'Agota el río para salir'):fmt(gameState.liters)+' / '+fmt(PRESTIGE_LITERS_GOAL)+' L'}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#070b11] border border-[#2d3a4b] mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-[#22d3ee] transition-all duration-150"
                        style={{ width: `${prestigePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        onWalkToStation('office');
                        onClose();
                      }}
                      className="pixel-btn bg-[#1e293b] text-[#34d399] px-3 py-2 text-sm whitespace-nowrap cursor-pointer"
                    >
                      Ir a Tienda
                    </button>
                    <button
                      type="button"
                      onClick={onPrestige}
                      disabled={!canPrestige}
                      className={`pixel-btn px-3 py-2 text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        canPrestige ? 'bg-[#0891b2] hover:bg-[#06b6d4] text-white' : 'bg-[#0369a1] text-white'
                      }`}
                    >
                      <Rocket className="w-4 h-4 shrink-0" />
                      <span>{course?'Comprar helicóptero':'Lanzar IA v'+(gameState.prestigeCount+2)+'.0'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
