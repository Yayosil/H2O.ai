# Modelo piloto · Lago Abundancia

[Diseño](README.md). Objetivo de prueba: llegar a cero en 120–150 min activos en el recorrido habitual. Simular antes de montar la escena; no diseñar en función de un autoclic ideal.

## Hipótesis a medir

- Diez familias acumulables, precios crecientes y hitos de cantidad. Los desbloqueos dependen de lo extraído, no de gastar en un orden exacto. Los empleados trabajan desde su contratación.
- Cada litro aceptado por refrigeración paga $1 en la economía base. Clipping común de ambas fuentes en la última toma. No hay dinero por volumen solicitado que nunca salió del lago.
- El impulso parte de 1 L. Cuando hay maquinaria, un porcentaje del caudal por segundo eleva también el rendimiento manual. La bomba mantiene un mínimo útil, incluso si se agotó la caja.
- Ciclo de diez tomas sin reinicio: situar las marcas según litros observados en estrategias de referencia. Reloj de juego, no tiempo de la máquina. No hay esperas impuestas para alargar el nivel.
- Comparar casual, mantener, habitual activo, rápido, automático y estratega. Informar del perfil más lento y rápido, huecos entre decisiones, tiempo al primer ayudante y participación del jugador. Corregir cuellos de botella antes de añadir contenido multiplicativo.

## Primer ensayo · resultados del 20 de diciembre

[Tabla completa: 147 recorridos](RESULTADOS.md) · [Reglas del dominio](../../src/game/lake/economy.ts) · [Simulador](../../scripts/audit-lake.ts) · [Pruebas](../../tests/lake.test.ts). Modelo aislado de la aplicación. Ejecutar desde la raíz con dependencias instaladas:

```powershell
node --import tsx scripts/audit-lake.ts
```

La política activa termina en **129,5 min** de mediana y mantener pulsado en **134,8 min**. La diferencia de 5,3 min no es un experimento causal puro: también cambia la frecuencia de compra. Ninguna fila exige ganar una lotería. El intervalo objetivo es de diseño; no se han medido jugadores reales.

**Dos hallazgos que afectan al diseño:**

1. A los 30 min, el perfil activo ha retirado solo el 0,00389 % del volumen total (unos 12,4 millones de litros). Un medidor global entero seguiría marcando 100 %. En lugar de falsear ese porcentaje, la toma 4 ya está en marcha y el jugador ve tres descubrimientos. La escala local se rotula «Toma 4 de 10» y se divide por la capacidad de esa toma, no por el volumen mundial. El total absoluto está disponible. El cambio de toma no roba excedentes ni pausa la extracción.
2. En un tanteo inicial sin reutilización, gastar todo en cada visita llegó a consumir más de cinco horas simuladas. Aumentar todos los caudales comprimía demasiado la ruta del ahorrador. Se ensaya una solución de Lucas: conectar piezas antiguas en paralelo. Sigue siendo mejor planificar; comprar lo primero que cabe ya no deja la maquinaria obsoleta sin valor. La política de estrés queda en 163,5 min, fuera del objetivo habitual. No esconderlo: el taller debe mostrar la ganancia por inversión y ofrecer una compra objetivo sin obligar a seguirla.

## Parámetros de la curva 0.1

| ID | Nombre de trabajo | Primera unidad ($) | L/s por unidad base | Señal en el barco |
|---|---|---:|---:|---|
| crew | Ayudante de achique | 12 | 0,30 | Lucas enseña la palanca auxiliar |
| skiff | Pescador reconvertido | 95 | 1,15 | Bote amarrado y manguera |
| treadle | Bomba de pedal | 840 | 5 | Pedales y volante |
| crank | Brazo de manivela | 5.200 | 22 | Biela sobre cubierta |
| diesel | Motor de arrastre | 37.800 | 125 | Escape vibrando |
| drone | Dron de succión | 310.000 | 840 | Vuelo corto y remolino |
| tug | Remolcador cisterna | 2.500.000 | 6.200 | Segunda estela |
| pontoon | Pontón de bombeo | 20.000.000 | 46.000 | Extensión de cubierta |
| reactor | Reactor de vacío | 160.000.000 | 340.000 | Anillo de condensación |
| vortex | Garganta infinita | 1.280.000.000 | 2.500.000 | Vórtice de la fosa |

- **Agua y caja.** 320.000.000.000 L iniciales. Litros y créditos en milésimas enteras. La producción automática se reparte a 20 pasos/s reteniendo la fracción. En cada paso, aplicar la entrada antes del motor. Retirar como máximo el remanente y pagar solo lo retirado. En cero no pasan más acciones económicas, ni avanza la semilla. La vista no paga.
- **Coste.** La unidad siguiente vale techo(precio base × 1,125 elevado a las unidades poseídas). Sumar precios unitarios ya redondeados. Lotes ×1, ×10, ×25 y ×100 atómicos; MÁX solo compra unidades completas. No ofertar lotes que ni la caja más todo el lago podrían pagar. El límite de tabla de 250 es técnico, no una meta. La primera familia está disponible; las demás se revelan al extraer en litros la mitad de su precio inicial. La nota introductoria puede esperar hasta que sea posible la primera compra.
- **Cantidad.** Hitos en 5/10/20/30/45/60/80/110/145/180 unidades. Cada hito alcanzado multiplica la base de su familia por 1,45. Solo mostrar hitos alcanzables; los últimos no son objetivos obligatorios de todas las familias. Cada unidad de la familia siguiente añade un 1 % a la anterior, hasta doblarla. Se calcula con cantidades, sin realimentación circular.
- **Reutilización.** Si R es el caudal de una familia tras hitos y sinergia e I su inversión acumulada, Lucas elige el mayor entre R y 0,25 × R + I / 1.150. El segundo término representa piezas conectadas a la toma auxiliar. No suma ambos modos ni devuelve dinero. Los precios son fijos; si se introducen descuentos reales, guardar el coste efectivamente pagado antes de usarlo para este cálculo. El taller debe previsualizar la diferencia total, incluida la sinergia.
- **Impulso.** Un litro + el equivalente al 4 % de un segundo de producción automática. Tras la primera contratación: probabilidad nominal de crítico del 5 %, ×3. Presión: a 10/25/50 impulsos, ×1,2/1,35/1,5. Al llegar a 100 se sustituye el multiplicador por ×2,5 durante 12 s, sin generar otra racha a la vez. Tras 3 s de inactividad se pierden cuatro puntos por segundo. No es un multiplicador permanente.
- **Relojes.** El dominio no lee la hora de la máquina. La escena futura enviará impulsos individuales o repetición mantenida, no ambas a la vez. Conservar ticks, resto, semilla y estado de presión en reanudación. Separar pausa y animación de los 20 pasos económicos por segundo.

## Qué hicieron exactamente los jugadores simulados

| Política | Impulsos/s | Ciclo de actividad | Visita al taller | Ahorro que contempla |
|---|---:|---|---:|---:|
| Casual | 1 | 8 s sí, 12 s no | 15 s | 12 s |
| Mantener | 2 | Continuo, repetición accesible | 8 s | 12 s |
| Activo | 4 | 20 s sí, 10 s no | 6 s | 12 s |
| Rápido | 8 | Continuo; límite de estrés, no recomendación de uso | 3 s | 12 s |
| Automático | 2 | Solo hasta la primera ayuda; sigue invirtiendo | 10 s | 12 s |
| Estratega | 4 | 20 s sí, 10 s no | 3 s | 45 s |
| Gastar todo | 4 | Igual que activo; estrés de caja | 6 s | 0 s |

La primera compra se intenta inmediatamente al alcanzar $12. En cada visita se comparan hasta 25 compras consecutivas de una unidad por rendimiento marginal (aumento real de caudal / precio). El ahorrador considera opciones que puede pagar dentro del horizonte indicado contando solo la producción automática; si gana una opción aún no pagable, espera a la próxima visita. No hay autobot de compras en el juego. La simulación falla si supera seis horas, queda deuda o falta cerrar alguna toma. Se varían los críticos mediante las semillas 32 a 52; los hábitos siguen siendo deterministas.

**Lectura correcta:** impulsos no equivalen a pulsaciones físicas cuando se mantiene el control. Las 20.720 acciones del perfil activo serían una carga innecesaria si no hubiera repetición. El perfil automático no modela abandonar el juego. El estratega tiene hasta 93 s entre compras; ofrecer eventos de lectura opcional en esos huecos. No se simularon todavía gotas, encargos, PR, pausas, decisiones humanas, movimiento ni tiempos de lectura. Por eso los bonos espectaculares del brainstorming no son multiplicadores comprometidos. Antes de sumarlos, contrastar de nuevo todas las rutas y verificar que no se pierde el descubrimiento del pueblo.
