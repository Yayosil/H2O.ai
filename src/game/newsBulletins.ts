import { DerivedStats, GameState, SERVER_PLOTS } from './types';

export type BulletinSection =
  | 'early_manual'
  | 'if_code'
  | 'blowers_heat'
  | 'haulers_water'
  | 'weather_river'
  | 'industrial_extraction'
  | 'opinion_farandula'
  | 'late_prestige';

export type BulletinTone = 'satira' | 'farandula' | 'alerta';

export interface BulletinItem {
  id: string;
  section: BulletinSection;
  tone: BulletinTone;
  tag: string;
  text: string;
  boostIf?: (ctx: BulletinContext) => boolean;
}

export interface BulletinContext {
  state: GameState;
  stats: DerivedStats;
  attackingCount: number;
  maxIfLevel: number;
  maxBlowerLevel: number;
  maxHaulerLevel: number;
  minPlotWater: number;
  maxPlotHeat: number;
}

export const NEWS_BULLETINS: BulletinItem[] = [
  {
    id: 'vo_pr_01',
    section: 'early_manual',
    tone: 'satira',
    tag: 'GREENWASHING',
    text: 'H2O.AI imprime su compromiso ambiental en papel verde. El departamento de sostenibilidad da el asunto por resuelto.',
  },
  {
    id: 'vo_pr_02',
    section: 'if_code',
    tone: 'satira',
    tag: 'INNOVACIÓN',
    text: 'La IA genera un informe sobre ahorro de agua. El informe recomienda generar otro informe.',
    boostIf: (c) => c.maxIfLevel >= 3,
  },
  {
    id: 'vo_pr_03',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'RESULTADOS',
    text: 'Accionistas celebran el crecimiento de la empresa. Vecinos preguntan si pueden beber los dividendos.',
    boostIf: (c) => c.stats.builtPlotCount >= 4,
  },
  {
    id: 'vo_pr_04',
    section: 'weather_river',
    tone: 'satira',
    tag: 'COMUNICADO OFICIAL',
    text: 'La directiva anuncia que el agua que queda en el río será considerada una oportunidad de crecimiento.',
  },
  {
    id: 'vo_pr_05',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'SOSTENIBILIDAD',
    text: 'Nuevo objetivo corporativo: alcanzar cero emisiones de disculpas antes del próximo trimestre.',
  },

  // =========================================================================
  // 1. EARLY GAME MANUAL (22 anuncios) — Manos, cubetas, mini-racks modestos
  // =========================================================================
  {
    id: 'em_01',
    section: 'early_manual',
    tone: 'satira',
    tag: 'SÁTIRA STARTUP',
    text: 'CEO inaugura centro de datos en un rincón con un alargador de 3 pesos y fe ciega.',
  },
  {
    id: 'em_02',
    section: 'early_manual',
    tone: 'satira',
    tag: 'ACARREO',
    text: 'Manual de bienvenida: "Si llevas agua con las manos, cuenta como pausa activa".',
    boostIf: (c) => (c.state.upgrades.harvest || 1) === 1,
  },
  {
    id: 'em_03',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Cantante pop llega a alfombra roja usando una cubeta vacía como bolso.',
    boostIf: (c) => (c.state.upgrades.harvest || 1) >= 2 && (c.state.upgrades.harvest || 1) <= 3,
  },
  {
    id: 'em_04',
    section: 'early_manual',
    tone: 'satira',
    tag: 'RRHH',
    text: 'Oferta laboral: se busca operador hidratado. Pago en experiencia y aire fresco.',
  },
  {
    id: 'em_05',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BOMBAZO! Actor niega romance con su tostadora inteligente: "Solo somos amigos".',
  },
  {
    id: 'em_06',
    section: 'early_manual',
    tone: 'satira',
    tag: 'TECH HUMILDE',
    text: 'Vecinos celebran que el mini-servidor hace menos ruido que la licuadora de Carmen.',
  },
  {
    id: 'em_07',
    section: 'early_manual',
    tone: 'satira',
    tag: 'ECOLOGÍA',
    text: 'Don Paco confirma que con dos cubetas al día las truchas ni se dan por enteradas.',
  },
  {
    id: 'em_08',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Influencer lanza rutina "Carretilla Fit": 10 viajes al río para tonificar la culpa.',
    boostIf: (c) => (c.state.upgrades.harvest || 1) >= 4,
  },
  {
    id: 'em_09',
    section: 'early_manual',
    tone: 'satira',
    tag: 'PR INICIAL',
    text: 'Folleto corporativo promete revolucionar el planeta desde una parcela sin techo.',
  },
  {
    id: 'em_10',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Revista del corazón: ¿qué celebridad escondió 4 litros de agua en su camerino?',
  },
  {
    id: 'em_11',
    section: 'early_manual',
    tone: 'satira',
    tag: 'INVERSIÓN',
    text: 'Ángel inversor confunde el balde de agua con tecnología cuántica y firma un cheque.',
    boostIf: (c) => (c.state.upgrades.harvest || 1) >= 2,
  },
  {
    id: 'em_12',
    section: 'early_manual',
    tone: 'satira',
    tag: 'OPERACIÓN',
    text: 'El servidor #1 procesa 12 tokens por minuto mientras pide agua por señas.',
  },
  {
    id: 'em_13',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Estrella de telenovela demanda al viento por despeinarla frente al río local.',
  },
  {
    id: 'em_14',
    section: 'early_manual',
    tone: 'satira',
    tag: 'MADRUGADA',
    text: 'Acarreo artesanal: el 40% del agua se derrama en el camino, el resto es ganancia.',
    boostIf: (c) => (c.state.upgrades.harvest || 1) === 1,
  },
  {
    id: 'em_15',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Paparazzis captan a galán comprando botas ergonómicas en tienda de barrio.',
    boostIf: (c) => c.state.upgrades.boots >= 1,
  },
  {
    id: 'em_16',
    section: 'early_manual',
    tone: 'satira',
    tag: 'DIETA TECH',
    text: 'Nuevo hito: 6 litros de río invertidos para saber si hoy llueve mirando al cielo.',
  },
  {
    id: 'em_17',
    section: 'early_manual',
    tone: 'satira',
    tag: 'LOGÍSTICA',
    text: 'La carretilla corporativa recibe placa de "Vehículo Cero Emisiones (de sueldo)".',
    boostIf: (c) => (c.state.upgrades.harvest || 1) >= 4,
  },
  {
    id: 'em_18',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'DJ famoso remixa el sonido de cubetas chocando y lo llama "Hydro House".',
  },
  {
    id: 'em_19',
    section: 'early_manual',
    tone: 'satira',
    tag: 'AUDITORÍA',
    text: 'Inspectora Solís visita la parcela #1 y pregunta si eso es una IA o un microondas.',
  },
  {
    id: 'em_20',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ÚLTIMA HORA! Exchica reality abre podcast sobre cómo hidratar tus chakras gratis.',
  },
  {
    id: 'em_21',
    section: 'early_manual',
    tone: 'satira',
    tag: 'GARAGE TECH',
    text: 'Comunicado: "Empezamos humildes, pero algún día secaremos un océano entero".',
  },
  {
    id: 'em_22',
    section: 'early_manual',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Chef gourmet vende cubitos de hielo del río a $400 bajo el nombre "Agua Cruda".',
  },

  // =========================================================================
  // 2. CÓDIGO "IF" Y EXPANSIÓN DE PARCELAS (22 anuncios)
  // =========================================================================
  {
    id: 'if_01',
    section: 'if_code',
    tone: 'satira',
    tag: 'CÓDIGO "if"',
    text: 'Arquitectura revelada: la "IA" consiste en 47 condicionales "if/else" escritos a las 3 AM.',
  },
  {
    id: 'if_02',
    section: 'if_code',
    tone: 'satira',
    tag: 'DEV DIARIO',
    text: 'Becario Lucas agrega un "if (calor > 90) no_explotes();" y pide aumento simbólico.',
  },
  {
    id: 'if_03',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡EXCLUSIVA! Pareja de famosos admite que su terapia usa un árbol de "if/else" pirata.',
  },
  {
    id: 'if_04',
    section: 'if_code',
    tone: 'satira',
    tag: 'CÓDIGO "if"',
    text: 'Récord mundial: función principal alcanza 18 niveles de indentación hacia la derecha.',
    boostIf: (c) => c.maxIfLevel >= 3,
  },
  {
    id: 'if_05',
    section: 'if_code',
    tone: 'satira',
    tag: 'STACKOVERFLOW',
    text: 'Actualización v1.4: se copió código de un foro de 2011 y nadie sabe por qué cobra tokens.',
    boostIf: (c) => c.maxIfLevel >= 3,
  },
  {
    id: 'if_06',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Cantante estrena álbum escrito con un "Prompt Mágico" que solo rima "agua" con "fragua".',
    boostIf: (c) => c.maxIfLevel >= 4,
  },
  {
    id: 'if_07',
    section: 'if_code',
    tone: 'satira',
    tag: 'CÓDIGO "if"',
    text: 'Cada "if" nuevo consume medio litro extra para decidir si un gato tiene cinco patas.',
  },
  {
    id: 'if_08',
    section: 'if_code',
    tone: 'satira',
    tag: 'PARCELAS',
    text: 'Inmobiliaria celebra la apertura de nuevas parcelas donde antes pastaban conejos.',
    boostIf: (c) => c.stats.builtPlotCount >= 2,
  },
  {
    id: 'if_09',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡CHISME! Influencer rompe con su novio porque olvidó cerrar una llave "else".',
  },
  {
    id: 'if_10',
    section: 'if_code',
    tone: 'satira',
    tag: 'TRY / CATCH',
    text: 'Ingeniería envuelve todo el centro de datos en un gigante "try/catch" silencioso.',
    boostIf: (c) => c.maxIfLevel >= 6,
  },
  {
    id: 'if_11',
    section: 'if_code',
    tone: 'satira',
    tag: 'TOKENS',
    text: 'Estudio revela que el 80% de los tokens se gastan en dibujar gatos con seis dedos.',
  },
  {
    id: 'if_12',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Modelo virtual generada con 400 "if" anidados firma contrato millonario de champú.',
    boostIf: (c) => c.maxIfLevel >= 5,
  },
  {
    id: 'if_13',
    section: 'if_code',
    tone: 'satira',
    tag: 'BUGS',
    text: 'Nota de parche: si quitas ese comentario vacío en la línea 42, se apaga el servidor #2.',
  },
  {
    id: 'if_14',
    section: 'if_code',
    tone: 'satira',
    tag: 'MEMES IA',
    text: 'Consumo récord: 900 litros evaporados para resumir un audio de WhatsApp de 8 segundos.',
  },
  {
    id: 'if_15',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Actor confiesa llorando: "Mis mejores diálogos eran puro copy-paste sin leer".',
  },
  {
    id: 'if_16',
    section: 'if_code',
    tone: 'satira',
    tag: 'DEPLOY VIERNES',
    text: 'Alerta interna: alguien hizo push directo a producción un viernes a las 18:55.',
  },
  {
    id: 'if_17',
    section: 'if_code',
    tone: 'satira',
    tag: 'ESPAGUETI',
    text: 'Chef italiano demanda a H2O.AI por plagio en su diagrama de código espagueti.',
    boostIf: (c) => c.maxIfLevel >= 2,
  },
  {
    id: 'if_18',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Presentadora de TV lanza su propia IA: solo responde "Depende" con distinta fuente.',
  },
  {
    id: 'if_19',
    section: 'if_code',
    tone: 'satira',
    tag: 'SINGULARIDAD',
    text: 'Filósofos debaten si 10,000 "if" juntos ya califican como consciencia laboral.',
    boostIf: (c) => c.maxIfLevel >= 7,
  },
  {
    id: 'if_20',
    section: 'if_code',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Filtración VIP: famoso usa IA del campus para inventar excusas cuando llega tarde.',
  },
  {
    id: 'if_21',
    section: 'if_code',
    tone: 'satira',
    tag: 'REFACTOR',
    text: 'Promesa de la directiva: "En el próximo trimestre limpiamos los if". (Hace 4 años).',
  },
  {
    id: 'if_22',
    section: 'if_code',
    tone: 'satira',
    tag: 'BENCHMARK',
    text: 'Nuevo récord: la parcela responde "Sí" en 8K gastando la piscina de un hotel.',
    boostIf: (c) => c.stats.builtPlotCount >= 4,
  },

  // =========================================================================
  // 3. SOPLADORES Y CALOR CRÍTICO (22 anuncios)
  // =========================================================================
  {
    id: 'bl_01',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'SOPLADORES',
    text: 'Innovación térmica: contratado empleado para soplar los racks con la boca.',
    boostIf: (c) => c.maxBlowerLevel >= 1 && c.maxBlowerLevel <= 2,
  },
  {
    id: 'bl_02',
    section: 'blowers_heat',
    tone: 'alerta',
    tag: 'OLA DE CALOR',
    text: 'Termómetro de Villa Cuenca marca récord; empresa culpa al "cambio de look del sol".',
    boostIf: (c) => c.maxPlotHeat >= 55,
  },
  {
    id: 'bl_03',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡GLAMOUR! Diva de pasarela impone moda del abanico de papel reciclado de RRHH.',
    boostIf: (c) => c.maxBlowerLevel >= 3 && c.maxBlowerLevel <= 4,
  },
  {
    id: 'bl_04',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'SOPLADORES',
    text: 'Sindicato pide descanso para cachetes acalambrados tras turno de 8 horas soplando.',
    boostIf: (c) => c.maxBlowerLevel >= 1 && c.maxBlowerLevel <= 2,
  },
  {
    id: 'bl_05',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'TECNOLOGÍA',
    text: 'Departamento de IT celebra gran salto: reemplazan pulmones humanos por abanico doble.',
    boostIf: (c) => c.maxBlowerLevel >= 3,
  },
  {
    id: 'bl_06',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Influencer vende "Aire Soplado por Dev" en frasco edición limitada.',
  },
  {
    id: 'bl_07',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'VENTILACIÓN',
    text: 'Por fin llega el ventilador recargable USB; trae 3 velocidades y un LED esperanzador.',
    boostIf: (c) => c.maxBlowerLevel >= 5,
  },
  {
    id: 'bl_08',
    section: 'blowers_heat',
    tone: 'alerta',
    tag: 'ALERTA TÉRMICA',
    text: 'Los racks están tan tibios que los pájaros ya traen masa para hornear pan encima.',
    boostIf: (c) => c.maxPlotHeat >= 75,
  },
  {
    id: 'bl_09',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Cantante cancela show por "calor misterioso" justo al lado de las parcelas activas.',
  },
  {
    id: 'bl_10',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'RRHH',
    text: 'Beneficio corporativo: el ventilador recargable se carga solo en tu horario libre.',
    boostIf: (c) => c.maxBlowerLevel >= 5,
  },
  {
    id: 'bl_11',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'CLIMATOLOGÍA',
    text: 'Comunicado: "El vapor blanco no es calentamiento, es el alma feliz de los servidores".',
  },
  {
    id: 'bl_12',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡VIRAL! Bailarín usa un abanico gigante de centro de datos en plena gala musical.',
    boostIf: (c) => c.maxBlowerLevel >= 3 && c.maxBlowerLevel <= 4,
  },
  {
    id: 'bl_13',
    section: 'blowers_heat',
    tone: 'alerta',
    tag: 'SOBRECALENTADO',
    text: '¡CRÍTICO! Un servidor superó los 95° y el operador intenta enfriarlo a gritos.',
    boostIf: (c) => c.maxPlotHeat >= 85 || c.state.overheated,
  },
  {
    id: 'bl_14',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'SOPLADORES',
    text: 'Manual del Soplador Nv.2: "Inhale por la nariz, exhale por la boca sobre el CPU".',
    boostIf: (c) => c.maxBlowerLevel <= 2,
  },
  {
    id: 'bl_15',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Revista estética recomienda "cachetes turbo" como tratamiento natural sin cirugía.',
    boostIf: (c) => c.maxBlowerLevel === 2,
  },
  {
    id: 'bl_16',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'ENERGÍA',
    text: 'Se estudia conectar los sopladores de espalda para generar una brisa perpetua.',
  },
  {
    id: 'bl_17',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Famoso posa en playa desierta sin saber que en realidad es el patio de Villa Cuenca.',
  },
  {
    id: 'bl_18',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'TERMODINÁMICA',
    text: 'Abuelo Mateo descubre que sus tomates maduran en 4 minutos junto a la parcela #3.',
  },
  {
    id: 'bl_19',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'VENTILADOR PRO',
    text: 'Soplador Nv.6 presume batería de litio: "Ya ni respiro hondo, solo apunto y listo".',
    boostIf: (c) => c.maxBlowerLevel >= 5,
  },
  {
    id: 'bl_20',
    section: 'blowers_heat',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ROBO DE CÁMARA! Actor presume ventilador de mano de lujo robado a un servidor.',
    boostIf: (c) => c.maxBlowerLevel >= 5,
  },
  {
    id: 'bl_21',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'MICROCLIMA',
    text: 'Meteorólogo local renuncia tras detectar verano tropical exclusivo sobre los racks.',
  },
  {
    id: 'bl_22',
    section: 'blowers_heat',
    tone: 'satira',
    tag: 'MANTENIMIENTO',
    text: 'Falta contratar sopladores: los servidores sudan más silicio que el operador.',
    boostIf: (c) => c.maxPlotHeat >= 50 && c.maxBlowerLevel === 0,
  },

  // =========================================================================
  // 4. ASALARIADOS ACARREADORES Y AGUA BAJA (22 anuncios)
  // =========================================================================
  {
    id: 'hl_01',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'ASALARIADOS',
    text: 'Nuevo puesto junior: acarrear agua gateando desde el río por un salario emocional.',
    boostIf: (c) => c.maxHaulerLevel === 1,
  },
  {
    id: 'hl_02',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡TENDENCIA! Celebridades adoptan "El Gateo Hidratante" como el nuevo pilates VIP.',
    boostIf: (c) => c.maxHaulerLevel === 1,
  },
  {
    id: 'hl_03',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'RRHH',
    text: 'Ascenso histórico: tras 400 viajes gateando, al acarreador se le permite caminar.',
    boostIf: (c) => c.maxHaulerLevel >= 2 && c.maxHaulerLevel <= 3,
  },
  {
    id: 'hl_04',
    section: 'haulers_water',
    tone: 'alerta',
    tag: 'PARCELA SECA',
    text: '¡SED DIGITAL! Un servidor se quedó al 0% de agua y dejó de imprimir dólares.',
    boostIf: (c) => c.minPlotWater <= 5,
  },
  {
    id: 'hl_05',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'MARATÓN',
    text: 'Acarreador Nv.4 corre por la avenida con cubetas sin derramar ni una lágrima fiscal.',
    boostIf: (c) => c.maxHaulerLevel >= 4 && c.maxHaulerLevel <= 5,
  },
  {
    id: 'hl_06',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡DRAMA! Expareja famosa pelea en vivo por ver quién carga el garrafón más grande.',
  },
  {
    id: 'hl_07',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'CANGURO TECH',
    text: 'Nivel máximo de acarreo: empleado salta con bidón de 30L violando leyes físicas.',
    boostIf: (c) => c.maxHaulerLevel >= 6,
  },
  {
    id: 'hl_08',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'EFICIENCIA',
    text: 'Consultora felicita el método "Saltando con Balde": 300% más rápido que una manguera.',
    boostIf: (c) => c.maxHaulerLevel >= 6,
  },
  {
    id: 'hl_09',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Paparazzi fotografía a estrella huyendo saltando como nuestro acarreador Nv.6.',
    boostIf: (c) => c.maxHaulerLevel >= 6,
  },
  {
    id: 'hl_10',
    section: 'haulers_water',
    tone: 'alerta',
    tag: 'DÉFICIT H2O',
    text: 'Las parcelas beben más rápido que un corredor de maratón; Urge llevar agua del río.',
    boostIf: (c) => c.minPlotWater <= 35,
  },
  {
    id: 'hl_11',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'TRÁFICO',
    text: 'Congestión en la avenida oeste: tres asalariados chocan entre el río y la parcela.',
    boostIf: (c) => c.stats.builtPlotCount >= 3 && c.maxHaulerLevel >= 1,
  },
  {
    id: 'hl_12',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Cantante lanza videoclip corriendo en cámara lenta con un balde de agua del río.',
    boostIf: (c) => c.maxHaulerLevel >= 4,
  },
  {
    id: 'hl_13',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'CALZADO',
    text: 'Zapatillas "Crunch" prometen convertir ampollas en KPIs trimestrales positivos.',
    boostIf: (c) => c.state.upgrades.boots >= 1,
  },
  {
    id: 'hl_14',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'SEDE HIDRATA',
    text: 'Manual de operaciones: "Si el asalariado se tropieza, el agua cuenta como riego".',
  },
  {
    id: 'hl_15',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡EXCLUSIVA! Galán de cine confiesa que empezó su carrera gateando por la avenida.',
    boostIf: (c) => c.maxHaulerLevel === 1,
  },
  {
    id: 'hl_16',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'HIDRATACIÓN',
    text: 'Los servidores exigen agua mineral con gas; por ahora se conforman con río turbio.',
  },
  {
    id: 'hl_17',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Diseñador presenta chaleco naranja de "Asalariado Sprint" en Semana de la Moda.',
    boostIf: (c) => c.maxHaulerLevel >= 4 && c.maxHaulerLevel <= 5,
  },
  {
    id: 'hl_18',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'BONO',
    text: 'Incentivo mensual: quien entregue 1,000 litros gana una pegatina de "Empleado Líquido".',
  },
  {
    id: 'hl_19',
    section: 'haulers_water',
    tone: 'alerta',
    tag: 'ALERTA H2O',
    text: 'Aviso: varios racks muestran el icono de gota roja mientras esperan su balde.',
    boostIf: (c) => c.minPlotWater <= 25,
  },
  {
    id: 'hl_20',
    section: 'haulers_water',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Actriz asegura que nunca camina: "Solo doy saltos de 142 píxeles".',
    boostIf: (c) => c.maxHaulerLevel >= 6,
  },
  {
    id: 'hl_21',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'LOGÍSTICA',
    text: '¿Sabías que puedes contratar un asalariado en cada parcela para automatizar viajes?',
    boostIf: (c) => c.maxHaulerLevel === 0,
  },
  {
    id: 'hl_22',
    section: 'haulers_water',
    tone: 'satira',
    tag: 'BIENESTAR',
    text: 'Estudio interno afirma que cargar 22 litros corriendo reduce el estrés... del CEO.',
    boostIf: (c) => c.maxHaulerLevel >= 5,
  },

  // =========================================================================
  // 5. CLIMA, LLUVIA Y SALUD DEL RÍO (22 anuncios)
  // =========================================================================
  {
    id: 'wr_01',
    section: 'weather_river',
    tone: 'satira',
    tag: 'CLIMA LLUVIA',
    text: '¡MILAGRO! Empieza a llover y PR lo atribuye a "la magia de la Nube computacional".',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_02',
    section: 'weather_river',
    tone: 'satira',
    tag: 'LLUVIA +RÍO',
    text: 'La lluvia recarga lentamente el río; los peces suspenden la huelga por diez minutos.',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_03',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡MODA! Famosa aparece con paraguas transparente de $3,000 en medio del chaparrón.',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_04',
    section: 'weather_river',
    tone: 'alerta',
    tag: 'SEQUÍA RÍO',
    text: 'Los peces locales firman acuerdo de confidencialidad tras quedarse sin hábitat.',
    boostIf: (c) => c.stats.riverHealthPct < 45,
  },
  {
    id: 'wr_05',
    section: 'weather_river',
    tone: 'satira',
    tag: 'SEQUÍA',
    text: 'Alcalde inaugura el "Valle Seco Tecnológico" brindando con agua mineral importada.',
    boostIf: (c) => c.stats.riverHealthPct < 55,
  },
  {
    id: 'wr_06',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡POLÉMICA! Galán posa sobre lodo seco creyendo que era un spa volcánico exclusivo.',
    boostIf: (c) => c.stats.riverHealthPct < 40,
  },
  {
    id: 'wr_07',
    section: 'weather_river',
    tone: 'satira',
    tag: 'NUBLADO',
    text: 'Nubes cubren el campus; ejecutivos festejan que "ya estamos literalmente en la nube".',
    boostIf: (c) => c.state.weather?.kind === 'cloudy',
  },
  {
    id: 'wr_08',
    section: 'weather_river',
    tone: 'satira',
    tag: 'FAUNA',
    text: 'Los patos del río envían carta de renuncia colectiva y emigran a una fuente vecina.',
    boostIf: (c) => c.stats.riverHealthPct < 65,
  },
  {
    id: 'wr_09',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡CHISME! Cantante demanda a la lluvia por arruinarle el peinado antes del concierto.',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_10',
    section: 'weather_river',
    tone: 'satira',
    tag: 'EVAPORACIÓN',
    text: 'Comunicado oficial: "La evaporación es solo agua ascendiendo a nuestra Nube".',
  },
  {
    id: 'wr_11',
    section: 'weather_river',
    tone: 'alerta',
    tag: 'MULTA VERDE',
    text: 'Río bajo el 60%: inspectores aplican multa ambiental salvo que pongas macetas falsas.',
    boostIf: (c) => c.stats.riverHealthPct < 60,
  },
  {
    id: 'wr_12',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Estrella de cine adopta rana del río antes de que se quede sin charco.',
    boostIf: (c) => c.stats.riverHealthPct < 55,
  },
  {
    id: 'wr_13',
    section: 'weather_river',
    tone: 'satira',
    tag: 'METEO H2O',
    text: 'Empresa patenta la lluvia caída dentro del perímetro y cobra regalías a los charcos.',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_14',
    section: 'weather_river',
    tone: 'satira',
    tag: 'BIOLOGÍA',
    text: 'Don Paco jura que vio una trucha brillar en la oscuridad pidiendo un token.',
  },
  {
    id: 'wr_15',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BODA DEL AÑO! Pareja cancela luna de miel en río local porque "no había agua".',
    boostIf: (c) => c.stats.riverHealthPct < 35,
  },
  {
    id: 'wr_16',
    section: 'weather_river',
    tone: 'satira',
    tag: 'HIDROLOGÍA',
    text: 'El río recupera unas décimas gracias al aguacero; los servidores abren la boca.',
    boostIf: (c) => c.state.weather?.kind === 'rain',
  },
  {
    id: 'wr_17',
    section: 'weather_river',
    tone: 'satira',
    tag: 'SOL RADIANTE',
    text: 'Día soleado: cero recarga natural de lluvia y 100% de sed en los procesadores.',
    boostIf: (c) => c.state.weather?.kind === 'clear',
  },
  {
    id: 'wr_18',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Influencer de clima predice lluvia usando sus rodillas y acierta más que la IA.',
  },
  {
    id: 'wr_19',
    section: 'weather_river',
    tone: 'satira',
    tag: 'CUERVOS',
    text: 'Cuervos sustituyen a las gaviotas en el cielo; RRHH los llama "Drones Góticos".',
    boostIf: (c) => c.stats.riverHealthPct < 45 || c.state.overheated,
  },
  {
    id: 'wr_20',
    section: 'weather_river',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡EXCLUSIVA! Chef abre restaurante "Polvo de Trucha" inspirado en la sequía actual.',
    boostIf: (c) => c.stats.riverHealthPct < 30,
  },
  {
    id: 'wr_21',
    section: 'weather_river',
    tone: 'satira',
    tag: 'PRESA',
    text: 'La fuente de Villa Cuenca escupe aire tibio; empresa envía un PDF disculpándose.',
    boostIf: (c) => c.stats.riverHealthPct < 55,
  },
  {
    id: 'wr_22',
    section: 'weather_river',
    tone: 'satira',
    tag: 'PRONÓSTICO',
    text: 'Científicos rezan por una tormenta mientras el departamento de ventas pide más GPU.',
  },

  // =========================================================================
  // 6. EXTRACCIÓN INDUSTRIAL Y GREENWASHING (22 anuncios)
  // =========================================================================
  {
    id: 'in_01',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'TUBERÍA',
    text: 'Obra nocturna: aparece una tubería clandestina "decorativa" conectada al río.',
    boostIf: (c) => c.state.upgrades.pipe >= 1,
  },
  {
    id: 'in_02',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'ACUÍFERO',
    text: 'Taladro alcanza el manto freático fósil; el suelo tiembla como cafetera industrial.',
    boostIf: (c) => c.state.upgrades.aquifer >= 1,
  },
  {
    id: 'in_03',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡HIPOCRESÍA VIP! Famosa llega en jet privado para plantar un brote de plástico.',
    boostIf: (c) => c.state.upgrades.greenwash >= 1,
  },
  {
    id: 'in_04',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'GREENWASH',
    text: 'Premio "Empresa Verde del Año" patrocinado íntegramente por H2O.AI.',
    boostIf: (c) => c.state.upgrades.greenwash >= 1,
  },
  {
    id: 'in_05',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'TURBINA',
    text: 'Turbina inversa usa la agonía del río para refrigerar 10 parcelas a todo gas.',
    boostIf: (c) => c.state.upgrades.turbine >= 1,
  },
  {
    id: 'in_06',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Estrella pop pinta su mansión de verde y exige exención fiscal.',
    boostIf: (c) => c.state.upgrades.subsidy >= 1,
  },
  {
    id: 'in_07',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: '100% ECO*',
    text: 'Valla gigante anuncia "100% ECOLÓGICO*" (*en letra de 0.5 píxeles: no incluye agua).',
    boostIf: (c) => c.state.upgrades.greenwash >= 2,
  },
  {
    id: 'in_08',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'LÁGRIMAS DEV',
    text: 'Colector de lágrimas de becarios alcanza capacidad criogénica y enfría un rack.',
    boostIf: (c) => c.state.upgrades.tears >= 1,
  },
  {
    id: 'in_09',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Modelo presenta línea de bikinis hechos con lona de "césped sintético corporativo".',
    boostIf: (c) => c.state.upgrades.greenwash >= 3,
  },
  {
    id: 'in_10',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'SUBSIDIO',
    text: 'Gobierno aprueba "Micro-Beca Soberana" tras recibir retrato halagador en 4K.',
    boostIf: (c) => c.state.upgrades.subsidy >= 1,
  },
  {
    id: 'in_11',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'HELIPUERTO',
    text: 'Subsidio Nv.4 inaugura helipuerto dorado mientras los vecinos cargan garrafas.',
    boostIf: (c) => c.state.upgrades.subsidy >= 4,
  },
  {
    id: 'in_12',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BOMBAZO! Actor compra sticker verde y lo pega en su yate de 40 metros.',
  },
  {
    id: 'in_13',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'TUBERÍAS',
    text: 'Vecinos escuchan burbujeo bajo el asfalto; empresa jura que son "ardillas nadando".',
    boostIf: (c) => c.state.upgrades.pipe >= 1,
  },
  {
    id: 'in_14',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'ARBOLEDA FALSA',
    text: 'Jardinero intenta regar el nuevo árbol de plástico y descubre que no absorbe nada.',
    boostIf: (c) => c.state.upgrades.greenwash >= 1,
  },
  {
    id: 'in_15',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Cantante estrena documental ecológico patrocinado por taladro de acuíferos.',
    boostIf: (c) => c.state.upgrades.aquifer >= 1,
  },
  {
    id: 'in_16',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'AUDITORÍA',
    text: 'Inspectora Solís aprueba la planta tras recibir un bono de consultoría "verde".',
    boostIf: (c) => c.state.upgrades.subsidy >= 1,
  },
  {
    id: 'in_17',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'MEGA CAMPUS',
    text: 'Con más de 6 parcelas activas, el campus ya genera su propio código postal.',
    boostIf: (c) => c.stats.builtPlotCount >= 6,
  },
  {
    id: 'in_18',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ÚLTIMA HORA! Periodista recibe "premio al silencio" durante la gala tecnológica.',
  },
  {
    id: 'in_19',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'CRIOGENIA',
    text: 'Lágrimas de los viernes alcanzan punto de fusión cero: gran ahorro energético.',
    boostIf: (c) => c.state.upgrades.tears >= 5,
  },
  {
    id: 'in_20',
    section: 'industrial_extraction',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: 'Influencer sortea viaje en helicóptero corporativo si ignoras el nivel del río.',
    boostIf: (c) => c.state.upgrades.subsidy >= 4,
  },
  {
    id: 'in_21',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'IMPACTO',
    text: 'Informe ESG de 200 páginas usa fuente verde para demostrar sostenibilidad total.',
  },
  {
    id: 'in_22',
    section: 'industrial_extraction',
    tone: 'satira',
    tag: 'INFRAESTRUCTURA',
    text: 'Tubería maestra bombea con tal fuerza que ya aspiró dos sombreros de Don Paco.',
    boostIf: (c) => c.state.upgrades.pipe >= 5,
  },

  // =========================================================================
  // 7. OPINIÓN PÚBLICA, PROTESTAS Y CORTINA DE HUMO DE FARÁNDULA (22 anuncios)
  // =========================================================================
  {
    id: 'op_01',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'CORTINA DE HUMO',
    text: '¡URGENTE FARÁNDULA! Cantante cambia de tinte de pelo: ¡olviden las protestas!',
    boostIf: (c) => c.state.publicOpinion < 15 || c.attackingCount > 0,
  },
  {
    id: 'op_02',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BOMBAZO! ¿Boda secreta en puerta? Expertos piden NO mirar hacia Villa Cuenca.',
    boostIf: (c) => c.state.publicOpinion < 10,
  },
  {
    id: 'op_03',
    section: 'opinion_farandula',
    tone: 'alerta',
    tag: 'PROTESTAS',
    text: 'Vecinos marchan con pancartas rojas; PR sugiere regalarles tazas motivacionales.',
    boostIf: (c) => c.attackingCount > 0 || c.state.publicOpinion < 0,
  },
  {
    id: 'op_04',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Perro de famosa hereda fortuna; pueblo pregunta por el agua potable.',
  },
  {
    id: 'op_05',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'CAMPAÑA PR',
    text: 'Spot emotivo con música de piano explica que "sin agua no habría filtros de perrito".',
  },
  {
    id: 'op_06',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡EXCLUSIVA! Actriz revela su dieta de aire y buena vibra justo tras corte hídrico.',
  },
  {
    id: 'op_07',
    section: 'opinion_farandula',
    tone: 'alerta',
    tag: 'BOICOT',
    text: 'Manifestantes golpean los racks exigiendo lluvia; producción cae mientras no hagas PR.',
    boostIf: (c) => c.attackingCount > 0,
  },
  {
    id: 'op_08',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡VIRAL! Dos famosos se dejan de seguir en redes: la prensa ignora la sequía 48h.',
    boostIf: (c) => c.state.publicOpinion < 20,
  },
  {
    id: 'op_09',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'DISPERSIÓN',
    text: 'Operador dispersa manifestantes repartiéndoles códigos de descuento del 5% en IA.',
    boostIf: (c) => c.attackingCount > 0,
  },
  {
    id: 'op_10',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡REVELADO! El verdadero motivo de la pelea en los premios fue un meme mal recortado.',
  },
  {
    id: 'op_11',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'ENCUESTA',
    text: 'Encuesta pagada por la empresa afirma que el 104% del pueblo ama el zumbido nocturno.',
  },
  {
    id: 'op_12',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡MODA! Famoso aparece en pijama en el súper y acapara todos los noticieros locales.',
  },
  {
    id: 'op_13',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'RELACIONES PÚB.',
    text: 'Departamento de PR lanza campaña "Abraza un Servidor": nadie se atreve por el calor.',
  },
  {
    id: 'op_14',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡TERREMOTO MEDIÁTICO! Cantante olvida la letra de su éxito y salva la acción de H2O.AI.',
  },
  {
    id: 'op_15',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'VILLA CUENCA',
    text: 'Doña Carmen exige agua en la plaza; recibe en cambio un avatar NFT de una fuente.',
  },
  {
    id: 'op_16',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡CHISME CALIENTE! Pareja de influencers niega crisis mientras miran distinto lado.',
  },
  {
    id: 'op_17',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'CRISIS PR',
    text: 'Agencia sugiere publicar video de gatito adorable cada vez que la opinión baje de cero.',
    boostIf: (c) => c.state.publicOpinion < 0,
  },
  {
    id: 'op_18',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ÚLTIMO MINUTO! Filtran audio de actor pidiendo pizza con piña; redes en llamas.',
  },
  {
    id: 'op_19',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'MANIFIESTO',
    text: 'La empresa aclara: "No secamos el río, solo lo mudamos a una dimensión digital".',
  },
  {
    id: 'op_20',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡PRIMICIA! Exestrella infantil abre negocio de velas con olor a "Silicio Fresco".',
  },
  {
    id: 'op_21',
    section: 'opinion_farandula',
    tone: 'satira',
    tag: 'COMUNICADO',
    text: 'Nuevo lema aprobado por PR: "Menos quejas, más píxeles de felicidad corporativa".',
  },
  {
    id: 'op_22',
    section: 'opinion_farandula',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡INCREÍBLE! Famoso presume que duerme 2 horas gracias al zumbido de 10 servidores.',
  },

  // =========================================================================
  // 8. LATE GAME, NAVEGACIÓN RÁPIDA Y PRESTIGIO GLACIAR (22 anuncios)
  // =========================================================================
  {
    id: 'lg_01',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'GLACIARES',
    text: 'Plan maestro: tras agotar el río, H2O.AI evalúa importar icebergs del Ártico.',
    boostIf: (c) => c.state.liters >= 25000 || c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_02',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'IA v2.0+',
    text: 'Prestigio corporativo: derrite un glaciar milenario para duplicar tus tokens ($).',
    boostIf: (c) => c.state.prestigeCount >= 1 || c.state.liters >= 40000,
  },
  {
    id: 'lg_03',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BODA ÁRTICA! Magnate celebra fiesta privada sobre el último glaciar del campus.',
    boostIf: (c) => c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_04',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'GPS PRO',
    text: 'GPS Corporativo activo: teletransporta tu atención entre crisis en un solo clic.',
    boostIf: (c) => (c.state.upgrades.fastnav || 0) >= 1,
  },
  {
    id: 'lg_05',
    section: 'late_prestige',
    tone: 'satira',
    tag: '10/10 PARCELAS',
    text: '¡Campus completo! 10 data centers rugen al unísono generando memes hiperrealistas.',
    boostIf: (c) => c.stats.builtPlotCount >= 8,
  },
  {
    id: 'lg_06',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡EXCLUSIVA! Celebridad firma autógrafos con agua condensada de glaciar importado.',
    boostIf: (c) => c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_07',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'MONOPOLIO',
    text: 'H2O.AI compra la palabra "Agua" y cobra licencia cada vez que dices "sed".',
    boostIf: (c) => c.stats.builtPlotCount >= 7,
  },
  {
    id: 'lg_08',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'SINGULARIDAD',
    text: 'La IA alcanza la Singularidad y su primer deseo es otra ronda de subsidios estatales.',
    boostIf: (c) => c.maxIfLevel >= 7 || c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_09',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡BOMBAZO ESPACIAL! Cantante reserva asiento en próximo cohete refrigerado con río.',
  },
  {
    id: 'lg_10',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'GLACIAR',
    text: 'Pingüino polizón aparece en la orilla preguntando por qué hace tanto calor aquí.',
    boostIf: (c) => c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_11',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'ESCALA GLOBAL',
    text: 'Cotización bursátil sube un 400% tras anunciar "Nube Soberana Libre de Peces".',
  },
  {
    id: 'lg_12',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡GALA TECH! Actores brindan con copas de cristal talladas en hielo polar.',
    boostIf: (c) => c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_13',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'META 50,000L',
    text: 'Cuenta regresiva: cada litro acerca al consejo directivo a su nuevo glaciar privado.',
    boostIf: (c) => c.state.liters >= 30000,
  },
  {
    id: 'lg_14',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'NUBE SOBERANA',
    text: 'El campus ya consume tanta agua como una ciudad mediana, pero genera excelentes GIFs.',
  },
  {
    id: 'lg_15',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡ESCÁNDALO! Influencer acusa a IA v2.0 de robarle su pose de cara sorprendida.',
  },
  {
    id: 'lg_16',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'REBOOT',
    text: 'Abuelo Mateo: "¿Que ahora traen glaciares del Ártico? Ya nada me sorprende".',
    boostIf: (c) => c.state.prestigeCount >= 1,
  },
  {
    id: 'lg_17',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'EFICIENCIA EXTREMA',
    text: 'Diez asalariados sincronizados baten récord olímpico de acarreo corporativo.',
    boostIf: (c) => c.stats.builtPlotCount >= 8 && c.maxHaulerLevel >= 4,
  },
  {
    id: 'lg_18',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡PORTADA! Pareja famosa nombra a su bebé "Token" en honor al centro de datos.',
  },
  {
    id: 'lg_19',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'PRÓXIMA ERA',
    text: 'Memorando confidencial: "Cuando se acaben los glaciares, miraremos los cometas".',
  },
  {
    id: 'lg_20',
    section: 'late_prestige',
    tone: 'farandula',
    tag: 'FARÁNDULA',
    text: '¡DRAMA VIP! Diseñador crea abrigo de verano refrigerado con tubería portátil.',
  },
  {
    id: 'lg_21',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'ARCHIVO',
    text: 'Historiadores guardan una foto del río lleno en el museo de "Mitos Locales".',
  },
  {
    id: 'lg_22',
    section: 'late_prestige',
    tone: 'satira',
    tag: 'DIRECTIVA',
    text: 'Consejo aprueba bono infinito tras comprobar que la gráfica sigue subiendo hacia la derecha.',
  },
];

export function buildBulletinContext(
  state: GameState,
  stats: DerivedStats,
  attackingCount: number
): BulletinContext {
  let maxIfLevel = 1;
  let maxBlowerLevel = 0;
  let maxHaulerLevel = 0;
  let minPlotWater = 100;
  let maxPlotHeat = 0;

  for (const cfg of SERVER_PLOTS) {
    const p = state.plots[cfg.id];
    if (!p?.built) continue;
    if (p.hardwareLevel > maxIfLevel) maxIfLevel = p.hardwareLevel;
    if (p.coolingLevel > maxBlowerLevel) maxBlowerLevel = p.coolingLevel;
    if (p.tankLevel > maxHaulerLevel) maxHaulerLevel = p.tankLevel;
    if (p.water < minPlotWater) minPlotWater = p.water;
    if (p.heat > maxPlotHeat) maxPlotHeat = p.heat;
  }

  return {
    state,
    stats,
    attackingCount,
    maxIfLevel,
    maxBlowerLevel,
    maxHaulerLevel,
    minPlotWater,
    maxPlotHeat,
  };
}

/**
 * Determines which progression sections are currently active / relevant to the player's
 * current state, unlocked features, and immediate needs, and returns a ranked candidate pool
 * so announcements evolve dynamically with every new mechanic or crisis.
 */
export function getActiveBulletinPool(ctx: BulletinContext): BulletinItem[] {
  const { state, stats, attackingCount, maxIfLevel, maxBlowerLevel, maxHaulerLevel, minPlotWater, maxPlotHeat } = ctx;
  const u = state.upgrades;

  const activeSections = new Set<BulletinSection>();

  // 1. Early manual phase (always relevant early, fades slightly once pipes + many plots exist)
  if (stats.builtPlotCount <= 3 && u.pipe === 0 && state.prestigeCount === 0) {
    activeSections.add('early_manual');
  }

  // 2. "if" code & plot expansion
  if (maxIfLevel >= 2 || stats.builtPlotCount >= 2 || state.money >= 15) {
    activeSections.add('if_code');
  }

  // 3. Blowers & thermal needs
  if (maxBlowerLevel >= 1 || maxPlotHeat >= 45 || state.overheated) {
    activeSections.add('blowers_heat');
  }

  // 4. Salaried haulers & water needs
  if (maxHaulerLevel >= 1 || minPlotWater <= 45) {
    activeSections.add('haulers_water');
  }

  // 5. Weather / Rain / River drought
  if (state.weather?.kind === 'rain' || state.weather?.kind === 'cloudy' || stats.riverHealthPct < 75) {
    activeSections.add('weather_river');
  }

  // 6. Industrial extraction & greenwashing
  if (
    u.pipe >= 1 ||
    u.aquifer >= 1 ||
    u.turbine >= 1 ||
    u.tears >= 1 ||
    u.greenwash >= 1 ||
    u.subsidy >= 1 ||
    stats.builtPlotCount >= 5
  ) {
    activeSections.add('industrial_extraction');
  }

  // 7. Public opinion / protests / farándula smokescreen (always sprinkles some farándula, prioritized when opinion drops)
  if (state.publicOpinion < 28 || attackingCount > 0 || u.greenwash >= 1) {
    activeSections.add('opinion_farandula');
  }

  // 8. Late game & glacier prestige
  if (
    state.prestigeCount >= 1 ||
    state.liters >= 20000 ||
    stats.builtPlotCount >= 7 ||
    (u.fastnav ?? 0) >= 1
  ) {
    activeSections.add('late_prestige');
  }

  if (activeSections.size === 0) {
    activeSections.add('early_manual');
  }

  const matched = NEWS_BULLETINS.filter(item=>{
    if(!activeSections.has(item.section))return false;
    const level=state.course?.level;
    if(!level)return true;
    const title=item.tag+' '+item.text;
    if(item.section==='late_prestige'||/glaciar|tubería|acuífero|prestigio/i.test(title))return false;
    if(level<5&&(item.section==='haulers_water'||/asalariado|acarreador|trabajador/i.test(title)))return false;
    if(level<3&&item.section==='blowers_heat')return false;
    if(level<2&&/cubeta|botas/i.test(title))return false;
    if(level<3&&/guantes|asalariado|soplador/i.test(title))return false;
    if(level<4&&/pico/i.test(title)||level<5&&/hacha|greenwashing/i.test(title))return false;
    if(level<6&&/carretilla/i.test(title)||level<8&&/turbina/i.test(title))return false;
    return true;
  });

  // Prioritize items whose specific mechanic/need condition is currently true!
  const boosted = matched.filter((item) => item.boostIf && item.boostIf(ctx));
  const standard = matched.filter((item) => !item.boostIf || item.boostIf(ctx));

  // Keep a mix favoring live-condition bulletins while retaining full variety from active sections
  if (boosted.length >= 6) {
    // Interleave boosted + standard without duplicates
    const seen = new Set<string>();
    const combined: BulletinItem[] = [];
    const maxLen = Math.max(boosted.length, standard.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < boosted.length && !seen.has(boosted[i].id)) {
        seen.add(boosted[i].id);
        combined.push(boosted[i]);
      }
      if (i < standard.length && !seen.has(standard[i].id)) {
        seen.add(standard[i].id);
        combined.push(standard[i]);
      }
    }
    return combined;
  }

  return matched;
}

export function pickNextBulletin(
  ctx: BulletinContext,
  recentIds: string[]
): BulletinItem {
  const pool = getActiveBulletinPool(ctx);
  const recentSet = new Set(recentIds);
  const fresh = pool.filter((item) => !recentSet.has(item.id));
  const source = fresh.length > 0 ? fresh : pool;

  // Give extra weight to urgent/boosted items matching current needs
  const weighted: BulletinItem[] = [];
  for (const item of source) {
    const isBoost = item.boostIf ? item.boostIf(ctx) : false;
    const w = isBoost ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(item);
  }
  return weighted[Math.floor(Math.random() * weighted.length)] ?? NEWS_BULLETINS[0];
}
