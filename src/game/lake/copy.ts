import type {fleet} from './economy';

type Text = {
  pump:string; saveUp:string; hire:string; first:string; working:string;
  stage:string; cash:string; rate:string; siphon:string; pressure:string; rush:string;
  pause:string; resume:string; water:string; shop:string; close:string; next:string;
  total:string; time:string; restart:string; confirm:string; complete:string;
  warning:string; missing:string; idle:string; max:string; dry:string; hint:string;
  shoal:string; auto:string; nextPrice:string; gain:string; held:string;
  items:Record<typeof fleet[number]['id'],string>;
  places:readonly string[];
};

export const copy:Record<'es'|'en',Text>={
  es:{
    pump:'Acciona la bomba',saveUp:'Reúne $12',hire:'Contrata a un ayudante',
    first:'Reúne 5 ayudantes',working:'¡Ya bombeamos solos!',stage:'Toma',cash:'Caja',
    rate:'Producción',siphon:'Sifón de Lucas',pressure:'Presión',rush:'¡A toda máquina!',
    pause:'Pausa',resume:'Continuar',water:'Agua restante',shop:'Taller',close:'Cerrar',next:'Próxima mejora',
    total:'Total extraído',time:'Tiempo activo',restart:'Reiniciar prueba',
    confirm:'¿Borrar solo la partida de prueba del lago y empezar de nuevo?',
    complete:'Lago Abundancia · 0 L',warning:'Sin guardado. Los datos anteriores se conservan.',
    missing:'No se pudo cargar la cubierta. Recarga para reintentar.',idle:'El sifón trabaja mientras juegas, incluso sin pulsar.',
    max:'Máx.',dry:'Lucas: «Jefe, ya sabemos por qué los barcos no traen freno de mano».',
    hint:'Clic o Espacio · Mantén para repetir',shoal:'Lucas: «Jefe, la boya acaba de tocar fondo. Antes que nosotros».',
    auto:'Lucas: «Conecté un sifón. Va cogiendo fuerza. Yo, en cambio, no».',
    nextPrice:'Coste',gain:'Ganancia',held:'Unidades',
    items:{crew:'Ayudante de achique',skiff:'Pescador reconvertido',treadle:'Bomba de pedal',crank:'Brazo de manivela',
      diesel:'Motor de arrastre',drone:'Dron de succión',tug:'Remolcador cisterna',pontoon:'Pontón de bombeo',
      reactor:'Reactor de vacío',vortex:'Garganta infinita'},
    places:['Muelle viejo','Playa del hotel','Club náutico','Banco de piedra','Paso de las islas',
      'Punta del reloj','Plaza sumergida','Estación','Dique','Fosa central']
  },
  en:{
    pump:'Work the pump',saveUp:'Earn $12',hire:'Hire a deckhand',
    first:'Hire 5 deckhands',working:'Look, no hands!',stage:'Intake',cash:'Cash',
    rate:'Output',siphon:'Lucas’s siphon',pressure:'Pressure',rush:'Full steam ahead!',
    pause:'Pause',resume:'Resume',water:'Water left',shop:'Workshop',close:'Close',next:'Next upgrade',
    total:'Total pumped',time:'Active time',restart:'Restart trial',
    confirm:'Erase this lake trial only and start over?',
    complete:'Lake Abundance · 0 L',warning:'Not saving. Previous data is safe.',
    missing:'Could not load the deck. Reload to retry.',idle:'The siphon works while you play, even without clicking.',
    max:'Max',dry:'Lucas: “Boss, I think we just found out why boats don’t have parking brakes.”',
    hint:'Click or Space · Hold to repeat',shoal:'Lucas: “Boss, the buoy just hit rock bottom. Beat us to it.”',
    auto:'Lucas: “I hooked up a siphon. It’s picking up steam. I’m running out.”',
    nextPrice:'Cost',gain:'Gain',held:'Owned',
    items:{crew:'Deckhand',skiff:'Reassigned fisher',treadle:'Pedal pump',crank:'Crank arm',diesel:'Diesel winch',
      drone:'Suction drone',tug:'Tanker tug',pontoon:'Pump pontoon',reactor:'Vacuum reactor',vortex:'Bottomless throat'},
    places:['Old pier','Hotel beach','Yacht club','Stone bank','Island passage',
      'Clock Point','Sunken square','Station','Dam','Central trench']
  }
};
