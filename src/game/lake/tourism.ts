import type {commissions} from './economy';

type Copy={
  name:string;target:string;premium:string;sign:string;terms:string;paid:string;orders:string;
  open:string;valve:string;flow:string;stroke:string;perStroke:string;switchMode:string;
  ads:Record<typeof commissions[number]['id'],{title:string;brief:string}>;
};
export const tourism:Record<'es'|'en',Copy>={
  es:{
    name:'Turismo',target:'Objetivo',premium:'Prima',sign:'Firmar contrato',
    terms:'Solo cuentan los litros que extraigas después de firmar.',
    paid:'Prima cobrada',orders:'Primas de Turismo',open:'Ver contrato de Turismo',
    valve:'Válvula del puesto',flow:'Caudal',stroke:'Impulso',perStroke:'/clic',
    switchMode:'Un modo por puesto. Puedes cambiar sin coste.',
    ads:{
      postcard:{title:'Lago impecable',brief:'Queremos una foto del lago sin contaminación.'},
      retouch:{title:'Fuera de cuadro',brief:'Borren todo lo que asome del agua. Prometimos una vista sin edificios.'},
      archive:{title:'Como en la foto',brief:'Pongan el agua de la primera foto en la última. Y que parezca reciente.'},
    },
  },
  en:{
    name:'Tourism',target:'Target',premium:'Bonus',sign:'Sign contract',
    terms:'Only water pumped after signing counts.',
    paid:'Bonus paid',orders:'Tourism bonuses',open:'View tourism contract',
    valve:'Station valve',flow:'Flow',stroke:'Boost',perStroke:'/click',
    switchMode:'One mode per station. Switch for free.',
    ads:{
      postcard:{title:'Pristine lake',brief:'We need a photo of the lake with no pollution.'},
      retouch:{title:'Out of frame',brief:'Erase anything sticking out of the water. We promised a view with no buildings.'},
      archive:{title:'As advertised',brief:'Put the water from the first photo in the last one. Make it look recent.'},
    },
  },
};
