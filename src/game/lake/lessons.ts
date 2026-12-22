import {assignment,commissions,eligibleValve,depth,extracted,fleet,Lake,PRIME_TICKS,remaining,UNIT,onDisplay} from './economy';

import {model,type Machine} from './refits';
import {hasTitan} from './titan';
import {hasFactory} from './factory';
import {L,S,B,talk,type Line} from './refitTalk';

// Nothing in the script authorises a purchase or grants progress. The same
// eligibility drives the workshop and the list of replayable introductions.
export const lessons={
  landing:[
    S('El helicóptero se quedó sin combustible. Anselmo nos presta el barco si vaciamos la bodega. Dijo «la bodega», jefe.','The chopper ran out of fuel. Anselmo says we can use his boat if we drain the hold. He said “the hold”, boss.'),
    L('Conecté su bomba al lago. Pulsa la palanca o Espacio. Si mantienes, bombea dos veces por segundo.','I hooked his pump up to the lake. Click the lever or press Space. Hold either for two strokes a second.'),
  ],
  control:[
    L('Usé el navegador del barco para el primer encargo de IA. Ahora sirve para todo menos navegar.','I ran the first AI job on the navigation computer. It does everything but navigate now.'),
    S('¿Esa cajita consume más agua que los diez servidores de Villa Cuenca? No me cabe eso en el informe.','That little box drinks more than all ten servers in Villa Cuenca? That won’t fit in my report.'),
    L('No, la caja solo controla la red. Sigue el tubo al muelle: la antigua fábrica de hielo bombea a los centros de datos en tierra.','No, it’s the controller. Follow the blue pipe to the pier. The old ice plant pumps water to data centres on shore.'),
    S('Nos pagan $1 por litro de refrigeración. El agua sale por el acueducto al otro valle. Aquí no vuelve. En el contrato dice «circulación».','We get $1 per litre of cooling water. The aqueduct sends it to the next valley. None comes back. The contract calls it “circulation”.'),
  ],
  crew:[
    S('El Taller contrata por $12 a la primera pescadora del muelle. Conoce los bajíos. Y, a diferencia de Lucas, leyó su contrato.','The Workshop hires your first local fisher for $12. She knows the shallows. Unlike Lucas, she read her contract.'),
    L('Hunde el cubo y lo vierte en el embudo. La cifra es el agua de esa descarga. Si no llega al litro, la ves en mililitros.','She dips her pail and tips it into the hopper. The number shows that load of water. Under a litre, you’ll see millilitres.'),
  ],
  upgrade:[
    L('Haz clic en la balsa para ampliar la cuadrilla. El Taller solo instala puestos nuevos. A cinco personas, el puesto produce un 45 % más.','Click the raft to expand the crew. The Workshop only installs new stations. At five workers the station gets a 45% boost.'),
    S('Una balsa representa a toda la cuadrilla. ×N cuenta las unidades. Elige un lote o Máx. y confirma el precio. Los abrazos no cotizan.','One raft stands for the whole crew. ×N counts the units. Pick a batch or Max, then confirm the price. Hugs aren’t legal tender.'),
  ],
  pressure:[
    L('La palanca aprovecha el caudal de la flota. Gana fuerza a 10, 25 y 50 de presión. A 100, el impulso base sube un 150 % durante 12 s.','The lever taps into fleet output. It gets stronger at 10, 25 and 50 pressure. At 100, the base stroke gets a 150% boost for 12 s.'),
    S('Un golpe de suerte triplica el impulso base. Tras tres segundos de descanso baja la presión. La del pueblo, ni un poquito.','A lucky hit triples the base stroke. Rest for three seconds and the pressure drops. Public pressure? Not a bit.'),
  ],
  siphon:[
    L('Reciclé el compresor del helicóptero. A los 30 segundos ceba el sifón de la borda y va ganando fuerza aunque sueltes la palanca.','I salvaged the chopper compressor. After 30 seconds it primes the siphon on the hull. It keeps building up even if you let go.'),
    S('El sifón ya cuenta en la producción. No se compra ni se mejora. Si cierras el juego, también cerramos el turno.','The siphon is included in output. No need to buy or upgrade it. Close the game and we clock out too.'),
  ],
  skiff:[
    S('El club náutico alquila el bote con remero. El motor mueve una bomba; él mantiene la toma lejos del barro. Lo están llamando «remo híbrido».','The yacht club rents out a boat and oarsman. The motor runs a pump; he keeps the intake off the mud. They call it “hybrid rowing”.'),
    L('Cada unidad da un 1 % más de bombeo base al puesto anterior, hasta el doble. «Ganancia» ya incluye la ayuda. No la cobres dos veces.','Each unit boosts the previous station’s base pumping by 1%, up to double. Gain includes that help. Don’t bill for it twice.'),
  ],
  treadle:[L('Con los pedales de las bicis acuáticas del hotel y una rueda del torno hice una bomba. El volante mantiene la succión entre pedaladas.','I built a pump from the hotel pedal boats and a lathe wheel. The flywheel keeps suction steady between strokes.')],
  crank:[
    L('Rescaté el torno de las redes. La biela convierte el giro en golpes de pistón. El pescador pidió que le devolviera al menos las redes.','I salvaged a net winch. The crank turns rotation into piston strokes. The fisherman asked for at least the nets back.'),
    L('La primera manivela viene con taller de popa. Pulsa el banco para abrirlo. La grúa levanta piezas. Los sueldos, no.','The first crank comes with a stern workshop. Click the bench to open it. The crane lifts parts. Wages stay put.'),
  ],
  diesel:[S('La cooperativa nos alquila el motor de arrastre. Ya no tira de redes: mueve tres pistones. El humo no sale en la foto del contrato.','The co-op rents us a trawler engine. It drives three pistons instead of nets. The smoke is cropped out of the contract photo.')],
  drone:[L('El hotel usaba este dron para vigilar bañistas. Le puse una bomba: aspira por la toma común y descarga en el colector. Nada de wifi.','The hotel used this drone to watch swimmers. I fitted a pump. It draws from the shared intake and feeds the manifold. No Wi-Fi.')],
  tug:[S('El puerto retiró un remolcador. Su cisterna amortigua los tirones del colector. Puesto nuevo en el Taller; después, clic en el barco rojo.','The port retired a tug. Its tank smooths surges in the manifold. Install it in the Workshop, then click the red boat to upgrade.')],
  pontoon:[
    L('Es un pontón de la vieja planta de hielo. Dos depósitos en paralelo mantienen la presión cuando cambia el nivel del lago.','This pontoon came from the old ice plant. Twin tanks keep the pressure steady as the lake level falls.'),
    S('Con el primer pontón bajan dos flotadores para que el peso no nos vuelque. En el informe puse «apoyo bilateral».','The first pontoon lowers two floats to keep those tanks from tipping us over. I filed it under “bilateral support.”'),
  ],
  reactor:[L('La cámara de vacío de la conservera baja la presión del depósito y el agua sube por la toma. Huele un poco a sardina.','The cannery’s vacuum chamber lowers the pressure in the tank to draw water up the inlet. Smells a bit like sardines.')],
  factory:[
    L('Jefe, los de la conservera nos prestaron una cámara de vacío.','Boss, the cannery lent us a vacuum chamber.'),
    B('Lucas, ¿y por qué tenemos una fábrica entera encima del barco?','Lucas, why is there an entire factory on top of my boat?'),
    L('El reactor necesita refrigeración. Me dijeron que me llevara todo lo que hiciera falta.','The reactor needs cooling. They told me to take whatever I needed.'),
    B('¿Y teníamos permiso para desmontarla?','Did we have permission to take the place apart?'),
    L('…','…'),
    B('Excelente trabajo, Lucas.','Excellent work, Lucas.'),
  ],
  vortex:[S('El dique ofrece la toma ciclónica de su draga. Se conecta al colector. La llaman «Garganta infinita». El lago sí tiene fondo.','The dam crew is offering the cyclone intake from their dredger. It feeds the manifold. They call it “Bottomless throat”. The lake has a bottom.')],
  titan:[
    L('Jefe, probé la draga. El agua entró por la manguera. El barco casi también.','Boss, I tested the dredger. It sucked the water through the hose. Almost took the boat with it.'),
    B('¿Y con esos contrapesos seguimos a flote?','And with those counterweights, we’ll still float?'),
    L('Mientras haya agua, sí.','As long as there’s water, yes.'),
    B('…Lucas, repíteme el objetivo del proyecto.','…Lucas, remind me what the point of this project is.'),
  ],
  gauge:[
    L('Cada barra mide una toma, no el lago entero. Son diez y cada una es más profunda. La raya blanca de la pared marca el nivel de cuando llegamos.','Each bar measures one intake, not the whole lake. There are ten, each deeper than the last. The white line marks the water level when we arrived.'),
    S('Pulsa a Lucas o a mí para repasar lo aprendido. Cada clic cambia de tema. La caja del barco te recuerda adónde va el agua.','Click Lucas or me to review what you’ve learned. Click again for another topic. Click the ship’s computer to trace the water.'),
  ],
  valve:[
    L('Rescaté las válvulas de la piscina del hotel. Desde la segunda toma, pulsa un puesto con cinco unidades para ajustar la suya.','I borrowed the hotel pool valves. From the second intake on, click a station with five units to set its valve.'),
    L('Caudal abre el paso automático. Impulso carga un resorte y saca más agua con cada golpe. Cambiar es gratis. La piscina ya no abre.','Flow opens the automatic line. Boost loads a spring for an extra pull on every stroke. Switching is free. The pool is closed.'),
  ],
  drop:[
    L('Instalé una válvula en el tubo de cristal. Cuando salga la gota, tienes 15 segundos para purgar el aire. Haz clic en ella o pulsa G.','I fitted a valve on the glass pipe. When the drop appears, you have 15 seconds to vent the air. Click it or press G.'),
    L('La flota bombea un 30 % extra de su caudal base durante 12 segundos. Era una medida de seguridad. Ahora tengo cuota de ventas.','The fleet gets 30% extra base flow for 12 seconds. It was a safety feature. Now I have a sales quota.'),
  ],
  postcard:[
    S('Turismo quiere una foto del lago sin contaminación. Jefe, mejor hacemos la foto hoy. Pulse el sobre para ver el contrato.','Tourism wants a shot of the lake without pollution. Boss, let’s take it today. Click the envelope to see the contract.'),
    L('Los servidores en tierra procesan la foto. Solo cuentan los litros de refrigeración desde la firma. Al entregar, nos pagan una prima.','The servers on shore process the photo. Only cooling water pumped after signing counts. They pay a bonus on delivery.'),
  ],
  retouch:[
    S('Quieren borrar el campanario de la foto. Sugerí volver a cubrirlo con agua. Dicen que sale más barato retocar el cielo.','They want the bell tower out of the photo. I suggested covering it with water again. Apparently sky is cheaper.'),
  ],
  archive:[
    S('Turismo quiere el lago tal como estaba al llegar. Le pregunté a Lucas si podía devolver el agua. Me preguntó en qué formato.','Tourism wants the lake back the way we found it. I asked Lucas if he could restore the water. He asked what file format.'),
  ],
  remote:[
    L('Jefe, ese mando viejo que enchufó en Villa… ¿por qué busca señal en todos nuestros servidores?',
      'Boss, that old remote you plugged in back in Villa… Why is it polling every server we own?'),
    B('Porque llevo diez años apretando el botón de volver. Algún día tiene que funcionar.',
      'I’ve been pressing the return button for ten years. One day it’s bound to work.'),
  ],
  partner:[
    S('Jefe, todos los encargos entrenan a la misma IA. ¿Por qué todas las facturas van a nombre de R. A. 3000?',
      'Boss, every job trains the same AI. Why is every invoice addressed to R. B. 3000?'),
    B('Mi primer socio. El único que me conoció antes del traje.',
      'My first business partner. The only one who knew me before the suit.'),
  ],
  battery:[
    L('La IA ha recuperado una voz de la memoria del mando. Dice: «Dile… a mi pila AA…».',
      'The AI recovered a voice from the remote’s memory. It says, “Tell… my AA battery…”'),
    B('«Que la amé». No le quites las pausas, Lucas. Él hablaba así.',
      '“I loved her.” Leave the pauses in, Lucas. That’s how he talked.'),
  ],
  church:[S('Esa cruz no es otra boya. Marina dice que al lado estaba su escuela. Voy a dejar el informe un momento.','That cross isn’t another buoy. Marina says her school was next door. I’m putting the report down for a moment.')],
  wheels:[L('Jefe, ahí están las vías. Voy a guardar un par de ejes. Conociéndolo, en cualquier momento me pide que naveguemos sin agua.','Boss, there are the tracks. I’ll keep a couple of axles. Knowing you, any minute now you’ll ask me to sail without water.')],
  trench:[S('Última toma. No hay que comprar nada más para terminar. He quitado la palabra «renovable» de la presentación.','Last intake. No more purchases required to finish. I’ve taken “renewable” out of the presentation.')],
} satisfies Record<string,Line[]>;
type Lesson=keyof typeof lessons;
type RefitId=`refit.${Machine}.${number}`;
export type Topic=Lesson|RefitId;

const stages=fleet.map(({id})=>talk[id].map((lines,k)=>({
  id:`refit.${id}.${k+1}` as RefitId,lines,
})));
const conversations=Object.fromEntries(stages.flat().map(row=>[row.id,row.lines]));
export const script:Record<Topic,readonly Line[]>={...lessons,...conversations};

// Only announce the body actually fitted. All unlocked variants remain in
// the crew's review, including those skipped by a large batch.
export function availableTopics(s:Lake,review=false):Topic[]{
  const topics:Topic[]=availableLessons(s);
  if(!remaining(s))return topics;
  for(const [i,n] of s.count.entries()){
    const stage=model(i,n);
    for(let j=review?0:Math.max(0,stage-1);j<stage;j++)topics.push(stages[i][j].id);
  }
  return topics;
}
export const scriptVersion=4;
export function introducedIn(id:Topic){
  if(id==='titan')return 4;
  if(id==='factory')return 3;
  return id.startsWith('refit.')||id==='remote'||id==='partner'||id==='battery'?2:1;
}
export function availableLessons(s:Lake):Lesson[]{
  if(!remaining(s))return [];
  const list:Lesson[]=['landing'];
  if(extracted(s))list.push('control');
  if(extracted(s)>=fleet[0].price*UNIT)list.push('crew');
  if(s.count[0])list.push('upgrade');
  if(s.count.some(Boolean))list.push('pressure');
  if(s.tick>=PRIME_TICKS)list.push('siphon');
  for(let i=1;i<fleet.length;i++){
    const {id}=fleet[i];
    if(s.count[i]||onDisplay(s,i))list.push(id);
    if(id==='reactor'&&hasFactory(s))list.push('factory');
    if(id==='vortex'&&hasTitan(s))list.push('titan');
  }
  const d=depth(s);
  if(d>=1)list.push('gauge');
  if(d>=3)list.push('remote');
  if(d>=5)list.push('church');
  if(d>=6)list.push('partner');
  if(d>=7)list.push('wheels');
  if(d>=9)list.push('trench','battery');
  if(s.count.some((_,i)=>eligibleValve(s,i)))list.push('valve');
  if(s.drop)list.push('drop');
  const next=assignment(s);
  commissions.forEach(({id},i)=>{
    if(s.signatures?.[i]!==undefined||next?.index===i)list.push(id);
  });
  return list;
}
