# H2O — Biblia visual maestra v1

## 19 diciembre de 2026 · Extensión aprobada para el campus

[Parcelas, PR y cierre del nivel 1](qa/CIERRE-VILLA-CUENCA-2026-12-19.md). La lectura empieza por la silueta del edificio y continúa con accesorios a escala: cobre cálido para conductos, cristal cian para agua, follaje en macetas y oro para beneficio. Ventiladores con anclaje fijo; se mueve el rotor, no toda la caja. Utilizar las 16 piezas de plot-modules.png tanto en mapa como en ampliaciones, sin ampliar la huella ni el área de colisión. La luz temporal del subsidio no es el aura del operador. En el cierre, cada sello corresponde a un activo construido y los retratos conservan su identidad. Aprobación conceptual para desarrollo; no cambia el arte protegido, la cinemática ni la demo.

## Alcance vigente · fase 3

La composición se evalúa en PC Windows con teclado y ratón. Priorizar siluetas legibles a escala de juego y continuidad entre el agua, los caminos y Villa Cuenca en pantallas de escritorio.

**Estado:** dirección retro-premium aprobada; contrato de modelos y referencias vigentes en [COHERENCIA_VISUAL.md](COHERENCIA_VISUAL.md).
**Rama objetivo:** `visual-reboot-conceptual`  
**Documento de continuidad:** leer también `docs/CONTINUIDAD.md` antes de intervenir el juego.  
**Alcance de esta versión:** dirección artística, criterios de producción y prioridades. No sustituye todavía ningún PNG ni modifica la jugabilidad.

---

## 1. Objetivo visual

Unificar el juego, los personajes, el escenario, la interfaz y las cinemáticas bajo una misma identidad:

**Pixel art 2D retro-premium, neo-rural latino y satírico, con contraste entre naturaleza viva y tecnología corporativa invasiva.**

H2O debe conservar su humor absurdo y su personalidad, pero abandonar la apariencia de prototipo en las escenas que todavía usan formas demasiado básicas. La meta no es hacer todo más complejo: es elevar la calidad promedio, mejorar la lectura y conseguir coherencia.

### Sensación buscada

- Un valle rural cálido, reconocible y lleno de personalidad.
- Naturaleza abundante al comienzo, que se deteriora de forma progresiva y legible.
- Tecnología de centros de datos visualmente fría, invasiva y exagerada.
- Sátira integrada en los objetos, edificios, carteles, personajes y noticias.
- Pixel art detallado y deliberado, no bloques geométricos usados como sustituto de ilustración.

## 2. Diagnóstico histórico (v1, anterior a las renovaciones de personajes)

La revisión del código y de los recursos de `visual-reboot-conceptual` confirma estas diferencias:

1. `src/components/IntroComicModal.tsx` dibuja la cinemática en un Canvas de **320×180** y construye buena parte de sus personajes y fondos con rectángulos y formas primitivas. Conserva siete capítulos narrativos, pero su método de ilustración explica la diferencia de acabado frente al mundo jugable.
2. El escenario principal utiliza un Canvas de **640×360** y arte de imagen en `public/art/reboot/`, coordinado por `src/game/render/ConceptArt.ts` y `src/game/render/TerrainArt.ts`.
3. El protagonista ya cuenta con una secuencia de cuatro imágenes: `hero-idle`, `hero-walk1`, `hero-walk2` y `hero-walk3`. La llegada en autobús reutiliza esa secuencia mediante `ConceptArt.hero`.
4. Don Paco se carga como una única imagen, `npc-paco.png`, desde `ConceptArt.paco`. El método no selecciona fotogramas según `pacoWalking` ni `walkTime`. Durante el paseo, el código desplaza y balancea la imagen fija: **no existe todavía un ciclo real de caminata para su sprite**.
5. Los retratos de diálogo de Paco y otros NPC utilizan recursos de imagen independientes. Deben seguir representando el mismo diseño aprobado que el sprite del mundo.

Por tanto, el caso de Don Paco no se debe resolver con un simple cambio de color: hay que homologar su modelo y darle una secuencia de animación real.

## 3. Lenguaje de pixel art

### 3.1 Densidad y escala

- Usar píxeles nítidos y escalado entero siempre que sea posible.
- Desactivar el suavizado de imágenes en los renderizadores pixel art.
- Mantener una densidad coherente entre personajes, objetos y terreno.
- El tamaño de referencia del atlas de terreno existente es de 32×32 por celda.
- El protagonista se dibuja actualmente con una altura aproximada de 29 unidades de mundo; los aldeanos se sitúan alrededor de 23–26. Mantener anclajes de pies estables y escalas comparables.
- Las cinemáticas pueden acercar la cámara y ampliar a los personajes, pero deben conservar el mismo modelo, silueta, vestuario y lenguaje de píxel.

### 3.2 Contorno, volumen y sombreado

- Contornos oscuros consistentes; evitar alternar entre sprites sin contorno y sprites con contornos gruesos.
- Volumen mediante grupos de píxeles y sombras por planos, no mediante degradados suaves.
- Usar una cantidad controlada de tonos por material.
- Luces y sombras deben tener una dirección coherente dentro de cada escena.
- Evitar ruido de píxeles sueltos: los detalles deben formar grupos y describir material, volumen o movimiento.

### 3.3 Silueta y legibilidad

- Cada personaje debe reconocerse por su silueta antes de distinguir los detalles.
- Los objetos interactivos deben separarse claramente del suelo.
- La vegetación decorativa no debe competir con caminos, personajes, parcelas ni puntos de interés.
- Mantener contraste suficiente en escenas diurnas, nocturnas y de sequía.

## 4. Paleta de partida

La siguiente paleta se toma de colores ya presentes en el código. Es una base para ordenar el arte, no una autorización para recolorear todos los assets sin una prueba visual.

| Uso | Color | Código |
|---|---|---|
| Verde natural principal | Verde vivo | `#38B764` |
| Verde de luz / vegetación | Verde claro | `#A7F070` |
| Verde profundo | Verde azulado | `#257179` |
| Agua / acento frío | Cian | `#22D3EE` |
| Brillo de agua / tecnología | Cian claro | `#73EFF7` |
| Tinta / contorno oscuro | Carbón azulado | `#181E28` |
| Fondo de interfaz | Noche profunda | `#0D1117` |
| Tierra / madera | Marrón | `#9B6240` |
| Acento cálido | Ámbar | `#FEAE34` |
| Luz cálida | Dorado | `#FFCD75` |
| Alerta / peligro | Rojo | `#E43B44` |
| Piel | Melocotón | `#F4CCB8` |

### Reglas de uso

- En áreas naturales dominan verdes, tierras y azules del río.
- Los cianes intensos se reservan para agua, indicadores y tecnología; no deben teñir todo el paisaje.
- Ámbar y rojo indican calor, peligro, advertencia o maquinaria.
- La paleta se vuelve más apagada, seca y terrosa cuando empeora la salud ambiental.
- Los colores de interfaz deben mantener legibilidad sin competir con el escenario.

## 5. Personajes

### 5.1 Norma común

Todos los personajes recurrentes deben compartir:
- escala y densidad de píxel compatibles;
- contorno y tratamiento de sombras coherentes;
- proporción de cabeza, torso y extremidades de una misma familia;
- anclaje de pies consistente;
- paleta controlada y silueta reconocible;
- retrato de diálogo coherente con el sprite del mundo.

### 5.2 Don Paco — prioridad visual inmediata

**Identidad que se conserva:** vecino mayor, pescador y guía local; sombrero de campo, cabello canoso, ropa de trabajo y presencia amable. Su humor y función narrativa no cambian.

**Trabajo requerido:**
- Homologar proporciones y densidad con el resto de NPC.
- Revisar escala, contorno, volumen, rostro, sombrero y ropa en comparación directa con Carmen, Bruno, Rosa, Sofía, Mateo y Lucas.
- Crear ciclo de caminata real de cuatro fotogramas.
- Crear idle con movimiento sutil y una pose de habla/gesto.
- Preparar pose de pesca o sentado para las escenas del muelle/bote.
- Mantener orientación izquierda/derecha por espejo si el arte lo permite sin romper asimetrías del vestuario.
- Mantener retrato de diálogo consistente con el diseño final.

**Mínimo de animación propuesto:**
- Idle: 2 fotogramas o movimiento ambiental muy sutil.
- Walk: 4 fotogramas con pies y brazos alternados.
- Talk/gesture: 2–3 fotogramas.
- Fishing/seated: 2 fotogramas opcionales para el muelle.

La animación debe usar el reloj de animación existente y conservar el anclaje de pies. No simular caminata moviendo una imagen estática.

### 5.3 Protagonista y resto del elenco

- El protagonista debe ser la referencia de escala y animación porque ya dispone de cuatro fotogramas.
- No rediseñar a todos los NPC a la vez sin una hoja comparativa.
- Mantener rasgos distintivos de los habitantes; homogeneizar técnica, no convertirlos en copias.
- Los retratos y sprites deben derivar del mismo modelo aprobado.

## 6. Escenario principal

### 6.1 Qué preservar

La guía de continuidad registra como validados el cauce orgánico del Río Churupitono, la cascada y Villa Cuenca. Se preservan como base de diseño mientras no aparezca una razón visual o funcional clara para revisarlos.

También se deben preservar:
- coordenadas de mundo y colisiones existentes;
- IDs de `WORLD_OBSTACLES`, ya que las partidas guardadas los usan;
- IDs de parcelas, estaciones y obstáculos persistentes;
- lógica de extracción, clima, economía y guardado.

**La autorización para rediseñar el escenario permite replantear el aspecto visual y la composición, pero cualquier cambio de geometría, colisión o IDs debe revisarse por separado para no romper partidas.**

### 6.2 Qué mejorar

1. Transiciones de terreno y caminos, que la guía de continuidad mantiene pendientes.
2. Jerarquía entre césped, maleza interactiva, arbustos, árboles, rocas y flores.
3. Bordes, cruces y uniones de caminos para que el trazado se sienta integrado al terreno.
4. Profundidad mediante sombras, capas y oclusión de copas.
5. Coherencia de escala entre edificios, props, NPC y vegetación.
6. Lectura clara de las zonas de río, parcelas, infraestructura y pueblo.
7. Evolución visual gradual del paisaje desde exuberante hasta seco/industrial, según el estado ambiental.

### 6.3 Regla de composición

Cada zona debe tener un foco principal y áreas de descanso visual. No llenar cada espacio libre con flores, hierba o piedras. Los detalles deben reforzar el lugar, no tapar su lectura.

## 7. Cinemática inicial y llegada

La historia conserva sus siete capítulos. Se mejora la puesta en escena, no se reemplaza la motivación del protagonista.

1. **Infancia junto al río:** niño y Robo-Amigo 3000; escena cálida, viva y entrañable.
2. **Ataque del conejo:** gag físico claro, con anticipación, impacto y reacción.
3. **Pérdida del robot en el río:** momento dramático y absurdo; el agua se convierte en el detonante emocional.
4. **Juramento:** composición exagerada de villano, tormenta y gesto teatral.
5. **Diez años después:** noticia televisiva que revela los centros de datos y dispara el plan.
6. **Compra del traje:** gag visual de los $900, el traje ejecutivo y la corbata verde.
7. **Llegada a Villa Cuenca:** autobús rural, protagonista adulto y continuidad directa con la escena de llegada jugable.

### Reglas de producción

- Sustituir el dibujo de personajes mediante rectángulos por sprites diseñados y animados.
- Construir fondos con capas y assets del mismo universo visual que el mapa.
- Mantener por defecto el canvas runtime actual de 320×180; se puede preparar arte fuente a 640×360 y reducirlo con nearest-neighbor, pero cualquier cambio de resolución interna requiere pruebas de legibilidad, escalado y rendimiento en Work.
- Usar parallax, partículas, agua, viento, impactos y cambios de plano con moderación.
- Mantener tipografía, globos y subtítulos legibles.
- Reutilizar los modelos aprobados del protagonista, el niño, el robot y los personajes que reaparezcan.
- El storyboard y una prueba visual deben aprobarse antes de sustituir la cinemática de producción.

## 8. Interfaz y presentación

El HUD modular aprobado combina materiales cálidos de Villa Cuenca, iconografía pixel art y medidores ambientales de metal oscuro. Los paneles tecnológicos mantienen el contraste con el mundo rural:

- Fondo carbón/azul oscuro.
- Cian para información y sistemas.
- Verde para estado saludable y progreso.
- Ámbar/rojo para calor, peligro y alertas.
- IBM Plex Mono para cuerpo, Chakra Petch para títulos y Press Start 2P reservado para acentos o marca.
- Evitar que todos los paneles se conviertan en bloques brillantes: la interfaz debe acompañar, no dominar el escenario.

El HUD y la iconografía están aprobados, incluido el minimapa evolutivo y el noticiero H2O TV. La próxima prioridad son los paneles de construcción y mejoras, previa vista in-game y aprobación. El prólogo experimental se pulirá después de completar el contenido faltante. No introducir pantallas de carga.

## 9. Orden de trabajo

### Fase A — Preproducción visual (se puede avanzar en ChatGPT)
1. Aprobar esta dirección visual.
2. Crear hoja comparativa de personajes.
3. Diseñar Don Paco y sus fotogramas.
4. Preparar storyboard de siete capítulos.
5. Preparar propuesta de composición del escenario principal.
6. Definir muestras de terreno, vegetación, caminos y edificios.

### Fase B — Integración (cuando Work esté disponible)
1. Leer esta biblia y `docs/CONTINUIDAD.md`.
2. Integrar primero el sprite y las animaciones de Don Paco.
3. Probarlo en mapa, paseo guiado, diálogo y bote.
4. Integrar por paquetes el terreno y los props aprobados.
5. Rediseñar la cinemática y la llegada en autobús.
6. Ejecutar lint, build y pruebas visuales en navegador.

### Fase C — QA visual
- No hay sprites estirados, borrosos o con escalas incoherentes.
- Paco camina de verdad y conserva el anclaje de pies.
- Retratos y sprites representan al mismo personaje.
- La cinemática parece pertenecer al mismo juego que el mapa.
- Los caminos y parcelas se leen claramente en distintos estados ambientales.
- El arte no tapa interacción, colisiones ni HUD.
- No se rompen guardados ni sistemas de juego.

## 10. Protocolo de colaboración con Work

- Codex y las herramientas integradas de Work pueden usarse para desarrollar y verificar el juego. Jugar en PC solo requiere el navegador en esta etapa.
- Este documento es la referencia visual común para este chat y Work.
- Work debe leer primero este documento y `docs/CONTINUIDAD.md`.
- Trabajar únicamente en `visual-reboot-conceptual`; no modificar ni fusionar `main` sin autorización.
- No reemplazar assets de producción hasta que el creador apruebe la propuesta visual.
- Mantener intacta la lógica de juego cuando la tarea sea exclusivamente visual.
- Registrar cada cambio, archivos tocados, pruebas realizadas y pendientes.
- No afirmar que una prueba visual o de rendimiento se completó si no se ejecutó realmente.

---

**Estado vigente.** Don Paco está integrado y aprobado provisionalmente; el elenco y la fauna están integrados. El orden y las decisiones actuales están en `DIRECTRICES-VIGENTES.md` y `CONTINUIDAD.md`. Las secciones de diagnóstico y planificación v1 son históricas.
