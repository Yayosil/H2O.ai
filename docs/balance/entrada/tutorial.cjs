const etapas=[
['Recién llegado','Manos · Machete · S1','Encuentra el río|Habla con Don Paco|Despeja las dos matas de S1','Lleva agua a S1','Acércate al río y mantén Espacio. Vuelve al servidor con la carga.'],
['Aguatero amateur','Cubeta · Botas · S2','Mejora tu acarreo|Construye S2|Reparte entre S1 y S2','Abastece dos servidores','Si sobra agua, sigue al otro depósito. No vuelvas al río con carga.'],
['Emprendedor sospechoso','Guantes · Soplador · Trabajador','Prueba los guantes|Enfría un servidor|Reparte con ayuda','Prueba la refrigeración','Acércate sin carga y mantén Espacio para abanicar el servidor.'],
['Empresario de garaje','Pico · Cubeta grande · S3','Consigue el pico|Retira la roca de S3|Abastece el nuevo centro','Despeja S3','Usa el pico junto a la roca. Conserva el machete para las matas.'],
['Jefe de explotación','Hacha · Imagen pública · S4','Despeja S4|Revisa la opinión|Prueba una campaña','Cuida tu reputación','La oficina recupera opinión. Una campaña cuesta dinero.'],
['Director de operaciones','Carretilla · Transporte III · S5','Estrena la carretilla|Reparte una sola carga|Abastece S5','Planea una ruta','Empieza por los depósitos más vacíos y reparte el sobrante.'],
['Inversionista irresponsable','Subsidios · Refrigeración · S6','Amplía tu red|Revisa el calor local|Abastece S6','Atiende el calor','Las mejoras de refrigeración actúan sobre cada servidor.'],
['Magnate de la sequía','Turbina térmica · Hardware V · S7','Instala S7|Supervisa la ribera|Revisa tus gastos','Equilibra tu red','La turbina de esta prueba enfría la red sin extraer agua.'],
['Enemigo del ecosistema','Navegación · Carretilla XL · S8 y S9','Abastece S8|Revisa los ataques|Reserva para la salida','Protege la caja','No gastes en campañas el dinero que necesitarás para salir.'],
['Visionario corporativo','S10 · Hardware VIII · Transporte VI','Gestiona la sequía|Agota el río|Compra el helicóptero','Prepara la salida','Reserva $210.000. La compra final requiere haber agotado el río.']]
function lista(n,hechos=[],litros=0,centros=0){
 const ids=n===1?['traje','rio','paco','matas','S1','agua']:etapas[n-1][2].split('|').map((_,j)=>n+'-'+j)
 const labels=n===1?['Ponte el traje','Encuentra el río','Habla con Don Paco','Despeja las dos matas','Construye S1 gratis','Lleva agua a S1']:etapas[n-1][2].split('|')
 const faltan=ids.map((id,i)=>({id,label:labels[i]})).filter(x=>!hechos.includes(x.id))
 if(n<10){
  const meta=[6,100,300,700,1450,2800,4700,8100,11800][n-1],c=[1,2,2,3,4,5,6,7,8][n-1]
  if(n>1&&centros<c)faltan.unshift({id:'lotes',label:'Abastece '+c+' centro'+(c>1?'s':'')})
  if(n>1&&litros<meta)faltan.push({id:'progreso',label:'Entrega '+Math.ceil(meta-litros)+' L más'})
 }
 return faltan.slice(0,3)
}
if(typeof module!=='undefined')module.exports={etapas,lista}
// Estado serializable para el piloto. Delta manual = litros aceptados, nunca retirados ni vertidos de más.
const umbrales=[6,100,300,700,1450,2800,4700,8100,11800],reparto=[1,2,2,3,4,5,6,7,8]
function iniciar(guardado={}){
 const {nivel=1,hechos=[],litros=0,servidos=[],avisos=[]}=guardado
 return {nivel,hechos:[...hechos],litros,servidos:[...servidos],avisos:[...avisos]}
}
function avanzar(prev,evento){
 let s=iniciar(prev)
 const log=id=>{if(!s.hechos.includes(id)){s.hechos.push(id);return true}return false}
 if(evento.tipo==='entrega'&&evento.manual&&Number.isFinite(evento.admitidos)&&evento.admitidos>0&&/^plot_([1-9]|10)$/.test(evento.id)){
  s.litros+=evento.admitidos
  if(!s.servidos.includes(evento.id))s.servidos.push(evento.id)
  log('agua')
 }
 if(evento.tipo==='tarea'&&log(evento.id)&&!evento.historica)s.avisos.push({tipo:evento.id==='S1'?'obra':'tarea',id:evento.id})
 if(evento.tipo==='hallazgo'&&log('objeto-'+evento.id))s.avisos.push({tipo:'hallazgo',id:evento.id})
 if(evento.tipo==='continuar')s.avisos.shift()
 while(s.nivel<10&&s.litros>=umbrales[s.nivel-1]&&s.servidos.length>=reparto[s.nivel-1]&&s.hechos.includes('S1')&&s.hechos.includes('paco')){
  s.nivel++;s.avisos.push({tipo:'nivel',id:s.nivel})
 }
 return s
}
function vista(s,inactividad=0){
 const n=s.nivel,actual=s.avisos[0],a=etapas[n-1]
 return {nivel:n,titulo:a[0],tareas:lista(n,s.hechos,s.litros,s.servidos.length),ayuda:inactividad>=45?a[4]:inactividad>=20?a[3]:null,pausa:['nivel','hallazgo'].includes(actual?.tipo),aviso:actual?.tipo==='nivel'?{...actual,desbloqueos:etapas[actual.id-1][1]}:actual}
}
Object.assign(module.exports,{iniciar,avanzar,vista,umbrales,reparto})
