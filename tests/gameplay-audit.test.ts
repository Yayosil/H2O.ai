import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,computeDerivedStats,PLOT_IDS,SERVER_PLOTS,getPlotNatureRemaining,
  getObstacleToolId,PRESTIGE_LITERS_GOAL,type GameState} from '../src/game/types';
import {advance,course,FARE,flight,goals,journalTasks,limits,recordActiveTime,restoreCourse,
  RIVER,sites,stageList,workerShare} from '../src/game/entry';
import {riverLabel,savedRiverPct} from '../src/game/riverBudget';
import {queueCalls} from '../src/game/phone';
import {acceptSale,closeRiver,completeSale,touchesFare,RunClock,activeSeconds,clockText} from '../src/game/closeout';

function stage(level:number,built=1) {
  const s={...createInitialState(),course:{...course(),level}};
  s.mission.step2River=s.mission.step3PacoTour=true;
  for(const id of PLOT_IDS.slice(0,built))Object.assign(s.plots[id],{built:true,water:0,heat:100});
  return s;
}

test('El último litro no se oculta; la lluvia impide deducir el hito del total extraído',()=>{
  for(const pct of [100/RIVER,.49,.99])assert.equal(riverLabel(pct),'<1%');
  assert.equal(riverLabel(0),'0%');
  const old={course:course(),liters:RIVER+500};
  assert.equal(savedRiverPct(old,PRESTIGE_LITERS_GOAL),100/RIVER);
  assert.equal(savedRiverPct({...old,riverWaterPct:4},PRESTIGE_LITERS_GOAL),4);
  assert.equal(savedRiverPct({liters:25000},PRESTIGE_LITERS_GOAL),50);
});

test('Ruta con diez tramos: ninguna herramienta bloquea la parcela y todas las metas se alcanzan',()=>{
  const s=stage(1,0);
  for(let n=1;n<=10;n++){
    const cap=limits(n);
    for(const cfg of SERVER_PLOTS.slice(0,cap.lots)){
      for(const o of getPlotNatureRemaining(cfg.id,s))assert.ok(cap.global[getObstacleToolId(o.kind)]>0);
      s.plots[cfg.id].built=true;
    }
    for(const lang of ['es','en'] as const){
      const tasks=journalTasks(s,0,lang);
      assert.ok(tasks.length>=1&&tasks.length<=3);
      assert(!tasks.some(t=>t.text.includes('{')));
    }
    if(n===10)break;
    const id=PLOT_IDS[sites[n-1]-1];
    s.course=advance(s.course,id,goals[n-1]-s.course.delivered,n>=5);
    assert.equal(s.course.level,n+1);
  }
});

test('Se anuncia el transporte accesible y un nuevo rango nunca degrada el personal',()=>{
  for(let grade=1;grade<=6;grade++){
    for(let n=1;n<10;n++)assert.ok(workerShare(n+1,grade)>=workerShare(n,grade));
  }
  assert.equal(workerShare(10,1),.2);
  assert.equal(workerShare(10,6),.8);
  for(const lang of ['es','en'] as const){
    assert.match(stageList(lang)[5][2],/ II$/);
    assert.match(stageList(lang)[6][2],/ III$/);
  }
});

test('El rango 8 no introduce un valle de demanda entre 7 y 9 a equipamiento máximo',()=>{
  function demand(n:number){
    const cap=limits(n),s=stage(n,cap.lots);
    for(const p of Object.values(s.plots))if(p.built)Object.assign(p,{water:65,heat:30,
      hardwareLevel:cap.hardware,coolingLevel:cap.cooling,tankLevel:cap.tank});
    return Object.values(computeDerivedStats(s).plotStats).reduce((v,p)=>v+p.drainPerSec*p.tankCapacityLiters/100,0);
  }
  assert(demand(8)>=.99*demand(7));
  assert(demand(9)>demand(8));
});

test('La libreta distingue cada mata, ordena prerrequisitos y conserva la identidad al cambiar de idioma',()=>{
  const s=stage(1,0);
  assert.match(journalTasks(s,1)[0].text,/última/);
  s.course.level=7;
  s.course.served=PLOT_IDS.slice(0,6);
  for(const [key,id] of [['goal.tears','tears'],['goal.pots','greenwash'],['goal.165','subsidy']] as const){
    assert.ok(journalTasks(s,0).some(t=>t.id===key+':'));
    s.upgrades[id]=1;
  }
  const first=journalTasks(s,0)[0];
  s.course.delivered++;
  const second=journalTasks(s,0,'en')[0];
  assert.equal(first.id,second.id);
  assert.notEqual(first.text,second.text);
});

test('Cierre: venta por el déficit real, sin recarga, ingresos ni doble abono al reanudar',()=>{
  for(const money of [0,30000,50000,95200.25,99999.99,100000,105000]){
    const s=stage(10,10);
    s.course.dry=true;s.money=money;s.weather.kind='rain';
    s.plots.plot_2.water=85;s.plots.plot_2.heat=0;
    const dry=closeRiver(s,true);
    assert.equal(dry.riverWaterPct,0);
    assert.equal(dry.publicOpinion,-100);
    assert.equal(dry.weather.kind,'clear');
    assert.equal(computeDerivedStats(dry).effectiveMoneyPerSec,0);
    assert.equal(journalTasks(dry,0)[0].lucas,true);
    assert.deepEqual(dry.course?.phone,['empty']);
    assert.equal(acceptSale(dry),dry);
    dry.course!.phone=[];
    assert.deepEqual(closeRiver(dry,false).course?.phone,[]);
    assert.equal(flight(dry),dry);
    const sale=acceptSale(dry);
    assert.equal(sale.money,money);
    assert.equal(sale.course?.closing,money<FARE?'selling':'boarding');
    assert.equal(acceptSale(sale),sale);
    const saved:GameState=JSON.parse(JSON.stringify(sale));
    saved.course=restoreCourse(saved.course);
    const paid=completeSale(saved);
    assert.equal(paid.course?.sale?.amount??0,Math.max(FARE-money,0));
    assert.equal(paid.money,Math.max(FARE,money));
    assert.equal(paid.plots.plot_1.built,money>=FARE);
    assert.equal(completeSale(paid),paid);
    assert.equal(paid.liters,s.liters);
    const end=flight(paid);
    assert.equal(end.money,Math.max(0,money-FARE));
    assert.equal(flight(end),end);
    assert(end.course?.finished);
  }
});

test('El reloj total incluye diálogo visible y omite la pestaña oculta y la ausencia',()=>{
  const clock=new RunClock();
  clock.reset(3600,1000,true);
  clock.visible(false,3000);
  clock.visible(true,20000);
  assert.equal(clockText(clock.read(24000)),'01:00:06');
  const old=restoreCourse({...course(),secondsByLevel:[3.5,6.5]})!;
  assert(old.partialClock);
  assert.equal(activeSeconds(old),10);
  assert.equal(old.totalSeconds,10);
});

test('La reserva solo pide confirmación al cruzar el umbral con un plan conocido',()=>{
  const s=stage(10);
  s.money=FARE+100;
  assert(!touchesFare(s,101));
  s.course.planCall=true;
  assert(!touchesFare(s,100));
  assert(touchesFare(s,101));
  s.money=120;
  assert(!touchesFare(s,110));
});

test('El reloj local no inventa tiempo anterior ni acredita la transición al rango siguiente',()=>{
  assert.equal(restoreCourse(undefined),undefined);
  const c=restoreCourse({...course(),level:6,served:['plot_1','plot_1']})!;
  assert.deepEqual(c.served,['plot_1']);
  assert.equal(c.secondsByLevel,undefined);
  const next=recordActiveTime(c,5,.1);
  assert.equal(next.secondsByLevel![4],.1);
  assert.equal(next.secondsByLevel![5],0);
  assert.equal(recordActiveTime(next,6,0),next);
  const end={...next,finished:true};
  assert.equal(recordActiveTime(end,6,1),end);
});
