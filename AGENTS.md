# H2O.AI
Trabajar desde visual-reboot-conceptual. Leer docs/CONTINUIDAD.md y docs/HOJA-DE-RUTA.md antes de modificar el juego. La entrada actual es index.html → src/main.tsx → App.tsx. El HTML independiente conserva la edición clásica.

Conservar los diálogos de Don Paco, el préstamo del machete al finalizar el paseo, las dos matas de S1 y su construcción gratuita. Mantener IDs de parcelas y obstáculos para cargar partidas anteriores.

App coordina interacción, simulación y persistencia. types.ts contiene reglas, costes y geometría. PixelSceneRenderer compone las capas Canvas y ConceptArt carga los PNG. Mantener el anclaje de los pies y las huellas físicas independientes del tamaño del sprite. Usar los recursos de Villa Cuenca y el atlas industrial como referencias de escala, perspectiva y luz.

Verificar con npm ci, npm test, npm run lint y npm run build. Probar una partida nueva y otra guardada al tocar progresión. Registrar lo comprobado y los límites de la prueba en docs/CONTINUIDAD.md.
