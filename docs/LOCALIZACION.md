# H2O.AI — Localización ES/EN

**21 diciembre · Gota de presión / Pressure drop.** [24 temas y 37 líneas](../src/game/lake/lessons.ts). G corresponde al atajo, no a una moneda. Separar el caudal base de la flota del medidor de presión de la palanca. El tiempo, el aporte de la purga y el caudal se leen con los datos de la simulación. Conservar el chiste de la cuota de ventas.

**21 diciembre · válvulas y Turismo.** [23 temas y 35 líneas ES/EN](../src/game/lake/lessons.ts). [Catálogo de fichas y postales](../src/game/lake/tourism.ts): Caudal / Flow en L/s, Impulso / Boost en L/clic o L/click. Mantener importes localizados, leyenda de firma y progreso de cada contrato. El chiste de la última postal es restaurar la foto, no el agua. Los sellos no llevan texto.

**20 diciembre · circuito y tutorial del lago.** [19 temas, 29 líneas bilingües](../src/game/lake/lessons.ts) asociados a locutor e ID, nunca al texto traducido. Los temas conocidos se pueden volver a consultar. El [catálogo de interfaz](../src/game/lake/copy.ts) separa contratar/instalar de mejorar; indica litros que faltan para revelar el siguiente equipo sin mencionar su nombre. Conservar el doble sentido de «circulación» y el encargo de achicar la bodega, no el lago.

**20 diciembre · flota.** En el lago, crew y skiff designan ahora a la pescadora de achique y al remero del lago. Son los mismos IDs. supplies, each, nextUnit y link separan aporte actual, media, mejora marginal y sinergia. Recibos en L; caudales y ganancias en L/s.

**20 diciembre · primera cubierta jugable.** [Catálogo ES/EN del piloto](../src/game/lake/copy.ts) con claves por acción, familias por ID y nombres de toma por orden. La página usa el idioma de las preferencias al entrar. Miles y decimales regionales, k y M, «mil M» en español y «B» en inglés; consultar los totales exactos al pausar. La Bañera es un nombre propio en el casco. Las claves propuestas más abajo no son una segunda implementación.

**20 diciembre de 2026 · Lago Abundancia (base d8bc840).** Lago Abundancia requiere claves estables por acción e interlocutor en ambos catálogos desde el primer tramo. [Guion de trabajo](lago/GUION.md). Ejemplos previstos: lake.task.pump «Acciona la bomba» / “Work the pump”; lake.action.hold «Clic o mantén pulsado» / “Click or hold”; lake.intake «Toma {n} de {total}» / “Intake {n} of {total}”; lake.exit «Zarpar por tierra» / “Set sail on land”. Separar litros reales, caudal, caja, coste por lote y reserva local. Evitar «billón» como traducción de billion; localizar la escala y ofrecer cifras completas. Validar desbordamientos con números grandes, no solo las frases iniciales. No son aún cadenas de producción.

**19 diciembre · [Parcelas, PR y cierre del nivel 1](qa/CIERRE-VILLA-CUENCA-2026-12-19.md) (base 0cf3f29).** Diálogos ES/EN: cuatro salientes, opinión negativa, máxima potencia y variantes de último caudal, gastos absurdos, venta, embarque y tiempos. Los guiones están en storyCalls.ts, con estados y expresiones independientes del texto. Las claves phone.*, close.*, goal.167 y goal.deficit se traducen en ambos catálogos. El marcador {cost} incluye moneda y separadores: $49.999,75 en ES y $49,999.75 en EN. No duplicar el signo. ESCAPAR YA / ESCAPE NOW solo se ofrece en la última frase. Formato de tiempos HH:MM:SS sin reinicio a las 24 h. Revisión de cierre en ES y EN, pendiente escucha en PC.

**19 diciembre · Paseo, baile y HUD (base 449beb0).** paco.172–179 se conservan sin reescritura. Solo se añaden paco.reveal y paco.next al encabezado del paseo; la caja se calcula con el texto completo antes de revelar caracteres. En ajustes, settings.421 ahora indica transparencia y settings.hudTip explica cómo recuperar el HUD con Esc; se conserva la opacidad interna (100 menos el porcentaje mostrado).

**19 diciembre · Incremental satírico y fluidez (base 866b322).** Se actualiza menu.simulator y se incorporan las claves inc.* para velocidad, alcance, potencia, carga, ingresos, calor, cobertura máxima y volumen del rango. Los recibos agrupan litros y prima con separador decimal de cada idioma. Mantener importes numéricos independientes del texto, sin analizar cadenas para detectar hitos.

**18 diciembre · [Auditoría jugable y criterios de prueba](qa/AUDITORIA-GAMEPLAY-2026-12-18.md) (base 1bbb4fd).** La libreta usa identificadores independientes del idioma. Textos ES/EN de destinos, cierre, guardado y reserva en los catálogos. El informe de cierre muestra tiempo pendiente y déficit sin activar una tarea nueva por cada cifra.

**Onda 99.** Las claves `onda.*` cubren la oferta, el volumen, la activación y las etiquetas accesibles de los controles. Conservar el nombre de las canciones en ambos idiomas.

El juego tendrá dos idiomas en una única compilación. Español canónico y predeterminado; inglés preliminar. La elección se conserva junto con las opciones locales y no altera las partidas. La ruta de Villa Cuenca incluye prólogo, llegada, paseo, llamadas, aldeanos, objetivos y celebraciones, equipo, tiendas, servidores, HUD, avisos, opciones y final. Los 180 titulares ingleses se adaptan por ID en src/game/locales/news.en.ts, sin cambiar su selección. Inglés sigue en revisión; la demo Windows anterior no se modifica.

## Flujo de traducción

- `src/game/locales/es.ts`: claves estables por ámbito (menu, options, entry, dialogue, etc.) y texto fuente aprobado.
- `src/game/locales/en.ts`: la misma clave y sus traducciones; puede faltar una clave, en cuyo caso se ve el original.
- `src/game/i18n.ts`: `translate(language, key, values)`, `translator(language)`, `formatLocalizedNumber`, `plural`. Funciona en React y en Canvas sin dependencia del DOM.
- `npm.cmd run i18n:inventory` produce candidatos con archivo, línea y contenido. Es heurístico: revisarlo para descartar código, incluir textos ASCII y multilínea y detectar textos pintados en PNG. Puede redirigirse a TSV.
- No usar el texto español como identificador de una mecánica. Mantener IDs de parcelas, capítulos, NPC, misiones, herramientas, nombres de recursos, contratos de persistencia y lógica independientes del idioma.
- Guardar las frases completas con parámetros `{count}`, `{name}` o similares. No concatenar fragmentos traducidos para componer una oración. El test comprueba que coinciden los parámetros. Usar Intl para cifras y pluralización. Preservar la sátira, la personalidad y la información del original.
- En React, llamar al traductor con settings.language y actualizar mediante props. En Canvas, extender las opciones de render con language y resolver el texto antes de medirlo y dibujarlo; ajustar espacio y salto de líneas sin cambiar la huella física.
- En cinemática, traducir el guion aprobado por ID y recalcular la duración de escritura a partir de cada texto; mantener escenas, interpretación, anclajes y cues. Comprobar letras acentuadas, parámetros, diálogos largos, salto y botón Siguiente.

## Verificación y límites · 14 de diciembre

Los catálogos tienen paridad de claves y parámetros. Las claves numeradas son identificadores estables por ámbito, no posiciones en una lista. No renumerarlas. El prólogo resuelve el idioma antes de medir el tiempo de escritura. El renderer recibe el idioma antes de partir líneas y medir texto. Los titulares ingleses conservan el tema y la sátira, no son traducciones literales. Los nombres de canciones no cambian.

Comprobaciones en Chromium: revisión de la caja de diálogo del prólogo y del teléfono con cadenas ES/EN, recorrido de los 180 titulares EN en la caja de noticias y comprobación de botones de compra. Falta revisión lingüística integral en PC y de todas las combinaciones de resolución, escalado y densidad. No cubre rotulación incrustada en imágenes, diagnóstico interno, HTML independiente ni una pasada exhaustiva de partidas clásicas.
