import {depth,HZ,type Lake} from './economy';
import {drawdown} from './hydraulics';
import {B,L,S,type Line} from './refitTalk';

const M=(es:string,en:string):Line=>['marina',es,en];
const P=(es:string,en:string):Line=>['paco',es,en];

// Marina works on the pier before we hire anyone. The radio reaches Paco
// across the lake: neither conversation depends on a purchased boat.
export const shore={
  shallows:[
    S('Jefe, Marina, la pescadora del muelle, quiere saber hasta dónde piensa bajar el agua.',
      'Boss, Marina from the fishing pier wants to know how low you plan to go.'),
    B('Hasta tocar fondo.','Right down to rock bottom.'),
    M('¿Usted o el lago?','You or the lake?'),
  ],
  paco:[
    L('Jefe, llaman por radio desde una lancha. Preguntan por un muchacho que pidió prestado un machete.',
      'Boss, a fishing boat’s calling us on the radio. They’re looking for a young man who borrowed a machete.'),
    P('¿Otra vez tú?','You again?'),
    B('¡Don Paco! ¿Cómo me reconoció desde tan lejos?','Don Paco! How did you recognise me from all the way over there?'),
    P('A ti no te vi, muchacho. Vi que el agua se iba.','I didn’t see you, son. I saw the water leaving.'),
  ],
  church:[
    S('Jefe, mire el agua junto al muelle. ¿Desde cuándo les ponen cruces a las boyas?',
      'Boss, look in the water by the pier. Since when do they put crosses on buoys?'),
    M('Es el campanario del pueblo de mi abuela. Justo al lado estaba la escuela.',
      'That’s the bell tower from my grandma’s village. Her school was right next door.'),
    S('Voy a dejar el informe un momento.','I’m going to put the report down for a minute.'),
  ],
  bell:[
    S('Dos campanadas… Pensé que era la boya.','Two rings… I thought that was the buoy.'),
    M('Mi abuela decía que con la primera guardaban los lápices. Para la segunda ya estaban todos en el patio.',
      'Grandma said the first bell meant pencils down. By the second, every kid was out in the schoolyard.'),
    B('Lucas, ¿grabaste eso?','Lucas, did you record that?'),
    L('Sí, jefe. ¿Lo mando a la IA?','Yes, boss. Should I send it to the AI?'),
    B('No. A Marina.','No. To Marina.'),
  ],
  wheels:[
    L('Jefe, abajo a la derecha… ¡vías!','Boss, bottom right… train tracks!'),
    M('El último tren sacó a las familias del valle antes de que cerraran el dique.',
      'The last train carried the families out of the valley before they closed the dam.'),
    L('Voy a guardar un par de ejes.','I’ll hang on to a couple of axles.'),
    B('Lucas, estamos en un barco.','Lucas, we’re on a boat.'),
    L('Lo sé. Y en cualquier momento me va a pedir que naveguemos sin agua.',
      'I know. Any minute now you’ll ask me to sail it without water.'),
  ],
  petition:[
    S('Jefe, llegaron los vecinos de la otra orilla. Traen firmas para que paremos las bombas.',
      'Boss, the people from across the lake are here. They’ve got a petition to shut off the pumps.'),
    B('¿Y quién les pagó el ferry?','And who paid for their ferry tickets?'),
    M('Vinimos a pie.','We walked.'),
  ],
} satisfies Record<string,Line[]>;

export type Encounter=keyof typeof shore;
// Same continuous coordinate as the shoreline. At 5.00 only a brass
// tip is out. At 5.20 the cross is legible; later the bell clears the wash.
const reveals:Record<Encounter,number>={
  shallows:2,paco:4,church:5.2,bell:6.62,wheels:7,petition:8,
};
export const encounters=Object.keys(reveals) as Encounter[];
export function isEncounter(id:string):id is Encounter {
  return Object.hasOwn(reveals,id);
}
export function discovered(s:Lake,id:Encounter){
  return drawdown(s)>=reveals[id];
}
export function currentEncounter(s:Lake,id:Encounter){
  return depth(s)===Math.floor(reveals[id])&&discovered(s,id);
}

// Comic timing comes from game time, not wall time. Crossing each end
// stop triggers one strike, including after a pause between the two.
export class SchoolBell {
  private start=-Infinity;
  private strikes=0;
  ring(tick:number){
    this.start=tick;
    this.strikes=0;
  }
  update(tick:number){
    const t=Math.max(0,(tick-this.start)/HZ);
    if(t>=2.72)return {angle:0,strike:false};
    const strike=this.strikes<2&&t>=.34+this.strikes*.68;
    if(strike)this.strikes++;
    const damping=Math.min(1,(2.72-t)/1.7);
    const angle=.16*Math.sin(Math.PI*t/.68)*damping*damping;
    return {angle,strike};
  }
}
