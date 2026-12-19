import {cents,kitPreview,plotPreview,quantity} from '../game/incremental';
import {riverLabel} from '../game/riverBudget';
import {OperatorKit} from './OperatorKit';
import { corporateAction, corporateRemaining, cooldownLabel } from '../game/progressionBalance';
import { Offer } from './Onda';
import { translator, type Language } from '../game/i18n';
import { startFrameLoop } from '../game/frameClock';
import {limits} from '../game/entry';
import { visualPolish,setRasterSampling } from '../game/render/rasterSampling';
import { approvedPanelArt } from '../game/interfacePilot';
import {dressPlot,subsidyPulse,modules} from '../game/render/plotModules';
import { ConceptArt, serverSpriteName } from '../game/render/ConceptArt';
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
  equipment,getExtractionStageLabel,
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

function formatCost(value:number,language:Language):string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  return Math.floor(value).toLocaleString(language==='en'?'en-US':'es-ES');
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
  part?: keyof typeof modules;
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
  part,
  artGrid,
}: OrbitalNodeCardProps) {
  const [x,y,w,h]=part?modules[part]:[0,0,0,0];
  return (
    <div
      data-ready={affordable&&!maxed&&unlocked||undefined}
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
        {approvedPanelArt&&part&&<div className="hub-module"><div style={{
          aspectRatio:w+'/'+h,backgroundImage:'url('+import.meta.env.BASE_URL+'art/reboot/plot-modules.png)',
          backgroundPosition:(x*100/(1254-w))+'% '+(y*100/(1254-h))+'%',backgroundSize:(1254/w*100)+'% auto'
        }}/></div>}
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
    const art=new ConceptArt();
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = portraitCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const cur = latestRef.current;
          if(cur.context.mode==='plot'){
            const p=cur.gameState.plots[cur.context.plotId],rate=cur.stats.plotStats[p.id].moneyPerSec;
            const time=(now-start)/1000;
            setRasterSampling(ctx,visualPolish);
            ctx.setTransform(5,0,0,5,0,0);ctx.clearRect(0,0,76,64);
            art.server(ctx,p.hardwareLevel,38,57,60,50,subsidyPulse(cur.gameState,rate)?time:undefined);
            const sheet=art.plotModules();
            if(sheet&&p.built)dressPlot(ctx,sheet,8,7,p,cur.gameState,time,rate);
            return;
          }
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
  const fmt=(value:number)=>formatCost(value,language);
  const course=gameState.course;
  const cap=course?limits(course.level):null;
  const maxHardware=cap?.hardware??MAX_PLOT_HARDWARE;
  const maxTank=cap?.tank??MAX_PLOT_TANK;
  const maxCooling=cap?.cooling??MAX_PLOT_COOLING;
  const effects:Partial<Record<UpgradeId,string>>={
    tears:t('shop.475'),greenwash:t('shop.476'),subsidy:t('shop.477'),
    harvest:t('shop.478')
  };
  const availableTabs=new Set(equipment[language].filter(def=>{
    const id=def.id,level=gameState.upgrades[id];
    if(course&&(id==='harvest'&&course.level===1||id==='scythe'&&!gameState.mission.step3PacoTour))return false;
    return id!=='turbine'&&level<Math.min(def.maxLevel,cap?.global[id]??Infinity)&&
      isUpgradeUnlocked(def,gameState.upgrades)&&!(corporateAction(id)&&corporateRemaining(gameState,id))&&
      gameState.money>=getUpgradeCost(def,level);
  }).map(def=>def.tab));
  const renderGlobalNode = (id: UpgradeId, accent: string, hotkey?: string) => {
    const def = equipment[language].find((u) => u.id === id);
    if (!def) return null;
    const level = gameState.upgrades[id];
    const ceiling=Math.min(def.maxLevel,cap?.global[id]??def.maxLevel);
    if(!ceiling||course&&((id==='harvest'&&course.level===1)||(id==='scythe'&&!gameState.mission.step3PacoTour)))return null;
    const maxed = level >= ceiling;
    const unlocked = isUpgradeUnlocked(def, gameState.upgrades);
    const cost = getUpgradeCost(def, level);
    const waiting=corporateAction(id)?corporateRemaining(gameState,id):0;
    const affordable = unlocked && !maxed && !waiting && gameState.money >= cost;
    const parent = def.requires ? equipment[language].find((u) => u.id === def.requires?.id) : undefined;

    return (
      <OrbitalNodeCard
        key={id}
        title={def.name}
        levelLabel={t('shop.479', {v0:level,v1:ceiling})}
        badgeText={getUpgradeStageBadge(id, level,language)}
        effectText={unlocked&&!maxed&&kitPreview(gameState,id,language)||course&&effects[id]||def.exactEffect}
        descText={
          waiting ? t('arrival.cooldown',{time:cooldownLabel(waiting)}) : unlocked
            ? course&&effects[id] ? (id==='harvest'?t('shop.480'):t('shop.481')) : def.description
            : t('shop.482', {v0:parent?.name ?? t('shop.483'),v1:def.requires?.level ?? 1})
        }
        costLabel={maxed ? t('shop.484') : !unlocked ? t('shop.485') : waiting?cooldownLabel(waiting): `$${fmt(cost)}`}
        accentColor={accent}
        unlocked={unlocked}
        maxed={maxed}
        affordable={affordable}
        onAction={() => onBuyUpgrade(id)}
        part={id==='tears'?'tears':id==='greenwash'?'pot':id==='subsidy'?'safe':undefined}
        art={['boots','aura','gloves'].includes(id)?'gear-'+id:['scythe','pickaxe','axe'].includes(id) ? 'hero-tools-front' : undefined}
        artGrid={['scythe','pickaxe','axe'].includes(id) ? [4, 3, 2, ['scythe','pickaxe','axe'].indexOf(id)] : undefined}
        hotkey={hotkey}
      />
    );
  };

  const activePlotCfg = context.mode === 'plot' ? PLOT_CONFIG_MAP[context.plotId] : null;
  const activePlot = context.mode === 'plot' ? gameState.plots[context.plotId] : null;
  const preview = activePlot ? plotPreview(gameState,activePlot.id,language) : undefined;
  const remainingNature = activePlotCfg ? getPlotNatureRemaining(activePlotCfg.id, gameState) : [];
  const clearingTasks = [
    ['tall_grass', t('shop.486'), 'machete'],
    ['rock', t('shop.487'), t('hud.361')],
    ['tree', t('shop.488'), t('hud.362')],
  ].flatMap(([kind, label, tool]) => {
    const count = remainingNature.filter(o => o.kind === kind).length;
    return count ? [`${label} ×${count} · ${tool}`] : [];
  });
  const activePlotStats = context.mode === 'plot' ? stats.plotStats[context.plotId] : null;
  const activeHaulerSpecs = activePlot ? getHaulerSpecs(activePlot.tankLevel,!!course,language) : null;

  const prestigePct = course?100-gameState.riverWaterPct:Math.min(100, (gameState.liters / PRESTIGE_LITERS_GOAL) * 100);
  const canPrestige = !course&&gameState.liters >= PRESTIGE_LITERS_GOAL;

  if(cap&&activePlotCfg&&activePlotCfg.index>cap.lots)return (
    <div className="fixed inset-0 z-50 bg-black/70 grid place-items-center" onClick={onClose}>
      <button className="pixel-btn p-4 text-white bg-slate-900">{t('shop.489')}</button>
    </div>
  );
  const headerTitle =
    context.mode === 'operator'
      ? t('shop.490')
      : context.mode === 'plot' && activePlotCfg
      ? `${(language==='en'?'Server #'+activePlotCfg.index:activePlotCfg.name)} · ${activePlot ? getPlotStageLabel(activePlot,language) : ''}`
      : context.mode === 'extraction'
      ? t('shop.492')
      : context.mode === 'utilities'
      ? t('shop.493')
      : t('shop.494');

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
            aria-label={t('shop.496')}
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
            <span>{t('shop.498')}</span>{availableTabs.has('operator')&&<b aria-hidden="true" className="vc-upgrade-flag">!</b>}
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
            <span>{t('shop.499')}</span>{availableTabs.has('extraction')&&<b aria-hidden="true" className="vc-upgrade-flag">!</b>}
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
            <span>{t('shop.500')}</span>{availableTabs.has('greenwashing')&&<b aria-hidden="true" className="vc-upgrade-flag">!</b>}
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
            <span>{t('shop.501')}</span>{availableTabs.has('utilities')&&<b aria-hidden="true" className="vc-upgrade-flag">!</b>}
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
                        title={t('shop.504')}
                        levelLabel={t('shop.505', {v0:activePlot.hardwareLevel,v1:maxHardware})}
                        badgeText={getPlotStageLabel(activePlot,language)}
                        effectText={preview?.hardware??t('shop.506')}
                        descText={t('shop.507')}
                        costLabel={
                          activePlot.hardwareLevel >= maxHardware
                            ? t('shop.508')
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
                          {isPlotBuyUnlocked(activePlotCfg.id, gameState.plots) ? t('shop.510') : t('shop.511')}
                        </div>
                        <p className="text-sm text-[#9fb0c7] leading-snug">
                          {activePlotCfg.index === 1 ? t('shop.512') : t('shop.513', {v0:activePlotCfg.shortLabel})}
                        </p>
                      </div>
                    )}

                    {activePlot.built && maxTank>0 && activeHaulerSpecs && (
                      <OrbitalNodeCard
                        art={`hauler-lv${Math.min(6, activePlot.tankLevel + 1)}`}
                        artGrid={[[2,3,6].includes(Math.min(6, activePlot.tankLevel + 1)) ? 4 : 3, 2, 0, 1]}
                        title={t('shop.515')}
                        levelLabel={t('shop.516', {v0:activePlot.tankLevel,v1:maxTank})}
                        badgeText={activeHaulerSpecs.modeLabel}
                        effectText={preview?.tank??t('shop.517')}
                        descText={
                          activePlot.tankLevel === 0
                            ? t('shop.518')
                            : activePlot.tankLevel === 1
                            ? t('shop.519')
                            : activePlot.tankLevel <= 3
                            ? t('shop.520')
                            : activePlot.tankLevel < maxTank
                            ? t('shop.521')
                            : t('shop.522')
                        }
                        costLabel={
                          activePlot.tankLevel >= maxTank
                            ? t('shop.523')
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
                    {(language==='en'?'Server #'+activePlotCfg.index:activePlotCfg.name)} ({activePlotCfg.shortLabel})
                  </div>
                )}

                <div className="relative p-2 border border-[#22d3ee]/45 bg-[#070c14]">
                  {context.mode==='operator'?<OperatorKit state={gameState}/>:activePlot ? (
                    <figure className="plot-plate">
                      <canvas ref={portraitCanvasRef} width={380} height={320} role="img"
                        aria-label={activePlot.built ? t('shop.526') : t('shop.527')} />
                      <figcaption>{activePlot.built ? t('shop.528') : t('shop.529')}</figcaption>
                    </figure>
                  ) : context.mode === 'extraction' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL+'art/reboot/'+(gameState.upgrades.pipe?'extraction-automatic':'gear-pump')+'.png'} alt={t('arrival.extractionArt')} />
                    <figcaption>{t('arrival.extractionArt')}</figcaption>
                  </figure> : context.mode === 'corporate' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL+'art/reboot/corporate-vault.png'} alt={t('arrival.corporateArt')} />
                    <figcaption>{t('arrival.corporateArt')}</figcaption>
                  </figure> : approvedPanelArt && context.mode === 'utilities' ? <figure className="plot-plate">
                    <img src={import.meta.env.BASE_URL + 'art/reboot/tools-kiosk.png'} alt={t('shop.534')} />
                    <figcaption>{t('shop.535')}</figcaption>
                  </figure> : <canvas
                    ref={portraitCanvasRef}
                    width={PORTRAIT_SIZE}
                    height={PORTRAIT_SIZE}
                    className="pixel-canvas block w-[200px] h-[200px] sm:w-[224px] sm:h-[224px]"
                  />}
                </div>

                {approvedPanelArt && <div className="hub-section-label">{activePlot ? activePlot.built ? t('shop.536') : t('shop.537') : t('shop.538')}</div>}
                {/* Live Telemetry Under the Detailed Sprite */}
                {context.mode === 'operator' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#cbd5e1]">
                      {t('shop.539')}{stats.avatarSpeedMult.toFixed(2)} {t('shop.540')} {stats.zoneRadiusMult.toFixed(2)}
                    </div>
                    <div className="text-sm text-[#73eff7]">
                      {t('shop.541')} {stats.carryCapacity} L · ×{stats.manualPowerMult.toFixed(2)} {t('shop.542')} {getExtractionStageLabel(gameState.upgrades.harvest,language)}
                    </div>
                  </div>
                )}

                {context.mode === 'plot' && activePlot && activePlotCfg && activePlotStats && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 tabular-nums">
                    {activePlot.built ? (
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div>
                          <div className="text-xs text-[#9fb0c7]">{t('shop.543')}</div>
                          <div className="font-pixel-title text-[9px] text-[#34d399] mt-0.5">
                            +${cents(activePlotStats.moneyPerSec,language)}/s
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#9fb0c7]">{t('shop.544')}</div>
                          <div className="font-pixel-title text-[9px] text-[#73eff7] mt-0.5">
                            {Math.round(activePlot.water)}%
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#9fb0c7]">{t('shop.545')}</div>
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
                          ? t('shop.546', {v0:fmt(activePlotCfg.buildCost)})
                          : t('shop.547', {v0:activePlotCfg.index - 1})}
                      </div>
                    )}
                  </div>
                )}

                {approvedPanelArt && activePlot?.built && <div className="hub-gauges">
                  <label>{t('shop.548')} <strong>{Math.round(activePlot.water)}%</strong></label>
                  <progress value={activePlot.water} max={100} />
                  <label>{t('shop.549')} <strong>{Math.round(activePlot.heat)}%</strong></label>
                  <progress className={`heat ${activePlot.heat >= 80 ? "critical" : activePlot.heat >= 50 ? "warm" : ""}`} value={activePlot.heat} max={100} />
                </div>}
                {approvedPanelArt && activePlot && !activePlot.built && activePlotCfg && <div className="hub-gauges">
                  <div className="hub-section-label">{t('shop.551')}</div>
                  {[[isPlotBuyUnlocked(activePlotCfg.id, gameState.plots), t('shop.552')], [!!gameState.mission?.step3PacoTour, t('shop.553')], [remainingNature.length === 0, t('shop.554')], [gameState.money >= activePlotCfg.buildCost, t('shop.555')]].map(([ok, label]) => <div key={String(label)} className={ok ? 'req-ok' : 'req-pending'}>{ok ? '✓' : '□'} {label}</div>)}
                </div>}
                {context.mode === 'extraction' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#73eff7]">
                      {t('shop.556')}{quantity(stats.pumpPerClick,language)} L/{language==='en'?'cycle':'ciclo'} · {course?t('shop.557')+stats.carryCapacity+' L':t('shop.558')+fmt(stats.litersPerSec)+' L/s'}
                    </div>
                    <div className="text-sm text-[#9fb0c7]">
                      {t('shop.559')} {riverLabel(stats.riverHealthPct)}
                    </div>
                  </div>
                )}

                {context.mode === 'corporate' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#34d399]">
                      {t('shop.560')} {Math.round(gameState.publicOpinion)} ({stats.netOpinionPerSec >= 0 ? '+' : ''}
                      {stats.netOpinionPerSec.toFixed(1)}/s)
                    </div>
                    <div className="text-sm text-[#9fb0c7]">
                      {t('shop.561')} {Math.round(stats.greenwashMitigationPct)}%
                    </div>
                  </div>
                )}

                {context.mode === 'utilities' && (
                  <div className="w-full border border-[#243346] bg-[#09111b]/90 px-3 py-2 text-center tabular-nums">
                    <div className="text-sm text-[#a3e635]">
                      {t('shop.562')} {remainingGrass} {t('shop.563')} {remainingRocks} {t('shop.564')} {remainingTrees}
                    </div>
                    <div className="text-xs text-[#9fb0c7] mt-0.5">
                      {t('shop.565')} </div>
                  </div>
                )}
              </div>

              {/* RIGHT SURROUNDING UPGRADES */}
              <div className="hub-right flex flex-col gap-3 order-3">
                {context.mode === 'operator' && (
                  <>
                    <Offer state={gameState} operator language={language} act={onOnda}/>
                    {renderGlobalNode('gloves', '#73eff7', '3')}
                  </>
                )}

                {context.mode === 'extraction' && (
                  <>
                    {renderGlobalNode('aquifer', '#22d3ee', '3')}
                  </>
                )}

                {context.mode === 'corporate' && (!course||course.level>=2) && (
                  <>
                    {renderGlobalNode('subsidy', '#34d399', '3')}
                    <div className="border border-[#f59e0b]/45 bg-[#1a130e]/92 p-3 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-pixel-title text-[10px] text-[#fcd34d]">
                            {t('shop.567')} </span>
                          <span className="text-sm text-[#34d399] tabular-nums">
                            +{stats.prCampaignBoost} {t('shop.568')} </span>
                        </div>
                        <p className="text-sm text-[#cbd5e1] mt-1 leading-tight">
                          {t('shop.569')} </p>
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
                            : t('shop.570', {v0:fmt(stats.prCampaignCost)})}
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
                        {t('shop.571')} </div>
                      <p className="text-sm text-[#cbd5e1] leading-snug">
                        {t('shop.572')} </p>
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
                          title={t('shop.573')}
                          levelLabel={t('shop.574', {v0:activePlot.coolingLevel,v1:maxCooling})}
                          badgeText={getPlotBlowerStageLabel(activePlot.coolingLevel,language)}
                          effectText={preview?.cooling??t('shop.575')}
                          descText={
                            activePlot.coolingLevel <= 0
                              ? t('shop.576')
                              : activePlot.coolingLevel <= 2
                              ? t('shop.577')
                              : activePlot.coolingLevel <= 4
                              ? t('shop.578')
                              : t('shop.579')
                          }
                          costLabel={
                            activePlot.coolingLevel >= maxCooling
                              ? t('shop.580')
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
                              ? t('shop.582', {v0:activePlotCfg.shortLabel})
                              : t('shop.583', {v0:activePlotCfg.shortLabel})}
                          </span>
                        </button>
                      </>
                    ) : (
                      <div className="border border-[#f59e0b]/55 bg-[#18130c]/92 p-3 flex flex-col gap-3">
                        <div className="font-pixel-title text-[10px] text-[#fcd34d]">
                          {t('shop.584')} {(language==='en'?'Server #'+activePlotCfg.index:activePlotCfg.name)}
                        </div>
                        <p className="text-sm text-[#cbd5e1] leading-snug">
                          {isPlotBuyUnlocked(activePlotCfg.id, gameState.plots)
                            ? !gameState.mission?.step3PacoTour
                              ? t('shop.585')
                              : remainingNature.length > 0
                                ? clearingTasks.join('  /  ')
                                : course ? t('arrival.quote') : activePlotCfg.index===1
                                  ? t('shop.586')
                                  : t('shop.587')
                            : t('shop.588', {v0:activePlotCfg.index - 1})}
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
                              ? t('shop.589')
                              : !gameState.mission?.step3PacoTour ? t('shop.590')
                              : remainingNature.length > 0 ? t('shop.591')
                              : course ? t('arrival.visit') : gameState.money < activePlotCfg.buildCost ? t('shop.592', {v0:fmt(Math.ceil(activePlotCfg.buildCost - gameState.money))})
                              : activePlotCfg.buildCost === 0 ? t('shop.593') : t('shop.594', {v0:fmt(activePlotCfg.buildCost)})}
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
                    {renderGlobalNode('harvest', '#22d3ee', '4')}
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
                    <span>{t('shop.597')}</span>
                  </button>
                </div>
              )}

              {context.mode === 'corporate' && !course && (
                <div className="md:col-span-3 order-4 border border-[#257179]/65 bg-[#0c1a28]/90 p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel-title text-[10px] text-[#73eff7]">
                        {t('shop.600')}
                      </span>
                      <span className="text-sm text-[#9fb0c7] tabular-nums">
                        {fmt(gameState.liters)+' / '+fmt(PRESTIGE_LITERS_GOAL)+' L'}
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
                      {t('shop.604')} </button>
                    <button
                      type="button"
                      onClick={onPrestige}
                      disabled={!canPrestige}
                      className={`pixel-btn px-3 py-2 text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        canPrestige ? 'bg-[#0891b2] hover:bg-[#06b6d4] text-white' : 'bg-[#0369a1] text-white'
                      }`}
                    >
                      <Rocket className="w-4 h-4 shrink-0" />
                      <span>{t('shop.606')+(gameState.prestigeCount+2)+'.0'}</span>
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
