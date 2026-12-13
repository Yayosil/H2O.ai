# H2O.AI — Localización ES/EN

**Onda 99.** Las claves `onda.*` cubren la oferta, el volumen, la activación y las etiquetas accesibles de los controles. Conservar el nombre de las canciones en ambos idiomas.

El juego tendrá dos idiomas en una única compilación. Español canónico y predeterminado; inglés preliminar. La elección se conserva junto con las opciones locales y no altera las partidas. El menú principal, confirmación de nueva partida y los nuevos controles de idioma/FPS ya utilizan el catálogo. El resto sigue en español hasta que se migre. No anunciar una edición inglesa completa todavía.

## Flujo de traducción

- `src/game/locales/es.ts`: claves estables por ámbito (menu, options, entry, dialogue, etc.) y texto fuente aprobado.
- `src/game/locales/en.ts`: la misma clave y sus traducciones; puede faltar una clave, en cuyo caso se ve el original.
- `src/game/i18n.ts`: `translate(language, key, values)`, `translator(language)`, `formatLocalizedNumber`, `plural`. Funciona en React y en Canvas sin dependencia del DOM.
- `npm.cmd run i18n:inventory` produce candidatos con archivo, línea y contenido. Es heurístico: revisarlo para descartar código, incluir textos ASCII y multilínea y detectar textos pintados en PNG. Puede redirigirse a TSV.
- No usar el texto español como identificador de una mecánica. Mantener IDs de parcelas, capítulos, NPC, misiones, herramientas, nombres de recursos, contratos de persistencia y lógica independientes del idioma.
- Guardar las frases completas con parámetros `{count}`, `{name}` o similares. No concatenar fragmentos traducidos para componer una oración. El test comprueba que coinciden los parámetros. Usar Intl para cifras y pluralización. Preservar la sátira, la personalidad y la información del original.
- En React, llamar al traductor con settings.language y actualizar mediante props. En Canvas, extender las opciones de render con language y resolver el texto antes de medirlo y dibujarlo; ajustar espacio y salto de líneas sin cambiar la huella física.
- En cinemática, traducir el guion aprobado por ID y recalcular la duración de escritura a partir de cada texto; mantener escenas, interpretación, anclajes y cues. Comprobar letras acentuadas, parámetros, diálogos largos, salto y botón Siguiente.

## Migración pendiente por bloque

| Bloque | Ubicación |
|---|---|
| Opciones restantes, HUD, avisos, diálogos, equipo y menús de pausa | App.tsx y components/UpgradeHubModal.tsx |
| Tutorial, niveles, descubrimientos y tareas | game/entry.ts, components/Entry.tsx y CrayonTodoList.tsx |
| NPC, comercio, descripciones de mejoras y zonas | game/types.ts, demás fuentes de datos y App.tsx |
| Carteles, bocadillos, popups, minimapa | game/pixelRenderer.ts y módulos de render |
| Noticias y sátira | game/newsBulletins.ts y components/NewsBulletinBar.tsx |
| Cinemática y llegada | components/IntroComicModal.tsx, TownEntranceScene.tsx, CinematicFrame.tsx |
| Textos dentro de imágenes, etiquetas de accesibilidad y HTML independiente clásico | public, componentes, index.html y edición clásica |

Cierre futuro: catálogo completo, cero textos pendientes en la ruta nueva y las partidas clásicas, revisión lingüística en contexto, formatos correctos, ausencia de desbordamientos y pruebas de juego y guardado para ambos idiomas.
