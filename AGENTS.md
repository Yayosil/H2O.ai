# H2O.AI
Trabajar desde main (línea principal autorizada tras el cierre de producción cinematográfica). **Antes de cualquier tarea, leer docs/TRASPASO-IA.md**, docs/DIRECTRICES-VIGENTES.md, docs/CONTINUIDAD.md y docs/HOJA-DE-RUTA.md. Confirmar HEAD, autorización y estado actual antes de modificar el juego. La entrada actual es index.html → src/main.tsx → App.tsx. El HTML independiente conserva la edición clásica.

Conservar los diálogos de Don Paco, el préstamo del machete al finalizar el paseo, las dos matas de S1 y su construcción gratuita. Mantener IDs de parcelas y obstáculos para cargar partidas anteriores.

App coordina interacción, simulación y persistencia. types.ts contiene reglas, costes y geometría. PixelSceneRenderer compone las capas Canvas y ConceptArt carga los PNG. Mantener el anclaje de los pies y las huellas físicas independientes del tamaño del sprite. Usar los recursos de Villa Cuenca y el atlas industrial como referencias de escala, perspectiva y luz.

Verificar con npm ci, npm test, npm run lint y npm run build. Probar una partida nueva y otra guardada al tocar progresión. Registrar lo comprobado y los límites de la prueba en docs/CONTINUIDAD.md.

## Dirección del proyecto
En cada etapa, evaluar en conjunto jugabilidad, dirección artística, UI/UX, arquitectura, rendimiento y QA. Investigar la rama, el historial y el recorrido real del jugador antes de editar. Comunicar las oportunidades importantes que surjan aunque queden fuera de la petición inmediata. Distinguir los problemas observados de las hipótesis de diseño.

Cuando haya alternativas viables, explicar el efecto para el jugador, el coste de implementación y qué evidencia haría cambiar la recomendación. Priorizar según el impacto sobre la experiencia, las dependencias y el riesgo de tener que rehacer trabajo. Si se plantea revisar una decisión aprobada, identificarla y explicar las razones y consecuencias antes de sustituirla.

Cerrar cada etapa indicando qué está terminado y probado, qué problemas siguen abiertos, qué mejoras se recomiendan, cuál es el siguiente desarrollo y por qué ocupa ese lugar. Actualizar la hoja de ruta y el registro de continuidad con los resultados que cambien las prioridades.

## Continuidad artística obligatoria
Antes de proponer, generar o editar cualquier recurso visual, leer docs/COHERENCIA_VISUAL.md, docs/H2O_MASTER_VISUAL_BIBLE.md y docs/ASSET_BASELINE.json. Abrir la referencia PNG de producción aprobada y suministrarla a la generación; no diseñar personajes a partir de memoria o texto solamente. Verificar identidad, vestuario, silueta, escala y anclaje contra la referencia. Rechazar internamente las propuestas que cambien rasgos sin autorización. No modificar arte protegido ni actualizar sus huellas para silenciar pruebas sin una aprobación real y registro. Respetar la última decisión explícita del creador; los diagnósticos históricos no son instrucciones vigentes.

## Tono narrativo obligatorio
Mantener la sátira y la ironía en todas las situaciones, incluso durante el deterioro ambiental extremo. Evitar que el juego se convierta en una experiencia uniformemente depresiva: contrastar las consecuencias reales con humor visual, contradicciones absurdas, humor seco y reacciones propias del oficio y personalidad de cada personaje. La burla apunta a la hipocresía institucional, corporativa y a la normalización de lo absurdo; no a las víctimas ni al sufrimiento animal. Alternar momentos cómicos y emotivos sin convertir cada frase en un chiste. Conservar los diálogos y acciones ya protegidos de Don Paco.

## Puerta obligatoria de aprobación visual
Para cualquier diseño nuevo de arte, HUD, interfaz o cinemática: preparar una propuesta visual PNG que represente cómo se verá dentro del juego, usando arte, proporciones y contexto reales. Mostrarla al creador antes de incorporar y esperar aprobación explícita. Según aclaración del creador, «in-game» en esta etapa significa esta muestra PNG conceptual, no captura de una ejecución real; el navegador no es requisito para mostrarla. Tras aprobar, integrar en candidato y verificar técnicamente; la revisión jugable se hace cuando sea posible, incluso en su PC. Distinguir propuestas de capturas y pruebas reales. Registrar aprobación y revisión por separado; no repetir aprobaciones ya otorgadas.

## Alcance activo
PC Windows, teclado y ratón, objetivo 1920×1080, límite seleccionable 30/60 FPS (60 por defecto); no desarrollo móvil, instaladores ni nuevos benchmarks manuales durante esta fase. No introducir pantallas de carga ni esperas artificiales: el juego carga inmediatamente según el creador. HUD modular, equipamiento, H2O TV y minimapa evolutivo aprobados; paneles de construcción, mejoras y comercio aprobados tras capturas reales; notificaciones discretas y audio contextual integrados. El prólogo ampliado es predeterminado y el creador lo da por cerrado para esta fase. Pulido raster, personajes, terreno, extracción e iconografía/H2O TV integrados. Próxima etapa: validar el piloto Villa Cuenca en PC y continuar la localización por bloques; seguir TRASPASO-IA.md y docs/LOCALIZACION.md. Todos los nuevos textos de interfaz se incorporan al catálogo ES/EN; conservar IDs y reglas independientes del idioma. El menú renovado está publicado sin aprobación visual: no considerarlo aprobado y no extender su diseño por defecto a otras pantallas.


## Continuidad entre agentes
No reiniciar el proyecto ni reinterpretar decisiones aprobadas por memoria incompleta. TRASPASO-IA.md establece el corte y el siguiente paso; releer antes de delegar. Registrar hechos, hipótesis, aprobación, cambios, pruebas, límites y prioridades. No considerar los diagnósticos históricos tareas pendientes si decisiones posteriores los cerraron. Actualizar la guía de traspaso cuando cambie una prioridad o invariante.
