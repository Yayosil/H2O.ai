# H2O.AI
Trabajar desde main (línea principal autorizada tras el cierre de producción cinematográfica). Leer docs/DIRECTRICES-VIGENTES.md, docs/CONTINUIDAD.md y docs/HOJA-DE-RUTA.md antes de modificar el juego. La entrada actual es index.html → src/main.tsx → App.tsx. El HTML independiente conserva la edición clásica.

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
PC Windows, teclado y ratón, objetivo 1920×1080 y 60 FPS; no desarrollo móvil, instaladores ni nuevos benchmarks manuales durante esta fase. No introducir pantallas de carga ni esperas artificiales: el juego carga inmediatamente según el creador. HUD modular, equipamiento, H2O TV y minimapa evolutivo aprobados; paneles de construcción, mejoras y comercio aprobados tras capturas reales; notificaciones discretas y audio contextual integrados. El prólogo ampliado es predeterminado y el creador lo da por cerrado para esta fase. Próxima etapa: pulido raster, sujeto a aprobación PNG; seguir la nueva secuencia de HOJA-DE-RUTA.md. El menú renovado está publicado sin aprobación visual: no considerarlo aprobado y no extender su diseño por defecto a otras pantallas.


## 6 de diciembre · Prioridad vigente: coherencia visual integral
La hoja de ruta activa de HOJA-DE-RUTA.md prevalece sobre prioridades históricas. Main conserva el juego estable y la cinemática cerrada por el creador; no reabrir su contenido. El candidato raster `preview/pulido-visual-2026-12-06` está desarrollado pero aún no aprobado visualmente ni integrado; `?visual=suave` es opt-in en esa rama. Prohibido aplicar desenfoque global, reescalar indiscriminadamente PNG o igualar estaturas naturales. Conservar arte protegido, proporciones, anclajes, huellas, identidad y contraste. Mostrar PNG a tamaño real antes de integrar; diferenciar simulación estática, prueba en navegador y revisión en PC. Priorizar muestreo final, luego arte legacy de familia/niños/sombrillas y retrato canónico del operador, después retratos y detalles ambientales/UI. No imponer pruebas manuales de rendimiento adicionales. Delegar tareas complejas cuando sea posible, sin perder documentación ni decisiones aprobadas.


## 6 de diciembre · Aprobación del suavizado
El creador aprueba el último suavizado. Se integra el candidato raster en main y se activa por defecto; `?visual=nitido` restaura el perfil anterior, y el modo pixel_crisp mantiene su tratamiento estricto del mundo. No se modifican PNG ni jugabilidad. 87 pruebas de juego, TypeScript y build correctos; revisión en PC pendiente, sin repetir benchmark. Siguiente: propuestas PNG de familia de Mateo, niños de la fuente, sombrillas y retrato canónico del operador; no incorporar arte sin aprobación.
