# H2O.AI — Contrato de coherencia visual

**22 de diciembre de 2026 · tras 9ceea80.** Aprobado el [módulo de refrigeración de La Bañera](lago/ARTE.md) tras el detalle antes/después, el plano completo y el montaje. Sobre el motor y el pontón: reloj entre los tubos, aspas con centro fijo y base rígida. Solo con fábrica, los litros del dron salen sobre las hélices. El sprite es exclusivo del lago; sin cambios al catálogo de Villa.

**21 de diciembre de 2026 · tras 63538ef.** [Reformas de los diez puestos](lago/ARTE.md) aceptadas tras la comparativa y la maqueta de cubierta. Jade, rescate, naval y perla son modelos independientes. El color no sustituye al cambio de cuerpo. Mantener los trabajadores locales, el apoyo de la rodilla, la pala, los ejes y las dos bocas del circuito. Usar al jefe con camisa tropical en la guía del lago. No hay nueva apariencia aprobada para Robo-Amigo. Sin cambios de huellas en el catálogo de Villa.

**21 de diciembre de 2026 · tras 2570008.** [Plataforma de La Bañera](lago/ARTE.md) aprobada con el primer pontón. La pasarela reemplaza las bases traseras sin mover las máquinas; los brazos conectan los flotadores al casco. Mantener visibles la boca de aspiración, los tubos y los números por puesto. No convertir los flotadores en botones. Hoja exclusiva del lago, sin cambios al catálogo compartido.

**21 diciembre de 2026 · tras 20be19f.** Aprobadas las seis poses de Lucas y Solís para ambos mapas. Usar el [atlas compartido](../public/art/reboot/npc-lucas-solis-hd.png) y las [anclas por pose](../src/game/render/crewAtlas.ts). El catálogo suma una referencia, sin sustituir ninguna huella anterior. Los originales pequeños de Villa son respaldo, no una segunda apariencia de sequía. Banco de popa y grúa aprobados por separado: [integración, límites y prueba](lago/ARTE.md). No confundir con la futura plataforma industrial.

**21 diciembre · tras e1d1bf0.** [Válvula de purga y tripulación](lago/ARTE.md). Gota aprobada. Respetar los pies dentro de la cubierta, sombras proporcionales y caras orientadas al operador, incluso con el barco inclinado. Los tres gestos de cada actor utilizan las hojas ya aprobadas, con muestreo local. La nueva plancha HD se mostró por separado; aprobación posterior en el corte de 20be19f.

**21 diciembre · tras 44938bf.** Luz verde a la propuesta de válvulas y Turismo. [Orilla y marea](lago/ARTE.md): distinguir espuma actual y marca de llegada. Transparencia sobre el lecho, contactos irregulares y vaivén del barco sin mover terreno, HUD ni extremo de tierra. Sin cambios a referencias protegidas. La muestra aprobada y la verificación en desarrollo son pasos distintos.

**20 diciembre · revisión tras 363e7c9.** Aprobada la segunda propuesta de orilla, no la primera plana. [Lecho y agua de La Bañera](lago/ARTE.md): cota blanca de llegada, pared, regla, pilotes, descenso del pesquero y antigua población por debajo. Integradas la balsa, conexiones, ficha y refuerzos. La pescadora recoge fuera de borda y vierte en el embudo. El terreno queda fijo y el casco y sus zonas de clic comparten descenso. Se conserva la biblia y el catálogo de huellas de Villa. Revisión en PC pendiente.

**20 diciembre · composición A, módulos y tripulación aprobados por el creador.** [La Bañera](lago/ARTE.md) en el piloto de desarrollo: cubierta, bomba, trío y primera nota. Comprobación técnica separada del visto bueno de la muestra. La versión tropical del jefe, la pescadora y el remero viven solo en el lago. No reemplazar originales. Las ampliaciones del casco y el paisaje siguen pendientes.

**20 diciembre de 2026 · Lago Abundancia (base d8bc840).** La biblia no cambia. Para el pesquero ver [plan artístico de Lago Abundancia](lago/ARTE.md). Usar referencias de producción, no el diseño de otro juego. Aprobación de cada conjunto nuevo, revisión técnica y prueba jugable se anotan por separado. La última muestra de Villa no aprueba automáticamente el segundo escenario.

**19 diciembre · [Parcelas, PR y cierre del nivel 1](qa/CIERRE-VILLA-CUENCA-2026-12-19.md) (base 0cf3f29).** Propuesta PNG aprobada para desarrollo; comprobación técnica separada en Chromium. Un único atlas RGBA plot-modules.png sustituye la utilería antigua de las mejoras y PR, con regiones aisladas. Mantener la perspectiva y los pies de los trabajadores; el mapa y la ficha comparten la carcasa y las piezas. No cubrir la puerta ni el contador del techo. El dorado pulsante se reserva a máquinas produciendo con subsidio; «!» no sustituye las alertas de calor. La venta sella los lotes reales y presenta el helicóptero aprobado antes del vuelo. Sin cambios a los PNG protegidos o al manifiesto de referencia. Pendiente juzgar movimiento y contraste en PC.

**14 diciembre · Expresiones y lluvia (base cacf1ae). Demo Windows sin cambios.** El creador valoró como «excelente» la muestra de expresiones. Integrados dos atlas independientes de 4 × 4 celdas de 128 px; recorte interior de 124 px compartido entre Canvas y Phone. Comprobada en Chromium la secuencia de Lucas preocupado → protagonista alegre → Lucas sorprendido. Se conservan el atlas de Paco, las poses originales del pueblo y los anclajes. Bajo la lluvia se alternan las poses aprobadas sin usar npc-drought.

**14 diciembre · Animaciones del operador en main (base 426fafb). Demo Windows sin cambios.** Aprobación explícita de la propuesta PNG de marcha, cubeta, doble cubeta y carretilla. [Control posterior del render](qa/operador-marcha.png). No cambiar los atlas protegidos para reproducir los fotogramas intermedios: los compone el juego a partir de las celdas de 180 × 150. La rueda no debe alternar de lado al avanzar de espalda.
Contrato iniciado el 2026-12-05. Rama vigente: main. Consultar [TRASPASO-IA.md](TRASPASO-IA.md) para el estado actual; las entradas fechadas siguientes son historial.

## Fuentes de verdad
1. Última decisión explícita del creador y este contrato.
2. Sprites de producción aprobados en `public/art/reboot/`, identificados en `ASSET_BASELINE.json`. Son referencia visual obligatoria, no una descripción para reinterpretar.
3. Biblia visual, CONTINUIDAD y HOJA-DE-RUTA. Los diagnósticos antiguos describen su fecha, no el estado actual.
4. Propuestas pendientes nunca sustituyen arte aprobado.

## Modelo bloqueado del protagonista
Referencia primaria: `public/art/reboot/hero-motion.png` (frente, lateral y espalda; 720×450).
Chaqueta y pantalón azul marino, mangas de chaqueta completas; camisa blanca visible en cuello y puños, corbata roja, zapatos marrones, pelo castaño puntiagudo, gafas azules con borde dorado sobre la cabeza; mochila marrón y correas según orientación. Cabeza grande, cuerpo compacto, contorno oscuro. No convertir la chaqueta en chaleco ni inventar ropa, rostro, peinado o accesorios. No confundir poses alternativas o recursos legacy con el canon.
Atlas de acción: hero-tools-{front,side,back}, hero-water-{front,side,back}, hero-advanced. Celdas 180×150, pies (90,117), escala 1:3, altura normal ~29 unidades del mundo. El retrato deriva del sprite frontal.

## Otros modelos
- Don Paco: `paco-poses.png`, `paco-expresiones.png`; sombrero de paja, barba canosa, camisa azul y chaleco oliva. Mantener las escenas de pesca y paseo.
- Habitantes: `npc-*-poses.png`; conservar identidad por ID, retratos y vestimenta.
- Manifestantes: `protester-0..3.png`, `protester-front.png`, `protester-back.png`, `protester-rocks.png`; cuatro variantes, 88 poses, pies (60,117) en celdas 120×120. Rocas solo si opinión ≤ -90 y ataque activo.
- Trabajadores: `hauler-lv1..6.png`, `cooling-lv1-2.png`, `cooling-lv3-4.png`, `cooling-lv5-6.png`. Conservar identidad y progresión aprobadas por nivel.
- Escenario: familias villa-*, landscape-*, terrain-production, river/waterfall; mantener proporción del mundo, luz, perspectiva y estética retro-premium. No autoriza reemplazos.

## Protocolo obligatorio de nuevas imágenes
1. Abrir el PNG de producción relevante y, si existe, recuperar su hoja maestra aprobada. Enviar referencia visual real a la generación; nunca solo un prompt textual. Si falta, recuperar el repo o referencia antes de diseñar.
2. Especificar rasgos invariantes, estado, vistas, escala, anclajes y animación. Pedir únicamente el cambio requerido.
3. Comparar contra el canon: silueta, rostro, cabello, gafas, vestuario, paleta, proporciones, perspectiva, densidad de píxel y pies. Revisar poses a escala real del juego (no solo ampliadas). Si difiere, corregir antes de enseñar la propuesta.
4. Mostrar cualquier nuevo diseño o cambio visual (incluido HUD y menú) como propuesta PNG representativa de su apariencia en el juego antes de incorporar; solicitar aprobación explícita. No integrar propuestas rechazadas o no aprobadas; no volver a pedir aprobación de recursos ya aprobados. Separar la propuesta de la comprobación en ejecución, que no es requisito para mostrar el PNG.
5. Separar arte de propuesta y PNG listo para el motor; recortar transparencia, anclajes, celdas, estados, fallback. Revisar en composición con el juego cuando sea posible.
6. Añadir pruebas de selección, escala, estados y carga; si un recurso protegido cambia con permiso, actualizar su hash de manera deliberada y registrar motivo y decisión.
7. Actualizar CONTINUIDAD y HOJA-DE-RUTA. Trabajar en la línea principal main autorizada, conservando historial y ramas de referencia. No alterar economía, guardados, IDs, Don Paco ni crear instaladores sin petición.

## Decisiones recientes y puerta de entrada siguiente
- Manifestantes terminados en 9449a70.
- Fauna: propuestas terrestres, ribereñas e insectos integradas en cuatro atlas junto a la caricia corregida. Conservar las especies existentes y sus umbrales ambientales.
- Rechazo explícito: caricia del héroe con chaleco y mangas blancas enrolladas. **No usar esa hoja.**
- Corrección presentada: 16 poses con chaqueta azul marino y mochila; caricia baja (conejo) y a media altura (ciervo), lateral y espalda. La interacción se activa por clic en animal terrestre tranquilo que no huya, sin ventajas económicas. Frase textual: «Te liberaré de esta pesadilla de agua».
- La corrección visual se integra con 16 poses; comienza y termina con el canon original. No se ha comprobado el ciclo en vivo.
- No afirmar validación visual en vivo si el navegador no está disponible. No repetir benchmark de rendimiento aceptado ni generar distribución durante desarrollo.

## Control automatizado
`npm test` incluye comparación de huellas SHA-256 y dimensiones de los atlas protegidos. Esta comprobación detecta reemplazos accidentales; no valida por sí sola la calidad de nueva ilustración. El catálogo se actualiza únicamente al aprobar e integrar un nuevo canon.

- Fauna de sequía: wildlife-drought.png, 16 celdas aprobadas; conservar colores y proporciones del atlas vivo. Cuerpos y restos sin sangre; progresión individual y transitoria.

- Habitantes en sequía: 28 poses aprobadas por el creador el 5/12/2026, atlas npc-drought.png (4 columnas, 7 filas, celdas de 120×96). Orden Bruno, Carmen, Solís, Lucas, Mateo, Rosa, Sofía. Preocupación, calor, absurdo del oficio, indignación. Mantener los siete atlas sanos y Don Paco intactos.

- Prólogo: storyboard de siete capítulos aprobado el 5/12/2026 con corrección del padre (cárdigan verde, sienes grises y bigote; sin goggles ni traje). Piloto de capítulo 1 con ocho poses y fondo separado, capítulo 4 con imagen corregida; activo con `?intro=piloto`. No sustituir el render general hasta comprobar composición y globos del piloto.

- Incidente del prólogo: atlas experimental `public/art/intro/incident-actors.png` (400×300, 12 celdas de 100×100, tres filas niño, conejo, robot). Basado en storyboard aprobado y atlas de infancia; conservar diseño y escala. Capítulos 2–3 disponibles solo en piloto.


## 6 de diciembre · Prioridad vigente: coherencia visual integral
La hoja de ruta activa de HOJA-DE-RUTA.md prevalece sobre prioridades históricas. Main conserva el juego estable y la cinemática cerrada por el creador; no reabrir su contenido. El candidato raster `preview/pulido-visual-2026-12-06` está desarrollado pero aún no aprobado visualmente ni integrado; `?visual=suave` es opt-in en esa rama. Prohibido aplicar desenfoque global, reescalar indiscriminadamente PNG o igualar estaturas naturales. Conservar arte protegido, proporciones, anclajes, huellas, identidad y contraste. Mostrar PNG a tamaño real antes de integrar; diferenciar simulación estática, prueba en navegador y revisión en PC. Priorizar muestreo final, luego arte legacy de familia/niños/sombrillas y retrato canónico del operador, después retratos y detalles ambientales/UI. No imponer pruebas manuales de rendimiento adicionales. Delegar tareas complejas cuando sea posible, sin perder documentación ni decisiones aprobadas.


## 6 de diciembre · Aprobación del suavizado
El creador aprueba el último suavizado. Se integra el candidato raster en main y se activa por defecto; `?visual=nitido` restaura el perfil anterior, y el modo pixel_crisp mantiene su tratamiento estricto del mundo. No se modifican PNG ni jugabilidad. 87 pruebas de juego, TypeScript y build correctos; revisión en PC pendiente, sin repetir benchmark. Siguiente: propuestas PNG de familia de Mateo, niños de la fuente, sombrillas y retrato canónico del operador; no incorporar arte sin aprobación.


## 6 de diciembre · Vida rural y retrato del operador
El creador aprueba la propuesta de familia, niños de la fuente, sombrillas y operador. Se incorporan atlas rural-family (24 poses, seis identidades) y rural-rain (12 poses, tres miembros; rojo/ámbar/cian), celdas 120×120, pies y escala coherentes, fallback anterior. Familia: reposo y tres poses de caminar; fuente: tres poses de carrera y una de agotamiento, velocidad según estado existente; no cambian recorridos ni umbrales. Retrato de operador usa la celda frontal canónica de hero-motion, conserva aura, indicadores y equipo de transporte; arte aprobado del protagonista intacto. 87 pruebas de juego, 3 de guardado, TypeScript y build correctos en copia de trabajo; revisión visual jugable pendiente. Próximo: retratos Lucas/Solís, accesorios, partículas e interfaz.


- Retratos de diálogo: propuesta de siete NPC aprobada el 6/12/2026; recursos dialogue-*.png de 128×128 protegidos. Mantener identidad y marco existente; Don Paco y protagonista conservan sus retratos canónicos.


## Recursos recientes protegidos
Extracción (manual, atlas de palanca, automática, turbina), once iconos HUD, seis pantallas H2O TV, tres árboles ornamentales y herrería/yunque: producción aprobada e integrada, con huellas y dimensiones incorporadas al catálogo. Mantener anclajes, identidad, selección por estado y fallbacks. No confundir aprobación artística con validación audiovisual en PC.
