import type {GameState, PlotId} from './types';
import {PLOT_IDS} from './types';

export const FARE = 100_000;
export const REPORT_SECONDS = 5;
const REPORT_FEE = 4000;
export type Report = {site:PlotId|'office'; seconds:number};

export function touchesFare(s:GameState,cost:number){
  return !!s.course && !s.course.finished && (s.course.planCall || s.course.dry) &&
    s.money>=FARE && s.money-cost<FARE;
}

// Manual paperwork, not server production. Alternate with the office if only S1 exists.
export function reportJob(s:GameState):Report|undefined {
  const c=s.course;
  if(!c?.dry || c.finished || s.money>=FARE || !s.plots.plot_1.built)return;
  const job=c.report;
  if(job && (job.site==='office'||s.plots[job.site]?.built))return job;
  return {site:'plot_1',seconds:0};
}

export function workOnReport(s:GameState, at:Report['site']|null, dt:number):GameState {
  const c=s.course,job=reportJob(s);
  if(!c || !job || at!==job.site || !Number.isFinite(dt) || dt<=0)return s;
  const seconds=job.seconds+dt;
  if(seconds+1e-8<REPORT_SECONDS)return {...s,course:{...c,report:{...job,seconds}}};
  const sites=PLOT_IDS.filter(id=>s.plots[id].built);
  const next=job.site==='office'?'plot_1':sites.length===1?'office':sites[(sites.indexOf(job.site)+1)%sites.length];
  return {...s,money:Math.min(FARE,s.money+REPORT_FEE),course:{...c,report:{site:next,seconds:0}}};
}
