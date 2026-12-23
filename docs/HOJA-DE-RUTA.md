# H2O.AI · Hoja de ruta de campaña

**20 de diciembre de 2026 · main · base d8bc840.** El creador da por cerrado Villa Cuenca y abre la planificación y el desarrollo del segundo escenario. La numeración de la campaña es independiente de los rangos de personaje y las mejoras. El [historial de Villa Cuenca](HISTORIAL-RUTA-VILLA.md) no es la cola de trabajo actual.

**Base jugable · 21 de diciembre de 2026 · tras 63538ef.** [Piloto independiente](lago/README.md). P0–P3 y parte de P4/P5: flota, balsa, circuito, orilla, marea, [tutorial](lago/GUION.md), válvulas, tres encargos, Gota de presión, Lucas y Solís HD (también en Villa), taller de popa al instalar la primera manivela y [plataforma industrial](lago/ARTE.md) con el primer pontón. Las diez familias ya tienen cinco cuerpos cada una y [diálogos por reforma](lago/GUION.md). En [147 recorridos simulados](lago/ECONOMIA.md) la plataforma aparece en la toma 5 o 6 según la estrategia, no al alcanzar la 7. [882 simulaciones](lago/GOTA.md): mediana activa con Caudal 56,15 min sin recoger frente a 54,28 al recoger tras dos segundos. Control sin compras: 79:37,65. No hay enlace de campaña ni cambios de demo.

**Corte actual · 22/12/2026 · tras 0e8cd26 · P5.** El creador confirmó el movimiento en PC. Seis [escenas de la orilla](lago/GUION.md) en el piloto: Marina, Paco por radio, cruz visible, campana, vías y petición. Independientes de compras y contratos. [Control](CONTINUIDAD.md). Siguiente: validar el ritmo de los encuentros y presentar la lancha de Paco a escala antes de integrarla. Evitar solaparla con la flota. Después, eventos opcionales y respuesta de PR. Nada de esto es requisito para vaciar el lago.

**22/12/2026 · tras 4401fe0 · P4 → P5.** [Cubierta en marcha](lago/ARTE.md): actividad por mecanismo y modelo, oleaje desfasado, mangueras articuladas y saltos de volumen real también con movimiento reducido. [Control](CONTINUIDAD.md) sin recalibrar la economía. Antes de sumar vecinos, comprobar en el PC del creador que al dejar de pulsar se distingue qué sigue trabajando, sin tapar el diálogo ni las cifras. Después: reacciones en la orilla, cruz y vías con y sin flota.

**22/12/2026 · tras 4653d70 · P4.** [Titán de Abundancia](lago/ARTE.md) aprobado e integrado en el piloto. El reactor trae la fábrica; la primera Garganta trae los contrapesos. La Garganta se compró antes del dique en [126/147 recorridos](lago/ECONOMIA.md). Cifras enteras ES/EN, control del circuito, remo, mangueras y parada en seco. [Comprobación y límites](CONTINUIDAD.md). Siguiente: P5, vecinos y paisaje. Primero verificar que el jugador descubre la cruz y las vías aunque no compre maquinaria; reservar el espacio del diálogo para una voz a la vez. Eventos, PR, salida y enlace de campaña siguen pendientes.

## Cinco escenarios, una historia

| Nivel | Pregunta que resuelve el jugador | Alcance |
|---|---|---|
| 1 · Villa Cuenca | ¿Cómo llevo agua a los servidores sin perder la producción? | Cerrado por el creador. Conservar el vuelo, el resumen y las partidas. |
| 2 · Lago Abundancia | ¿Dónde invierto el siguiente litro para vaciar el lago antes? | Foco actual. Clicker con principio y fin. Sin prestigio ni reinicios económicos. |
| 3 · Cordillera Nevada | ¿Cómo convierto el hielo en un flujo continuo hacia los servidores? | Dirección elegida: gestión de fábrica y automatización de cadenas. Solo preparar el enlace narrativo. |
| 4 · Archipiélago Internacional | ¿Cómo reparto una flota entre territorios? | Hipótesis. Nombre, género y reglas por confirmar. |
| 5 · Planeta Tierra | ¿Hasta dónde llega el juramento de aquel niño? | La red devuelve la vida a Súper Robo-Amigo. El modo de juego y la escena exacta siguen abiertos. |

La venganza y el intento de recuperar al amigo son inseparables: toda la IA trabaja para [devolverle la vida](SUPER-ROBO-AMIGO.md). Se han sembrado pistas en el lago. No implementar todavía el desenlace. Cambia el verbo del jugador: cargar, bombear, organizar. Ni Lucas ni Solís olvidan lo ocurrido. No convertir la historia en una misión sincera de conservación del agua.

## Plan de producción del nivel 2

Un hito se cierra con evidencia, no con una fecha. Los números de la lluvia de ideas no son requisitos. Los diseños nuevos se presentan como PNG antes de integrarlos; la aprobación de un plano no cubre el siguiente.

| Hito | Entrega | Condición de salida |
|---|---|---|
| P0 · Continuidad | [Diseño](lago/README.md), [guion](lago/GUION.md), [arte](lago/ARTE.md), [arquitectura y QA](lago/TECNICA.md). | Resolver ambas salidas económicas de N1, motivación del héroe, llegada, primer ingreso y salida sin fondos. |
| P1 · Economía en seco | [Modelo y resultados](lago/ECONOMIA.md) reproducibles fuera del render. | Comparar seis estrategias y casos límite; identificar qué altera la duración. Nada de temporizadores que impidan ganar. |
| P2 · Primera cubierta | Concepto PNG del pesquero, bomba y primera tarea con el trío canónico. | Visto bueno visual explícito. Rehacer la muestra si falla la identidad o la vista cenital. |
| P3 · Primer tramo jugable | Primer litro → primer motor automático → primera mejora de cantidad → primer descenso visible. Acceso de prueba aislado. | Jugable con ratón y teclado, mantener pulsado, sin doble pago, ES/EN, guardar y continuar, 30/60 FPS. Validar el tacto antes de multiplicar contenido. |
| P4 · Escala industrial | Diez familias, lotes, especializaciones, sinergias, críticos, presión y gota. Válvulas, refuerzos, gota, 40 reformas visibles y cuatro cambios de silueta del casco integrados (taller, plataforma, fábrica y Titán). | Cada compra tiene un resultado medible. La automatización supera al clic básico sin volver inútil la acción manual. Ningún generador exige suerte. |
| P5 · Lago vivo | Orillas, campanario, calles, vecinos, Paco, eventos, contratos, PR y secretos. Orilla animada, tres contratos de Turismo y seis encuentros integrados. La lancha física, los eventos opcionales y PR siguen pendientes. | Validar la lectura del descenso ya aprobado; no perder descubrimientos al cruzar varios umbrales. Validar señales y mezcla con Onda 99. |
| P6 · Cierre y campaña | Ruedas, salida, resumen y enlace a la nieve. Aprobar storyboard y secuencias. Conectar N1 solo tras verificar el destino. | Último litro exacto, partida con caja vacía finalizable. Ambas rutas de Villa, partidas antiguas y reanudación tras cortes. Sin botón que lleve a un escenario inexistente. |
| P7 · Validación en PC | Partidas completas con estrategias distintas, accesibilidad, ajustes de duración y revisión de arte. | Aceptación jugable por el creador. La publicación de otra demo requiere orden independiente. |

## Prioridad de decisión

Si el primer minuto no se entiende, corregir la bomba y el objetivo antes de producir otra cubierta. Si el lago parece inmóvil, mejorar la lectura del descenso antes de añadir multiplicadores. Si una estrategia tarda demasiado, revisar el tramo y sus alternativas con registros de juego. Recortar eventos secundarios antes que la continuidad, el guardado o el cierre.

**Fuera de esta fase:** rebalancear N1, sustituir el prólogo, modificar la biblia visual o su catálogo de huellas, tocar la edición clásica, compilar Demo-Windows, implementar N3–N5 o abrir otra plataforma.
