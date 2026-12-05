# H2O — Brief de producción visual v1

## Alcance vigente · fase 3

La entrega de producción apunta a PC Windows, teclado y ratón y 60 FPS sostenidos. Conservar mediciones antes y después con encuadre, guardado y resolución comparables. El desarrollo y QA móviles quedan fuera de esta etapa.

**Rama:** `visual-reboot-conceptual`  
**Dirección aprobada:** pixel art retro-premium, rural latino, satírico y ambiental.  
**Regla de aprobación del creador:** todas las propuestas se revisan como capturas o escenas dentro del videojuego. No presentar posters, moodboards, fichas sobre fondo neutro ni sprites aislados como sustituto de una vista in-game. Las hojas de sprites pueden acompañar la especificación técnica, pero no son la vista principal de aprobación.

## 1. Referencias visuales preparadas

En la conversación de ChatGPT se han preparado estas vistas conceptuales (son referencias generadas, no capturas del build ni assets integrados):

1. `H2O_Preview_01_Don_Paco_Gameplay.png` — gameplay 16:9 con el protagonista, Don Paco caminando, HUD y diálogo.
2. `H2O_Preview_02_Villa_Cuenca_Gameplay.png` — vista conceptual de Villa Cuenca, río, cascada, tienda, vegetación, camino, protagonista y Don Paco.
3. `H2O_Preview_03_Cinematica_7_Capitulos.png` — tira de siete escenas de la cinemática.
4. `H2O_Preview_04_Estados_Ambientales.png` — la misma zona en equilibrio, deterioro y crisis.
5. `H2O_Preview_Cinematica_01_Infancia.png` — referencia ampliada del capítulo de infancia.
6. `H2O_Preview_Cinematica_05_Noticia.png` — referencia ampliada de la noticia televisiva sobre centros de datos.

**Aviso:** los valores de HUD, algunos textos y elementos decorativos visibles en imágenes generadas son ilustrativos y no definen economía, objetivos ni mecánicas. No usar sus cifras como datos del juego. Las imágenes sirven para discutir acabado, composición y atmósfera; no reemplazan el mapa real, sus coordenadas ni los recursos fuente.

## 2. Reglas obligatorias para las próximas propuestas

- La vista principal del gameplay debe mantener la cámara top-down 2D existente. No convertir el mapa a isométrico ni a perspectiva lateral.
- Presentar cada propuesta como una captura de juego completa o una escena cinematográfica enmarcada como aparecería durante la partida.
- Mantener la interfaz real de H2O: barra superior oscura de estado, controles, indicadores, panel de misión, minimapa y caja de diálogo donde corresponda. No inventar métricas ni cambiar su semántica.
- Las escenas de cinemática pueden usar encuadres laterales y primeros planos, pero deben reutilizar el diseño de personajes, paleta, contornos y sombreado del juego.
- Toda propuesta debe tener una comparación directa con el estado actual cuando sea útil.
- No dar por aprobada una composición que no pueda mapearse a la cámara, escala y sistemas reales del juego.
- Distinguir siempre entre: concepto visual, asset producido e integración probada.

## 3. Don Paco — paquete prioritario

### Identidad que se conserva

Don Paco es el vecino mayor, pescador y guía local. Mantener su sombrero de paja, pelo/barba canosos, camisa azul, chaleco verde oliva, pantalón marrón, botas y carácter amable. El rediseño debe mejorar su acabado sin convertirlo en otra persona.

### Entregables de arte

- Sprite de mundo compatible con la escala actual del protagonista y los NPC.
- Idle: respiración/parpadeo sutil.
- Walk: ciclo real de cuatro fotogramas, con piernas y brazos alternados.
- Talk/gesture: cuatro poses/fotogramas de conversación.
- Fishing: cuatro fotogramas o una animación equivalente para la interacción del muelle.
- Retratos de diálogo: neutral, alegre, sorprendido y preocupado como mínimo.
- Todas las poses deben derivar del mismo modelo; el retrato no debe parecer otro personaje.

### Integración

El estado actual confirmado es que `ConceptArt.paco` carga `npc-paco.png` como una única imagen; el paseo guiado mueve/balancea la imagen, pero no selecciona un ciclo de caminata real. El protagonista ya tiene cuatro imágenes de movimiento.

Revisar:
- `src/game/render/ConceptArt.ts`
- `src/game/pixelRenderer.ts`
- `src/App.tsx` (estado/temporización del paseo guiado)
- `public/art/reboot/npc-paco.png`
- `public/art/reboot/portrait-paco.png`

Antes de exportar, inspeccionar las dimensiones, transparencia, pivote y escala de los sprites actuales. No imponer un tamaño nuevo sin comprobar cómo los consume el renderizador.

## 4. Escenario principal — alcance y límites

### Elementos que deben seguir reconocibles

La escena actual muestra el Río Churupitono, sus orillas, caminos de piedra, parcelas señaladas S1–S4, la tienda, Villa Cuenca, edificios, fuente, huertos, NPC y minimapa. La vista del video incluye el río hacia el lado izquierdo y el núcleo del pueblo en la zona inferior.

### Mejoras visuales propuestas

- Reducir la repetición ruidosa de matas pequeñas; agrupar vegetación en masas legibles.
- Mejorar variación de césped, tierra, piedra, bordes de camino y cruces.
- Dar más profundidad a árboles, rocas y edificios mediante sombras de contacto y oclusión coherentes.
- Mejorar orillas, espuma, reflejos y animación del río/cascada sin cambiar la geometría de agua compartida.
- Homologar fachadas, tejados, puertas, ventanas, madera y piedra.
- Integrar tienda, parcelas, bombas, tuberías y datacenter en una misma familia de materiales.
- Reservar áreas de descanso visual para que NPC, objetivos y objetos interactivos se lean con claridad.

### Restricciones de seguridad del proyecto

- Mantener el mundo lógico de 920×540 unidades internas.
- Mantener la convención de celdas de terreno de 32×32 cuando se trabaje sobre el atlas existente.
- No cambiar IDs de `WORLD_OBSTACLES`, parcelas, estaciones ni entidades persistentes.
- No alterar colisiones, rutas, coordenadas, economía, extracción, guardados ni progresión en una tarea puramente visual.
- Preservar las máscaras y límites compartidos del río y cascada.
- Cualquier cambio de geometría lógica debe proponerse por separado y probar compatibilidad de guardados antes de integrarse.

## 5. Evolución ambiental

Producir tres variantes del mismo lugar y con la misma cámara:

1. **Equilibrio:** vegetación abundante, río saludable, orillas húmedas y fauna visible.
2. **Deterioro:** menor caudal, vegetación apagada, orillas expuestas, cultivos afectados y polvo ocasional.
3. **Crisis:** cauce reducido o seco según los estados existentes, suelo agrietado, árboles debilitados y mayor peso visual de la infraestructura industrial.

Las variantes deben responder a los estados ambientales que ya existen. No crear umbrales nuevos de simulación ni modificar la lógica del juego.

## 6. Cinemática inicial — siete capítulos

Mantener el guion y sus hechos. Mejorar el arte, la composición, el ritmo, la animación y las transiciones.

1. **Infancia:** el protagonista niño y Robo-Amigo 3000, comprado por $19.99, junto al río.
2. **Accidente:** el conejo patea al robot y lo manda hacia el río.
3. **Tragedia:** el robot cae al agua y deja de funcionar.
4. **Juramento:** el niño hace su promesa absurda de vengarse del agua.
5. **Diez años después:** el protagonista adulto ve en televisión la noticia sobre el consumo de agua de los centros de datos.
6. **El traje:** compra/usa el traje ejecutivo de $900.
7. **El viaje:** llega en autobús a Villa Cuenca con la continuidad de la escena de llegada existente.

### Dirección de escena

- Pixel art de alta calidad con siluetas legibles y expresiones claras.
- Fondos por capas, composición cinematográfica y profundidad moderada.
- Animaciones con anticipación, acción, impacto, pausa y reacción.
- Agua, partículas, viento y luz como efectos controlados.
- Mantener continuidad del protagonista niño/adulto y con su sprite jugable.
- La escena final debe conectar con la llegada a Villa Cuenca y la escena jugable.

La cinemática actual se dibuja en un canvas de 320×180. No cambiar su resolución interna sin probar legibilidad, escalado y rendimiento. Se puede preparar arte fuente a mayor tamaño y reducirlo con escalado nearest-neighbor, si las pruebas lo justifican.

Revisar:
- `src/components/IntroComicModal.tsx`
- `src/components/TownEntranceScene.tsx`
- los recursos de personaje y fondos bajo `public/art/reboot/`

## 7. Qué se puede completar en este chat antes de Work

- Cerrar los diseños de Don Paco y del protagonista usando capturas in-game como referencia.
- Definir las cuatro animaciones y expresiones de Don Paco.
- Desarrollar el storyboard de los siete capítulos con una imagen de escena por capítulo.
- Diseñar las tres variantes ambientales del mismo sector del mapa.
- Definir una lista exacta de assets, nombres, pivotes, transparencias y tamaños tras inspeccionar los recursos fuente.
- Documentar decisiones y criterios de aceptación.

## 8. Flujo de producción y verificación

Trabajar en `visual-reboot-conceptual` con Codex o las herramientas integradas de Work.

1. Leer `docs/CONTINUIDAD.md`, `docs/H2O_MASTER_VISUAL_BIBLE.md`, `docs/H2O_VISUAL_PROPOSALS_V1.md` y este brief.
2. Inspeccionar dimensiones y uso real de los assets actuales antes de sustituirlos.
3. Crear una rama/commit de seguridad o registrar el estado actual antes de cada paquete.
4. Conservar el piloto integrado de Don Paco y comprobar sus sprites y retratos en contexto.
5. Ejecutar build/lint y abrir el juego; devolver capturas in-game comparables con el estado actual.
6. No continuar con el resto del elenco hasta que el piloto de Paco se vea correcto.
7. Validar en el mapa real los materiales, edificios y estados ambientales integrados en la fase 3. Preservar coordenadas, colisiones e IDs.
8. Implementar la cinemática por etapas: primero una escena piloto, después los siete capítulos.
9. Verificar navegación, interacciones, minimapa, diálogos, guardados, rendimiento y escalado.
10. Informar archivos modificados, pruebas ejecutadas, resultados observados y pendientes. Nunca declarar una prueba exitosa si no se ejecutó.

## 9. Criterios de aceptación

- Don Paco se reconoce como el personaje original, pero su pixel art pertenece a la misma familia que el protagonista y los NPC.
- La caminata de Paco cambia de fotograma; no se simula moviendo una imagen estática.
- Los retratos y sprites coinciden.
- El escenario mantiene cámara top-down, escala, coordenadas e interacciones.
- El mapa gana legibilidad y calidad sin ruido visual adicional.
- Las tres variantes ambientales se entienden y corresponden a estados existentes.
- La cinemática conserva sus siete capítulos y hechos.
- La cinemática se siente parte del mismo universo artístico que el gameplay.
- Build, pruebas y revisión visual se completan antes de reemplazar assets de producción.

## Documento complementario de esta sesión

Leer también `docs/H2O_VISUAL_TODAY_DELIVERABLES_V1.md`. Contiene la auditoría de los fotogramas reales del gameplay y la cinemática, el HUD observado, las dimensiones de assets verificadas, el estándar de escala de Don Paco/protagonista, el desglose exacto de los siete capítulos y el catálogo actual de terreno, vegetación, edificios e infraestructura. Este documento complementa el brief y no autoriza cambios de lógica ni reemplazos masivos de assets.
