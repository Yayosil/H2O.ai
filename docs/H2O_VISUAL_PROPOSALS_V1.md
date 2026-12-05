# H2O — Propuestas visuales de producción v1

## Alcance vigente · fase 3

Comparar las dos escalas del empedrado en la partida de escritorio. A es la presentación inicial. B continúa disponible con `?ribera=pulida` hasta la decisión artística del creador.

**Estado:** propuesta presentada tras la aprobación de la dirección artística retro-premium.  
**Rama:** `visual-reboot-conceptual`  
**Documento rector:** `docs/H2O_MASTER_VISUAL_BIBLE.md`  
**Continuidad:** `docs/CONTINUIDAD.md`  
**Alcance:** preproducción. No sustituye assets, no modifica código de juego ni cambia narrativa, mapa, colisiones o economía.

---

# Dirección aprobada

Pixel art 2D retro-premium, detallado y expresivo, con identidad rural latinoamericana y sátira corporativa. Contraste visual entre un valle vivo y cálido y la infraestructura tecnológica fría e invasiva. Píxeles nítidos, contornos consistentes, sombreado por planos, siluetas legibles, animaciones deliberadas y una misma familia visual para mundo, personajes y cinemáticas.

Las imágenes conceptuales generadas en esta etapa son referencias de intención artística, no assets de producción ni especificaciones exactas de mapa. Cualquier texto incidental incorrecto que aparezca en una imagen generada no es canon. Se conservan los nombres y hechos del juego: Villa Cuenca, Río Churupitono, Don Paco, el protagonista y el guion vigente.

# Propuesta 1 — Don Paco

## Identidad que se conserva

Don Paco es el vecino mayor, pescador y guía local de Villa Cuenca. Su diseño actual reconocible incluye sombrero de paja, cabello y barba/bigote canosos, camisa azul, chaleco de trabajo verde oliva, pantalón marrón y botas. Mantener su carácter afable, su humor rural y su función de guía. No convertirlo en un personaje nuevo ni modernizar su vestuario hacia un arquetipo corporativo.

## Mejora de acabado

- Contorno oscuro uniforme y legible a escala de juego.
- Sombrero de paja con volumen, banda y textura de fibras agrupadas en píxeles.
- Cabello y barba canosos con grupos de tonos, no ruido de píxeles sueltos.
- Camisa azul y chaleco verde oliva con bolsillos y pliegues sencillos, bien agrupados.
- Pantalón y botas de trabajo con sombras consistentes.
- Silueta clara y pies anclados al suelo; conservar proporción compatible con los aldeanos existentes.
- El retrato de diálogo debe derivar del mismo modelo que el sprite de cuerpo completo.

## Hoja de personaje solicitada

1. Vistas: frente, tres cuartos, lateral, espalda y orientación contraria.
2. Idle: dos fotogramas de respiración/parpadeo con sombrero y torso casi inmóviles.
3. Walk: cuatro fotogramas reales con alternancia de piernas y brazos.
4. Talk/gesture: dos o tres poses de conversación, una mano abierta y un gesto señalando.
5. Fishing/seated: pose sentado junto al río, con caña y cubo, más un pequeño ciclo opcional.
6. Retratos: neutral, alegre, pensativo, preocupado, sorprendido y molesto.

## Integración técnica prevista

El código actual carga `npc-paco.png` como una imagen única mediante `ConceptArt.paco`; el paseo guiado desplaza y balancea esa imagen, pero no selecciona fotogramas de caminata. El protagonista, en cambio, ya tiene cuatro imágenes de movimiento. Por eso, el cambio debe incluir un ciclo real para Paco y una selección de fotogramas gobernada por su estado/tiempo de animación.

Archivos a revisar al implementar: `src/game/render/ConceptArt.ts`, `src/game/pixelRenderer.ts`, recursos `public/art/reboot/npc-paco.png` y `portrait-paco.png`, además de los estados del paseo guiado en `src/App.tsx`.

Criterios de aceptación:
- Paco conserva su identidad y escala en el mapa, el paseo, el muelle y el diálogo.
- La caminata alterna pies de verdad; no basta con desplazar una imagen fija.
- El anclaje de pies no salta entre fotogramas.
- No se altera la ruta, la lógica ni el ritmo del paseo guiado.
- Si falta un PNG, el fallback sigue siendo legible.

# Propuesta 2 — Cinemática inicial de siete capítulos

Se conserva el guion vigente completo. El rediseño es de arte, puesta en escena, animación, ritmo y continuidad, no de motivación ni de hechos.

## Storyboard propuesto

### Capítulo 1 — El niño y Robo-Amigo 3000

- Presentar al protagonista de niño en un entorno cálido, junto al río y en un momento de vínculo con su robot.
- El Robo-Amigo 3000 debe leerse como un juguete/compañero de $19.99: pequeño, simpático, reconocible y con personalidad.
- El agua, la vegetación y la luz describen el mundo antes del conflicto.
- Plano general para establecer el lugar; plano medio para el vínculo niño-robot.

### Capítulo 2 — La patada del conejo

- Introducir al conejo con una breve anticipación visual.
- Mostrar la patada como gag físico claro y absurdo.
- El robot sale despedido hacia el río; el movimiento debe leerse de izquierda a derecha o con una trayectoria inequívoca.
- Usar squash/stretch pixelado moderado, líneas de acción y reacción del niño.

### Capítulo 3 — La muerte del robot en el río

- El robot cae al agua y deja de funcionar.
- La escena pasa del gag a un momento emocional, sin perder el humor absurdo propio de H2O.
- Usar ondas, burbujas y una breve pausa visual.
- El niño queda en primer plano mientras el robot desaparece bajo el agua.

### Capítulo 4 — El juramento

- Primer plano del niño con una expresión exageradamente solemne.
- El juramento de venganza contra el agua debe sentirse teatral y desproporcionado, como corresponde a la sátira.
- El río sigue visible como elemento dramático.
- Cerrar con una transición temporal clara.

### Capítulo 5 — Diez años después: noticia televisiva

- Corte temporal explícito: diez años después.
- El protagonista ya adulto ve una noticia en televisión sobre centros de datos y su consumo de agua.
- La pantalla televisiva funciona como fuente de información dentro de la escena; evitar convertirlo en un narrador omnisciente.
- El contraste entre lenguaje corporativo/ambiental y la reacción personal del protagonista sostiene la sátira.
- La noticia debe ser coherente con la motivación absurda nacida de la pérdida del robot.

### Capítulo 6 — El traje de $900

- El protagonista compra/se pone el traje ejecutivo de $900.
- Convertir el gasto en un gag visual: etiqueta, factura o reacción orgullosa, sin añadir una nueva mecánica económica.
- Conservar el diseño adulto del protagonista y preparar la continuidad con la escena del autobús.
- El traje, la corbata verde y los accesorios deben coincidir con el sprite de llegada existente.

### Capítulo 7 — Llegada a Villa Cuenca

- Autobús rural y paisaje de llegada.
- El protagonista adulto baja con su equipaje y el balde oxidado, respetando la continuidad descrita en la guía.
- Establecer Villa Cuenca como destino, sin inventar otro pueblo ni cambiar su nombre.
- La última composición debe conectar visualmente con `TownEntranceScene.tsx` y el mapa jugable.
- Mantener el diálogo de llegada existente, incluido el dato de que gastó sus últimos $100 en pasaje/equipaje.

## Lenguaje de cámara y animación

- Mantener por defecto el canvas runtime actual de 320×180. Se puede preparar arte fuente a 640×360 y reducirlo con nearest-neighbor; cualquier cambio de resolución interna requiere pruebas de legibilidad, escalado y rendimiento en Work.
- Fondos en capas, planos de profundidad y parallax moderado.
- Animación limitada de alta calidad: anticipación, acción, impacto, pausa y reacción.
- Globos/subtítulos con alto contraste, lectura cómoda y ritmo sincronizado.
- Sonido y música refuerzan el gag y la emoción, sin tapar los diálogos.
- Reutilizar el modelo aprobado del protagonista adulto en la llegada para evitar discrepancias.

Criterios de aceptación:
- Se reconocen exactamente los siete capítulos y los hechos descritos.
- El robot cuesta $19.99, la noticia sucede diez años después y el traje cuesta $900.
- El conejo causa la caída del robot al río.
- El motivo personal del protagonista no se sustituye por una ambición económica genérica.
- La llegada termina en Villa Cuenca y conecta con la escena jugable existente.

# Propuesta 3 — Escenario principal y evolución ambiental

## Principio rector

Elevar el detalle visual del escenario existente sin redibujar el mapa como si fuera otro juego. La composición debe seguir leyendo como un mapa 2D top-down y respetar los puntos de interés y las rutas actuales.

## Elementos que se preservan

- Mundo de 920×540 unidades internas.
- Río Churupitono y cascada, cuya geometría y comportamiento están validados en la guía de continuidad.
- Villa Cuenca y sus edificios principales.
- Coordenadas de parcelas, estaciones y caminos existentes.
- IDs de `WORLD_OBSTACLES`, IDs de parcelas y compatibilidad con partidas guardadas.
- Colisiones, economía, extracción, clima y progresión.

La autorización visual no implica autorización para cambiar geometría lógica ni IDs persistentes.

## Paquetes de arte

### A. Suelo y caminos

- Variación de textura en césped, tierra, adoquín y suelo seco.
- Bordes irregulares y transiciones naturales entre caminos y terreno.
- Intersecciones y cruces sin costuras visibles.
- Sombras de contacto discretas.
- Charcos, pequeñas marcas y polvo condicionados por el clima y el estado ambiental.

El atlas existente `terrain-production.png` contiene seis celdas de 32×32. Cualquier ampliación debe conservar su convención de recorte o documentar explícitamente una nueva.

### B. Vegetación

- Agrupar hierba, flores y arbustos para evitar una distribución aleatoria visualmente ruidosa.
- Variar copas, troncos, raíces, sombras y siluetas.
- Movimiento de hojas y tallos con viento, manteniendo las raíces fijas.
- Hojas secas y pérdida progresiva de follaje cuando cae la salud ambiental.
- Diferenciar con claridad vegetación decorativa transitable y obstáculos interactivos.

### C. Río y cascada

- Preservar el cauce orgánico, el lecho estable y la reducción de agua por sequía.
- Mejorar espuma, reflejos, profundidad y orillas sin alterar `riverBounds` ni las máscaras compartidas.
- Mantener la roca inmóvil al animar el agua de la cascada.
- No dibujar agua por debajo del umbral crítico ya definido en la continuidad.
- Mantener peces, patos, bote, burbujas y minimapa alineados con la geometría común.

### D. Villa Cuenca

- Conservar la identidad y posición de los edificios validados.
- Elevar textura de tejados, madera, piedra, puertas, ventanas y sombras.
- Añadir detalles pequeños que refuercen el carácter rural, sin saturar las zonas transitables.
- Mantener escala compatible con los NPC y el protagonista.

### E. Infraestructura tecnológica

- Rediseñar servidores por etapas, tienda, bombas y tuberías como una familia de assets.
- Distinguir visualmente módulos, cables, ventilación, luces de estado y depósitos.
- La expansión industrial debe sentirse invasiva y contrastar con el pueblo.
- Mostrar progresión por etapas de construcción y mejora sin alterar los requisitos ni los costes.

## Evolución ambiental

1. **Equilibrio:** vegetación abundante, verdes saturados, río vivo, orillas húmedas y fauna visible.
2. **Estrés:** menos follaje, tonos más cálidos, polvo ocasional, orillas expuestas y cultivos afectados.
3. **Crisis:** suelo seco y agrietado, árboles debilitados, polvo, río reducido o ausente y mayor peso visual de la infraestructura.

Los cambios deben responder a los estados ambientales existentes; no introducir umbrales de simulación nuevos en una tarea puramente visual.

Criterios de aceptación:
- El mapa sigue siendo reconocible y navegable.
- Río, cascada, caminos, parcelas y Villa Cuenca conservan su ubicación y geometría lógica.
- La transición ambiental se entiende a primera vista.
- Los nuevos detalles no tapan al jugador, los objetivos, el HUD ni los puntos interactivos.
- No cambian colisiones, recompensas, costes ni guardados.

# Orden recomendado de producción

1. Aprobar el modelo final de Don Paco y su hoja de animación.
2. Integrar y probar a Paco en mapa, paseo, diálogo y muelle.
3. Producir un bloque pequeño de terreno/caminos y probarlo en el mapa real.
4. Producir un módulo tecnológico completo y comprobar sus etapas.
5. Producir el storyboard final de siete capítulos y aprobar una escena piloto.
6. Rediseñar e integrar la cinemática completa y la llegada.
7. Hacer una pasada de coherencia de NPC, fauna, interfaz, rendimiento y empaquetado.

# Protocolo de aprobación

Cada entregable se revisa en tres niveles:

- **Concepto:** silueta, paleta, composición y coherencia narrativa.
- **Asset:** resolución, transparencia, pivote, fotogramas, nombre y ruta del recurso.
- **Integración:** escala real, animación, oclusión, legibilidad, fallback y pruebas.

No reemplazar recursos de producción hasta que el creador apruebe el concepto y el asset. No afirmar que una integración está terminada sin ejecutar lint/build y probar el juego.

**Siguiente entrega:** hoja de personaje final de Don Paco con sus fotogramas, comparada a escala con el protagonista y los NPC actuales.
