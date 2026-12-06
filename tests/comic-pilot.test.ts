import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {ARRIVAL_X,ARRIVAL_FEET,canContinuePilotArrival,drawArrivalHero,oathPose,adultComicPose,childhoodPose,incidentPose,robotDeathPose,renderComicPilot} from '../src/game/comicPilot.ts';
test('Piloto: fondos de 320×180 y ocho poses independientes en RGBA',()=>{
  for(const [name,w,h] of [['childhood-bg',320,180],['oath-corrected',320,180],['childhood-actors',400,200]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
    if(name==='childhood-actors')assert.equal(b[25],6);
  }
  const frames=Array.from({length:64},(_,i)=>childhoodPose(i/10));
  assert.deepEqual([...new Set(frames.map(p=>p.kid))].sort(),[0,1,2,3]);
  assert.deepEqual([...new Set(frames.map(p=>p.robot))].sort(),[0,1,2,3]);
  assert.ok(frames.every(p=>p.robotX>=179&&p.robotX<=197));
});
test('Piloto cae al original si faltan recursos; dibuja las capas con anclaje estable',()=>{
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const a={background:img(320,180),actors:img(400,200),oath:img(320,180)};
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},fillRect(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(renderComicPilot(ctx,'childhood',1,a),true);
  assert.equal(draws.length,3);
  assert.equal(renderComicPilot(ctx,'oath',5,a),true);
  assert.equal(renderComicPilot(ctx,'plan',1,a),false);
  assert.equal(renderComicPilot(ctx,'childhood',1,{...a,actors:img(1,1)}),false);
});

test('La patada coincide con el golpe, el robot vuela y desaparece al llegar al agua',()=>{
  const a=incidentPose(3.54),b=incidentPose(4.15),c=incidentPose(4.8),d=incidentPose(5.4);
  assert.equal(a.rabbit,0);assert.equal(b.rabbit,2);
  assert.equal(b.robot,1);assert.equal(b.robotX,188);
  assert.ok(c.robotX>b.robotX&&c.robotY<b.robotY);
  assert.equal(d.robotVisible,false);
  assert.equal(incidentPose(9).rabbitVisible,false);
});
test('El conejo alterna cuatro poses y despega del suelo al entrar y huir',()=>{
  for(const [start,end] of [[0,3.55],[4.95,8.8]]){
    const samples=Array.from({length:100},(_,i)=>incidentPose(start+(end-start)*i/100));
    assert.deepEqual([...new Set(samples.map(p=>p.rabbit))].sort(),[0,1,2,3]);
    assert.ok(samples.some(p=>p.rabbitY<154));
    assert.ok(samples.some(p=>p.rabbitY===154));
    assert.ok(samples.every(p=>p.rabbitY>=149&&p.rabbitY<=154));
    assert.ok(samples.every((p,i)=>i===0||(start===0?p.rabbitX>=samples[i-1].rabbitX:p.rabbitX<=samples[i-1].rabbitX)));
  }
  assert.equal(incidentPose(3.55).rabbitX,147);
  assert.equal(incidentPose(4.95).rabbitX,168);
});
test('El robot se avería tras salpicadura y explota cuando llega el estruendo',()=>{
  assert.equal(robotDeathPose(4.29).robot,0);
  assert.equal(robotDeathPose(4.3).splash,true);
  assert.equal(robotDeathPose(5.6).boom,true);
  assert.equal(robotDeathPose(6.3).boom,false);
  assert.equal(robotDeathPose(7).robot,3);
  assert.equal(robotDeathPose(10).smoke,false);
});
test('El atlas del incidente tiene doce celdas RGBA y los dos capítulos se componen por capas',()=>{
  const b=readFileSync('public/art/intro/incident-actors.png');
  assert.equal(b.readUInt32BE(16),400);assert.equal(b.readUInt32BE(20),300);assert.equal(b[25],6);
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const assets={background:img(320,180),actors:img(400,200),oath:img(320,180),incident:img(400,300)};
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},fillRect(){},save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(renderComicPilot(ctx,'rabbit_attack',4.15,assets),true);
  assert.equal(draws.length,4);
  assert.equal(renderComicPilot(ctx,'robot_death',5.6,assets),true);
  assert.equal(draws.length,7);
  assert.equal(renderComicPilot(ctx,'rabbit_attack',4.15,{...assets,incident:undefined}),false);
});

test('Los capítulos finales tienen fondos, doce poses y autobús independientes',()=>{
  for(const [name,w,h] of [['plan-bg',320,180],['shop-bg',320,180],['launch-bg',320,180],['adult-actors',400,300],['rural-bus',150,74]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
    if(name==='adult-actors'||name==='rural-bus')assert.equal(b[25],6);
  }
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const assets={background:img(320,180),actors:img(400,200),oath:img(320,180),plan:img(320,180),shop:img(320,180),launch:img(320,180),adult:img(400,300),bus:img(150,74)};
  const ctx={drawImage(){},fillRect(){}} as unknown as CanvasRenderingContext2D;
  for(const panel of ['plan','suit_shop','launch'] as const){
    assert.equal(renderComicPilot(ctx,panel,5.2,assets),true);
    assert.equal(renderComicPilot(ctx,panel,5.2,{...assets,adult:undefined}),false);
  }
  assert.equal(renderComicPilot(ctx,'launch',5.2,{...assets,bus:undefined}),false);
});
test('Noticia, cobro y llegada siguen tiempos narrativos; el autobús sale una sola vez',()=>{
  assert.equal(adultComicPose(1.15).plan,1);
  assert.equal(adultComicPose(5.2).plan,2);
  assert.equal(adultComicPose(5).tailor,1);
  assert.equal(adultComicPose(2.3).heroVisible,false);
  assert.equal(adultComicPose(2.4).heroVisible,true);
  assert.equal(adultComicPose(4.6).busVisible,false);
  assert.equal(adultComicPose(6).heroWalking,false);
  assert.equal(adultComicPose(6).heroX,adultComicPose(30).heroX);
});

test('Juramento: anticipación, gesto de padres y relámpago único en el tiempo del trueno',()=>{
  assert.equal(oathPose(4).kid,0);
  assert.equal(oathPose(4.8).kid,1);
  assert.equal(oathPose(5).kid,2);
  assert.equal(oathPose(5).lightning,true);
  assert.equal(oathPose(5.18).lightning,false);
  assert.equal(oathPose(7.2).father,2);
  assert.equal(oathPose(7.2).mother,2);
  assert.equal(oathPose(15).father,3);
});
test('Juramento: capas completas y respaldo de la ilustración aprobada',()=>{
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const assets={background:img(320,180),actors:img(400,200),oath:img(320,180),oathBackground:img(320,180),oathActors:img(480,360)};
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},fillRect(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(renderComicPilot(ctx,'oath',5.1,assets),true);
  assert.equal(draws.length,4);
  draws.length=0;
  assert.equal(renderComicPilot(ctx,'oath',5.1,{...assets,oathActors:undefined}),true);
  assert.equal(draws.length,1);
  for(const [name,w,h] of [['oath-bg',320,180],['oath-actors',480,360]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);
    if(name==='oath-actors')assert.equal(b[25],6);
  }
});

test('Llegada: el reposo conserva el ancla final de la viñeta y exige recursos completos',()=>{
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const a={background:img(320,180),actors:img(400,200),oath:img(320,180),launch:img(320,180),adult:img(400,300),arrivalIdle:img(100,100)};
  assert.equal(adultComicPose(30).heroX,ARRIVAL_X);
  assert.equal(canContinuePilotArrival(a),true);
  assert.equal(canContinuePilotArrival({...a,arrivalIdle:undefined}),false);
  const draws:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){draws.push(args)},save(){},restore(){},translate(){},scale(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(drawArrivalHero(ctx,a,ARRIVAL_X,ARRIVAL_FEET,false,10),true);
  assert.equal(draws[0][0],a.arrivalIdle);
  assert.equal(draws[0][2],Math.round(ARRIVAL_FEET-96*.85));
  assert.equal(drawArrivalHero(ctx,a,ARRIVAL_X,ARRIVAL_FEET,true,10,'left'),true);
  assert.equal(draws[1][0],a.adult);
  const b=readFileSync('public/art/intro/arrival-idle.png');
  assert.equal(b.readUInt32BE(16),100);assert.equal(b.readUInt32BE(20),100);assert.equal(b[25],6);
});

test('El candidato de llegada usa directamente el atlas jugable y mantiene ancla y ciclo',()=>{
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const a={background:img(320,180),actors:img(400,200),oath:img(320,180),adult:img(400,300),arrivalIdle:img(100,100),canonicalHero:img(720,450)};
  const calls:unknown[][]=[];
  const ctx={drawImage(...args:unknown[]){calls.push(args)},save(){},restore(){},translate(...args:unknown[]){calls.push(args)},scale(){}} as unknown as CanvasRenderingContext2D;
  assert.equal(drawArrivalHero(ctx,a,ARRIVAL_X,ARRIVAL_FEET,true,.25),true);
  assert.deepEqual(calls[0],[ARRIVAL_X,ARRIVAL_FEET]);
  assert.equal(calls[1][0],a.canonicalHero);
  assert.equal(calls[1][1],360);
  assert.equal(calls[1][2],150);
  assert.equal(calls.length,2); // no detached bucket overlay
});

test('Carretera: entrada y salida hacia la derecha, parada y descenso en acera',async()=>{
  const {roadArrivalPose,ROAD_BUS}=await import('../src/game/comicPilot.ts');
  const poses=Array.from({length:151},(_,i)=>roadArrivalPose(i/10));
  assert.ok(poses.every((p,i)=>i===0||p.busX>=poses[i-1].busX));
  assert.equal(roadArrivalPose(0).busX,-ROAD_BUS.width);
  assert.equal(roadArrivalPose(2.4).busX,ROAD_BUS.stopX);
  assert.equal(roadArrivalPose(5.3).busX,ROAD_BUS.stopX);
  assert.equal(roadArrivalPose(3).doorOpen,true);
  assert.equal(roadArrivalPose(3).heroVisible,false);
  assert.equal(roadArrivalPose(3.8).heroWalking,true);
  assert.equal(roadArrivalPose(6).doorOpen,false);
  assert.equal(roadArrivalPose(5.4).heroFeet,ARRIVAL_FEET);
  assert.equal(roadArrivalPose(5.4).heroX,ARRIVAL_X);
  assert.equal(roadArrivalPose(9.65).busVisible,false);
  assert.ok(roadArrivalPose(9.65).busX>320);
  const b=readFileSync('public/art/intro/launch-road-bg.png');
  assert.equal(b.readUInt32BE(16),640);assert.equal(b.readUInt32BE(20),360);
});

test('Llegada: velocidad continua al detenerse, puerta gradual y descenso antes de partir',async()=>{
  const {roadArrivalPose,ROAD_BUS}=await import('../src/game/comicPilot.ts');
  assert.ok(roadArrivalPose(2.39).speed<1);
  assert.equal(roadArrivalPose(2.4).speed,0);
  assert.equal(roadArrivalPose(ROAD_BUS.departAt).speed,0);
  assert.ok(roadArrivalPose(2.85).door>0&&roadArrivalPose(2.85).door<1);
  assert.equal(roadArrivalPose(3.1).door,1);
  assert.equal(roadArrivalPose(3.6).heroFront,true);
  assert.equal(roadArrivalPose(4.1).heroFeet,ARRIVAL_FEET);
  assert.equal(roadArrivalPose(4.5).heroFront,false);
  assert.equal(roadArrivalPose(5.5).heroX,ARRIVAL_X);
  assert.equal(roadArrivalPose(ROAD_BUS.departAt).door,0);
});

test('Traje y descenso: poses intermedias de producción, cronología y atlas RGBA',async()=>{
  const {suitTransitionFrame,descentTransitionFrame}=await import('../src/game/comicPilot.ts');
  assert.deepEqual([0,2.4,4.2,6.3,18].map(suitTransitionFrame),[0,1,2,3,3]);
  assert.deepEqual([3.2,3.45,3.75,4.05,5].map(descentTransitionFrame),[0,1,2,3,3]);
  const b=readFileSync('public/art/intro/transition-actors.png');
  assert.equal(b.readUInt32BE(16),720);assert.equal(b.readUInt32BE(20),300);assert.equal(b[25],6);
});

test('Infancia ampliada: ocho poses por actor y ancla original',async()=>{
  const {expandedChildhoodPose}=await import('../src/game/comicPilot.ts');
  const atlas=readFileSync('public/art/intro/childhood-actors-expanded.png');
  assert.equal(atlas.readUInt32BE(16),800);assert.equal(atlas.readUInt32BE(20),200);assert.equal(atlas[25],6);
  const samples=Array.from({length:320},(_,i)=>expandedChildhoodPose(i/100));
  for(const actor of ['kid','robot'] as const)assert.deepEqual([...new Set(samples.map(p=>p[actor]))].sort(),[0,1,2,3,4,5,6,7]);
  assert.ok(samples.every((p,i)=>p.robotX===childhoodPose(i/100).robotX));
});

test('Megaexplosión: doce imágenes, anticipación, impacto sincronizado y disipación',async()=>{
  const {robotExplosionPose,ROBOT_EXPLOSION_BEAT}=await import('../src/game/comicPilot.ts');
  const atlas=readFileSync('public/art/intro/robot-explosion.png');
  assert.equal(atlas.readUInt32BE(16),768);assert.equal(atlas.readUInt32BE(20),432);assert.equal(atlas[25],6);
  assert.equal(robotExplosionPose(5.59),null);
  assert.equal(robotExplosionPose(6.54)?.frame,0);
  assert.equal(robotExplosionPose(ROBOT_EXPLOSION_BEAT)?.frame,1);
  assert.equal(robotExplosionPose(ROBOT_EXPLOSION_BEAT)?.shake,1);
  assert.equal(robotExplosionPose(7)?.shake,0);
  const frames=new Set(Array.from({length:420},(_,i)=>robotExplosionPose(5.6+i/100)?.frame));
  assert.equal(frames.size,12);
  assert.ok(robotExplosionPose(9.75)!.alpha<.2);
  assert.equal(robotExplosionPose(9.8),null);
});

test('La luz de la explosión alcanza su máximo con el estruendo y se desvanece',async()=>{
  const {robotExplosionLight,ROBOT_EXPLOSION_BEAT}=await import('../src/game/comicPilot.ts');
  assert.equal(robotExplosionLight(6.54),0);
  assert.equal(robotExplosionLight(ROBOT_EXPLOSION_BEAT),1);
  assert.ok(robotExplosionLight(7)>robotExplosionLight(7.5));
  assert.equal(robotExplosionLight(8.36),0);
});

test('Incidente ampliado: seis poses de carrera sin patada sin modificar trayectoria ni golpe',async()=>{
  const {expandedIncidentPose,expandedRobotDeathPose}=await import('../src/game/comicPilot.ts');
  const b=readFileSync('public/art/intro/incident-actors-expanded.png');
  assert.equal(b.readUInt32BE(16),800);assert.equal(b.readUInt32BE(20),300);assert.equal(b[25],6);
  for(const [start,end] of [[0,3.55],[4.95,9]]){
    const times=Array.from({length:400},(_,i)=>start+(end-start)*i/400);
    assert.deepEqual([...new Set(times.map(t=>expandedIncidentPose(t).rabbit))].sort(),[0,1,2,3,6,7]);
    for(const t of times){const p=expandedIncidentPose(t),q=incidentPose(t);assert.equal(p.rabbitX,q.rabbitX);assert.equal(p.rabbitY,q.rabbitY);assert.equal(p.robotX,q.robotX);}
  }
  assert.equal(expandedIncidentPose(4.15).rabbit,4);
  assert.equal(expandedIncidentPose(5.4).robotVisible,false);
  assert.equal(expandedRobotDeathPose(4.3).splash,true);
  assert.equal(expandedRobotDeathPose(7).smoke,true);
});

test('Capítulos finales: atlas adicionales RGBA y poses intercaladas sin cambiar los tiempos clave',async()=>{
  const {expandedOathPose,expandedAdultPose,expandedSuitFrame,expandedDescentFrame}=await import('../src/game/comicPilot.ts');
  for(const [name,w,h] of [['oath-actors-expanded',960,360],['adult-actors-expanded',800,300],['transition-actors-expanded',1440,300],['hero-walk-expanded',1440,150]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);assert.equal(b[25],6);
  }
  const times=Array.from({length:800},(_,i)=>i*.025);
  for(const key of ['kid','father','mother'] as const){
    assert.deepEqual([...new Set(times.map(t=>expandedOathPose(t)[key]))].sort(),key==='kid'?[0,2,3,4,5,6,7]:[0,1,2,3,4,5,6,7]);
    for(const t of times)assert.equal(Math.floor(expandedOathPose(t)[key]/2),oathPose(t)[key]);
  }
  for(const key of ['plan','shop'] as const)assert.deepEqual([...new Set(times.map(t=>expandedAdultPose(t)[key]))].sort(),[0,1,2,3,4,5,6,7]);
  assert.deepEqual([...new Set(times.map(t=>expandedAdultPose(t).tailor))].sort(),[0,1,2,3,4,5]);
  assert.deepEqual([...new Set(times.filter(t=>t<6.3).map(expandedSuitFrame))],[0,1,2,3,4,5,6,7]);
  assert.deepEqual([...new Set(times.filter(t=>t>=3.2&&t<4.15).map(expandedDescentFrame))],[0,1,2,3,4,5,6,7]);
  assert.equal(expandedOathPose(5).lightning,true);
});

test('Composición ampliada: las siete escenas renderizan y la llegada conserva ancla y respaldo',async()=>{
  const P=await import('../src/game/comicPilot.ts');
  const img=(w:number,h:number)=>({complete:true,naturalWidth:w,naturalHeight:h} as HTMLImageElement);
  const assets={background:img(320,180),actors:img(400,200),expandedChildhood:img(800,200),oath:img(320,180),oathBackground:img(320,180),oathActors:img(480,360),expandedOath:img(960,360),incident:img(400,300),expandedIncident:img(800,300),explosion:img(768,432),plan:img(320,180),shop:img(320,180),launch:img(320,180),adult:img(400,300),expandedAdult:img(800,300),bus:img(150,74),arrivalIdle:img(100,100),canonicalHero:img(720,450),roadArrival:img(640,360),transitionActors:img(720,300),expandedTransition:img(1440,300),expandedWalk:img(1440,150),rabbitMotion:img(1000,100),busDescent:img(1440,150)};
  let depth=0;
  const ctx={drawImage(image:HTMLImageElement,...args:number[]){if(args.length===8){const [x,y,w,h]=args;assert.ok(x>=0&&y>=0&&x+w<=image.naturalWidth&&y+h<=image.naturalHeight)}},fillRect(){},save(){depth++},restore(){depth--},translate(){},scale(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){}} as unknown as CanvasRenderingContext2D;
  for(const id of ['childhood','rabbit_attack','robot_death','oath','plan','suit_shop','launch'] as const){
    for(let t=0;t<18;t+=.05){assert.equal(P.renderComicPilot(ctx,id,t,assets),true);assert.equal(depth,0);}
  }
  assert.ok(P.canContinuePilotArrival(assets));
  assert.equal(P.roadArrivalPose(10).heroX,P.ARRIVAL_X);
  assert.equal(P.roadArrivalPose(10).heroFeet,P.ARRIVAL_FEET);
  assert.equal(P.roadArrivalPose(10).busVisible,false);
});

test('Prólogo predeterminado conserva comparación clásica explícita y opciones antiguas',async()=>{
  const {cinematicOptions}=await import('../src/game/comicPilot.ts');
  assert.deepEqual(cinematicOptions(''),{pilot:true,canonical:true,road:true});
  assert.deepEqual(cinematicOptions('?intro=piloto&protagonista=canon&llegada=carretera'),{pilot:true,canonical:true,road:true});
  assert.deepEqual(cinematicOptions('?intro=clasico'),{pilot:false,canonical:false,road:false});
  assert.deepEqual(cinematicOptions('?protagonista=clasico&llegada=clasica'),{pilot:true,canonical:false,road:false});
});

test('Rabbit dedicated atlas: gait uses eight natural poses, kick only at impact',async()=>{
  const {rabbitMotionFrame}=await import('../src/game/comicPilot.ts');
  for(const [a,b] of [[0,3.55],[4.95,9]]){
    const frames=Array.from({length:500},(_,i)=>rabbitMotionFrame(a+(b-a)*i/500));
    assert.deepEqual([...new Set(frames)].sort(),[0,1,2,3,4,5,6,7]);
  }
  assert.equal(rabbitMotionFrame(4.15),9);
  assert.equal(rabbitMotionFrame(4.0),8);
  assert.equal(rabbitMotionFrame(4.35),3);
});

test('Bus descent has eight one-shot stages, starts inside and finishes grounded',async()=>{
  const {busDescentPose,roadArrivalPose,ARRIVAL_FEET}=await import('../src/game/comicPilot.ts');
  const frames=Array.from({length:950},(_,i)=>busDescentPose(3.2+i/1000));
  assert.deepEqual([...new Set(frames.map(p=>p.frame))],[0,1,2,3,4,5,6,7]);
  assert.ok(frames.every((p,i)=>i===0||p.feet>=frames[i-1].feet));
  assert.equal(frames[0].inside,true);
  assert.equal(frames.at(-1)?.feet,ARRIVAL_FEET);
  assert.equal(frames.at(-1)?.x,roadArrivalPose(4.15).heroX);
  for(const [name,w,h] of [['rabbit-motion',1000,100],['bus-descent',1440,150]] as const){
    const b=readFileSync('public/art/intro/'+name+'.png');
    assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);assert.equal(b[25],6);
  }
});
