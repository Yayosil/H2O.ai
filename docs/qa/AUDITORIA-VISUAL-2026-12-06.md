# H2O.AI — Auditoría integral y candidato de pulido raster

**Actualización del 19 de diciembre:** para el inventario de accesorios de parcelas, PR y venta consultar [Parcelas, PR y cierre del nivel 1](CIERRE-VILLA-CUENCA-2026-12-19.md). Este documento histórico se refiere al candidato raster de diciembre, no a las nuevas piezas.

Fecha: 2026-12-06. Base: main e842b7dc468a5db4d42a33158627579b88927db2.
Estado: propuesta técnica pendiente de aprobación visual. No fusionada a main ni activa por defecto. Comparación explícita con `?visual=suave` en el candidato; sin parámetro el modo anterior sigue activo. No se cambian PNG, hashes, diseños, historias, geometría, colisiones, economía ni partidas.

## Inventario y método

154 imágenes (21,28 millones de píxeles); 53 atlas de sprites/efectos, 595 celdas no vacías. 17 imágenes opacas, 70 con alfa binaria, 67 con alfa parcial. Inspección de dimensiones, márgenes, muestras de transparencia, densidades relativas, uniones y composición real del código. Estas cantidades describen los recursos de la copia revisada, no cuántos están simultáneamente visibles.
Se ha ejecutado el motor real con Canvas por software (Skia), pre-carga de imágenes originales, estado reproducible y posiciones idénticas; tres zonas (Villa Cuenca, ribera-industria, sequía-industria), dos perfiles, salida 1920×1080. La reducción de CSS del perfil anterior se aproxima con nearest; no es una captura de Chromium. Comparaciones UI/cinemática estáticas separadas. No se ha medido FPS ni ejecutado navegador: falta binario en el entorno.

## Hallazgos y solución

| Prioridad | Evidencia | Candidato / pendiente |
|---|---|---|
| P0 doble remuestreo | App: vista 569×320, render 2276×1280, CSS final 1920×1080 con nearest. Prueba del creador: 2288×1280→1910×1069. | Auto nativo a píxel físico y DPR (1920×1080 a 1080p); preset manual conserva altura elegida, modo estricto y comparación anterior intactos. Un solo muestreo de arte en el tamaño final cuando coincide con pantalla. |
| P0 contornos y detalle | ConceptArt fuerza nearest aun para escalas fraccionarias y reducción (insectos, vegetación, trabajadores, fauna, edificios y río). | Muestreo por escala física real: nearest para ampliaciones enteras, bajo para fracciones, medio cuando reduce por debajo de 75%. Sin filtro CSS de desenfoque ni modificación de fuente. Buffers intermedios permanecen intactos. |
| P1 movimiento | Atlases dinámicos redondean a unidad de mundo aunque cámara se ancla a backing pixel. | Coordenadas físicas de dibujo para héroe, fauna, Paco y transportistas; hit-test usa la cámara visual. No modificar posiciones de simulación. |
| P1 atlas | Paco: celdas de pesca tocan bordes; expresiones sin gutter; juramento: cuatro celdas al borde; explosión: 12 celdas completas. | Caché lazily aislada de Paco y expresiones; cinemática conserva nearest al extraer celdas, filtra únicamente composición final. No inventar margen ni editar poses originales. |
| P1 terreno | Patrón de parcela 1 texel/unidad; suelo horneado y río 2, personajes ~2,4–3,3, fauna ~4–13. | Muestreo final coherente, patrón con filtrado bajo. Mantener texturas y espejos de bordes existentes. Río deep/shallow/mud coincide en bordes RGB; no rehacer. |
| P1 círculos | Aros de interacción dibujados mediante cuadrículas de fillRect 1-unidad; dientes gruesos aun con filtro. | Dibujar el mismo centro, radios, colores y relación interior 0,72 por elipses antialias de Canvas; estricto conserva cuadrícula. No cambia detección. |
| P1 cinemática | Panel lógico 320×180×3 = 960×540; panel PC ~1582×890, separación irregular de píxeles por segunda ampliación. | Candidato detalle ×6 = 1920×1080 y reducción final navegador; sin cambios de escenas, guion/tiempo, poses, cámara, audio, rutas o recortes. Comparación estática de capítulo 7, no validación de las siete escenas en vivo. |
| P1 interfaz | Fichas de atlas 100×80: transportista 96×72 se comprime 6,25% en X, herramientas 180×150 ya tienen excepción CSS de 96×80 en Utilidades (sin deformación allí). | Contener a 100×75 y mantener 96×80, respectivamente, dentro de bandeja intacta; filtrado final normal solo del arte de las fichas. |
| P2 densidad original | Árboles, Paco, servidores y fauna pequeña poseen detalle interno más fino que el suelo y primitivas. Un perfil filtrado reduce serrucho pero pierde microcontraste frente a nearest. | Revisar comparación a 1:1, no en miniaturas. No homogeneizar indiscriminadamente cada familia ni igualar estaturas naturales. |
| P2 arte legacy | Hijos de la fuente, familia de Mateo, sombrillas y algunas primitivas ambientales todavía usan rectángulos 1 unidad y siluetas de 8–10 u. Retrato del operador (pixelPortraits.ts) usa representación procedural antigua, corbata cian en lugar del modelo rojo. Lucas retrato 32×32, Solís 48×48, Paco 64×64. | Requieren propuesta PNG nueva de personajes y retratos siguiendo canon; el filtrado no crea detalle original. No cambiar diseños sin aprobación. |
| P2 UI | Iconos 12×12 mostrados en 26px; TV 18×14 con borde dentro de 54×42. Minimapa 92×54 corresponde al mundo 920×540, conserva escala. | Mantener HUD aprobado; estudiar 24px dentro del área de 26 y content-box TV. Validar minimapa, texto y contraste en navegador a DPR 1/1,25. |
| P2 proporción ambiental | Herrería sana visual 52×56, seca 52×48; puede deberse al humo. Servidores 216×169/171/175 llevados a 60×50 por decisión explícita de ocupar parcela. | No alterar antes de revisar cuerpo/huella por estado; conservar huella servidor aprobada. |

## Política y comprobación

No se recomienda un blur global ni rehacer 154 recursos. Separa presentación raster de diseño: conserva el estilo, colores, silueta y alfa. Un filtro reduce dientes del muestreo, no crea información inexistente ni extingue todo escalón intencional del pixel art.
1920×1080 nativo: 2 073 600 píxeles contra 2 913 280 anteriores (−28,8% de píxeles de lienzo, no FPS). Cinemática con mayor resolución tiene más carga, por verificar en PC. No se presupone mejora en rendimiento.
86 pruebas juego (incluye seis nuevas pruebas de viewport, perfil, flags, ancla y reproducción configuración anterior), 3 de guardado escritorio, tsc y build correctos; aviso previo de chunk >500 kB. Las huellas y dimensiones de arte protegido siguen pasando. No se han tocado assets.
Pendiente: aprobación de PNG, revisión visual en PC (movimiento, sequía, fauna, pueblo, servidores, lluvia, minimapa y cinemática), y tras aprobación integración a main. Mantener modo nítido como alternativa. Después, propuesta de sprite para familia e hijos de la fuente, retratos homogéneos y restos visuales legacy si el creador lo autoriza.
