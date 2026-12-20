# H2O.AI · Historial de planificación de Villa Cuenca

Archivado el 20/12/2026. Ver la [hoja de ruta vigente](HOJA-DE-RUTA.md). Las órdenes de apertura y prioridades de esta fase son antecedentes.

**19 diciembre · [Parcelas, PR y cierre del nivel 1](qa/CIERRE-VILLA-CUENCA-2026-12-19.md) (base 0cf3f29).** Completado en desarrollo: rework de parcelas y PR, marcadores de mejora, aura, llamadas, venta por déficit, salida sin bloqueo y resumen del nivel. La demo queda congelada. Prioridad: validar en PC el tramo 10 % → 0 % en una partida natural, cronometrar el nivel y comprobar si el jugador encuentra a Lucas sin ayuda. Comparar expansión y ahorro por caja antes de vender; ya no se cuentan informes. Revisar si el halo se distingue de una avería térmica a 30 y 60 FPS. Solo reconsiderar la economía si el final sigue creando tiempos muertos. No abrir otro escenario ni publicar otro ejecutable por defecto.

**19 diciembre · Cierre del corte de Windows (base 4d43d2a).** Prólogo pulido sobre los recursos aprobados y demo x64 actualizada con los cambios acumulados hasta el paseo de Paco, las celebraciones y el HUD. Comprobación externa pendiente: abrir Demo-Windows/H2O.exe en Windows 10/11 x64 con WebView2, revisar la llegada y el audio, cerrar y reanudar. No se abre otra fase de producción.

**19 diciembre · Paseo, baile y HUD (base 449beb0).** Hecho: curvas, cámara y separación del paseo, letra progresiva acelerable, marcha, celebraciones, baile de reposo y HUD reducido con transparencia. Siguiente comprobación en PC: juzgar en 30 y 60 FPS el perfil de Paco al bajar, el giro hacia la plaza, los tres saltos y la lectura del HUD sobre el río. Antes de proponer otra hoja de poses, distinguir si la limitación perceptible es el perfil lateral o la cadencia. Siguen pendientes la escucha con Onda 99 y el balance S8–S10.

**19 diciembre · Incremental satírico y fluidez (base 866b322).** Pulido del ciclo manual, lectura de mejoras y animaciones sobre arte aprobado. Siguiente paso en PC: comparar tramos de 30 y 60 FPS con carretilla, personal y lluvia. Observar si se distingue la prima manual del ingreso de servidores y si se entienden los destinos al completar el volumen. Escuchar el tono de recogida y el de entregas junto a Onda 99 antes de variar su intensidad. Mantener la prueba pendiente de rutas ahorradora y expansiva S8–S10 y la demo congelada.

**18 diciembre · [Auditoría jugable y criterios de prueba](qa/AUDITORIA-GAMEPLAY-2026-12-18.md) (base 1bbb4fd).** Terminados los ajustes en libreta, guardado, acarreo y cierre. Prioridad: comparar dos partidas reales (ahorro y expansión) por tiempo de rango, viajes, caja al primer cero y déficit de salida. No mover metas ni coste del helicóptero sin esos resultados. No recompilar la demo.

**14 diciembre · Expresiones y lluvia (base cacf1ae). Demo Windows sin cambios.** Integradas expresiones por intervención y reacciones a lluvia. Próxima revisión en PC: observar la transición lluvia → despejado con caudal bajo y comprobar legibilidad de los gestos a escala normal. Sigue pendiente validar ritmo S7–S10.

**14 diciembre · Animaciones del operador en main (base 426fafb). Demo Windows sin cambios.** Integrada la secuencia aprobada de ocho fases y la sincronización de pasos. Próxima revisión jugable en PC: giro, parada y reanudación con ambas cubetas y carretilla. Queda pendiente la prueba de ritmo en S7–S10 y lectura en inglés.

**14 diciembre · Juego en main, base 75952a6. La demo queda congelada por orden expresa posterior.** No recompilar ni sustituir Demo-Windows sin nueva indicación. Para probar esta revisión usar npm.cmd run dev. En la edición activa: cubeta lateral con agarre y agua solidarios, aura dorada aprobada por PNG solo al recoger, marcha de Paco ×1,2 sin acortar diálogos. GPS retirado con devolución de $1.400 en guardados que lo tenían. Lucas avisa al 75 % de calor; al 100 % ese servidor deja de facturar. Comentario de S6, llamada de nivel 10 sin adelantar la fuga, plan al 20 % del río y aviso de entrega al poder pagar $100.000 con el hito de sequía cumplido, incluso si vuelve a llover. Sin aparición por nivel ni subsidio. Ver [balance](balance/entrada/revision-2026-12-14.md) y [localización](LOCALIZACION.md).

Siguiente: revisar en PC la cadencia de S7–S10 y la lectura de la versión inglesa en una partida completa. No extrapolar la duración anterior: depósitos y PR cambian demanda y reparto. Mantener la demo distribuida en su versión actual.

**14 diciembre · Demo Windows x64 de escritorio.** El creador solicita recibir la carpeta compilada al actualizar main. Abrir `Demo-Windows/H2O.exe`, no el lanzador web. Compartir la carpeta completa. Ventana Win32 con WebView2 Evergreen, sin navegador externo, servidor, Node ni consola. Guardado separado en %LOCALAPPDATA%\H2O.AI-VillaCuenca-Demo. La instrucción de recompilar tras cada cambio quedó anulada: no sustituir esta demo. La edición de navegador anterior es independiente.

**14 diciembre · Demo de Villa Cuenca sobre 24f73a7.** Aprobación explícita de la muestra conceptual de operador, extractor, cruce, arco y final. Iconos de equipo y vista compartida con el héroe, cambios por nivel y comentarios de compra al cerrar el panel. Arco en el sendero norte, aparición en (252,62), cruce redondeado y captación de cobre hasta el cauce. Diez visitas únicas de 90 % a 0 % con respuesta del protagonista, sin duplicar tras lluvia ni reproducir el pasado de partidas antiguas. Al comprar la salida, viñeta animada de 14,3 s con cámara, partículas, rotor, fuego y tema original «Última gota». Esc permite saltarla. El montaje mueve la cámara y efectos sobre una ilustración, no tiene animación independiente de los tres personajes.

**13 diciembre · Llamadas de Villa Cuenca (base b27e396).** Aprobada por el creador la muestra PNG con los dos interlocutores. Lucas explica las mejoras tras cada ascenso (2–10), incluida la condensación al 6. Solís introduce PR al 2, el colector al 5, macetas y subsidios al cumplir requisitos y avisa al terminar la espera de la campaña. La cola de llamadas se guarda, sin reproducir ascensos históricos. Pausa al leer, Espacio para revelar/avanzar, Esc para colgar. Timbre y escritura por el mezclador de efectos. Clic directo sobre Lucas con lote apto, cursor activo y conversación de obra sin cobro automático. S1 sigue gratis. Siguiente validación: comprobar timbre, volumen, frecuencia y comodidad de lectura en Windows.

**13 de diciembre · Segunda prueba de Villa Cuenca.** El creador aprobó la propuesta PNG de macetas, colector de lágrimas, oficina, extractor y helicóptero y autorizó integrar los sprites. Los acarreadores aportan a extracción al recoger y al objetivo al entregar agua al depósito, sin duplicar litros. Desde nivel 6 aumenta la demanda y la lluvia; Lucas avisa una vez por teléfono. La ayuda máxima por parcela ahora es 0, 0, 0, 0, 20, 42, 55, 65, 75 y 80 %. Se mantienen el tutorial y la contratación en nivel 5. Las mejoras corporativas cuestan diez veces la base anterior y cada habilidad y campaña PR tiene 300 segundos activos de espera persistente. La turbina queda retirada del juego actual y se reembolsa su coste original en partidas guardadas. El agotamiento queda registrado incluso durante la lluvia. [Balance, arte y validación](balance/entrada/revision-2026-12-13.md).

**13 de diciembre · Onda 99.** El creador aprobó la muestra PNG y la publicación de las siete canciones. Oferta permanente de $1.999 en Utilidades. El jugador lo activa o desactiva en Operador. Solo al equiparlo aparecen los audífonos RGB, el dispositivo y los controles debajo del equipo.

**12 de diciembre · Primera prueba de Villa Cuenca en PC.** El creador detectó saturación al llegar, solapamientos en el paseo y poca actividad con la cubeta. El curso abre solo con la libreta. Esc conserva el acceso a opciones. Tras el paseo aparece el machete, al construir S1 la carga y el aviso local, al alcanzar el nivel 2 los recursos y el minimapa, y desde el 3 las noticias. Cada lote despejado se encarga a Lucas desde la tarea, el personaje o el terreno. S1 sigue gratis. Desde S2 se confirma y cobra el importe de la parcela una sola vez. Las partidas clásicas sin curso mantienen el montaje directo.

**Balance anterior (12 de diciembre, superado por la revisión del 13).** Primera contratación en nivel 5. Ayuda máxima por parcela de niveles 1 a 10 en porcentaje — 0, 0, 0, 0, 10, 18, 24, 30, 35, 40. Se respeta el personal comprado antes del cambio. Mayor demanda y calor en niveles 2–6, con máximo relativo en el 3. Ventilar sin carga recupera importancia. Probar ritmo entre las entregas, tiempo disponible para explorar y duración total antes de seguir ajustando. La simulación histórica de 75,65 minutos es anterior a estos cambios.

**12 de diciembre · Rendimiento y localización.** Opciones → Pantalla y Resize permite elegir 30 o 60 FPS (60 por defecto), y español o inglés preliminar. Guardar ambos ajustes fuera de la partida, con migración de preferencias antiguas. El render del Canvas está limitado en menú, mapa, cinemática, llegada, retratos, H2O TV y celebraciones. La actualización del juego mantiene su cadencia de hasta 60 Hz y dt en segundos, independiente de la opción gráfica; las animaciones CSS dependen del navegador. No hay cambios de economía, arte, diálogos protegidos ni progresión. La GPU de Windows sigue pendiente de comprobación junto con el piloto. [Guía de localización ES/EN](LOCALIZACION.md). El inglés todavía es parcial. Todo texto nuevo debe usar claves estables y traducción con respaldo español.

**Histórico · piloto 1b71536, cifras y final sustituidos.** Las partidas nuevas usan el [piloto D](balance/entrada/README.md) con libreta contextual, diez niveles del protagonista y ascenso inicial al entregar 6 L. La ayuda de trabajadores escala del 0 al 40 %. Los canales y la extracción del acuífero quedan fuera de esta prueba. Las partidas sin `course` mantienen las reglas anteriores. Se conserva el prólogo. El cierre tras agotar el río y pagar $210.000 muestra una confirmación y pantalla final. Falta la secuencia de vuelo.

**Siguiente prueba.** Medir en Windows a 1080p el tiempo activo del escenario completo, las pausas durante premios, la utilidad de las mejoras y el reparto del agua. Objetivo de 60–90 minutos sin prólogo ni pausas. Los 75,65 min de la simulación histórica y el objetivo de utilidad del 75 % siguen pendientes de validación humana. Los diagnósticos anteriores se conservan como antecedentes.

**Revisión del acarreo.** [Propuesta C](balance/protagonista.md) para priorizar al protagonista, revelar mejoras por nivel y ralentizar la automatización inicial. Banco de 20 casos estacionarios sobre 3365037. Se evalúa retirar la toma directa de la red. Estudio histórico previo al piloto D integrado; mantenerlo como referencia.

**Nivel 1 · Villa Cuenca.** Todo el escenario, habitantes, río y diez parcelas forman un único nivel de PC. Objetivo de 60–90 minutos activos desde la llegada sin capital, sin contar prólogo, pausas ni ausencia. Extracción manual, industria, trabajadores, automatización, refrigeración, crisis ambiental y social, aproximadamente 75 % de mejoras por utilidad, agotamiento real y helicóptero como última compra y salida. Sin nivel 2. [Auditoría y propuesta](balance/README.md) sobre main 5b114d2. La nueva definición de alcance está vigente. El piloto D ya se integra para prueba; falta validar la duración y utilidad de las compras. Las propuestas anteriores quedan como antecedentes. Se debe probar la integración aprobada en una partida real antes de reajustar valores.

La fase cinematográfica está cerrada por decisión del creador. El pulido visual está integrado en sus bloques principales y la conservación del agua corregida. **Prioridad inmediata: validar Villa Cuenca en PC cuando el creador pueda probarla.** Consultar [TRASPASO-IA.md](TRASPASO-IA.md). La revisión audiovisual en PC y la identificación de detalles legacy restantes continúan como pendientes; no reiniciar el diseño.

## Orden activo de continuación
1. Revisar la segunda prueba de entrada en PC, incluida la ruta a Lucas y el tiempo libre durante los niveles 3 y 4.
2. Probar el tutorial, la progresión y el final de Villa Cuenca cuando el creador pueda jugar. Validar la duración, participación manual y compras.
3. Migrar todos los textos al catálogo por bloques según LOCALIZACION.md; revisar SATIRA y legibilidad de ambos idiomas.
4. Preparar nuevos diseños únicamente cuando exista una necesidad validada y mantener la secuencia de vuelo como pendiente.

## 6 de diciembre · Incidencias históricas reportadas por el creador (salto y aros corregidos; inventario continúa)

### P0 · Salto de introducción con destino obsoleto
El botón «Saltar intro» conduce a una viñeta antigua en vez de terminar la introducción actual y entrar al estado jugable correcto. Auditar el flujo completo de omisión y finalización: índice/destino de la última viñeta, callback del botón, limpieza de estado y transición al mapa. Criterio de cierre: completar la cinemática y saltarla llevan al mismo destino jugable; ninguna ruta puede reabrir una viñeta legacy. Conservar guion, escenas, tiempos y arte aprobados.

### P0 · Eliminar marcadores circulares de interacción en el suelo
El creador solicita retirar todos los círculos/elipses de interacción dibujados sobre el terreno, incluido el aro cian visible junto a «RÍO · RECOGER» en la captura del 6/12. Aplicar una regla global: interactuar con el río, servidores y cualquier objeto mediante proximidad suficiente o clic directo, sin anillos de suelo ni áreas circulares visibles. No eliminar sombras de apoyo, indicadores de selección de parcelas (por ejemplo, la etiqueta S1) ni otros elementos que no sean marcadores de interacción; comprobar cada caso para evitar quitar información funcional distinta. Mantener rangos, hitboxes y reglas de interacción salvo que la auditoría detecte un defecto separado.

### P1 · Inventario de arte legacy del escenario
Primeras referencias recibidas: ribera con marcador «RÍO · RECOGER» y aro de interacción, tramo de sendero/empedrado con vegetación y árbol ornamental, y etiqueta de parcela S1. Registrar los diseños anticuados que el creador señale en las próximas capturas; no rediseñar ni sustituir estos elementos todavía. Preparar inventario por familia/escena, comparar con el estándar retro-premium aprobado y presentar propuestas PNG representativas a escala real antes de integrar. La etiqueta S1 no se considera obsoleta por sí sola ni debe eliminarse sin indicación expresa.

### Orden de trabajo histórico (ejecutado en sus bloques principales; sustituido por el orden activo anterior)
1. Corregir y probar el destino de «Saltar intro».
2. Auditar y retirar exclusivamente los marcadores circulares de interacción en suelo; verificar proximidad y clic en río, servidores y resto de interactuables.
3. Seguir recibiendo capturas de arte legacy y ampliar el inventario de renovación visual.
4. Continuar el bloque ya aprobado de herrería, accesorios y efectos ambientales; luego iconografía/H2O TV, conforme a las etapas superiores.

## Secuencia de producción

| Orden | Etapa | Entregable y criterio de cierre | Estado |
|---|---|---|---|
| 0 | Base estable | Main con escala NPC calibrada (incluidos Solís y Lucas), servidores ocupando la parcela, avisos discretos y prólogo integrado. | Integrado; revisión audiovisual pendiente donde corresponda |
| 1 · P0 | Pulido raster | Revisar PNG comparativos a tamaño real: pueblo, ribera, industria, sequía, lluvia, fauna, HUD y capítulo 7. Aprobar el perfil antes de integrarlo; conservar opción nítida. | Aprobado e integrado; revisión PC pendiente |
| 2 · P1 | Personajes legacy | Propuestas PNG para familia de Mateo, niños de la fuente y sombrillas de lluvia; poses y alturas naturales, anclajes y estados coherentes. | Aprobado e integrado; revisión PC pendiente |
| 3 · P1 | Retrato del operador | Sustituir representación antigua por retrato basado en protagonista canónico (corbata roja, traje azul, goggles y peinado aprobados). | Aprobado e integrado; revisión PC pendiente |
| 4 · P2 | Retratos y accesorios | Revisar densidad de Lucas, Solís y otros retratos; partículas, herramientas, objetos y primitivas ambientales; herrería por estados sin alterar huellas. | Retratos, herrería, extracción y efectos principales integrados; inventario residual pendiente |
| 5 · P2 | Acabado UI | Iconos de producción y ventana H2O TV animada; preservar HUD y minimapa. | Aprobado e integrado; revisión PC pendiente |
| 6 | Cierre visual | Revisión jugable de conjunto, guardados, anclajes, escalas por familia, clima, transiciones y regresiones; pruebas automatizadas. Registrar límites. | Pendiente |
| 7 | Desarrollo jugable | Diagnóstico de progresión, balance, refrigeración y recuperación. No inventar mecánicas ni alterar valores sin evidencia y decisión. | Activo: diagnóstico; conservación del agua integrada |

## Candidato y método

- Rama: `preview/pulido-visual-2026-12-06`, commit `be2cb66b5f48bfb4f03a0a3613b1ca16bab80768`. Aprobado e integrado en main; suavizado predeterminado. `?visual=nitido` conserva el perfil anterior.
- Auditoría técnica completa: [informe de sprites y render](qa/AUDITORIA-VISUAL-2026-12-06.md). Inventario de 154 imágenes, 53 atlas, 595 celdas no vacías. No se cambiaron PNG.
- Render nativo, filtrado selectivo por escala, anclaje físico, aislamiento de celdas y aros antialias; no desenfoque global. Cinemática: exclusivamente presentación raster, no reabrir guion, tiempos o animaciones aprobadas.
- Verificación del candidato: 86 pruebas de juego, 3 de guardado, TypeScript y build correctos. Muestras estáticas por Canvas software, no captura de navegador; 1920×1080 reduce 28,8% los píxeles del lienzo frente al anterior en esa configuración, no equivale a aumento de FPS.
- Cada cambio artístico necesita referencia canónica, PNG in-game previo, aprobación explícita, integración y comprobación diferenciadas. Agrupar propuestas relacionadas para ahorrar rondas; delegar trabajo complejo cuando esté disponible, mantener una sola fuente de verdad.
- Windows 1920×1080, objetivo 60 FPS; conservar la medición ya aceptada de 59,75 FPS. No repetir benchmarks manuales ni generar instaladores, pantallas de carga o versiones de distribución. Mantener guardados, IDs, geometría, colisiones, economía, Don Paco, S1 y tono satírico.

---

# Historial de planificación (no sustituye las prioridades activas)

# Evolución de H2O.AI

## Prioridad vigente · desarrollo jugable en PC

1. Revisar el mapa completo de la fase 3 en `docs/qa/pc-fase3`. Decidir la escala definitiva del empedrado en presencia de personajes y edificios. A sigue activa por defecto y B se prueba con `?ribera=pulida`.
2. El creador acepta cerrar la medición manual de rendimiento: 59,75 FPS durante 60 s en Windows con diez parcelas y lluvia, recorriendo pueblo y cascada. No repetir mediciones manuales en esta etapa.
3. Continuar el desarrollo jugable mediante GitHub y el entorno local que ya funciona. Se aparca el empaquetado independiente hasta una etapa de distribución; no generar instaladores por cada modificación. La [base de escritorio 0.3.1](../desktop/README.md) se conserva.
4. Conservar el elenco y el prólogo mientras se valida el escenario. El desarrollo móvil queda fuera del alcance actual.

## Fase 3.1 · rendimiento aceptado por el creador

- Auditoría de colisiones y controles completada en las escenas documentadas. Conservar estas pruebas al actualizar el escenario.
- Windows físico: GTX 1060 3 GB, pantalla 1920 × 1080, viewport 1910 × 1069–1070, promedio 59,75 FPS, P95/P99 16,8 ms. El recorrido activo duró unos 50 de los 60 s. El alcance y límites están en CONTINUIDAD.md.
- El creador solicita no prolongar el perfil de rendimiento y seguir con el desarrollo. No se fijan aún requisitos mínimos oficiales ni se afirma una certificación en todas las escenas.
- Acarreadores de niveles 1–6: serie de arte aprobada e integrada, con pruebas automatizadas. Sopladores de niveles 1–6: 24 poses aprobadas e integradas. Habitantes: siete personajes, 21 poses aprobadas e integradas. Manifestantes: cuatro variantes, 88 poses aprobadas e integradas, incluidas vistas frontales y posteriores y lanzamiento de rocas con opinión ≤ -90. Fauna y caricias integradas en cuatro atlas; mortalidad ambiental integrada; siguiente entrega: reacciones de habitantes y renovación del prólogo; protagonista integrado con ocho atlas, acciones y destino animado (apartado 2). No reiterar el benchmark manual ni generar paquetes de distribución durante el desarrollo activo.
- La aprobación artística de B sigue abierta.

## Punto de partida
La partida inicial permite construir S1 gratis y avanzar hasta S4 con ingresos del juego. La prueba económica usó reloj acelerado. Lucas y Solís tienen sprites de cuerpo entero y se verificaron sus encuentros en Chromium. Hay arte integrado para parte de la fauna y para los seis niveles de sopladores. El registro de continuidad recoge el alcance de cada prueba.

## 1. Hacer visible el trabajo del agua
Niveles 1–6 implementados: ida con recipiente vacío, recogida, regreso cargado y descarga sincronizada con la entrega real. Nivel 1 gatea; nivel 2 camina con un cubo; nivel 3 camina rápido con dos; nivel 4 corre con dos cubos grandes y nivel 5 esprinta con bidones reforzados; nivel 6 salta con un depósito dorsal y manguera. Los tests verifican las poses, su cadencia y la separación entre render y simulación; queda pendiente observar el ciclo en ejecución cuando se disponga del navegador. La serie de 42 poses queda integrada; se continúa con los personajes y fauna restantes del apartado 2. El transporte se repite y explica qué se compró con la mejora.

Dos opciones si cuesta entender la entrega: animar el recipiente y el depósito, o añadir un aviso contextual. Empezar por la animación para mantener libre el HUD. Probar el aviso solo si la transferencia aún pasa inadvertida. Revisar a velocidad normal si la espera hasta S2 se entiende y resulta interesante antes de proponer cambios de precio.

## 2. Leer Villa Cuenca en movimiento
Con el acarreo, refrigeración, habitantes, protagonista y manifestantes integrados, fauna y caricias integradas; reacciones humanas a la degradación ambiental integradas (28 poses satíricas). Siguiente bloque artístico: prólogo. Observar un ciclo de pesca de Paco, el paso detrás de una copa y el uso de herramientas junto a obstáculos. Comparar abundancia y sequía desde la misma cámara. Si el problema es de capas o de anclaje, resolverlo antes de multiplicar variantes dibujadas.

## 3. Renovar el prólogo
Conservar los siete capítulos, sus diálogos y su temporización. Storyboard aprobado; piloto opcional `?intro=piloto` de capítulo 1 (capas y ocho poses), capítulos 2–3 (12 poses, secuencia de patada y explosión), capítulo 4 corregido (imagen de referencia con relámpago), sonidos de siete capítulos integrados. Comprobar composición, globos, controles y audio en escritorio antes de reemplazar el resto; reutilizar lo aprendido en las otras seis. Validar la transición del traje y el protagonista desde el autobús hasta el mapa.

## 4. Medir el coste y cerrar regresiones
Tomar una medición base del tiempo por fotograma al iniciar la primera entrega, con render activo, resolución y equipo registrados. Repetir al final con diez instalaciones, lluvia, protestas y río seco; comparar día y noche. Una regresión significativa puede adelantar esta prioridad. Repetir también la progresión inicial y la carga de una partida anterior.

## Revisión del piloto de personaje · 4 de diciembre de 2026

Don Paco ya tiene poses en el mapa, caminata de cuatro dibujos, gestos al hablar, poses a bordo y cuatro retratos. Revisar primero su silueta al lado del protagonista, la lectura de los pasos y la cara a la escala del HUD. Las capturas están en docs/qa/paco. Validar en PC y recoger la aprobación artística antes de aplicar esta referencia al siguiente personaje. El escenario y los siete capítulos siguen en sus etapas previstas.

## Revisión artística del piloto de la ribera

La fase 2 está integrada exclusivamente en el entorno inicial. Revisar las cuatro capturas de docs/qa/ribera, especialmente la escala de las piedras del camino frente a los personajes y la lectura de S1–S3 con el río en deterioro. El siguiente paso es probar el mismo recorrido en Windows y resolver las observaciones artísticas antes de reutilizar materiales fuera de esta zona.

## Revisión del estándar de terreno · fase 2.1

Decidir entre A y B con las capturas de docs/qa/ribera21. La candidata B se activa con `?ribera=pulida`. Revisar primero la escala junto a las botas del protagonista, después la lectura de S1–S3 al 48 % y por último el suelo en crisis. Antes de extender un estándar a otra región, recoger la decisión artística y verificar cuánto campo de juego queda visible con el HUD en escritorio.

### Candidato de capítulos finales
Piloto opcional extendido a noticia, compra del traje y llegada rural mediante fondos, atlas de adulto y autobús separados. Pendiente aprobación artística de estos recursos, pose final de reposo y comprobación en pantalla de globos/sonido/empalme. Completar animación del juramento antes de elegir si sustituir la versión predeterminada.

### Juramento por capas
Capítulo 4 candidato con fondo de tormenta, doce poses y relámpago sincronizado. Los siete capítulos tienen ya montaje piloto; queda ajustar reposo de llegada y validar composición, sonido, controles y transición antes de promoverlo a versión principal.

### Empalme de entrada
Piloto enlazado con la escena de llegada jugable sin repetir el autobús; reposo con balde, sendero controlable y fundido al mapa. No cambia la llegada clásica ni la reanudación de partidas. Pendiente revisión en ejecución y aprobación artística antes de hacer del piloto la versión predeterminada.

### Interfaz
Menú corporativo publicado como candidato sin aprobación visual; no considerarlo cerrado. El creador ha aplazado la corrección integral del piloto de cinemática hasta completar contenido faltante; no convertirlo todavía en predeterminado. Pantallas de carga descartadas por el creador: no añadir esperas artificiales. HUD e iconografía, equipamiento, H2O TV y minimapa evolutivo aprobados. Siguientes: propuestas in-game de paneles de mejoras, notificaciones y sonido de interfaz. Mostrar cada propuesta antes de publicar y esperar aprobación. Después pulido integral del prólogo. Consultar DIRECTRICES-VIGENTES.md.

### Paneles y audio (candidato pendiente)
Probar `?paneles=piloto` en construcción, servidor construido y comercio; verificar legibilidad, sprites, animación y avisos, y escuchar los cinco sonidos diferenciados. Revisar después las siete escenas del prólogo con `?intro=piloto&paneles=piloto`. No publicar hasta recibir aprobación visual.

### Arte de paneles aprobado
Construcción, servidor y comercio pasan a la interfaz predeterminada. Prioridad siguiente: comprobar animaciones y sonidos de construcción/mejoras, finalizar avisos y revisar el prólogo de siete capítulos (primer capítulo con arte aprobado; ejecución integral pendiente). No repetir aprobación de paneles.

### Revisión audiovisual candidata
Avisos contextuales y siete capítulos comprobados en navegador hasta llegada jugable. Pendiente aprobación de presentación y escucha de los efectos antes de activar el piloto por defecto; no repetir benchmarks. Mantener arte y guardados intactos.

### Continuidad del protagonista
Prioridad antes de aprobar prólogo: candidato de resolución 960×540 y reutilización directa del sprite adulto canónico. Escena del traje, viñeta final y transición al mapa comprobadas; falta aprobación, revisión visual de la infancia y ropa informal y escucha. No publicar hasta aprobación.

### Carretera de llegada candidata
Revisar secuencia real de la variante `?intro=piloto&paneles=piloto&protagonista=canon&llegada=carretera`: carretera, parada, descenso, salida a la derecha y entrega de control. Escuchar efectos y aprobar arte antes de promoverla. No modificar el mapa principal para resolver el recorrido cinematográfico.

### Llegada: aprobación parcial
Arte de la llegada por carretera aprobado: no rediseñar. Animación y audio revisados como candidato, pendientes de aprobación por el creador y escucha. Mantener variante aislada y no promover el prólogo por defecto. Después revisar coherencia temporal y visual de los capítulos anteriores.

### Rediseño de diálogo cinematográfico
Candidato local `&dialogos=premium` compartido por los siete capítulos y llegada. Prioridad: capturas reales de narración, diálogos, misión y entrada jugable antes de integración; preservar arte aprobado y textos. 61 pruebas, TypeScript y build correctos; acceso al navegador bloqueado. Después, corregir continuidad de vestuario y descenso del autobús. No publicar aún.

Aclaración vigente: presentar la propuesta PNG de diálogos antes de incorporar; no esperar a disponer de un navegador para mostrar el concepto. Validar ejecución por separado tras la aprobación.

Interfaz cinematográfica retro-premium aprobada e incorporada; `?dialogos=clasico` permite comparar. Próxima prioridad: propuestas de continuidad del traje y descenso del autobús; validar en PC la interfaz sin repetir benchmarks.

### 6 de diciembre · Transiciones de capítulos 6–7
Propuesta aprobada e integrada como piloto canónico: verificar vestuario, descenso y sonido en PC. Después finalizar propuesta de notificaciones por servidor y pulir la totalidad del prólogo antes de promoverlo. No repetir aprobación del arte de carretera ni de la interfaz.

### Ritmo del prólogo
Escritura progresiva con audio y avance inmediato al finalizar el texto, sin espera fija. Verificar cadencia y volumen en PC; siguiente etapa continúa siendo notificaciones inteligentes.

### Fluidez de los siete capítulos
Dirección de poses aprobada; producir 8–12 fotogramas distintos por ciclo conservando escenas, ruta del autobús y guion. Carrera del conejo corregida con arte existente y pruebas; pendiente validar en PC y completar los nuevos atlas, incluyendo robot y sastre. No cambiar tiempos de lectura ni convertir el piloto en predeterminado todavía.

Capítulo 1: atlas de ocho poses por actor integrado en piloto. Siguiente: ampliar capítulo 2–3 y producir explosión cómica exagerada previa aprobación visual; preservar fondo y tiempos.

Megaexplosión aprobada e integrada en capítulo 3, doce estados animados y sincronización de audio. Continuar ampliación de las poses del incidente y capítulos 4–7, preservando los activos originales.

### Cierre de la cinemática y promoción a main (autorizada)
Reflejo cálido de la explosión integrado. Completar poses del incidente y juramento, idea, traje y llegada; verificar en PC. Al concluir esta sección, integrar piloto cinematográfico por defecto, comparar main con visual-reboot-conceptual, conservar historial y respaldo, promover la rama a main y continuar desde main. La autorización del creador es explícita, condicionada al cierre de esta sección; no promover todavía.

Capítulos 2–3: atlas ampliado integrado con ocho poses por actor. Siguiente: juramento (niño, padre y madre), después idea, traje y llegada; mantener coreografía aprobada y completar revisión antes de main.

### Cierre de producción y línea principal
Capítulos 4–7 ampliados; siete escenas y llegada predeterminadas con opción clásica. 73 pruebas del juego, 3 de guardado, TypeScript y build correctos. Promoción autorizada a main mediante fast-forward y respaldo previo; no confundir cierre de implementación con revisión audiovisual en PC, todavía pendiente. Próximo desarrollo: notificaciones por servidor y audio con aprobación visual propia; no modificar el menú pendiente ni repetir benchmarks.


## 6 de diciembre · Revisión audiovisual del creador
Capítulos 1, 3, 5 y 6 aprobados en PC, no modificar. Capítulo 2: se excluyen poses 4 y 5 de patada del ciclo de carrera; impacto original intacto. Capítulo 4: primera pose del niño estable hasta 4,4 s. Capítulo 7: retirada de la cubeta superpuesta y uso provisional del atlas canónico sin cubeta durante el descenso; pendiente animación específica integrada con peldaños y puerta del autobús, previa aprobación PNG. Pendiente también ciclo de carrera natural dedicado. Sin modificaciones de arte protegido, guion, audio o ruta. 73 pruebas, TypeScript y build correctos; revisión visual de correcciones pendiente.


## 6 de diciembre · Cierre del movimiento del conejo y descenso del autobús
El creador aprueba la propuesta de carrera y descenso, pide corregir la deformación del fotograma 5. Atlas nuevos rabbit-motion (1000×100; 8 poses de carrera, anticipación y patada separadas) y bus-descent (1440×150; 8 poses de descenso, sin cubeta ni pasamanos incorporado al sprite). El pasamanos pertenece al autobús; cronología de salida, fondo, guion, assets previos y protagonista canónico intactos. Capítulos 1, 3, 5 y 6 aprobados e intactos; capítulo 4 mantiene la corrección anterior. 75 pruebas, TypeScript y build correctos; composición estática de ocho poses inspeccionada, revisión audiovisual en PC pendiente. Próxima prioridad tras revisar: notificaciones y audio de servidores.


## 6 de diciembre · Operación de servidores y cierre de cinemática
El creador verificó el prólogo en PC y lo da por terminado para esta fase. Solicita servidores de tamaño completo en todos los niveles y avisos discretos. Se unifica la huella visual 60×50 con la parcela, sin alterar colisiones ni PNG; luces, vapor local y señal estable por estado. Aviso inferior por parcela, prioridad crítica, recuperación, histéresis, clic de navegación y audio de transición con espera de 15 s; sin ventanas emergentes nuevas. Audio ambiental sintetizado contextual (río, lluvia, servidor, silencio en pausa). Se elimina la penalización térmica duplicada global y la bonificación manual afecta únicamente al servidor operado; impacto térmico social ponderado por parcelas activas, penalización ambiental y protesta existentes conservadas. Costes, IDs, progresión de desbloqueos, guardados, Don Paco y arte aprobado intactos. 80 pruebas automatizadas, 3 pruebas de guardado, TypeScript y build correctos; falta revisión audiovisual y jugable en PC. No se ha rehecho arte de personajes/escenario ni ejecutado nuevo benchmark.


## 6 de diciembre · Aprobación del suavizado
El creador aprueba el último suavizado. Se integra el candidato raster en main y se activa por defecto; `?visual=nitido` restaura el perfil anterior, y el modo pixel_crisp mantiene su tratamiento estricto del mundo. No se modifican PNG ni jugabilidad. 87 pruebas de juego, TypeScript y build correctos; revisión en PC pendiente, sin repetir benchmark. Siguiente: propuestas PNG de familia de Mateo, niños de la fuente, sombrillas y retrato canónico del operador; no incorporar arte sin aprobación.


## 6 de diciembre · Vida rural y retrato del operador
El creador aprueba la propuesta de familia, niños de la fuente, sombrillas y operador. Se incorporan atlas rural-family (24 poses, seis identidades) y rural-rain (12 poses, tres miembros; rojo/ámbar/cian), celdas 120×120, pies y escala coherentes, fallback anterior. Familia: reposo y tres poses de caminar; fuente: tres poses de carrera y una de agotamiento, velocidad según estado existente; no cambian recorridos ni umbrales. Retrato de operador usa la celda frontal canónica de hero-motion, conserva aura, indicadores y equipo de transporte; arte aprobado del protagonista intacto. 87 pruebas de juego, 3 de guardado, TypeScript y build correctos en copia de trabajo; revisión visual jugable pendiente. Próximo: retratos Lucas/Solís, accesorios, partículas e interfaz.



## 6 de diciembre · Corrección de salto e interacción sin aros
Se separa el salto de la finalización normal de los siete capítulos: ambos botones de salto usan la entrada al mapa y guardado de partida inicial existentes, sin abrir la llegada clásica. Se eliminan los aros de estación (río, servidores, tienda) conservando proximidad, clic contextual, rangos, etiquetas, sombras y aura de equipamiento. 89 pruebas del juego (dos regresiones de código), 3 guardados de escritorio, TypeScript y build correctos; pendiente comprobación jugable en PC, sin benchmark. Siguiente: inventario legacy y accesorios/herrería ya aprobados.


## 6 de diciembre · Herrería y primer bloque de accesorios
Integración de la propuesta PNG aprobada de herrería: recortes RGBA de equilibrio y sequía moderada con tejado, horno, utensilios y barril; misma base física y dimensiones de dibujo en ambos estados. Se conserva el sprite de horno frío por debajo de 25% de salud del río. Yunque exterior recortado de la propuesta, chispas al terminar la pose activa de Bruno en equilibrio, humo cálido desde chimenea y partículas de polvo/agua con mayor lectura. No se modifican personajes, reglas, huellas ni guardados. 90 pruebas de juego, tsc y build correctos, sin revisión jugable física. Pendientes los demás accesorios del concepto (herramientas de mano protegidas no se sustituyen), vegetación, senderos, extracción y UI; presentar PNG para nuevos diseños.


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
