# Evolución de H2O.AI

## Prioridad vigente · versión jugable para Windows

1. Revisar el mapa completo de la fase 3 en `docs/qa/pc-fase3`. Decidir la escala definitiva del empedrado en presencia de personajes y edificios. A sigue activa por defecto y B se prueba con `?ribera=pulida`.
2. Perfilar el build de producción en Windows a 1080p con teclado y ratón. Repetir en la villa y junto a la cascada, con diez parcelas, lluvia y protestas. Registrar los tiempos de fotograma antes de fijar los requisitos de hardware.
3. Tras superar esa prueba, preparar el paquete independiente de Windows con una ubicación estable para los guardados y verificar instalación, actualización y recuperación de partidas. La distribución actual utiliza un navegador y los archivos estáticos de `dist`.
4. Conservar el elenco y el prólogo mientras se valida el escenario. El desarrollo móvil queda fuera del alcance actual.


## Fase 3.1 · certificación de escritorio pendiente

- Auditoría de colisiones y controles completada en las escenas documentadas. Conservar estas pruebas al actualizar el escenario.
- Repetir el perfil con Windows y GPU física a 1920 × 1080 usando `docs/qa/pc-fase31/benchmark.js` sobre el build de producción. Registrar GPU, controlador, navegador, tamaño interno del Canvas, FPS medio, P95/P99, pausas largas y memoria del proceso. Usar las escenas de cascada, Villa Cuenca, río seco y diez parcelas con lluvia y protestas. El protocolo y la referencia de Linux están en `docs/qa/pc-fase31/README.md` y `CONTINUIDAD.md`.
- Si la carga sigue por debajo de 60 FPS, medir el coste de composición y las llamadas de dibujo fuera del área visible antes de modificar escala o calidad. La prioridad es mejorar los peores intervalos durante la lluvia.
- Mantener pendiente el empaquetado hasta validar el objetivo en Windows. La aprobación artística de B sigue abierta.

## Punto de partida
La partida inicial permite construir S1 gratis y avanzar hasta S4 con ingresos del juego. La prueba económica usó reloj acelerado. Lucas y Solís tienen sprites de cuerpo entero y se verificaron sus encuentros en Chromium. Hay arte integrado para parte de la fauna y para el soplador de niveles 3–4. El registro de continuidad recoge el alcance de cada prueba.

## 1. Hacer visible el trabajo del agua
La próxima entrega sigue una carga desde el río hasta un servidor. Completar primero un ciclo de acarreador con las manos vacías, recogida, transporte y descarga. Verificar que la animación coincide con el cambio de agua en la simulación y que el jugador distingue el acarreo de la refrigeración. Después extender el tratamiento a los demás niveles respetando sus movimientos y herramientas. Prioridad alta porque el transporte se repite y explica qué se compró con la mejora.

Dos opciones si cuesta entender la entrega: animar el recipiente y el depósito, o añadir un aviso contextual. Empezar por la animación para mantener libre el HUD. Probar el aviso solo si la transferencia aún pasa inadvertida. Revisar a velocidad normal si la espera hasta S2 se entiende y resulta interesante antes de proponer cambios de precio.

## 2. Leer Villa Cuenca en movimiento
Completar personal y fauna restantes. Observar un ciclo de pesca de Paco, el paso detrás de una copa y el uso de herramientas junto a obstáculos. Comparar abundancia y sequía desde la misma cámara. Si el problema es de capas o de anclaje, resolverlo antes de multiplicar variantes dibujadas.

## 3. Renovar el prólogo
Conservar los siete capítulos, sus diálogos y su temporización. Llevar primero una viñeta completa a escritorio para comprobar composición, globos y controles; reutilizar lo aprendido en las otras seis. Validar la transición del traje y el protagonista desde el autobús hasta el mapa.

## 4. Medir el coste y cerrar regresiones
Tomar una medición base del tiempo por fotograma al iniciar la primera entrega, con render activo, resolución y equipo registrados. Repetir al final con diez instalaciones, lluvia, protestas y río seco; comparar día y noche. Una regresión significativa puede adelantar esta prioridad. Repetir también la progresión inicial y la carga de una partida anterior.

## Revisión del piloto de personaje · 4 de diciembre de 2026

Don Paco ya tiene poses en el mapa, caminata de cuatro dibujos, gestos al hablar, poses a bordo y cuatro retratos. Revisar primero su silueta al lado del protagonista, la lectura de los pasos y la cara a la escala del HUD. Las capturas están en docs/qa/paco. Validar en PC y recoger la aprobación artística antes de aplicar esta referencia al siguiente personaje. El escenario y los siete capítulos siguen en sus etapas previstas.

## Revisión artística del piloto de la ribera

La fase 2 está integrada exclusivamente en el entorno inicial. Revisar las cuatro capturas de docs/qa/ribera, especialmente la escala de las piedras del camino frente a los personajes y la lectura de S1–S3 con el río en deterioro. El siguiente paso es probar el mismo recorrido en Windows y resolver las observaciones artísticas antes de reutilizar materiales fuera de esta zona.

## Revisión del estándar de terreno · fase 2.1

Decidir entre A y B con las capturas de docs/qa/ribera21. La candidata B se activa con `?ribera=pulida`. Revisar primero la escala junto a las botas del protagonista, después la lectura de S1–S3 al 48 % y por último el suelo en crisis. Antes de extender un estándar a otra región, recoger la decisión artística y verificar cuánto campo de juego queda visible con el HUD en escritorio.
