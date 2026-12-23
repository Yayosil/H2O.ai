# Lago Abundancia · Diseño de nivel 2

**Versión de trabajo 0.13 · 22/12/2026.** [Campaña y entregas](../HOJA-DE-RUTA.md) · [Guion](GUION.md) · [Economía](ECONOMIA.md) · [Producción artística](ARTE.md) · [Integración y pruebas](TECNICA.md).

**Mandato:** clicker finito de un solo recorrido, sin prestigio, con automatización acumulable y un desenlace inequívoco al agotar el lago. Conservar la biblia artística. El siguiente escenario es una cordillera industrial. **Propuesta de diseño:** nombre del lago, valores, objetos, eventos y guiones se validan por separado. No confundir este documento con funciones publicadas.

## Cómo probar el corte de desarrollo

En la raíz del repositorio actualizado, usar **npm.cmd ci** si falta instalar dependencias y **npm.cmd run dev**. Abrir [lago.html](http://localhost:3000/lago.html) en el puerto indicado por Vite, no la raíz. Usar siempre el mismo origen para recuperar la partida. No hay enlace aún desde el menú ni desde el vuelo. El piloto no entra en la distribución.

1. Acciona la palanca con el ratón o Espacio. Mantén para dos impulsos/s. Solís explica el trato con Anselmo y Lucas la bomba. El primer encargo de IA sale del equipo de navegación; esa caja **controla** la red, no consume por sí sola el caudal de diez servidores.
2. Reúne $12. En **Taller** contrata a la pescadora. Observa la cubeta: entra en el lago, sube llena y se vuelca en el embudo. La descarga enciende su manguera y muestra el volumen entregado.
3. **Pulsa la balsa** y compara el lote, la ganancia total en L/s y el coste del siguiente hito. Cambiar de lote no compra. Pulsa la oferta para confirmar. Cinco pescadoras dan el primer hito. Cada familia nueva aparece en el Taller una sola vez, al tener la anterior y alcanzar su umbral de extracción. El aviso «!» requiere saldo. El sifón se ceba a los 30 s sin compra.
4. Para repasar, pulsa a **Lucas** o **Solís**. Ambos usan las mismas seis poses que en Villa Cuenca. Cada clic en el personaje cambia de tema entre los ya disponibles. La caja abre la explicación del circuito. Clic en el texto para completarlo y otro para pasar. La × cierra ese tema. No hay que leer para desbloquear ni esperar a que termine la conversación.
5. Sigue los tubos hasta la central del muelle. El resto del recorrido se explica en el diálogo: centros de datos en tierra y acueducto hacia otro valle. Observa la marca blanca, la escala de la pared y los pilotes. Cada toma usa su propia escala; en pausa se consulta la reserva total, redondeada hacia arriba si queda una fracción de litro.
6. Al llegar a la **toma 2**, pulsa un puesto que tenga **cinco unidades**. Prueba **Caudal** para subir sus L/s o **Impulso** para añadir litros a cada pulsación de la palanca. Compara la cifra antes de elegir. Cambiar es gratis y cada puesto conserva su propio ajuste.
7. En las **tomas 3, 6 y 9** busca un **sobre encima de Solís**. Cada encargo de Turismo es opcional y se ofrece en orden. Leer la postal no firma nada. Tras firmar, el sobre marca el progreso aunque cierres la ficha. Cuenta el agua extraída desde la firma, incluida la automática. Al cumplir el objetivo recibes una prima una sola vez.
8. **Gota de presión.** Tras llegar a la toma 2 con algún puesto en marcha, espera 35 segundos de juego activo. Lucas señala el tubo de cristal. Cuando veas la gota, haz clic en ella o pulsa **G** sin soltar la palanca. Tienes 15 s. Durante los 12 s siguientes, la flota aporta un 30 % adicional de su caudal base. Los litros se ven en cada puesto; sobre el tubo aparece el tiempo restante. Si no la recoges no pierdes nada.
9. Esc cierra la ficha o el Taller y después pausa. El reinicio con confirmación solo afecta a esta prueba. Al recargar se recuperan saldo, puestos, tomas, temas vistos, válvulas, contratos y ventanas de presión. La partida anterior no necesita reinicio. Al llegar a cero no hay más bombeo.

**Taller de popa.** Instala el primer **Brazo de manivela** en el Taller. Encima del helicóptero se despliega un banco. Pulsa el banco para abrir el mismo Taller, no para comprar otra manivela: las siguientes se encargan en el puesto de la rueda roja. La grúa recoge y asienta un engranaje con la compra; no extrae agua. Las partidas que ya tenían manivela recuperan el banco montado sin pagar de nuevo.

**Plataforma industrial.** Tras instalar el remolcador, busca el **Pontón de bombeo** en el Taller cuando esté disponible. Al comprar el primero ($20.000.000) se extiende una pasarela y bajan dos flotadores. No hay que esperar a una toma concreta ni pagar otra obra. Pulsa los depósitos del pontón para ampliarlo. Si ya lo tenías, la partida se abre con la plataforma montada.

**Fábrica flotante.** Tras el pontón, compra en el Taller el primer **Reactor de vacío** ($160.000.000). La planta de frío sube por encima del motor y del pontón. No se paga aparte. Pulsa el reactor en el agua para ampliarlo, no el edificio. Los litros del dron aparecen ahora sobre sus hélices. Si ya tenías el reactor al actualizar, la fábrica estará montada: pulsa a Lucas para repasar su conversación con el jefe.

**Titán de Abundancia.** Después del reactor, compra la primera **Garganta infinita** ($1 280 000 000) en el Taller. Se extienden los brazos laterales, encajan los depósitos blindados y se alzan las dos balizas. No es otra máquina. Pulsa la Garganta para ampliarla; si ya la tenías, pulsa a Lucas para escuchar lo de la draga. Una segunda consulta permite repasar la fábrica.

**Reformas de los puestos.** Pulsa un puesto y compra su segunda unidad: cambia el cuerpo tanto en cubierta como en la ficha. A 5 y 10 hay otras dos reformas. La avanzada llega a 45 para pescadora y remero, 30 desde los pedales al pontón y 20 para reactor y Garganta. Las piezas intermedias se ven en los acoples. Los umbrales de aspecto no son multiplicadores nuevos. Un lote instala directamente el modelo que corresponde a la cantidad final.

**Conversaciones.** Cierra la ficha para escuchar la explicación de Lucas o Solís y la respuesta del jefe. Si hay una instrucción en curso, termina primero. Puedes pasar el texto con clic, cerrar con × o repasar con quien empezó el diálogo. Los modelos saltados se pueden consultar sin interrumpir el bombeo. Observa también qué ocurre con el mando al bajar el agua, incluso si solo usas la palanca.

**Voces de la orilla.** Marina pregunta por el fondo en Club náutico. Don Paco llama por radio en Paso de las islas. Mira el agua junto al muelle: primero verás salir la cruz y más tarde oirás dos campanadas. En Estación fíjate en las vías de abajo a la derecha; en Dique llega una petición. No necesitas comprar, firmar ni dejar de bombear. Para repasar, pulsa a Lucas (Paco y vías) o Solís (Marina, cruz, campana y petición). Si hay obras del Titán o la fábrica en el historial, Lucas las repasa primero. Una escena que no llegaste a abrir queda disponible en el repaso al pasar de toma.

**Prueba de movimiento.** Suelta la palanca con la flota en marcha. La mano debe descansar, pero el remador, los volantes, los depósitos y los remolinos siguen trabajando. El barco sube y baja sin arrastrar la libreta. Las balsas tienen su propio ritmo y los tubos acompañan sus movimientos. Si el sistema pide movimiento reducido, verás recorridos más cortos y sin inclinación del casco. Al varar, cesa la actividad.

**Cómo leer la cubierta.** La cantidad ×N corresponde a un puesto; los rombos indican su grado. Los números que salen de cada puesto son volúmenes de agua entregada, no litros por segundo. Saltan y desaparecen; con las reformas hay menos espera entre entregas. La balsa anuncia el vuelco, y los clics muy seguidos se agrupan sin perder agua. Se muestran enteros: mL por debajo de 1 L, kL (mil litros) o ML (un millón de litros) para abreviar los grandes recibos. Los precios y la caja se leen completos, con espacios entre millares. Pasa el ratón o usa Tab: «Aporta» muestra la producción del grupo, «Media por unidad» divide ese valor si hay varias y «Siguiente» anticipa el aumento total al sumar una unidad. Puede ser mayor que la media si mejora otro puesto o cruza un hito. La ficha del puesto compara el lote seleccionado. El sifón de Lucas no se compra.

**Alcance:** descenso por diez tomas, orilla animada, pared, campanario, vías, refuerzos, taller de popa, plataforma, fábrica, Titán y balanceo del casco, tutorial ES/EN, trío, dos trabajadores locales, diez familias animadas con cinco modelos cada una y un sifón sin mejoras, [válvulas y Turismo](ECONOMIA.md), [Gota de presión](GOTA.md), cierre de prueba con tiempo, litros y primas. El vecindario ya interviene por diálogo. La lancha física de Paco, las escenas de llegada y salida y los sistemas secundarios de las tablas siguientes son objetivos, no contenido terminado. [Resultados y límites](RESULTADOS.md).

## La promesa

El jugador pulsa la palanca de un pesquero encallado en problemas. Lucas consigue que esa palanca funcione sola. Antes de los 80 minutos activos, el jugador mira una factoría de varias cubiertas y distingue en el fondo las calles de un pueblo que no sabía que existía. Solo queda un problema: el barco ha perdido el agua sobre la que flotaba.

**El gesto nunca cambia de sitio.** La bomba real en cubierta es el blanco de interacción; el jugador no pulsa un icono abstracto sobre el lago. La maquinaria crece alrededor. El motor cobra cada litro admitido por el sistema de refrigeración. La caja compra producción. Los números de pantalla, los efectos y los logros son recibos, no fuentes adicionales de dinero.

## Primeros 15 minutos: objetivos de prueba, no esperas

| Acción o descubrimiento | Qué se ve y oye | Lo que todavía no aparece |
|---|---|---|
| Llegada | Cuerda, rotor sin fuerza, golpe en cubierta. Plano limpio con una única nota: «Acciona la bomba». | Tienda, PR, contratos, minimapa y pestañas bloqueadas. |
| Primer impulso | La mano baja con la palanca, sube el agua por el cristal, la caja de control enciende una luz y suena el cobro. +1 L y $1. | Sin explicación modal ni barra vacía de presión. |
| Segundo impulso | La nota enseña «Clic o mantén pulsado». También Espacio con la cubierta enfocada. | Sin obligación de pulsar rápido. |
| Primera compra posible | Una única oferta en el Taller. Comparar coste y L/s que se ganan. Compra manual explícita. | Nada de abrir una tienda completa al llegar. |
| Primer segundo sin interacción | La pescadora recoge agua desde la balsa y la vierte en el embudo. Lucas mira al jefe; el caudal continúa. La nota se tacha al comprobar producción. | Sin necesidad de soltar el mando para que el tutorial avance. |
| Primera especialidad | Previsualizar el efecto de llegar al primer lote y el coste acumulado. Una sola sugerencia, descartable. | Sin enseñar filas futuras ni tapar la bomba. |
| Primer descenso | Se descubre la pared por debajo de la raya blanca. Al lado de los litros aparece la escala de la zona actual. | Sin reiniciar contadores, caja ni combo. |

## Lo que mantiene vivo el clic

1. **Comprar una unidad o ahorrar para otra familia.** Mostrar el coste real del lote, su incremento de L/s y el siguiente hito. La opción MÁX indica cuántas unidades compra antes de confirmar. No gastar dinero con un cambio de selector.
2. **Comprar en profundidad o diversificar.** Una colección de bombas antiguas aprovecha los motores nuevos y viceversa. No borrar instalaciones al cambiar el casco. La pescadora y el remero son del lago. Lucas dirige al equipo.
3. **Accionar o dejar trabajar.** El caudal estable sostiene el negocio sin pulsación constante; una parte mejora el impulso manual. La lectura en cubierta no pausa el reloj: tras tres segundos sin bombear, la presión cae gradualmente. Cadencias razonables, sin forzar al jugador a castigar el ratón.
4. **Aprovechar una oportunidad o seguir con la inversión.** La gota se forma en la válvula del tubo, fuera del blanco principal. El impulso de la flota es temporal y opcional. Ni abrir el Taller ni dejar pulsada la palanca recoge la gota por sí solo.
5. **Mirar qué ha cambiado.** Al descender el agua, un objeto asoma antes de estar disponible. La reacción de la tripulación aporta humor; el objeto no exige leer una explicación para continuar.

## Un lago con profundidad, no una barra inmóvil

La producción exponencial puede dejar un contador mundial al 100 % durante casi toda la partida. El piloto usa una única reserva física con diez tomas sucesivas a mayor profundidad. La escala corta dice **qué queda en la toma**, no qué porcentaje del lago se vació. El registro conserva litros reales acumulados y remanentes. Cada marca corresponde a un lugar que emerge; las profundidades no tienen el mismo volumen. Sin bloquear la extracción ni regalar litros al pasar de una toma a otra. La economía del barco y la retirada del agua comparten hitos de volumen; no se descuenta dos veces el mismo recurso.

**Objetivos de producción por toma, no inventario del piloto.** Para el contenido integrado ver [arte](ARTE.md). La manivela y el pontón cambian el barco al comprarlos, no al alcanzar una toma.

| Toma | Lo que aparece al retirarse el agua | Cambio de cubierta y oportunidad |
|---|---|---|
| 1 · Muelle viejo | Argolla oxidada y boya de la llegada | Pesquero remendado. Aprender el gesto, contratar ayuda. |
| 2 · Playa del hotel | Escalera de piscina que ahora acaba en arena | Segundo pistón y motor. Primeras compras por lote. |
| 3 · Club náutico | Canoas sobre pilotes | Servidores bajo toldo. Ampliación del primer encargo de IA. |
| 4 · Banco de piedra | Cartel «No hacer pie» a la altura de los tobillos | Cobre. Llamada de Solís, prensa y PR. |
| 5 · Paso de las islas | Antiguo camino de pescadores | Reencuentro con Paco por radio. Lancha visible pendiente. La plataforma suele montarse aquí en las simulaciones. |
| 6 · Punta del reloj | Cruz, luego campana: nunca fue una boya | Marina reconoce el pueblo de su abuela. |
| 7 · Plaza sumergida | Tejados y trazado de una calle | Suena la campana de la escuela. Placa pendiente. |
| 8 · Estación | Vías y ejes de una locomotora | Central de bombeo. Lucas guarda las ruedas, sin coste. |
| 9 · Dique | Una marca que señala la antigua altura del lago | Marina y Solís explican cómo llegaron las firmas a pie. La fábrica solo aparece si se compró el reactor. |
| 10 · Fosa central | Último charco bajo la toma, casco asentado | El contador se clava en cero, todo se detiene. «Ponerle ruedas». |

## Sistemas secundarios, por orden de valor

| Sistema | Ejemplo de decisión | Límite |
|---|---|---|
| Turismo (integrado) | Firmar el retoque de la foto del lago o dejar la oferta para más tarde. | Un contrato opcional a la vez, pide litros futuros ya contabilizados; paga dinero, no otra extracción. |
| PR | Solís puede encuadrar una única maceta para ocultar la chimenea o conseguir una entrevista. | Consecuencias visibles y llamadas breves; nada de multas que bloqueen la bomba. |
| Eventos | Temporal con ventajas eléctricas, fuga reparable, visita de una lancha. | No rellenar el lago al llover. Nunca más de una urgencia. Sin pérdidas por no atenderla. |
| Logros | «Mi primer litro», «Yo antes era pescador», «Otra vez tú», «No era una boya», «Barco de secano». | Registro por partida, sin multiplicadores heredados ni obligación de completarlo. |
| Secretos | Pato de goma, botella, placa del pueblo anegado. | No convertirlos en llaves para el final. La placa y las ruedas son cosas distintas. |

Aplazar PR si interfieren con el gesto básico. No hay reinicio disfrazado de reestructuración, moneda de prestigio, progreso sin el juego abierto, ni exigencia de comprar todas las mejoras. El evento de las ruedas se garantiza incluso si la última descarga cruza varias marcas o el jugador no recogió nada.

## Qué probar antes de ampliar

¿Se reconoce el punto de clic sin ayuda? ¿Se entiende que el sifón de Lucas extrae agua sin hacer clic? ¿Hay una elección interesante entre la compra de ahora y la de dentro de medio minuto? ¿Se sigue viendo el mundo al abrir la tienda? ¿Se aprecia el descenso sin mirar números? El máximo es **80 minutos activos** desde la primera pulsación hasta el último litro, no una duración mínima. Registrar las pausas y el tiempo hasta el primer gasto por separado.
