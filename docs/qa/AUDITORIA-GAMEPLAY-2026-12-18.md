# Villa Cuenca · Auditoría jugable del 18 de diciembre de 2026

**Actualización del 19 de diciembre:** [Parcelas, PR y cierre del nivel 1](CIERRE-VILLA-CUENCA-2026-12-19.md) sustituye los informes de cierre y la recarga después de llegar a cero. Se conserva a continuación el diagnóstico y los resultados originales del día 18 como historial, no como instrucciones de juego actuales.

**Conclusión.** La ruta de diez rangos funciona, pero la información que recibe el jugador no siempre coincidía con la simulación. Los riesgos principales eran el final sin dinero, las señales contradictorias de la libreta y la pérdida de eficacia del personal ya contratado. Los cambios se aplican al juego de desarrollo de main (base 1bbb4fd), no a la demo de Windows.

## Qué conservar

- **Aprendizaje por acciones.** El prólogo se puede saltar. El descubrimiento del río, el paseo de Paco, el machete prestado y las dos matas conducen a S1 sin capital. Lucas da contexto al montaje y el primer viaje de 6 L produce el primer ascenso. Las primeras cuatro etapas siguen dependiendo del protagonista.
- **Decisiones locales.** Cada parcela tiene su propia agua, calor y facturación. Una parada térmica no paraliza las demás. La ayuda manual actúa sobre el servidor atendido. Los sopladores no crean agua.
- **Contabilidad.** Hay un único presupuesto de extracción. Los acarreadores retiran agua antes de transportarla; la libreta solo cuenta la que se admite en destino. Ampliar un depósito no llena el volumen nuevo. El primer cero se registra antes de que vuelva a llover.
- **Personalidad y accesibilidad.** La sátira, los retratos de reacción, la lluvia, los comentarios y las visitas relacionan el pueblo con las decisiones del jugador. ES y EN comparten identificadores. Las llamadas y celebraciones se pueden avanzar y detienen la simulación. La música de Onda 99 sigue siendo opcional.

## Debilidades detectadas y decisiones

|Prioridad|Situación anterior|Cambio y límite|
|---|---|---|
|Alta|Con el río a cero y la caja por debajo del billete, la libreta proponía esperar la lluvia. Desde despejado podían faltar 340 s en rangos 6–10 y 1.200 s antes.|Informes de cierre voluntarios. No se regala la salida ni se alteran las lluvias normales.|
|Alta|0,49 % se mostraba como 0 %, aunque quedaban 117,6 L. La confirmación de gasto solo cubría una campaña.|Se muestra «<1%» si queda una fracción. Se pregunta antes de gastar la reserva ya reunida tras el plan de fuga.|
|Alta|Interrumpir el trayecto a Lucas con el teclado o una celebración podía dejar bloqueadas las llamadas y visitas posteriores.|Se cancela la intención pendiente al abandonar el camino. Se conserva el montaje por contrato. No se sustituyó el movimiento por un sistema de rutas automático.|
|Alta|Un error de almacenamiento podía interrumpir una actualización del mapa o una compra. La vista panorámica leía y deserializaba la partida cada fotograma.|Guardado común, aviso de fallo, reintento automático y confirmación antes de abandonar con errores. No se descuenta el vuelo si no se puede guardar. Una lectura al entrar al menú, no una por fotograma. No hay copia en nube ni garantía al cerrar por la fuerza.|
|Media|Aumentar de rango reducía la fracción de demanda atendida por trabajadores sin mejorar: grado I bajaba del 20 al 13,33 %.|La fracción depende del grado comprado. Se conservan los máximos de desbloqueo y el recorrido. No es rendimiento garantizado.|
|Media|Con equipo máximo, la demanda caía de 10,93 a 8,37 L/s al pasar de 7 a 8 y luego saltaba a 22,33.|Carga intermedia de 0,16 en rango 8: 10,92 L/s. También afecta al calor. Se conserva el pico del 9 a falta de datos de juego humano.|
|Media|La libreta podía aconsejar subsidios sin macetas, confundir alcance con velocidad, pedir dos matas tras cortar una y ocultar el requisito de destinos.|Hasta tres tareas por ID estable, herramientas y requisitos en orden, progreso por litros y destinos, pistas según la tarea. La celebración del 6 anuncia transporte II, la del 7 anuncia III.|
|Media|Una tecla mantenida podía encadenar gastos y el atajo 4 compraba transporte desde Operador sin tarjeta visible.|Una compra por pulsación. Se mantienen los atajos de las tarjetas. Campaña desde rango 2 y contador de personal desde rango 5, salvo acarreos anteriores.|
|Media|El menú mostraba la versión clásica en lugar del rango. Los textos de PR prometían retirada inmediata.|Resumen de guardado por rango, confirmación ES/EN y umbral real de retirada (+12). Las partidas sin curso siguen usando prestigio.|

## Si se seca el río y no alcanza el dinero

El cuaderno muestra la estación de turno y el saldo que falta. Acércate a su base, detente y mantén Espacio cinco segundos de simulación. Cada informe paga hasta $4.000, sin superar la diferencia hasta $100.000. Soltar la tecla o alejarse conserva el avance, pero no genera pago. Después cambia la estación; si solo existe S1, alterna con la tienda. Se conservan el sitio y los segundos en la partida.

La remuneración es por trabajo del protagonista: no se suma al agua, a las entregas ni al dinero del techo. Solo se ofrece después del primer cero real, incluso tras lluvia, y deja de pagar al reunir la tarifa. No exige nivel 10 ni aprobación social. Desde $0 son 25 informes y 125 segundos de trabajo **más los desplazamientos**, sin gastos ni otros ingresos. Si se vuelve a gastar la reserva confirmando el aviso, el jugador puede volver a hacer informes. Es una decisión de diseño a validar: por ahora prima evitar el bloqueo sobre penalizar gasto tardío.

## Ritmo: capacidad, no duración de una partida

Ejecutar desde la raíz con las dependencias instaladas: `node --import tsx scripts/audit-gameplay.ts`. Estado de referencia por rango: todos los lotes permitidos construidos, hardware, soplador y acarreador al máximo del rango, agua 65 %, calor 30 %, sin efecto temporal de PR. Se limita el apoyo por demanda, grado y viaje estimado. «Manual» es el caudal no cubierto para sostener depósitos, no un requisito de ascenso. El coste es el total teórico de construir y maximizar todas las ramas permitidas, excluidos Onda, campañas y vuelo. No es el coste mínimo de progreso.

|Rango|L acumulados / destinos para subir|Lotes disponibles|Demanda L/s|Apoyo L/s|Manual L/s|Coste acumulado $|
|---:|---|---:|---:|---:|---:|---:|
|1|6 / 1|1|0,22|0|0,22|0|
|2|100 / 2|2|1,18|0|1,18|79|
|3|300 / 2|2|2,35|0|2,35|174|
|4|700 / 3|3|4,71|0|4,71|633|
|5|1.650 / 4|4|5,56|1,11|4,45|2.722|
|6|3.400 / 5|5|9,62|4,04|5,58|8.513|
|7|5.800 / 6|6|10,93|6,01|4,92|26.226|
|8|9.000 / 7|7|10,92|7,10|3,82|57.930|
|9|12.000 / 8|9|22,33|16,75|5,58|153.325|
|10|Salida por caudal y saldo|10|30,00|24,00|6,00|177.581|

El cálculo de minutos del script divide el incremento de litros por la demanda estática. No modela el espacio inicial, el reparto manual real, demoras, episodios de lluvia, compras o protestas. Para el 10 usa como referencia 24.000 menos 12.000 L, no una meta de entregas. No sumar las filas como duración. Los 75,65 min del piloto D tampoco son una predicción válida.

## Verificación

- npm ci, npm test (150 pruebas), npm run lint y npm run build. Sigue la advertencia de Vite sobre el tamaño del bloque JS. Casos automatizados para 25 informes desde caja cero, un único servidor y opinión −100, pausas entre informes, pago parcial, guardado, límites, elegibilidad, destinos y claves ES/EN.
- Chromium sin interfaz, 1280×720 y final a 1920×1080: partida nueva y omisión de intro, S1 con clic directo a Lucas, nueve ascensos desde estados preparados a 6 L de la meta, pausa y recarga en el primer ascenso, llamadas, campaña y persistencia, plan de fuga y final con lluvia ES/EN.
- Cierre en partida preparada: ocho parcelas secas al 100 % de calor, $97.000, sin lluvia. El informe de S1 completó solo $3.000, llamó Lucas, se canceló el gasto en PR y se confirmó un único cobro de $100.000.
- Fallo de escritura simulado en Chromium, aviso y recuperación tras retirar el fallo. En una muestra de nivel 6 de 18,37 s se contabilizaron 32,50 L extraídos por personal, 26,44 L entregados y 6,06 L en tránsito. Sin intervención manual. Esta muestra valida conservación, no rendimiento sostenido.

## Documentación y siguiente prueba

Se inventariaron los 23 Markdown previos y se comprobaron sus enlaces locales. Se contrastaron las reglas activas con código, pruebas, registros de arte, localización y los pilotos de balance. Las propuestas A–D, sus tablas y sus binarios antiguos no son especificaciones activas. Cada revisión histórica conserva su fecha. No se ha hecho una nueva aprobación de arte ni se ha recompilado Demo-Windows.

**Pendiente en PC físico:** una partida completa sin estados preparados. El objetivo sigue siendo 60–90 minutos para Villa Cuenca completa, no para el primer rango. La partida guarda localmente diez cifras de segundos de simulación por rango, no datos personales ni eventos de entrada. En partidas antiguas cuenta desde esta revisión. Se excluyen prólogo, paseo automático, pausas, diálogos bloqueantes, celebración, pestaña oculta y final. Se incluyen tiendas e inactividad si el mundo continúa funcionando. No es tiempo de atención humana. Consultar sin modificar el guardado en la consola de la partida de desarrollo:

```js
const partida = JSON.parse(localStorage.getItem('h2o_ai_datacenter_save_v2'));
console.table((partida?.course?.secondsByLevel ?? []).map((s,i)=>({nivel:i+1,minutos:(s/60).toFixed(1)})));
```

Priorizar tres observaciones antes de otra ronda de balance: si al 8 falta trabajo o sobra calor; si la subida de demanda y el coste opcional al 9 hacen demasiado difícil ahorrar; y si el cierre lleva a repetir informes en vez de jugar con el agua. Comparar una ruta ahorradora y una expansiva. Revisar legibilidad de objetivos largos en inglés y transiciones de lluvia. No se certifican aquí 60 FPS en Windows, el 75 % de utilidad de las mejoras, ni todas las rutas clásicas.
