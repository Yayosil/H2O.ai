# Del río al lago · Plan de producción visual y sonora

Aplicación de la [biblia maestra](../H2O_MASTER_VISUAL_BIBLE.md) y del [contrato](../COHERENCIA_VISUAL.md), no una revisión del canon. Base de producción: [78 entradas protegidas](../ASSET_BASELINE.json). Una propuesta PNG no es un atlas aprobado, una captura de runtime ni un compromiso de sustituir un archivo. No añadirla al paquete público.

## Estado del paquete A · 20/12/2026

Aprobación expresa de la **composición A**. La [placa de cubierta](../../src/game/lake/cubierta.png) deriva de esa composición, sin nota ni actores incrustados. El [render del piloto](../../src/game/lake/deck.ts) usa la pose lateral de [hero-pet](../../public/art/reboot/hero-pet.png), las poses de producción de Lucas y Solís y los materiales existentes de barro y roca. Antebrazo y extremo de la palanca comparten transformación; la interacción no depende de esa articulación. Se reutilizan la libreta, los instrumentos y los controles de Villa, con texto real. El primer descenso revela suelo alrededor de la boya; se enmascaran boya y cable. No modificar las huellas protegidas.

Es una adaptación temporal, no la hoja específica de ocho poses ni el diseño final del taller. La placa de 1672 × 941 incluye agua y barco: la oscilación y la refracción son locales. No representa las diez fases secas. Pendientes B–F: propuesta y aprobación independiente antes de sustituir piezas, ampliar la cubierta o incorporar cinemáticas.

## El primer encuadre

Pesquero de madera de popa a proa en horizontal, con la proa a la derecha. Cámara cenital de RPG 2D como Villa; no horizonte ni diagonales isométricas. El protagonista acciona una bomba de cobre situada a la izquierda del centro. El tubo sale por la borda y se ve la boca sumergida. Un tramo de cristal comunica visualmente la bomba con el servidor de navegación. Lucas trabaja junto al aparato y Solís hace inventario a distancia. La cuerda cae sobre la red y el helicóptero averiado explica la llegada. Espacio tranquilo alrededor del objetivo. Una boya al fondo anticipa la bajada. La mirada debe pasar de nota a palanca y de palanca a agua sin buscar un botón lateral.

Cubierta por defecto a 640 × 360 unidades de referencia, comprobación final 1920 × 1080 y 1280 × 720. Reservar el borde superior izquierdo para la libreta y el derecho para el futuro taller. No dibujar columnas vacías. En la primera expansión, abrir taller a la derecha sin desplazar la palanca bajo el cursor; si no cabe, recoger paneles secundarios. El blanco lógico engloba la base inmóvil, no depende del fotograma del pistón ni del vaivén del casco.

## Biblioteca de referencia abierta en producción

| Referencia bajo public/art/reboot | Uso y prueba de rechazo |
|---|---|
| [hero-motion.png](../../public/art/reboot/hero-motion.png) | Celdas 180 × 150, pies (90,117), escala 1:3, altura visible ≈29. Chaqueta completa y pantalón marino, puños blancos, corbata roja, marrón de mochila y zapatos, pelo castaño puntiagudo y gafas azul/dorado encima. Nada de atuendo marinero. |
| [npc-lucas-poses.png](../../public/art/reboot/npc-lucas-poses.png) y [npc-inspectora-poses.png](../../public/art/reboot/npc-inspectora-poses.png) | Lucas: camisa lila, gafas y credencial. Solís: recogido, gafas, chaqueta verde petróleo y carpeta. Altura de referencia ≈27. No clonar al becario para simular empleados. |
| [extraction-manual.png](../../public/art/reboot/extraction-manual.png) y [server-starter.png](../../public/art/reboot/server-starter.png) | Hierro, latón envejecido, reflejos cortos, zonas de sombra reales. La primera máquina debe leerse incluso sin flecha. |
| [corporate-helicopter.png](../../public/art/reboot/corporate-helicopter.png) y [vuelo](../../public/finale/vuelo.webp) | Verde, dorado y cúpula azul del aparato, cuerda y un solo asiento. Nunca introducir un helicóptero nuevo. |
| [river-shallow.png](../../public/art/reboot/river-shallow.png), [villa-tavern-lush.png](../../public/art/reboot/villa-tavern-lush.png) y [hud-coin.png](../../public/art/reboot/hud-coin.png) | Continuidad de orillas, madera, caústicas e iconos. Alternar superficies tranquilas y destellos, evitar ruido uniforme. |

## Entregas a aprobar por separado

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
