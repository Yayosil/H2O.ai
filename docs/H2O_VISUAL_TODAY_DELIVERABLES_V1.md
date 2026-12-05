# H2O — Entregables de preproducción visual (sesión de hoy)

## Alcance vigente · fase 3

La galería de la fase 3 está en `docs/qa/pc-fase3`. Revisar el panorama, los materiales a escala real y los estados del río en escritorio. Las siguientes entregas se validan para PC Windows con teclado y ratón.

- [Panorama del mapa](qa/pc-fase3/panorama.webp)
- [Villa Cuenca](qa/pc-fase3/villa.webp), [plaza y fuente](qa/pc-fase3/plaza.webp) y [ribera con Don Paco](qa/pc-fase3/ribera.webp)
- [Tienda, parcelas S1–S10 y bombeo](qa/pc-fase3/servicios.webp)
- [Mismas cámaras antes y después](qa/pc-fase3/comparativa.webp)
- [Equilibrio, deterioro y crisis](qa/pc-fase3/ambiente.webp)


**Rama:** `visual-reboot-conceptual`  
**Estado:** especificación visual y técnica preparada; pendiente de integración y validación en navegador con Work.  
**Herramientas:** sin Codex.  
**Regla de aprobación:** las propuestas finales se aprueban en capturas de gameplay o de cinemática en contexto. Las láminas de producción y los mockups compuestos solo sirven como documentación auxiliar; no sustituyen una vista in-game.

---

## 1. Material original revisado

Se revisaron los fotogramas del video original y los componentes de código que dibujan el juego:

- Gameplay: `t_120.jpg` y `t_150.jpg`.
- Cinemática: `t_015.jpg`, `t_030.jpg`, `t_060.jpg` y `t_090.jpg`.
- Estado de interfaz/edificio: `t_195.jpg`.
- Código: `src/game/render/ConceptArt.ts`, `src/game/pixelRenderer.ts`, `src/components/IntroComicModal.tsx`, `src/components/TownEntranceScene.tsx`.

Los fotogramas originales son la referencia de composición y funcionamiento. No se debe sustituir su distribución por un mapa genérico de aldea.

## 2. Captura de gameplay: composición y HUD que deben preservarse

### Composición observada

En la vista de gameplay revisada se reconocen:

- Río Churupitono por el lateral izquierdo, con orillas rocosas y puente de madera.
- Parcelas S1–S4 en la zona superior del encuadre.
- Caminos de tierra y adoquines que se cruzan y conectan las áreas.
- Señal de dirección a `TIENDA`.
- Núcleo de Villa Cuenca y edificios en la parte inferior del mapa.
- Personaje jugable, Don Paco y demás habitantes a escala pequeña de mundo.
- Panel `Carga (Manos): 0 / 6 L` y minimapa en la esquina inferior izquierda.
- Caja de diálogo inferior con retrato, nombre y texto del NPC.

La composición puede cambiar con la cámara y el punto del mapa; estos elementos deben permanecer donde los define el mundo real. No desplazar parcelas, rutas, tienda, río ni edificios para imitar una ilustración.

### HUD de referencia del fotograma t_120

La captura muestra, en la barra superior:

- `H2O.AI IA v1.0`, velocidad `x1` y contador `0/10`.
- `Agua: 0 L` y `+0 L/s`.
- `Tokens: $0` y `+$0.0/s`.
- `Calor Máx: 0%` — `ESTABLE`.
- `Río: 100%` — `SOL`.
- `Opinión: +35` — `POSITIVA (+0.0/s)`.
- Controles `Menú`, `Opciones`, `HTML`, audio `OFF` y `Reiniciar`.

Son valores de ese fotograma, no valores iniciales ni constantes del juego. En una propuesta visual no inventar ni reemplazar cifras: mantener la semántica y enlazar los valores reales del estado del juego.

## 3. Entregable A — Don Paco

### Identidad aprobada

Vecino mayor, pescador y guía local de Villa Cuenca. Mantener sombrero de paja, cabello/barba canosos, camisa azul, chaleco verde oliva, pantalón marrón y botas. Su personalidad amable y su humor rural no cambian.

### Dimensiones y renderizado actuales verificados

| Recurso / función | Dato actual |
|---|---|
| `npc-paco.png` | 35×72 px |
| `portrait-paco.png` | 48×48 px |
| `ConceptArt.paco()` en pie | 26 unidades de alto en mundo |
| `ConceptArt.paco()` sentado | 15 unidades de alto en mundo |
| Retrato de diálogo | se ajusta al espacio de retrato con suavizado desactivado |
| Protagonista `hero-*.png` | cuatro imágenes de 64×84 px |
| Protagonista en mundo | 29 unidades de alto |
| NPC estándar | dibujo aproximado de 23×25 unidades |

Fuente: `src/game/render/ConceptArt.ts`.

### Diseño de producción solicitado

- Mantener la proporción y el anclaje de pies actuales de Don Paco.
- Redibujar con contorno, agrupación de píxeles, volumen y paleta coherentes con el protagonista.
- Preparar idle, caminar, hablar/gesticular y pesca.
- Para caminar, preparar cuatro fotogramas reales con alternancia clara de piernas y brazos.
- Preparar retratos neutral, alegre, pensativo, preocupado, sorprendido y decidido.
- Los retratos deben derivar del mismo modelo que el sprite de mundo.

### Especificación técnica propuesta para Work

- Mantener la caja lógica actual de 35×72 px por fotograma como punto de partida, salvo que la inspección del asset y el renderizador justifiquen otra cosa.
- Si se usa una tira horizontal de cuatro fotogramas, cada celda debe tener idénticas dimensiones y el mismo punto de apoyo; el sheet resultante sería 140×72 px. Esto es una propuesta de formato, no una hoja que ya exista.
- Mantener retratos individuales de 48×48 px para no obligar a cambiar el sistema actual de retratos.
- Implementar selección de fotograma en `ConceptArt.paco()` o en una función equivalente, sin alterar el estado de viaje/pesca de Paco.
- Conectar animaciones a fases existentes de `PacoTripState`: `idle`, `to_pier`, `boarding`, `sail_out`, `cast_net`, `fishing_wait`, `haul_net`, `sail_back`, `disembark` y `to_home`.
- No convertir el paseo guiado en una animación que solo desplaza/balancea una imagen fija.
- No modificar las rutas ni los tiempos de paseo, pesca o bote para implementar arte.

### Criterios de aceptación

1. Don Paco se reconoce como el personaje existente.
2. El tamaño y el punto de apoyo no saltan entre fotogramas.
3. La caminata muestra cuatro poses diferentes y se sincroniza con el desplazamiento real.
4. La pose de pesca se entiende junto al río.
5. Retrato y sprite son el mismo personaje.
6. Se ve correcto en el mapa, paseo guiado, diálogo y actividad de pesca.

## 4. Entregable B — Protagonista y escala del elenco

### Referencia actual verificada

El protagonista tiene cuatro PNG independientes de 64×84 px: `hero-idle.png`, `hero-walk1.png`, `hero-walk2.png`, `hero-walk3.png`. `ConceptArt.hero()` dibuja el personaje a 29 unidades de alto, con suavizado desactivado, anclaje de pies constante y selección de fotograma mediante `walkTime * 8`.

Los NPC estándar se dibujan alrededor de 23×25 unidades. Don Paco usa un alto de 26 unidades en pie. Estas proporciones son la escala de referencia para el elenco actual.

### Decisión visual

- El protagonista existente es la referencia de escala; no rediseñarlo por completo.
- Homologar densidad de píxel, contorno, sombreado y paleta entre protagonista, Paco y NPC.
- Mantener las gafas de aviador azules, cabello oscuro y vestuario reconocible del protagonista.
- El traje ejecutivo adulto de la cinemática debe ser coherente con el diseño de llegada en autobús.
- No usar el retrato ampliado como guía de escala: la comparación se hace en el mapa, a escala de mundo.

### Criterios de aceptación

- El protagonista sigue midiendo aproximadamente 29 unidades de mundo.
- Los NPC conservan proporciones y pies anclados.
- El sprite adulto de la cinemática coincide con el diseño usado en `TownEntranceScene.tsx`.
- Los personajes se distinguen de caminos, vegetación y props en la captura de gameplay.

## 5. Entregable C — Cinemática inicial: storyboard y transiciones

### Hechos y tiempos del código actual

`src/components/IntroComicModal.tsx` define siete capítulos y un escenario de dibujo de 320×180 px. Las duraciones actuales son 14, 14, 19, 16, 16, 18 y 15 segundos, respectivamente: **112 segundos en total**.

La implementación actual dibuja personajes y fondos con primitivas Canvas. El rediseño debe sustituir gradualmente ese método por assets coherentes con el juego, conservando el guion, las voces, los tiempos de aparición de diálogos y la navegación de capítulos.

### Storyboard fiel al guion vigente

| Cap. | Hecho que debe verse | Puesta en escena y transición propuestas |
|---|---|---|
| 1. Infancia | El niño juega junto al pacífico Río Churupitono con Robo-Amigo 3000, su robot a control remoto de $19.99. | Plano general del río y la orilla; acercamiento al niño y al robot; animación alegre y bips. Fundido/corte suave al movimiento del conejo. |
| 2. El conejo | Un conejo aparece y da una patada voladora que desencadena el accidente. | Anticipación breve desde los arbustos; golpe con líneas de acción y reacción del niño; corte rápido al robot en contacto con el agua. |
| 3. La tragedia | Una gota toca los circuitos sin IP67; el robot falla/explota con el gag de Windows 98. | Primer plano del robot, gota, salpicadura, burbujas y pausa dramática; sonido de apagado; reacción del niño. |
| 4. El juramento | El niño promete secar toda el agua de la existencia, ante la decepción de sus padres. | Plano dramático del niño, río visible, trueno y gesto exagerado; contrapunto de los padres; transición temporal. |
| 5. Diez años después | Adulto en casa, con $1,000 ahorrados, ve en televisión una noticia reveladora sobre centros de datos y consumo de agua. | Corte temporal; plano de la sala y televisor; insertar la noticia dentro de la pantalla; acercamiento a la reacción y su frase sobre las “máquinas mágicas”. |
| 6. El traje | Gasta $900 en un traje ejecutivo. | Plano de tienda/sastre, etiqueta o factura de $900 y reacción orgullosa; dejar claro que conserva $100; corte por coincidencia al autobús. |
| 7. El viaje | Llega en autobús a Villa Cuenca con traje, balde oxidado y su plan absurdo. | Plano lateral del autobús y paisaje; parada, descenso y diálogo; transición directa a `TownEntranceScene.tsx` y al mapa jugable. |

### Continuidad textual que debe conservarse

- Capítulo 1: robot a control remoto de $19.99; diálogo del niño y Robo-Amigo 3000.
- Capítulo 2: conejo salvaje y patada voladora.
- Capítulo 3: gota de agua, circuitos sin IP67 y apagado/explosión estilo Windows 98.
- Capítulo 4: juramento de venganza contra el agua y reacción de los padres.
- Capítulo 5: diez años después, $1,000 ahorrados y noticia televisiva sobre centros de datos.
- Capítulo 6: traje de $900; la corbata verde eco forma parte del gag del sastre.
- Capítulo 7: llegada a Villa Cuenca con $100 de cambio, balde oxidado y cero ética ambiental.

### Llegada: líneas reales en `TownEntranceScene.tsx`

1. `¡Qué viaje! El asiento vibraba tanto que casi entreno una IA con mis riñones.`
2. `Cien dólares en el pasaje y el equipaje. Ni un centavo. Menos mal que llevo el traje de empresario.`
3. `¿Dónde está ese río solo y desprotegido?`

No inventar un octavo capítulo ni alterar el motivo personal del protagonista.

### Resolución y QA

- Mantener por defecto el canvas runtime de 320×180 px.
- Se puede preparar arte fuente de mayor tamaño y reducirlo con nearest-neighbor.
- No cambiar resolución interna, sistema de diálogos, tiempos o audio sin probar legibilidad, escalado y rendimiento.
- Primera prueba: un capítulo completo, con diálogo y transición; solo después producir los otros seis.
- Última prueba: el capítulo 7 debe conectar con la escena de llegada real.

## 6. Entregable D — Catálogo de terreno, vegetación, edificios y tecnología

El catálogo debe prepararse usando los recursos que ya existen. No empezar una familia de assets nueva sin comprobar si el juego ya tiene un equivalente.

### Atlas y terreno

| Recurso | Dimensión actual | Uso |
|---|---:|---|
| `terrain-production.png` | 192×32 px | Atlas de seis celdas de 32×32 px |
| `landscape-lush.png` | 1840×1080 px | Fondo de estado saludable |
| `landscape-dry.png` | 1840×1080 px | Fondo de deterioro |
| `landscape-critical.png` | 1840×1080 px | Fondo de crisis |
| `river-deep.png` | 448×448 px | Textura de agua profunda |
| `river-shallow.png` | 448×448 px | Textura de agua somera |
| `river-mud.png` | 448×448 px | Lecho/barro |
| `river-bank.png` | 133×240 px | Orilla |
| `waterfall-lush.png` | 315×300 px | Cascada |
| `waterfall-dry.png` | existente | Variante seca de cascada |

### Vegetación y entorno

- Hierba: `grass-lush.png`, `grass-dry.png`.
- Arbustos: `bush-lush.png`, `bush-dry.png`.
- Árboles: `tree-lush.png`, `tree-dry.png`, `tree-pink.png`.
- Flores: `flower-lush.png`, `flower-red.png`.
- Rocas: `rock-lush.png`, `rock-dry.png`.
- Fauna: `bluegill.png`, `duck.png`, `deer.png`.

Dimensiones verificadas de referencia: `grass-lush.png` 78×63, `bush-lush.png` 74×63, `tree-lush.png` 100×89, `flower-lush.png` 78×71, `rock-lush.png` 69×63.

### Edificios e infraestructura

- Edificios: `bakery-lush/dry`, `smith-lush/dry`, `tavern-lush/dry`, `farm-lush/dry`.
- Tecnología: `server-starter.png`, `server-works.png`, `server-plant.png`.
- Otros: `tools-kiosk.png`, `worker-fan.png`, fuente en variantes lush/low/dry.

Dimensiones verificadas de referencia: `bakery-lush.png` 117×150, `smith-lush.png` 144×150, `tavern-lush.png` 129×150, `farm-lush.png` 180×139, `server-starter.png` 216×169, `server-works.png` 216×171, `server-plant.png` 216×175, `tools-kiosk.png` 170×162.

### Reglas de composición de tiles y props

- Los tiles del atlas mantienen celdas de 32×32; no confundir tamaño de celda con tamaño de cada PNG de prop.
- Los props pueden exceder la celda lógica, pero su base debe permanecer anclada al footprint de mundo.
- No desplazar raíces, puertas, puntos de interacción, parcelas ni edificios.
- Mantener la vegetación decorativa separada de obstáculos interactivos.
- Evitar ruido: dejar zonas de descanso visual y mantener visibles caminos, parcelas, NPC y objetivos.
- No crear nuevos IDs de obstáculos ni cambiar los existentes; las partidas guardadas los utilizan.

### Tres estados ambientales

La función `ConceptArt.landscape()` ya mezcla los fondos existentes según `riverPct`. La vista debe mostrar la misma zona, con la misma cámara y los mismos edificios:

1. **Equilibrio:** `landscape-lush`, agua profunda, follaje vivo y flores.
2. **Deterioro:** transición hacia `landscape-dry`, menos agua y vegetación apagada.
3. **Crisis:** transición hacia `landscape-critical`, suelo seco, menos follaje y mayor contraste de infraestructura.

No introducir nuevos umbrales. La cascada y el río comparten geometría y máscaras con el resto de sistemas; respetar `riverBounds()` y la lógica de continuidad.

## 7. Qué queda preparado hoy y qué no

### Preparado en esta sesión

- Se revisó la captura real del juego y la composición del mapa.
- Se verificaron dimensiones de assets principales y escalas de render.
- Se identificó el motivo técnico por el que Don Paco no tiene todavía un ciclo de caminata real.
- Se documentó el protagonista como referencia de escala.
- Se extrajo el orden, los hechos y las duraciones de los siete capítulos.
- Se inventarió el catálogo actual de terreno, agua, vegetación, edificios e infraestructura.
- Se fijaron los criterios para aprobar propuestas únicamente en contexto in-game.

### Pendiente de Work

- Producir los PNG finales y hojas de animación.
- Implementar el recorte/selección de fotogramas de Don Paco.
- Sustituir progresivamente los dibujos primitivos de la cinemática por assets.
- Integrar los tiles y props en el renderizador real.
- Capturar comparativas reales antes/después.
- Ejecutar build, lint, pruebas y QA visual.

No se declara ningún asset nuevo integrado ni ninguna prueba de ejecución completada en esta sesión.

## 8. Orden de implementación para mañana

1. Crear commit de seguridad en `visual-reboot-conceptual`.
2. Implementar solo el piloto de Don Paco.
3. Ejecutar lint/build y revisar mapa, paseo, diálogo y pesca.
4. Capturar una comparación in-game con la misma cámara y estado que la referencia.
5. Aprobar o ajustar el piloto antes de continuar.
6. Integrar un bloque pequeño de tiles y revisar colisiones/footprints.
7. Implementar una escena piloto de la cinemática y verificar el canvas 320×180.
8. Continuar con los siete capítulos solo tras aprobar la escena piloto.
9. Revisar guardados, minimapa, rutas, rendimiento y fallbacks.
10. Informar commits, archivos tocados, pruebas realmente ejecutadas y pendientes.

**Condición de cierre:** no reemplazar en masa los assets existentes hasta aprobar cada paquete dentro del juego.
