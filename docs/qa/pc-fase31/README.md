# Escenas de estabilización para PC

Capturas del Canvas en juego a 1920 × 1080. Para las imágenes de la cascada y la plaza se posicionó al operador y se fijó el encuadre en el servidor de desarrollo.

- [Cascada, muelle y Don Paco con el río al 100 %](cascada-y-paco.webp)
- [Villa Cuenca, diez instalaciones, lluvia y protestas](villa-lluvia.webp)
- [Ribera y parcelas con el río al 0 %](crisis-seca.webp)

## Repetir la prueba de escritorio

1. Compilar cada commit con `npm run build` y servir su carpeta `dist` por HTTP. Usar un perfil de navegador dedicado a QA, a 1920 × 1080 y con la configuración de escala automática.
2. En ese perfil de prueba, cargar una de las partidas de [casos-1080p.json](casos-1080p.json) en la clave `h2o_ai_datacenter_save_v2` de almacenamiento local. Recargar y elegir **Continuar**. Usar `cascada` para comenzar arriba, `initial` para el tramo sano desde el punto de Continuar, `stress` para lluvia y protestas, y `crisisSeca` para el cauce seco.
3. En estrés, dejar que aparezcan los manifestantes. Registrar una pasada fija en la ribera y otra desplazándose por la avenida hacia Villa Cuenca. El caudal sube con lluvia y las protestas evolucionan durante la medición. Repetir la misma secuencia desde un guardado recién cargado para cada build.
4. Medir al menos 60 segundos por pasada en Windows. Registrar GPU, controlador, navegador, tamaño interno del Canvas, FPS, percentil 95 del intervalo y memoria del proceso. En el perfil del navegador revisar rasterización, composición y tareas de hilo principal. Comprobar el recorrido con teclado, las interacciones con ratón y la reapertura del guardado.

## Medidor de fotogramas para Windows

El archivo [benchmark.js](benchmark.js) es un medidor independiente para la consola de Chrome/Edge. No cambia el estado del juego, no escribe en el guardado y no necesita dependencias. Mide los intervalos reales de `requestAnimationFrame`, calcula FPS medio, P50/P95/P99, pausas largas y FPS por segundo. También registra viewport, DPR, dimensiones internas del Canvas y heap JS cuando Chromium lo expone.

1. Ejecutar el build de producción y abrirlo en el navegador. Para servirlo localmente: `npm run build` y después `npm run preview -- --host 127.0.0.1`; abrir `http://127.0.0.1:4173`.
2. Configurar Windows a 1920 × 1080, abrir el juego a pantalla completa y confirmar que el viewport reportado sea 1920 × 1080. Mantener el perfil de QA sin extensiones y cerrar aplicaciones pesadas. En portátiles, conectar la alimentación y usar el perfil de energía de máximo rendimiento.
3. Abrir DevTools en una ventana separada (no acoplada), para que no reduzca el viewport del juego. En la consola, pegar el contenido de `benchmark.js` una sola vez. Si Chrome muestra la advertencia de pegado, habilitar el pegado desde la propia consola.
4. Con la partida ya cargada y la escena estable, ejecutar `__h2oBench.start("villa-lluvia", 60)`. Usar etiquetas distintas para cada pasada: `cascada`, `initial`, `villa-lluvia`, `ribera-estres` y `crisis-seca`. No cambiar de pestaña durante los 60 segundos; si se oculta, la medición termina con `reason: "document-hidden"` y debe repetirse.
5. Al terminar, copiar el JSON completo con `copy(JSON.stringify(__h2oBench.result, null, 2))`. Guardar un resultado independiente por escena y build. No comparar una pasada de desarrollo con otra de producción.

El medidor registra los intervalos RAF del navegador, no el tiempo exclusivo de GPU. El heap JS no equivale a la memoria total del proceso ni incluye superficies o memoria de GPU. Para completar el registro, anotar manualmente la GPU y el controlador desde `chrome://gpu`, y la memoria del proceso desde el Administrador de tareas. En DevTools Performance/Rendering revisar composición, rasterización y tareas largas del hilo principal. Mantener la misma configuración de pantalla, navegador y controlador entre comparaciones.

[Mediciones y resultados disponibles](../../CONTINUIDAD.md#fase-31--estabilización-de-escritorio-en-curso)
