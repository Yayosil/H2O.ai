import { GameState, getRemovedObstacleSet, getActiveSolidRects, WORLD_H, WORLD_OBSTACLES, WORLD_W } from './types';

export function isBlocked(x: number, y: number, removedSet: Set<string>, plots: GameState['plots']): boolean {
  return blockedAt(x,y,removedSet,getActiveSolidRects(plots));
}

function blockedAt(x:number,y:number,removedSet:Set<string>,solids:ReturnType<typeof getActiveSolidRects>){
  const r = 6;
  for (const rect of solids) {
    if (
      x + r > rect.x &&
      x - r < rect.x + rect.w &&
      y + r > rect.y &&
      y - r < rect.y + rect.h
    ) {
      return true;
    }
  }
  for (const obs of WORLD_OBSTACLES) {
    if (obs.kind === 'tall_grass' || removedSet.has(obs.id)) continue;
    if (
      x + r > obs.x + 2 &&
      x - r < obs.x + obs.w - 2 &&
      y + r > obs.y + 2 &&
      y - r < obs.y + obs.h - 2
    ) {
      return true;
    }
  }
  return false;
}

export function moveWithSlide(
  av: { x: number; y: number },
  nx: number,
  ny: number,
  removedSet: Set<string>,
  plots: GameState['plots']
): void {
  const cx = Math.max(20, Math.min(WORLD_W - 20, nx));
  const cy = Math.max(22, Math.min(WORLD_H - 20, ny));
  if (!isBlocked(cx, av.y, removedSet, plots)) av.x = cx;
  if (!isBlocked(av.x, cy, removedSet, plots)) av.y = cy;
}

export function detectTallGrassOverlap(x: number, y: number, removedSet: Set<string>): boolean {
  for (const obs of WORLD_OBSTACLES) {
    if (obs.kind !== 'tall_grass' || removedSet.has(obs.id)) continue;
    if (
      x + 4 > obs.x &&
      x - 4 < obs.x + obs.w &&
      y + 4 > obs.y &&
      y - 4 < obs.y + obs.h
    ) {
      return true;
    }
  }
  return false;
}

// A straight click from S10 can hit two solid server rows. Plan only on a
// Lucas request, against the same collision boxes and avatar radius as walking.
export function pathToLucas(start:{x:number;y:number},lucas:{x:number;y:number},state:GameState){
  const removed=getRemovedObstacleSet(state),solids=getActiveSolidRects(state.plots);
  const step=5,columns=Math.ceil(WORLD_W/step);
  const points=[{x:start.x,y:start.y,parent:-1}];
  const seen=new Set<number>();
  for(let i=0;i<points.length;i++){
    const p=points[i];
    if(Math.hypot(p.x-lucas.x,p.y-lucas.y)<=25){
      const path:{x:number;y:number}[]=[];
      for(let j=i;j>0;j=points[j].parent){
        const q=points[j],prev=points[q.parent];
        if(!path.length||path[0].x!==prev.x&&path[0].y!==prev.y)path.unshift({x:q.x,y:q.y});
      }
      return path;
    }
    for(const [x,y] of [[p.x-step,p.y],[p.x+step,p.y],[p.x,p.y-step],[p.x,p.y+step]]){
      const key=Math.floor(y/step)*columns+Math.floor(x/step);
      if(x<20||x>WORLD_W-20||y<22||y>WORLD_H-20||seen.has(key))continue;
      seen.add(key);
      if(!blockedAt(x,y,removed,solids))points.push({x,y,parent:i});
    }
  }
  return [];
}
