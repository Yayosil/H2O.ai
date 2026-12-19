import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,computeDerivedStats,PLOT_IDS,SERVER_PLOTS,getPlotNatureRemaining,
  getObstacleToolId,PRESTIGE_LITERS_GOAL,type GameState} from '../src/game/types';
import {advance,course,FARE,flight,goals,journalTasks,limits,recordActiveTime,restoreCourse,
  RIVER,sites,stageList,workerShare} from '../src/game/entry';
import {riverLabel,savedRiverPct} from '../src/game/riverBudget';
import {queueCalls} from '../src/game/phone';
import {reportJob,touchesFare,workOnReport} from '../src/game/closeout';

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

test('Cierre: no hay dinero por esperar, recargar, ir al sitio equivocado o repetir el informe',()=>{
  const s=stage(10,3);
  assert.equal(reportJob(s),undefined);
  s.course.dry=true;
  s.money=95200;
  assert.equal(workOnReport(s,null,10),s);
  assert.equal(workOnReport(s,'plot_2',8),s);
  const partial=workOnReport(s,'plot_1',2);
  assert.equal(partial.money,s.money);
  const saved=JSON.parse(JSON.stringify(partial));
  saved.course=restoreCourse(saved.course);
  const first=workOnReport(saved,'plot_1',3);
  assert.equal(first.money,99200);
  assert.equal(workOnReport(first,'plot_1',6),first);
  const paid=workOnReport(first,'plot_2',5);
  assert.equal(paid.money,FARE);
  assert.equal(paid.liters,s.liters);
  assert.deepEqual(paid.plots,s.plots);
  assert.equal(reportJob(paid),undefined);
  assert.ok(queueCalls(first,paid)?.phone?.includes('arrival'));
  assert.equal(flight(paid).money,0);
  assert.equal(reportJob(flight(paid)),undefined);
});

test('Sin dinero ni lluvia, S1 y la oficina bastan. No hay doble abono por quedarse quieto',()=>{
  let s:GameState=stage(2);
  s.riverWaterPct=0;
  s.course!.dry=true;
  s.publicOpinion=-100;
  for(let i=0;i<25;i++){
    const target=i%2?'office':'plot_1';
    assert.equal(reportJob(s)?.site,target);
    for(let j=0;j<300;j++)s=workOnReport(s,target,1/60);
    assert.equal(s.money,(i+1)*4000);
  }
  assert.equal(reportJob(s),undefined);
  assert(flight(s).course?.finished);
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
