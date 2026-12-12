# H2O.AI — Directrices vigentes

**12 de diciembre · Rendimiento y localización.** Opciones → Pantalla y Resize permite elegir 30 o 60 FPS (60 por defecto), y español o inglés preliminar. Guardar ambos ajustes fuera de la partida, con migración de preferencias antiguas. El render del Canvas está limitado en menú, mapa, cinemática, llegada, retratos, H2O TV y celebraciones. La actualización del juego mantiene su cadencia de hasta 60 Hz y dt en segundos, independiente de la opción gráfica; las animaciones CSS dependen del navegador. No hay cambios de economía, arte, diálogos protegidos ni progresión. La GPU de Windows sigue pendiente de comprobación junto con el piloto. [Guía de localización ES/EN](LOCALIZACION.md). El inglés todavía es parcial. Todo texto nuevo debe usar claves estables y traducción con respaldo español.

**Villa Cuenca · integración para prueba de PC en 1b71536.** Las partidas nuevas usan el [piloto D](balance/entrada/README.md) con libreta contextual, diez niveles del protagonista y ascenso inicial al entregar 6 L. La ayuda de trabajadores escala del 0 al 40 %. Los canales y la extracción del acuífero quedan fuera de esta prueba. Las partidas sin `course` mantienen las reglas anteriores. Se conserva el prólogo. El cierre tras agotar el río y pagar $210.000 muestra una confirmación y pantalla final. Falta la secuencia de vuelo.

**Siguiente prueba.** Medir en Windows a 1080p el tiempo activo del escenario completo, las pausas durante premios, la utilidad de las mejoras y el reparto del agua. Objetivo de 60–90 minutos sin prólogo ni pausas. Los 75,65 min de la simulación histórica y el objetivo de utilidad del 75 % siguen pendientes de validación humana. Los diagnósticos anteriores se conservan como antecedentes.

**Nivel 1 · Villa Cuenca.** Todo el escenario, habitantes, río y diez parcelas forman un único nivel de PC. Objetivo de 60–90 minutos activos desde la llegada sin capital, sin contar prólogo, pausas ni ausencia. Extracción manual, industria, trabajadores, automatización, refrigeración, crisis ambiental y social, aproximadamente 75 % de mejoras por utilidad, agotamiento real y helicóptero como última compra y salida. Sin nivel 2. [Auditoría y propuesta](balance/README.md) sobre main 5b114d2. La nueva definición de alcance está vigente. El piloto D ya se integra para prueba; falta validar la duración y utilidad de las compras.

Este índice consolida, sin sustituir los registros históricos, AGENTS.md, COHERENCIA_VISUAL.md, ASSET_BASELINE.json, CONTINUIDAD.md, HOJA-DE-RUTA.md y los cuatro documentos H2O_* de diseño y producción. En caso de conflicto prevalece la última decisión explícita del creador; una propuesta o diagnóstico antiguo no equivale a aprobación.

**Inicio obligatorio:** [TRASPASO-IA.md](TRASPASO-IA.md). La prioridad es validar la integración de Villa Cuenca en PC, con control de FPS y localización preparados. Las entradas históricas no revierten decisiones posteriores.

## Invariantes
- Rama main como línea principal tras la promoción autorizada del 6 de diciembre; conservar visual-reboot-conceptual y backup/main-pre-cinematica-2026-12-06. Codex/Work o herramientas disponibles pueden desarrollar; el creador usa su PC y navegador.
- PC Windows, teclado/ratón, objetivo 1920×1080 y 60 FPS. Medición manual aceptada: 59,75 FPS, P95/P99 16,8 ms, recorrido activo de unos 50 s de 60. No repetir benchmarks manuales ni generar instaladores ahora. No desarrollo móvil.
- Conservar economía, guardados, IDs de parcelas/estaciones/obstáculos, progresión, geometría y colisiones. Revisar separadamente cualquier cambio funcional. S1 gratuita, dos matas iniciales, préstamo del machete y diálogos/paseo de Don Paco intactos.
- Pixel art retro-premium 2D cenital neo-rural latino. Contraste naturaleza y tecnología; tierra/verde/azul naturales, cian tecnológico, ámbar/rojo para alertas. Píxel nítido, anclaje de pies, escala, luz y contornos coherentes; no isometría. No llenar escenario de decoración.
- Protagonista: traje azul marino, camisa blanca, corbata roja, pelo castaño puntiagudo, goggles azules dorados encima de la cabeza, mochila y zapatos marrones. Don Paco: sombrero de paja, barba canosa, camisa azul, chaleco oliva. Usar PNG de producción y contrato visual; proteger hashes y dimensiones; no modificar canon sin aprobación.
- Sátira e ironía coherentes: humor del oficio, absurdo corporativo e institucional; no burlarse de víctimas ni sufrimiento animal. Conservar diálogos protegidos y tono narrativo.
- HUD aprobado: módulos independientes, madera y metal, pergamino cálido, iconografía pixel art, contraste industrial oscuro para indicadores ambientales, verde salud/progreso y ámbar/rojo peligro; IBM Plex Mono, Chakra Petch y Press Start 2P según función. No medidor de calor global: temperatura por servidor. Minimapa cartográfico evolutivo, sin puntos como sustituto de edificaciones. Priorizar legibilidad, jerarquía, campo visible y controles. Conservar semántica, métricas reales, objetivos, minimapa, accesos y mensajes; no inventar datos.

## Flujo de aprobación — puerta obligatoria
1. Leer el estado y documentación; abrir referencia de producción pertinente.
2. Diseñar propuesta visual PNG representativa del juego, usando escenario, cámara, arte, datos y resolución reales.
3. Mostrar la propuesta PNG antes de incorporar. «In-game» significa una muestra visual representativa según aclaración del creador, no una captura obligatoria; distinguir una propuesta de una prueba real. La falta de navegador no bloquea la presentación de la propuesta.
4. Esperar aprobación explícita; conservar versión anterior y no integrar candidato rechazado o pendiente. No pedir de nuevo aprobación de diseños ya aprobados.
5. Integrar solo lo aprobado; ejecutar pruebas, tsc y build de verificación, verificar partida nueva y anterior si afecta progresión.
6. Registrar alcance, aprobación, límites, archivos y commit. Separar pruebas automatizadas de validación visual en ejecución. No afirmar pruebas que no se hicieron.

## Estado y prioridades
- Elenco, trabajadores, protesta y fauna integrados; validación de ejecución de varias animaciones pendiente. No rehacer sin evidencia.
- Ribera: B es predeterminada desde el 7 de diciembre; ?ribera=clasica permite comparar A. Geometría intacta.
- Prólogo: siete capítulos ampliados, piloto cinematográfico, protagonista canónico y carretera predeterminados; ?intro=clasico para comparación. Revisión audiovisual real en PC completada; cinematográfica aceptada para esta fase. No modificar capítulos aprobados.
- Menú corporativo: publicado en 186d26a sin vista in-game previa. Candidato pendiente de aprobación, no precedente para el HUD.
- Pantallas de carga descartadas explícitamente: no crear ni simular espera.
- HUD, equipamiento, noticiero H2O TV y minimapa evolutivo aprobados en capturas in-game el 5 de diciembre. Arte de paneles de construcción, gestión y comercio aprobado tras capturas reales; operación local, notificaciones y audio contextual integrados; revisión jugable pendiente.

## Control
ASSET_BASELINE.json contiene el inventario protegido; las pruebas comparan dimensiones y SHA-256. Los documentos v1 de producción son referencia de identidad y criterios, no un estado actual. CONTINUIDAD.md conserva el historial y HOJA-DE-RUTA.md el orden de trabajo.


## 6 de diciembre · Operación de servidores y cierre de cinemática
El creador verificó el prólogo en PC y lo da por terminado para esta fase. Solicita servidores de tamaño completo en todos los niveles y avisos discretos. Se unifica la huella visual 60×50 con la parcela, sin alterar colisiones ni PNG; luces, vapor local y señal estable por estado. Aviso inferior por parcela, prioridad crítica, recuperación, histéresis, clic de navegación y audio de transición con espera de 15 s; sin ventanas emergentes nuevas. Audio ambiental sintetizado contextual (río, lluvia, servidor, silencio en pausa). Se elimina la penalización térmica duplicada global y la bonificación manual afecta únicamente al servidor operado; impacto térmico social ponderado por parcelas activas, penalización ambiental y protesta existentes conservadas. Costes, IDs, progresión de desbloqueos, guardados, Don Paco y arte aprobado intactos. 80 pruebas automatizadas, 3 pruebas de guardado, TypeScript y build correctos; falta revisión audiovisual y jugable en PC. No se ha rehecho arte de personajes/escenario ni ejecutado nuevo benchmark.


## 6 de diciembre · Prioridad vigente: coherencia visual integral
La hoja de ruta activa de HOJA-DE-RUTA.md prevalece sobre prioridades históricas. Main conserva el juego estable y la cinemática cerrada por el creador; no reabrir su contenido. El candidato raster `preview/pulido-visual-2026-12-06` está desarrollado pero aún no aprobado visualmente ni integrado; `?visual=suave` es opt-in en esa rama. Prohibido aplicar desenfoque global, reescalar indiscriminadamente PNG o igualar estaturas naturales. Conservar arte protegido, proporciones, anclajes, huellas, identidad y contraste. Mostrar PNG a tamaño real antes de integrar; diferenciar simulación estática, prueba en navegador y revisión en PC. Priorizar muestreo final, luego arte legacy de familia/niños/sombrillas y retrato canónico del operador, después retratos y detalles ambientales/UI. No imponer pruebas manuales de rendimiento adicionales. Delegar tareas complejas cuando sea posible, sin perder documentación ni decisiones aprobadas.


## 6 de diciembre · Aprobación del suavizado
El creador aprueba el último suavizado. Se integra el candidato raster en main y se activa por defecto; `?visual=nitido` restaura el perfil anterior, y el modo pixel_crisp mantiene su tratamiento estricto del mundo. No se modifican PNG ni jugabilidad. 87 pruebas de juego, TypeScript y build correctos; revisión en PC pendiente, sin repetir benchmark. Siguiente: propuestas PNG de familia de Mateo, niños de la fuente, sombrillas y retrato canónico del operador; no incorporar arte sin aprobación.


## 7 de diciembre · Terreno y vegetación, primera integración
El creador autoriza continuar tras ver la propuesta PNG de Villa Cuenca en equilibrio y sequía y solicita verificar documentación en Git. Se activa el empedrado B (piedra menor) por defecto; `?ribera=clasica` recupera A. Se suaviza contraste de bordes, aumenta variedad determinista de escala y flores/arbustos, reduce repetición de grupos y redondea sombras de árboles, sin mover anclajes o alterar colisiones. Se reutilizan PNG de producción; nuevos atlas de árboles ornamentales y vegetación quedan pendientes de producción, no se declaran integrados. 91 pruebas, TypeScript y build correctos, revisión visual en PC pendiente. Prioridad siguiente: atlas ornamentales, accesorios restantes y extracción; preservar geometría y progresión.


## 7 de diciembre · Árboles ornamentales
El creador solicita continuar la producción de la dirección visual de Villa Cuenca ya mostrada. Tres PNG RGBA de 120×120, verde, floración rosa y sequía, recortados y centrados en la misma base, sin terreno incorporado. Mantener viento, degradación gradual, sombras, posición, huellas y oclusión existentes; sprites originales como respaldo mientras carga la nueva familia. 92 pruebas de juego, TypeScript y build correctos; inspección estática sobre fondo de terreno, no revisión jugable. Siguiente: propuesta visual de extracción y accesorios pendientes; sin cambiar economía ni mecánicas.


## 7 de diciembre · Renovación de extracción aprobada
El creador aprueba la propuesta inicial/automatizada. Tres PNG RGBA de producción: bomba manual, automática y turbina independiente. Se mantienen anclajes (190,269), (204,264) y (268,281), progresión de cosecha, tubería y turbina, acoples metálicos, señales por niveles, rotor animado y respuesta a extracción manual; bomba automática seca original como respaldo y estado de río agotado. No cambian caudal, desbloqueos, geometría, guardados ni economía. 93 pruebas de juego, TypeScript y build correctos; revisión jugable y de animación en PC pendiente. Siguiente: accesorios restantes e iconografía/H2O TV con propuesta PNG.


## 7 de diciembre · Animación de extracción
Autorizada la incorporación de movimiento sobre los sprites aprobados. Atlas de ocho poses de palanca (1248×136 RGBA), rotor de bomba y turbina con fase acumulada y velocidad dependiente del nivel y presión visual, desaceleración al perder caudal, tubería sincronizada y golpe mecánico por recogida real. Se conservan anclajes, geometría, economía, guardados y arte base, con respaldo seco anterior. Indicadores procedurales antiguos reservados al fallback. 95 pruebas de juego, 3 de guardado, TypeScript y build correctos; revisión audiovisual en PC pendiente. Próximo: propuestas PNG de accesorios e iconografía/H2O TV.


## 7 de diciembre · Iconografía y H2O TV
El creador aprueba la propuesta PNG de iconografía y televisor retro-premium. Se incorporan once PNG RGBA de 64×64 (reserva, capital, río, opinión positiva/negativa, manos, cubeta, carro y tres herramientas) y seis pantallas de 96×72, dos poses por tono de noticia: presentador corporativo, farándula y crisis. Se preservan los espacios, etiquetas, valores, control de cambio de boletín, temporizador, noticias, minimapa, estados de equipo no adquirido y edición clásica; iconos originales como respaldo de carga fallida. La animación respeta movimiento reducido en las pantallas nuevas y limita redibujos. 97 pruebas de juego, 3 de guardado, TypeScript y build correctos; revisión jugable en PC pendiente. Siguiente: cierre visual de conjunto, inventario de detalles legacy restantes y propuestas de accesorios únicamente donde se detecten carencias; no cambiar progresión sin diagnóstico.


## 7 de diciembre · Auditoría de cohesión y animaciones
Revisión de extracción, HUD y H2O TV, junto con pruebas de regresión de protagonista, NPC, fauna, cinemática, clima, colisiones y guardado. Se ajusta la duración de la palanca a la frecuencia real de recogida (0,25 s con Espacio, 0,48 s normal), se precarga y utiliza su fotograma de reposo, se retiran residuos alfa aislados del atlas y se sincroniza la salpicadura con la extracción efectiva. Se homogeneiza el umbral visual de sequía al 2%. H2O TV mantiene otra pose del mismo canal si falla una imagen, y el fallback respeta movimiento reducido. 99 pruebas de juego, 3 de guardado, TypeScript y build correctos; inspección estática del atlas. Intentada ejecución Chromium local, no disponible el binario; no se certifica movimiento jugable en PC. Hallazgo funcional ajeno al pulido: la producción pasiva y la recogida manual de App.tsx no se limitan por el agua disponible al agotarse el río, aunque el render se detenga; no modificar economía ni reglas de sequía sin revisar diseño y balance. Próximo: revisar este comportamiento al retomar desarrollo jugable y verificar visualmente el conjunto.


## 7 de diciembre · Conservación del agua y recuperación tras sequía
El creador autoriza resolver la extracción sin disponibilidad real. Presupuesto común por paso de simulación: operador, transportistas y extracción pasiva, en ese orden; todas las tomas limitadas al saldo. Los depósitos reciben exclusivamente el flujo pasivo efectivo y las entregas previamente recogidas; el HUD muestra el caudal efectivo, se suprimen recogida, sonido y pose de trabajo del operador si no hay agua y los transportistas esperan sin pose de toma. La lluvia conserva su recarga original (0,38 puntos porcentuales/s) y habilita de nuevo la extracción en el siguiente paso. Se mantiene la capacidad de 50.000 L, costes, desbloqueos, guardados, proporciones de distribución y clima. La maquinaria reacciona al agua disponible incluso por debajo de 2%; el umbral artístico de cauce seco y fauna no cambia. 103 pruebas de juego, 3 de guardado, TypeScript y build correctos; cuatro casos nuevos de saldo compartido, sequía, recarga y espera. No se ha verificado una partida en PC, ni se garantiza recuperación económica completa bajo todas las combinaciones de crisis; revisar balance posteriormente. Próximo: diagnosticar balance de producción, refrigeración y recuperación, sin rehacer arte aprobado.
