import type {fleet} from './economy';

type Text = {
  pump:string; saveUp:string; hire:string; first:string; working:string;
  stage:string; cash:string; rate:string; siphon:string; pressure:string; rush:string;
  pause:string; resume:string; water:string; shop:string; bench:string; close:string; next:string;
  total:string; time:string; restart:string; confirm:string; complete:string;
  warning:string; missing:string; idle:string; max:string; dry:string; echo:string; boss:string; hint:string;
  untilNext:string; nextPrice:string; gain:string; held:string;
  collect:string; bonus:string;
  manual:string; review:string; route:string; roster:string;
  upgrade:string; install:string; noNew:string;
  supplies:string; nextUnit:string; link:string; each:string;
  items:Record<typeof fleet[number]['id'],string>;
  places:readonly string[];
};

export const copy:Record<'es'|'en',Text>={
  es:{
    pump:'Acciona la bomba',saveUp:'Reúne $12',hire:'Abre el taller',
    first:'Balsa: reúne 5',working:'Haz clic en el puesto para mejorarlo.',stage:'Toma',cash:'Caja',
    rate:'Producción',siphon:'Sifón de Lucas',pressure:'Presión',rush:'¡A toda máquina!',
    pause:'Pausa',resume:'Continuar',water:'Agua restante',shop:'Taller',bench:'Taller de popa',close:'Cerrar',next:'Próxima mejora',
    total:'Total extraído',time:'Tiempo activo',restart:'Reiniciar prueba',
    confirm:'¿Borrar solo la partida de prueba del lago y empezar de nuevo?',
    complete:'Lago Abundancia · 0 L',warning:'Sin guardado. Los datos anteriores se conservan.',
    missing:'No se pudo cargar la cubierta. Recarga para reintentar.',idle:'El sifón trabaja mientras juegas, incluso sin pulsar.',
    boss:'Jefe',echo:'Mando · BIP-BOP. «¿Seguimos siendo invencibles?»',
    max:'Máx.',dry:'Lucas: «Jefe, ya sabemos por qué los barcos no traen freno de mano».',
    hint:'Clic o Espacio · Mantén para repetir',untilNext:'Para el siguiente puesto faltan',
    nextPrice:'Coste',gain:'Ganancia',held:'Unidades',
    collect:'Gota de presión · Clic o G',bonus:'Caudal base de la flota',
    manual:'Lucas · Repasar explicaciones',review:'Solís · Repasar explicaciones',route:'Seguir el agua',roster:'Contratar',
    upgrade:'Mejorar',install:'Instalar',noNew:'No hay equipos nuevos. Haz clic en un puesto para mejorarlo.',
    supplies:'Aporta',nextUnit:'Siguiente',link:'Incluye sinergia',each:'Media por unidad',
    items:{crew:'Pescadora de achique',skiff:'Remero del lago',treadle:'Bomba de pedal',crank:'Brazo de manivela',
      diesel:'Motor de arrastre',drone:'Dron de succión',tug:'Remolcador cisterna',pontoon:'Pontón de bombeo',
      reactor:'Reactor de vacío',vortex:'Garganta infinita'},
    places:['Muelle viejo','Playa del hotel','Club náutico','Banco de piedra','Paso de las islas',
      'Punta del reloj','Plaza sumergida','Estación','Dique','Fosa central']
  },
  en:{
    pump:'Work the pump',saveUp:'Earn $12',hire:'Open the workshop',
    first:'Raft: hire 5',working:'Click the station to upgrade it.',stage:'Intake',cash:'Cash',
    rate:'Output',siphon:'Lucas’s siphon',pressure:'Pressure',rush:'Full steam ahead!',
    pause:'Pause',resume:'Resume',water:'Water left',shop:'Workshop',bench:'Stern workshop',close:'Close',next:'Next upgrade',
    total:'Total pumped',time:'Active time',restart:'Restart trial',
    confirm:'Erase this lake trial only and start over?',
    complete:'Lake Abundance · 0 L',warning:'Not saving. Previous data is safe.',
    missing:'Could not load the deck. Reload to retry.',idle:'The siphon works while you play, even without clicking.',
    boss:'Boss',echo:'Remote · BEEP BOOP. “Are we still invincible?”',
    max:'Max',dry:'Lucas: “Boss, I think we just found out why boats don’t have parking brakes.”',
    hint:'Click or Space · Hold to repeat',untilNext:'To unlock the next station, pump another',
    nextPrice:'Cost',gain:'Gain',held:'Owned',
    collect:'Pressure drop · Click or G',bonus:'Base fleet output',
    manual:'Lucas · Review briefings',review:'Solís · Review briefings',route:'Trace the water',roster:'Hire',
    upgrade:'Upgrade',install:'Install',noNew:'No new equipment. Click a station to upgrade it.',
    supplies:'Output',nextUnit:'Next',link:'Includes synergy',each:'Average per unit',
    items:{crew:'Bailing fisher',skiff:'Lake oarsman',treadle:'Pedal pump',crank:'Crank arm',diesel:'Diesel winch',
      drone:'Suction drone',tug:'Tanker tug',pontoon:'Pump pontoon',reactor:'Vacuum reactor',vortex:'Bottomless throat'},
    places:['Old pier','Hotel beach','Yacht club','Stone bank','Island passage',
      'Clock Point','Sunken square','Station','Dam','Central trench']
  }
};
