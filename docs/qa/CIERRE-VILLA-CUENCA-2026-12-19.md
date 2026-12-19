# Villa Cuenca · Parcelas, PR y final del nivel 1

19 de diciembre de 2026 · Desarrollo sobre main 0cf3f29. **No actualizar Demo-Windows**. El corte distribuible sigue siendo el anterior. El creador aprobó la muestra conceptual de parcelas, aura, «!», utilería de PR y venta: «Sí, intégrala en desarrollo». Las verificaciones de ejecución se detallan al final; no equivalen a la aprobación de una partida completa en su PC.

## Qué cambia para el jugador

En la partida comunicada por el creador ya estaban completas las mejoras con alrededor de $30.000 al 10 % de río. Quedaban unos $50.000 por debajo del 1 %. El ritmo hasta ahí funcionó; el bloqueo apareció al agotarse el agua bajo la lluvia. Es una observación, no una media de partidas. No se cambian litros, metas, costes, ingresos, duración de la lluvia normal ni el precio del vuelo. Se retiran los informes de $4.000 del cierre del día 18. El jugador no tiene que acertar una estación ni esperar otra tormenta.

1. **Antes del cero.** El indicador distingue «<1%» de «0%». Se conserva la llamada del plan de escape al 20 %. Llegar a $100.000 antes no permite despegar ni hace aparecer la aeronave.
2. **Última extracción.** Se comprueba el saldo del río antes de sumar lluvia, incluso si la última toma fue de un acarreador. Ese cero es irreversible: cielo despejado, sin recarga, aprobación −100, cinco manifestantes cuando hay parcelas, sin dispersión. Se cierran producción, entregas y compras aun si queda agua en algún depósito. La caja se conserva; no se espera a que se sequen los diez servidores. Lucas ocupa la línea con «¡Lo logramos!»; sus frases dependen de si llovía y de la caja. Reemplaza la visita del 0 % y las llamadas ordinarias pendientes.
3. **En persona.** La libreta muestra a Lucas y, si procede, el déficit. Acércate, pulsa en él o en la tarea para rodear los obstáculos del campus. Se puede cancelar y volver. La factura de la fuente sin agua, la suscripción al sonido de lluvia y la venta «con vistas al río» solo aparecen si falta dinero.
4. **Venta confirmada.** Se ofrecen todas las parcelas construidas con sus servidores como lote. Importe = máximo entre cero y $100.000 menos la caja. Ejemplo: $50.000,25 + $49.999,75 = $100.000. Mientras avanzan sellos, monedas y contador, no se abona dinero real por fotograma. Al terminar se transmite la propiedad, se retiran cargas y asignaciones y se fija el saldo exacto. Si la caja alcanza el precio se omite la venta: con $105.000 se conservan las instalaciones y sobran $5.000 tras el vuelo.
5. **Embarque.** Lucas entrega el helicóptero y explica el asunto de la cuerda. Tras su conversación, ESCAPAR YA cobra $100.000 una sola vez y abre la secuencia de escape existente. Saltarla lleva al mismo resumen «Fin del nivel 1» que verla entera. La partida terminada no vuelve a pagar al cargarse.

## Arte y animación: inventario de las capas de mejoras

Se inspeccionaron los añadidos de hardware, sopladores y acarreo, el mobiliario de PR y sus vistas de tienda. No se sustituyen las bases aprobadas, los retratos, el personal ni el terreno. Los añadidos antiguos se dibujaban en parte con rectángulos, líneas y símbolos sobre los edificios. Las 16 piezas de `public/art/reboot/plot-modules.png` (1254 × 1254, RGBA) se leen por regiones independientes en `src/game/render/plotModules.ts`. Los recortes no se derivan de una cuadrícula uniforme.

|Antes / ámbito|Sustitución y señal en juego|
|---|---|
|Cajas y distintivos de hardware|Carcasas industriales existentes con rejilla, luces de actividad, insignia de gato y corona por grado. Indicadores separados de calor, agua y facturación.|
|Ventilación dibujada sobre el tejado|Rejilla, codo de cobre, ventiladores con giro del rotor sin girar tornillos, aletas y condensación al máximo. No sustituye al trabajador.|
|Depósitos planos|Barril, bidón, vaso y acumulador a presión escalados por acarreo. Indicador alimentado por el agua real y reflejo en los vasos.|
|Colector y tramos grises|Recipientes con burbujas y tubo de vidrio con uniones de latón. Conexión a S1 y, desde VI, S6 solo si el servidor existe.|
|Pegatinas, alfombras, césped y paneles superpuestos|Hojas, macetas que se mecen y cartel iluminado por etapas. Se evita cubrir el acceso con decoración.|
|Subsidio|Caja fuerte con destello, antena móvil, placas y contorno dorado animado. La silueta se guarda en caché por carcasa.|
|Tienda y mapa|Vista de parcela con las mismas piezas que el mapa, iconos de PR y «!» discreto si hay una mejora comprable ahora. Respeta capital, tope de rango, requisitos y espera; no anuncia mejoras futuras. Las pistas del mapa se pueden ocultar.|

El halo acompaña los 300 s activos del subsidio de producción solo en servidores que facturan. No lo dispara otra habilidad de PR. Se apaga en seco, con parada térmica o al vencer el reloj; el aumento económico permanente de ×1,09 por compra no caduca. No se altera la huella 60 × 50 ni las colisiones del edificio. La venta usa el modelo real de cada parcela construida; con movimiento reducido se acorta y se omite el salto de monedas. No se cambiaron archivos protegidos ni sus hashes.

## Conversaciones, guardado y relojes

- La primera aprobación estrictamente negativa llama a Solís: «¿El de escuchar al pueblo?». El protocolo final es el remate de la llamada, **no** un cargo ni una compra automática. Campaña, lágrimas, lavado verde y subsidio disparan cada uno su propia conversación saliente con Solís solo al activarse de verdad. No se repiten al cargar un enfriamiento.
- Lucas llama una vez cuando las diez parcelas construidas tienen hardware VIII, sopladores VI y acarreo VI. No exige maximizar al operador ni PR. Los avisos de opinión y potencia pueden recuperarse en una partida antigua. No son requisitos para escapar.
- `phone.ts` ordena avisos; `storyCalls.ts` fija interlocutor, expresión y clave. Los textos ES/EN usan el mismo estado. Una conversación a la vez, con pausa, revelado acelerable y timbre de llamada (no en persona).
- `course.closing`: `lucas` → `selling` si falta dinero → `boarding`; `finished` registra el vuelo. `sale` guarda el déficit sin redondear y los IDs de los lotes. Recargar en venta reinicia la animación, no multiplica la recaudación. Se retira el antiguo campo `report`; un guardado seco, incluso con agua residual o lluvia, vuelve al cierre sin perder caja. Se mantiene aparte la edición clásica sin `course`.
- **Tiempo de juego activo** suma `secondsByLevel`, segundos de simulación de los diez rangos. **Tiempo total de partida** acumula tiempo visible de esta partida hasta confirmar el vuelo, incluidas pausas y lectura, no tiempo con la pestaña oculta, el juego cerrado ni la pantalla final. En guardados sin reloj total se parte de los segundos activos disponibles y se indica la limitación. No se reconstruyen las pausas antiguas.

## Comprobación y siguiente paso

- Instalación limpia, `npm test` (176/176), `npm run lint` y `npm run build` normal. Aviso de Vite por tamaño del JS principal. Cobertura de recortes del atlas, compra real frente a tope de rango, halo, eventos únicos, ruta a Lucas, último litro, déficit, migración, relojes, cobro y reanudación.
- Chromium sobre la compilación normal: partida nueva hasta la primera tarea, partidas preparadas con diez servidores, aprobación negativa, compra de la última mejora y activaciones de PR. Capturas de mapa, ficha, llamadas y venta. Última extracción en lluvia con 0,0001 % restante: durante la comprobación siguió en cero, seco, −100 y con $50.000.
- ES a 1920 × 1080: guardado antiguo seco con lluvia y recarga residual, $50.000,25, tarea de Lucas, venta de diez lotes, recarga a mitad, cobro único, salto del vuelo y resumen. EN a 1280 × 720: caja de $105.000, sin venta; quedan $5.000. Se reabrieron ambos finales sin segundo cobro.
- No se ha ejecutado el EXE ni una campaña nueva completa en Windows. Siguiente revisión: comprobar con la partida real el paso del 1 % a cero, distinguir el aura del indicador térmico y escuchar las llamadas con Onda 99. Comparar los dos tiempos y la caja antes de considerar otro ajuste económico. No regenerar la demo sin petición expresa.
