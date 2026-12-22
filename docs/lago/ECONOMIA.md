# Modelo piloto · Lago Abundancia

[Diseño](README.md). **Límite del creador: 1 h 20 min de simulación activa como máximo**, incluso con una sola pulsación y sin reinvertir. Sustituye al objetivo anterior. No hay mínimo, reembolso ni corte artificial al minuto 80.

## Lectura sin decimales · 22/12/2026

El [formato](../../src/game/lake/numbers.ts) no interviene en cobros, precios, guardado ni simulaciones. El sifón empieza en **123 mL/s** y la primera persona en **555 mL/s**. El hito ×1,45 se lee **+45 %** y el máximo de presión ×2,5 como **+150 %** sobre el impulso base. Los recibos visuales redondeados no se suman para reconstruir la caja. El Titán acompaña la primera Garganta, sin coste adicional ni otro multiplicador. Tras la integración, el informe --factory coincide íntegramente con el de la fábrica, incluido el control sin compras.

## Reactor frente al dique · 22/12/2026

¿Qué ocurre si la fábrica se monta en el dique pero la primera Garganta ya da paso al Titán? La decisión invertiría las dos obras en **126 de los 147 recorridos**. Decisión confirmada el 22/12: la fábrica se monta con el primer Reactor de vacío. No añade ninguna bomba, coste ni prima. La llegada al dique puede tener su propio suceso, incluso si no se compraron máquinas. No adelantar ninguna compra ni exigir la fábrica para ganar.

Ejecutar `node --import tsx scripts/audit-lake.ts --factory`. Mismas condiciones que en la auditoría del pontón. Entre paréntesis, todas las tomas observadas para la primera unidad. El dique empieza al cerrar la toma 8. «Entre compras» es la mediana de los intervalos individuales reactor → Garganta, no la diferencia de dos medianas. No hay un mínimo artificial entre las dos órdenes.

Minutos activos, medianas de semillas 32–52. Turismo, Caudal y Gota a los 2 s.

|Estrategia|Pontón|Reactor (toma)|Garganta (toma)|Entre compras|Entrada al dique|Lago vacío|
|---|---:|---:|---:|---:|---:|---:|
|Casual|27,25|34,25 (6)|44,75 (7)|10,75|52,32|63,60|
|Mantener|24,00|31,60 (6)|40,00 (7, 8)|8,53|46,61|57,23|
|Activo|22,60|29,30 (6)|38,10 (8)|8,80|44,25|54,28|
|Rápido|15,80|21,00 (6)|26,95 (7, 8)|6,15|31,46|38,78|
|Automático|29,33|36,17 (6)|45,83 (7)|9,67|53,83|65,21|
|Estratega|20,30|26,50 (6)|33,30 (7)|6,80|41,10|51,25|
|Gastar todo|37,80|53,60 (7, 8)|65,10 (9)|11,90|62,94|73,42|

Garganta antes del dique: 126/147. Control sin compras: 95553 pasos de 50 ms.

Los resultados corresponden a estrategias simuladas, no a una distribución de jugadores ni a tiempo de lectura. Un jugador que acumule saldo puede instalar varias familias seguidas; al cargar hay que reconstruir la etapa más avanzada ya adquirida sin poner las obras en cola.

## Reformas locales · 21/12/2026

Son visuales. El coste, la producción y los hitos ×1,45 no se recalculan con los [modelos](ARTE.md). El segundo ejemplar cambia la apariencia sin adelantar el primer hito de cinco unidades. Las cuatro reformas no condicionan el final ni la historia principal.

**Criterio:** se midió el inventario final de los siete perfiles de la auditoría de plataforma (21 semillas cada uno, Turismo, Caudal y Gota a los dos segundos). Medianas por perfil en la pescadora: 56–155; en el último puesto: 14–28. Por eso el cuerpo avanzado llega a 45, 30 o 20 según familia. En las medianas, cuatro de siete perfiles alcanzan el último cuerpo de la Garganta; mostrarlo no es requisito para ganar. No son probabilidades de jugadores reales.

## Cuándo cambia el barco · 21/12/2026 · tras 2570008

La plataforma se instala con el primer pontón. Precio y caudal siguen siendo los del puesto, sin coste de obra, bonificación ni condición adicional. Tras tener el remolcador, la oferta se muestra a partir de 10 millones de litros extraídos y cuesta $20.000.000. No se exige comprarlo para terminar.

Para reproducir: **node --import tsx scripts/audit-lake.ts --platform**. Siete perfiles × 21 semillas (32–52), encargos, Caudal y Gota a los dos segundos. Registrar la toma al confirmar la primera unidad, no cuando aparece la oferta. Tiempos en minutos activos, sin simular lectura ni puntería.

|Estrategia|Taller de popa|Plataforma|Tomas al comprar el pontón|Lago vacío|
|---|---:|---:|---|---:|
|Casual|5,25|27,25|5|63,60|
|Mantener|3,60|24,00|5|57,23|
|Activo|3,20|22,60|5|54,28|
|Rápido|1,90|15,80|5|38,78|
|Automático|5,00|29,33|5|65,21|
|Estratega|3,00|20,30|5|51,25|
|Gastar todo|3,80|37,80|6|73,42|

El perfil activo instala el pontón a los 22:36 de mediana. Seis perfiles llegan en la toma 5; el perfil de gasto continuo, en la 6. Son observaciones y no límites de diseño. Aplazar el montaje hasta la plaza (toma 7) dejaría a los depósitos sin apoyo visual durante varias tomas. Se conserva el rescate de la placa como propuesta independiente.

## Gota de presión · 21/12/2026 · tras e1d1bf0

Al tener al menos un puesto y alcanzar la segunda toma se programa la primera gota a 35 s activos. Ventana de 15 s. Los avisos siguientes se espacian 90–130 s desde el inicio de la ventana anterior. El calendario no consume la semilla de críticos. No hay multa al ignorarla ni posibilidad de sumar dos efectos.

La purga suma durante 240 pasos de 50 ms un **30 % del caudal base de las instalaciones** después de hitos, sinergia y reutilización. El sifón, la prima de Caudal, la palanca, Impulso, presión y críticos se calculan sin ese aumento. Se redondea sobre los subtotales acumulados para que los puestos sumen exactamente el caudal real. Las compras muestran su ganancia permanente y los ingresos siguen correspondiendo al agua retirada. Turismo computa esos litros una sola vez.

[882 simulaciones](GOTA.md) con las dos especializaciones, siete estrategias y tres respuestas. Con Caudal, el activo mediano pasa de 56,15 a 54,28 min si recoge a los dos segundos. El rápido con Impulso pasa de 36,99 a 35,93 min. El control de una pulsación sigue en 79:37,65. Ignorarlas reproduce las medianas de [válvulas y Turismo](VALVULAS.md). No sumar otro incentivo global antes de comprobar el ritmo en PC.

## Válvulas y encargos opcionales · 21/12/2026

Desde la segunda toma (3.000 L extraídos), cada familia con cinco unidades o más permite elegir gratis un modo en su ficha. No se exige elegir y se puede cambiar sin perder unidades. La base es su caudal después de hitos, sinergia y reutilización, sin aplicar la propia válvula. **Caudal** suma un 8 % a ese puesto; **Impulso** suma por pulsación el 4 % de lo que daría en un segundo, fuera de los multiplicadores de presión y crítico. Redondeo en mL. Nunca se especializa el sifón. La oferta de un lote incluye el incremento automático y, si existe, la ganancia manual adicional.

| Desde la toma | Postal de Turismo | Extraer tras firmar | Prima |
|---|---|---:|---:|
| 3 | Lago impecable | 100.000 L | $25.000 |
| 6 | Fuera de cuadro | 300.000.000 L | $75.000.000 |
| 9 | Como en la foto | 50.000.000.000 L | $12.500.000.000 |

Un encargo en curso, en orden. Si ya no queda suficiente agua para cumplirlo, no se ofrece. El medidor toma el volumen real al firmar como origen. Se abona dinero al cruzar la meta, incluso en el último mL. La prima no se vuelve a extraer, no suma litros y no se repite al cargar.

[Comparativa de 588 simulaciones](VALVULAS.md) · 7 estrategias × 21 semillas × 4 configuraciones. Perfil activo: mediana de 61,58 min sin extras frente a 56,15 con Turismo y Caudal o 56,16 con Turismo e Impulso. La estrategia rápida con Impulso baja a 36,99 min. Antes de sumar otro multiplicador, contrastar con juego humano. Sin acciones extra se conserva el máximo de 79:37,65.

## Atribución por puesto · 20/12/2026

La sinergia se atribuye a quien bombea. Se restan subtotales redondeados consecutivos para que la suma de los diez puestos más el sifón coincida con la producción en mL/s. La ganancia prevista de una compra compara el total antes y después, incluidos los cambios en otros puestos. No volver a sumar ese incremento a la producción ni a la caja. El impulso manual se contabiliza por separado. Misma curva 0.2. La balsa reúne el caudal ya acreditado y lo muestra al verter; el efecto visual no retrasa el abono.

**Compra en dos contextos.** Taller instala una unidad de una familia sin poseer. La ficha de un puesto ya instalado vende ×1/10/25/100 o Máx. Se comprueban contexto, cantidad previa, saldo y precio. Si la automatización ha elevado el máximo desde la previsualización, nunca se compran unidades adicionales sin permiso. El simulador usa las mismas ofertas y confirmaciones. Los resultados publicados no cambian.

## Hipótesis a medir

- Diez familias acumulables, precios crecientes y hitos de cantidad. Para descubrir una familia nueva se requiere el volumen y la familia precedente; las mejoras de los puestos propios son independientes, incluso en partidas antiguas con huecos. Los empleados trabajan desde su contratación.
- Cada litro aceptado por refrigeración paga $1 en la economía base. Clipping común de ambas fuentes en la última toma. No hay dinero por volumen solicitado que nunca salió del lago.
- El impulso parte de 1 L. Cuando hay maquinaria, un porcentaje del caudal por segundo eleva también el rendimiento manual. La bomba mantiene un mínimo útil, incluso si se agotó la caja.
- Ciclo de diez tomas sin reinicio: situar las marcas según litros observados en estrategias de referencia. Reloj de juego, no tiempo de la máquina. No hay esperas impuestas para alargar el nivel.
- Comparar casual, mantener, habitual activo, rápido, automático y estratega. Informar del perfil más lento y rápido, huecos entre decisiones, tiempo al primer ayudante y participación del jugador. Corregir cuellos de botella antes de añadir contenido multiplicativo.

## Segundo ensayo · resultados del 20 de diciembre

[Tabla completa: 147 recorridos + caso límite](RESULTADOS.md) · [Reglas del dominio](../../src/game/lake/economy.ts) · [Simulador](../../scripts/audit-lake.ts) · [Pruebas](../../tests/lake.test.ts). El piloto y el simulador importan el mismo dominio. Ejecutar desde la raíz con dependencias instaladas:

```powershell
node --import tsx scripts/audit-lake.ts
```

La mediana activa baja de 129,5 a **61,6 min**. Mantener pulsado da **64,2 min** y comprar sin ahorrar **75,9 min** (máximo 76,0). Los perfiles varían también la inversión; la diferencia no mide por sí sola el efecto de hacer clic. No son tiempos de jugadores reales.

### Por qué existe un máximo

Antes, un jugador que no compraba un ayudante podía detenerse para siempre. Ahora el primer impulso pone en marcha el reloj. A partir de 30 s Lucas ceba un sifón independiente. En cada paso, para t segundos activos desde el inicio, aporta **techo((25.000 / 204) × exp((t − 30) / 204)) mL/s**. El valor inicial es 0,123 L/s. Comparte el acumulador de fracciones y la reserva con la producción comprada. La interfaz identifica el sifón como parte de la producción, no como un ingreso adicional. Cada familia mantiene sus precios; el caudal total de las instalaciones tras hitos, sinergia y reutilización se multiplica por 1,85. Así la primera unidad aporta 0,555 L/s.

El recorrido mínimo en aportes extrae 1 L manual, no compra nada y deja trabajar solo al sifón. Termina en el paso **95.553 de 96.000** (79:37,65). Un clic o una compra no restan agua del contador extraído, no reducen el sifón ni retrasan su reloj. Todos los demás aportes son no negativos. Esa prueba es una cota, no solo la más lenta de 147 muestras. No depende de los FPS ni de la hora del PC. El tiempo antes de empezar, la pausa, la página oculta y el juego cerrado no cuentan. El taller no pausa.

**Coste de diseño:** dejar el juego abierto y visible puede completar la extracción. Se eligió esta opción sobre borrar lo restante a plazo fijo o bloquear el último litro hasta otro clic. Validar con jugadores si el aporte creciente reduce el incentivo de comprar al final. No reducirlo ni añadir penalizaciones sin volver a demostrar el máximo.

La lectura local sigue siendo necesaria: a los 30 min el activo mediano ha retirado el 0,15701 % del total y ya está en la sexta toma. La libreta muestra la reserva de esa toma; el total exacto se consulta al pausar. No se falsifica el porcentaje global ni se pierde el excedente al cruzar una marca.

## Parámetros de la curva 0.2

| ID | Nombre de trabajo | Primera unidad ($) | L/s por unidad base | Señal en el barco |
|---|---|---:|---:|---|
| crew | Pescadora de achique | 12 | 0,30 | Balsa, cubeta y embudo |
| skiff | Remero del lago | 95 | 1,15 | Remada y salpicadura |
| treadle | Bomba de pedal | 840 | 5 | Pedales y volante |
| crank | Brazo de manivela | 5.200 | 22 | Biela sobre cubierta |
| diesel | Motor de arrastre | 37.800 | 125 | Escape vibrando |
| drone | Dron de succión | 310.000 | 840 | Vuelo, hélices y gotas |
| tug | Remolcador cisterna | 2.500.000 | 6.200 | Estela, luz y escape |
| pontoon | Pontón de bombeo | 20.000.000 | 46.000 | Depósitos y válvula |
| reactor | Reactor de vacío | 160.000.000 | 340.000 | Anillo de condensación |
| vortex | Garganta infinita | 1.280.000.000 | 2.500.000 | Vórtice de la fosa |

- **Agua y caja.** 320.000.000.000 L iniciales. Litros y créditos en milésimas enteras. La producción automática se reparte a 20 pasos/s reteniendo la fracción. En cada paso, aplicar la entrada antes del motor. Retirar como máximo el remanente y pagar solo lo retirado. En cero no pasan más acciones económicas, ni avanza la semilla. La vista no paga.
- **Coste.** La unidad siguiente vale techo(precio base × 1,125 elevado a las unidades poseídas). Sumar precios unitarios ya redondeados. Lotes ×1, ×10, ×25 y ×100 atómicos; MÁX solo compra unidades completas. No ofertar lotes que ni la caja más todo el lago podrían pagar. El límite de tabla de 250 es técnico, no una meta. La primera familia está disponible; las demás se revelan al tener la familia anterior y extraer en litros al menos la mitad de su precio inicial. La nota introductoria puede esperar hasta que sea posible la primera compra.
- **Cantidad.** Hitos en 5/10/20/30/45/60/80/110/145/180 unidades. Cada hito alcanzado multiplica la base de su familia por 1,45. Solo mostrar hitos alcanzables; los últimos no son objetivos obligatorios de todas las familias. Cada unidad de la familia siguiente añade un 1 % a la anterior, hasta doblarla. Se calcula con cantidades, sin realimentación circular.
- **Reutilización.** Si R es el caudal de una familia tras hitos y sinergia e I su inversión acumulada, Lucas elige el mayor entre R y 0,25 × R + I / 1.150. El segundo término representa piezas conectadas a la toma auxiliar. No suma ambos modos ni devuelve dinero. Los precios son fijos; si se introducen descuentos reales, guardar el coste efectivamente pagado antes de usarlo para este cálculo. El taller debe previsualizar la diferencia total, incluida la sinergia.
- **Impulso.** Un litro + el equivalente al 4 % de un segundo de producción automática. Tras la primera contratación: probabilidad nominal de crítico del 5 %, ×3. Presión: a 10/25/50 impulsos, ×1,2/1,35/1,5. Al llegar a 100 se sustituye el multiplicador por ×2,5 durante 12 s, sin generar otra racha a la vez. Tras 3 s de inactividad se pierden cuatro puntos por segundo. No es un multiplicador permanente.
- **Relojes.** El dominio no lee la hora de la máquina. La escena envía impulsos individuales o repetición mantenida, no ambas a la vez. Conservar ticks, resto, semilla y estado de presión en reanudación. Separar pausa y animación de los 20 pasos económicos por segundo.

## Qué hicieron exactamente los jugadores simulados

| Política | Impulsos/s | Ciclo de actividad | Decisión de compra | Ahorro que contempla |
|---|---:|---|---:|---:|
| Casual | 1 | 8 s sí, 12 s no | 15 s | 12 s |
| Mantener | 2 | Continuo, repetición accesible | 8 s | 12 s |
| Activo | 4 | 20 s sí, 10 s no | 6 s | 12 s |
| Rápido | 8 | Continuo; límite de estrés, no recomendación de uso | 3 s | 12 s |
| Automático | 2 | Solo hasta la primera ayuda; sigue invirtiendo | 10 s | 12 s |
| Estratega | 4 | 20 s sí, 10 s no | 3 s | 45 s |
| Gastar todo | 4 | Igual que activo; estrés de caja | 6 s | 0 s |

La primera compra se intenta inmediatamente al alcanzar $12. En cada visita se comparan hasta 25 compras consecutivas de una unidad por rendimiento marginal (aumento real de caudal / precio). El ahorrador considera opciones que puede pagar dentro del horizonte indicado contando solo la producción automática; si gana una opción aún no pagable, espera a la próxima visita. No hay autobot de compras en el juego. La simulación falla si supera 80 minutos, queda deuda o falta cerrar alguna toma. Se varían los críticos mediante las semillas 32 a 52; los hábitos siguen siendo deterministas.

**Lectura correcta:** impulsos no equivalen a pulsaciones físicas cuando se mantiene el control. Las 9.860 acciones del perfil activo serían una carga innecesaria si no hubiera repetición. El perfil automático no modela abandonar el juego. El estratega tiene hasta 69 s entre compras; ofrecer eventos de lectura opcional en esos huecos. No se simularon todavía gotas, encargos, PR, pausas, decisiones humanas, movimiento ni tiempos de lectura. Por eso los bonos espectaculares del brainstorming no son multiplicadores comprometidos. Antes de sumarlos, contrastar de nuevo todas las rutas y verificar que no se pierde el descubrimiento del pueblo.
