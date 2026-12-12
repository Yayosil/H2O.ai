const assert=require('node:assert/strict'),{iniciar,avanzar,vista,umbrales,reparto}=require('./tutorial.cjs')
let s=iniciar()
const event=e=>s=avanzar(s,e),task=id=>event({tipo:'tarea',id,historica:true})
for(const id of ['traje','rio','paco','matas','S1','S1','2-1'])task(id)
assert.equal(vista(s).tareas.length,1)
for(const manual of [true,false])event({tipo:'entrega',id:'plot_1',manual,admitidos:manual?0:5000})
assert.equal(s.nivel,1);assert.equal(s.litros,0)
for(let i=0;i<9;i++){
 let delta=umbrales[i]-s.litros
 while(delta>0){let x=Math.min(6,delta);event({tipo:'entrega',id:'plot_'+reparto[i],admitidos:x,manual:true});delta-=x}
 assert.equal(s.nivel,i+2);assert(vista(s).pausa);assert(vista(s).aviso.desbloqueos)
 assert(vista(s).tareas.length<=3);assert(!vista(s).tareas.some(x=>x.id==='2-1'))
 s=iniciar(JSON.parse(JSON.stringify(s)));event({tipo:'continuar'});assert(!vista(s).pausa)
 assert(!vista(s).aviso);assert(!vista(s).ayuda);assert(vista(s,46).ayuda)
}
for(let i=0;i<2;i++)event({tipo:'hallazgo',id:'pico'})
assert.equal(s.avisos.length,1)
console.log('OK: 10 niveles, 9 celebraciones, duplicados, tareas anticipadas, recarga, ayuda y pausa')
