# Del río al lago · Plan de producción visual y sonora

Aplicación de la [biblia maestra](../H2O_MASTER_VISUAL_BIBLE.md) y del [contrato](../COHERENCIA_VISUAL.md), no una revisión del canon. Base de producción: [79 entradas protegidas](../ASSET_BASELINE.json). Una propuesta PNG no es un atlas aprobado, una captura de runtime ni un compromiso de sustituir un archivo. No añadirla al paquete público.

## Orilla · 22/12/2026 · tras 0e8cd26

- Reutilizar el cuadro de cubierta y los [gestos de Paco](../../public/art/reboot/paco-expresiones.png) escéptico y preocupado. Marina usa el primer fotograma de la [pescadora](../../src/game/lake/art/locals.png), sombrero y flor incluidos. No se dibuja una segunda empleada al hablar. La señal de radio no promete que ya haya un bote nuevo en el agua.
- [Campanario](../../src/game/lake/basin.ts): animar la silueta de bronce de la placa original dentro del arco. Pivote (1533,570), sin mover tejado, pared o cruz. Dos golpes, retorno amortiguado y reposo. Movimiento reducido: sin oscilación; el texto y los dos golpes se mantienen.
- Pendiente de propuesta PNG: lancha física para el paso de Paco. Verificar el espacio en las dos resoluciones con Titán y sin él. No invadir boyas, bocas, recibos ni paneles.

## Cubierta en marcha · 22/12/2026 · tras 4401fe0

Animación sobre los atlas y las cifras aprobados, sin dibujar otra familia. Mantener cinco variantes por familia y hacer visible la diferencia entre operar y estar en seco. No todos los mecanismos deben oscilar igual.

- Balsa: rodilla fija a las tablas, vuelco y entrega juntos. Pesquero: palada y propulsor. Los flotantes ligeros responden más a la misma ola que la draga o el reactor.
- Pedal y brazo: biela siguiendo el perno. Diésel: pistones alternos, ventilación y escape. Dron: desplazamiento de las dos conexiones con la inclinación y el cambio de altura.
- Remolcador: estela y escape. Pontón y sifón: cargas alternas, burbujas y manómetros. Reactor y Garganta: rotar el agua, no el metal. Recortar el interior y corregir la perspectiva elíptica al girar.
- El movimiento reducido conserva el trabajo, sin destellos de obra ni giro del casco. La superficie refleja el oleaje dentro de la máscara, no sobre el muelle; al transparentarse el último charco no repetir bandas de refracción. La boya sigue el vaivén de sus ondas.

## Fábrica → Titán de Abundancia · 22/12/2026 · tras 4653d70

**Aprobación.** Se mostraron el cambio de casco y la composición completa en el dique. El creador aprobó la propuesta y el diálogo. El [control de ejecución](../CONTINUIDAD.md) se hizo después, con la compra real del piloto.

- [Atlas propio del lago](../../src/game/lake/art/titan.png), RGBA 1536 × 1024. Los brazos aprovechan los cuatro anclajes de los flotadores del pontón. Las corazas cubren los depósitos, no la toma de la palanca en x=627. Las balizas nacen de las bases laterales; un destello indica que encajaron. Sin destello permanente ni cifras de un generador ficticio.
- [Montaje](../../src/game/lake/titan.ts) en segundos desde que quedan firmes los apoyos: brazos 0–0,72; corazas 0,52–1,32; elevación 1,14–1,66; señal hasta 2,16. Mantener las tuberías, el sifón y todos los puestos por delante. Los dos costados se mueven con el casco; no desplazar las zonas de clic.
- **Control de animación.** En los cinco modelos la pescadora baja el cubo, lo eleva lleno y activa el ramal y el recibo al alcanzar el embudo. El remador recupera la pala de la propia hoja y solo salpica durante el empuje. El dron comparte desplazamiento con ambas bocas; la aspiración sube y la descarga baja. Las compras no reinician el recorrido de los reflejos. Al varar se conservan volantes, pistones y rotores inmóviles, sin humo, bombeo ni salpicaduras.

## Plataforma → fábrica flotante · 22/12/2026 · tras 9ceea80

**Aprobación.** Tras ver la comparativa, la cubierta con diez puestos y el montaje externo, el creador pidió integrar la propuesta del primer Reactor de vacío. El [control posterior](../CONTINUIDAD.md) corresponde al piloto, no a la maqueta.

- [Hoja exclusiva](../../src/game/lake/art/factory.png) RGBA de 1536 × 1024. Conserva la luz, el metal y el latón de la plataforma. Fachada rígida de 430 × 140 en (857, −57) en coordenadas del casco, no de pantalla. Se eleva tras el carril y deja libre el dron incluso en su extremo derecho.
- Los soportes se apoyan en la pasarela; los dos tubos entre el motor y el pontón terminan en los ramales de aspiración (y=263) y descarga (y=280). Sobre ellos va el manómetro. No confundir con la central de tierra. Los brillos recorren ambos tubos en sentidos opuestos; los ventiladores tienen ejes fijos y solo giran una vez montados.
- Al instalar la fábrica, subir el recibo del dron por encima de las hélices. Conservar el contador a la izquierda y los blancos de las diez familias. No convertir la planta en otro puesto.

## Evolución local de los puestos · 21/12/2026 · tras 63538ef

**Aprobación e integración.** Tras la comparativa y la maqueta con las diez familias, el creador valoró los modelos y pidió sus diálogos. Las muestras no son capturas de la versión integrada. Ver [pruebas posteriores](../CONTINUIDAD.md). Se conservan las piezas, las figuras y las coordenadas de la cubierta original.

| Cantidad en un puesto | Hoja del modelo | Cómo se reconoce |
|---|---|---|
| 1 | [Original](../../src/game/lake/art/machines.png) | Equipo del puerto. La pescadora se arrodilla sobre la balsa sencilla. |
| 2 | [Jade](../../src/game/lake/art/jade.png) | Refuerzos verdes, vela rayada, filtro de agua, piezas del club y del taller. |
| 5 | [Rescate](../../src/game/lake/art/rescue.png) | Flotadores naranjas, defensas, pinzas de rescate, piñón y escapes. |
| 10 | [Naval](../../src/game/lake/art/marine.png) | Equipo azul, hélices carenadas, segunda vela, cámaras y depósitos adicionales. |
| 45 / 30 / 20 | [Perla](../../src/game/lake/art/pearl.png) | Carcasas claras, turbinas, casco de competición, patines y remates dorados. 45 para los dos trabajadores, 30 para las seis familias siguientes, 20 para las dos últimas. |

Cada nueva hoja RGBA mide 1536 × 1024. Diez cuerpos, un volante para el pedal y otro para el brazo. Respetar los [recortes individuales](../../src/game/lake/refitAtlas.ts), no dividir en una cuadrícula regular. Los cuatro atlas pertenecen solo al lago. Las compras intermedias modifican el manguito o los refuerzos. Al subir de modelo, un barrido sincronizado de 0,46 s recorre el puesto sin fundir dos caras ni reiniciar el giro. La pala y el cubo conservan sus fotogramas. El número sale de la entrega del puesto, no del barrido. La ficha muestra el cuerpo actual, sin anticipar modelos bloqueados. El sifón no es una undécima compra.

## Taller → plataforma · 21/12/2026 · tras 2570008

**Aprobación.** El creador vio la propuesta de montaje y la cubierta con la flota completa. Aprobó la plataforma al instalar el primer Pontón de bombeo. Las muestras fueron previas a la integración; las comprobaciones posteriores en el piloto se registran en [continuidad](../CONTINUIDAD.md).

- [Hoja de la plataforma](../../src/game/lake/art/platform.png): RGBA 1536 × 1024. Pasarela de acero, refuerzo de flotación, flotador con escalera, cilindro hidráulico y baliza. Referencias de escala y luz: [cubierta](../../src/game/lake/cubierta.png) y [máquinas](../../src/game/lake/art/machines.png). No se sustituye el casco base.
- La pasarela avanza desde los depósitos hasta los pedales y retira las cuatro bases al pasar. Las mangueras y máquinas siguen por delante. Los dos refuerzos dejan libre la toma central. Si hay reactor y toma ciclónica, cada uno conserva su apoyo de acero sin unirlos por encima del agua.
- Dos brazos por flotador. Los pistones se alargan entre anclajes, las balizas avisan durante el descenso y el contacto desplaza el agua. Al apoyar, se amortigua un 30 % el giro, no la subida de la marea. En seco, sombra de fondo sin espuma. Se separó el flotador izquierdo del área interactiva del remero sin desplazar la barca.

## Personajes compartidos y pesquero → taller · 21/12/2026 · tras 20be19f

**Aprobación.** El creador pidió usar la nueva plancha del lago también en Villa Cuenca. Por separado aprobó la grúa y el banco con el primer Brazo de manivela después de revisar el detalle ampliado de la propuesta. Ninguna de las dos decisiones modifica la demo.

- [Lucas y Solís](../../public/art/reboot/npc-lucas-solis-hd.png): PNG RGBA 1536 × 1024, Lucas arriba y Solís abajo. Reposo, consulta de tableta o carpeta, explicación. Dibujar a partir de los zapatos de cada celda, no del centro de la silueta. Altura visible 29 unidades en Villa y 154 en el plano del lago, con las anclas del corte anterior. Sin ampliar las figuras de 72 px. Se conservan los retratos de los diálogos.
- En Villa, durante la sequía revisan el informe y señalan en situación crítica. Con lluvia se cancela esa señal y se usa el ritmo de lluvia. Las tres poses sustituyen las de calor de esos dos personajes; el resto conserva sus hojas. Flecha y puntos de conversación por encima del pelo; la flecha se aparta al costado si no cabe encima.
- [Banco de popa](../../src/game/lake/art/stern.png): RGBA 1560 × 1008, separado de cubierta y flota. Origen (120,163) y tamaño 231 × 149 en el plano del casco. Borda y colector pasan por delante. Se despliega en 0,38 s. La cadena levanta, sostiene y deposita el engranaje en 1,18 s por compra; el tablero queda detrás. Sin bucle, sin ingreso adicional, detenido en seco y con movimiento reducido. La plataforma se aprobó después. La fábrica se aprobó después. El Titán se aprobó e integró tras la fábrica.

## Antecedente: Gota de presión y anclaje de la tripulación · tras e1d1bf0

El creador aprobó la propuesta de la Gota. [pressure.png](../../src/game/lake/art/pressure.png) es la séptima hoja local: RGBA, 1254 × 1254, dos reflejos, válvula y corona de agua. [La boquilla](../../src/game/lake/relief.ts) queda unida al tubo de cristal, con una señal sonora al aparecer y otra al purgar. La corona sube desde la boca, los pulsos van al control y el reloj sobre el tubo muestra la duración. El blanco no gira al balancearse el casco. En seco queda la boquilla, sin efecto ni cobro.

**Revisión del creador:** Lucas y Solís se veían borrosos y ajenos a la cubierta. Las figuras de las hojas de Villa tienen 72 px visibles, no los 96 px de la celda completa. [Corrección del dibujo](../../src/game/lake/crew.ts): muestreo aislado con contraste local en memoria, anclas en (1179,486) y (1304,467), altura visible de 154 px del plano y sombras de contacto ajustadas a los zapatos. El clic se deriva de las mismas posiciones. Los dos miran a la izquierda. Lucas señala el aviso y revisa su tableta durante la purga; al hablar, el gesto sigue al interlocutor. No se reescriben PNG de Villa ni el catálogo de huellas.

**Propuesta aparte:** se mostró una plancha con seis poses de mayor resolución para el lago (reposo, revisión y explicación de cada uno). La aprobación de la Gota no cubría esa sustitución. Ver la aprobación posterior arriba.

## Orilla, marea y Turismo · 21/12/2026 · tras 44938bf

El creador dio luz verde a la propuesta de válvulas y postales, y pidió suavizar el corte agua–tierra y dar vida al pesquero. Conservar la cota blanca de llegada: es una marca fija en la pared, no la espuma actual.

- **Orilla.** La roca impone el perfil y solo oscila el lavado del agua. Sobre la franja húmeda se transparenta la textura del lecho. El color cambia con la profundidad, la espuma se agrupa y se rompe. Los pilotes y el campanario tienen remates propios a la altura del agua. Ver [contorno](../../src/game/lake/tide.ts) y [composición](../../src/game/lake/basin.ts).
- **Barco.** Casco, tripulación, bomba y equipos se mecen juntos alrededor de la quilla. Desplazamiento máximo de diseño: 1,6 px lateral, 8,38 px vertical y menos de 0,5° en el plano de 1672 × 941. El extremo del conducto en el muelle no se despega. El vaivén disminuye en la última toma y se anula en seco. En movimiento reducido solo hay elevación de hasta 2,6 px. Los blancos siguen el descenso, no las olas.
- **Puestos y encargos.** Sexta hoja [tourism.png](../../src/game/lake/art/tourism.png), RGBA 1536 × 1024, seis celdas de 512 px: Caudal, Impulso, sobre y tres sellos que cuentan la retirada del lago. El selector cambia el desvío de la tubería y la insignia al lado de la cantidad. El sobre deja libre el acceso directo a Solís y aparece fuera del Taller. Sin modificar la tripulación, los fondos ni las referencias de Villa.

## Producción del piloto · 20/12/2026 · tras 363e7c9

El creador aprobó primero la composición A, luego la flota y los números en cada puesto, y por separado el nuevo vestuario del jefe y los dos trabajadores del lago. Son aprobaciones para este escenario: no modificar la ropa ni los atlas de Villa. El [barco de 1672 × 941](../../src/game/lake/cubierta.png) conserva la bomba y el punto de interacción. Lucas y Solís usan poses de producción. Las capas del [renderizador de flota](../../src/game/lake/fleetArt.ts) incorporan 68 elementos en cinco hojas:

| Hoja | Uso en desarrollo |
|---|---|
| [Operador](../../src/game/lake/art/operator.png) | 8 poses de impulso y retorno. Se mantienen gafas, pelo, corbata y mochila; camisa tropical y pantalón corto para el lago. Anclaje de pies y puño por pose. |
| [Personal local](../../src/game/lake/art/locals.png) | 8 poses de la pescadora con sombrero, flor y cubeta que vierte en el embudo; 8 del remero de pañuelo rojo en su bote. Borde del embudo delante del agua y salpicadura según la remada. |
| [Módulos](../../src/game/lake/art/machines.png) | 12 piezas para puestos, sifón y soporte. Una instalación por familia contratada, no una entidad por unidad. |
| [Mecanismos](../../src/game/lake/art/parts.png) | 16 piezas articuladas y accesorios. Volante, biela, pistones, hélices, luces, válvulas y anillo del reactor. El accesorio cambia en cada hito. |
| [Efectos](../../src/game/lake/art/vfx.png) | 4 secuencias de 4 celdas: salpicaduras, remolino, escape y destellos. |

La cubierta empieza despejada. Cada compra cambia el contador, provoca un destello y modifica la cadencia. Cada hito añade o cambia una pieza y el indicador de grado. No mover la palanca, las zonas de consulta ni el HUD con el vaivén de las máquinas. Los litros se leen en el origen y se alternan en el tiempo.

**Corrección de lectura aprobada.** El creador rechazó la primera orilla plana. En el encuadre corregido, [lecho](../../src/game/lake/art/basin.png) y [agua](../../src/game/lake/art/water.png) son placas independientes de 1672 × 941, no nuevas celdas de personaje. Al retirarse el agua, la pared muestra la marca clara inicial, la regla, la escalera y el desnivel del muelle sobre pilotes. Aparecen la cruz, el campanario, los raíles y el suelo agrietado. El pueblo no baja junto con el pesquero.

**Acción y destino.** Aprobados e integrados la balsa, el circuito, los refuerzos y la ficha del puesto. La cubeta cruza la superficie antes de mostrar agua, la rodilla se apoya en la madera, el chorro acaba tras el borde del embudo. Las familias instaladas conectan con los colectores. Los reflejos se desplazan hacia la caja y suben al muelle. La cámara termina allí: los centros de datos y el acueducto están fuera de plano. La palanca no depende del vaivén instantáneo; su blanco acompaña el descenso largo del casco.

Quedan por presentar las transformaciones completas del casco, vecinos y secuencias narrativas que no figuran en la muestra. Ver [revisión técnica](../CONTINUIDAD.md); pendiente aceptación jugable en PC.

## El primer encuadre

Pesquero de madera de popa a proa en horizontal, con la proa a la derecha. Cámara cenital de RPG 2D como Villa; no horizonte ni diagonales isométricas. El protagonista acciona una bomba de cobre situada a la izquierda del centro. El tubo sale por la borda y se ve la boca sumergida. Un tramo de cristal comunica visualmente la bomba con el control de navegación. Lucas trabaja junto al aparato y Solís hace inventario a distancia. La cuerda cae sobre la red y el helicóptero averiado explica la llegada. Espacio tranquilo alrededor del objetivo. Una boya al fondo anticipa la bajada. La mirada debe pasar de nota a palanca y de palanca a agua sin buscar un botón lateral.

Cubierta por defecto a 640 × 360 unidades de referencia, comprobación final 1920 × 1080 y 1280 × 720. Reservar el borde superior izquierdo para la libreta y el derecho para el futuro taller. No dibujar columnas vacías. En la primera expansión, abrir taller a la derecha sin desplazar la palanca bajo el cursor; si no cabe, recoger paneles secundarios. El blanco lógico engloba la base inmóvil, no depende del fotograma del pistón ni del vaivén del casco.

## Biblioteca de referencia abierta en producción

| Referencia bajo public/art/reboot | Uso y prueba de rechazo |
|---|---|
| [hero-motion.png](../../public/art/reboot/hero-motion.png) | Celdas 180 × 150, pies (90,117), escala 1:3, altura visible ≈29. Chaqueta completa y pantalón marino, puños blancos, corbata roja, marrón de mochila y zapatos, pelo castaño puntiagudo y gafas azul/dorado encima. Referencia original de Villa. La variante tropical aprobada arriba se limita al lago. |
| [npc-lucas-poses.png](../../public/art/reboot/npc-lucas-poses.png) y [npc-inspectora-poses.png](../../public/art/reboot/npc-inspectora-poses.png) | Lucas: camisa lila, gafas y credencial. Solís: recogido, gafas, chaqueta verde petróleo y carpeta. Respaldo de Villa; para el dibujo actual usar la hoja HD compartida de arriba. No clonar al becario para simular empleados. |
| [extraction-manual.png](../../public/art/reboot/extraction-manual.png) y [server-starter.png](../../public/art/reboot/server-starter.png) | Hierro, latón envejecido, reflejos cortos, zonas de sombra reales. La primera máquina debe leerse incluso sin flecha. |
| [corporate-helicopter.png](../../public/art/reboot/corporate-helicopter.png) y [vuelo](../../public/finale/vuelo.webp) | Verde, dorado y cúpula azul del aparato, cuerda y un solo asiento. Nunca introducir un helicóptero nuevo. |
| [river-shallow.png](../../public/art/reboot/river-shallow.png), [villa-tavern-lush.png](../../public/art/reboot/villa-tavern-lush.png) y [hud-coin.png](../../public/art/reboot/hud-coin.png) | Continuidad de orillas, madera, caústicas e iconos. Alternar superficies tranquilas y destellos, evitar ruido uniforme. |

## Plan por paquetes · ver estado de producción arriba

| Paquete | Contenido y movimiento previstos | Condición de aceptación |
|---|---|---|
| A · Primer encuadre | Fondo agua profunda y ribera, casco inicial, cubierta, red, cable, boya, bomba, servidor, trío, nota. | PNG de composición. La manguera entra en el agua y la máquina está accesible. No presentar el texto pintado como traducción definitiva. |
| B · Impulso | Anclajes de mano y palanca, retorno del muelle, burbuja y cobro. Ocho poses objetivo y una capa independiente de agua. Lucas: ajuste, manivela y descanso. Solís: escribir y señalar. | Aprobar hoja y vista a escala. La mano nunca atraviesa el mango; pie y sombra viajan con cubierta, no con el pistón. |
| C · Expansión | Siluetas de pesquero, taller, plataforma, fábrica y Titán. Módulos combinables por familia y tramo. LEDs, tubos, poleas, personal y drones. | Comparar mañana y noche. Ni el casco ni el taller desplazan el punto de clic. El tamaño del lote no crea una entidad por compra. |
| D · Orillas | Capas de roca, limo, postes, campanario, pueblo, vías y fondo seco. Olas de borde y espuma solo donde hay contacto. | Misma cámara al inicio, campana emergente y fondo seco. Sin nadadores en tierra, barcos flotando sobre arena ni recorte del muelle. |
| E · UI, habitantes y relatos | Taller, contratos, gota, PR, retratos nuevos, Paco en bote, resumen. | Confirmar lectura ES/EN, pistas sin depender de color, contraste con agua, sin interrumpir combos. |
| F · Puentes narrativos | Plano aéreo, cuerda, golpe, entrega al juego; lonas, ruedas, marcha, picos. | Storyboards de entrada y salida, continuidad con vuelo real y cierre de audio al saltar. |

## Reglas de ejecución futura

- Orden de capas: lecho → agua y refracción → orillas → sombras en agua → casco → cubierta y personajes ordenados por pies → borda frontal y espuma → recibos → HUD. Un origen común para el casco y todos sus ocupantes; caústicas independientes. No animar navegación en seco.
- Anticipación breve, compresión y retorno con inercia. A alta frecuencia, cambiar la amplitud y el caudal; no reiniciar la primera pose en cada clic. Una pulsación válida siempre se contabiliza aunque el recibo reúna varias. Reducir destellos y vibración sin quitar información.
- Luz desde arriba a la izquierda. Naturaleza: verdes, turquesa y piedra; tecnología: cian #22D3EE y brillo #73EFF7; sombra #181E28; latón #FEAE34, beneficio #FFCD75 y riesgo #E43B44. Madera, pergamino y metal oscuro. IBM Plex Mono, Chakra Petch y Press Start 2P según la biblia. No trasladar el menú pendiente de validación al HUD.
- Sonido por capas: golpe corto, burbuja desplazada, campana al cobrar, coro mecánico proporcional a familias activas, no a unidades. Limitar voces repetidas; no silenciar el primer impulso. El timbre de llamada y el metal de salida ceden a la voz. Conservar volumen, mute y preferencias de Onda 99. Nada de descargar pistas nuevas por defecto.
- Pruebas: reposo, 1/4/8 pulsaciones por segundo, mantener, cambio de foco, 30/60 FPS, escala de Windows y texto largo. Revisar contorno, mano, espuma, oclusiones y señales. Medir coste de capas si hay síntomas; no repetir benchmarks manuales indiscriminados.
