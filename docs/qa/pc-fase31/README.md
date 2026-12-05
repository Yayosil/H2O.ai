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

[Mediciones y resultados disponibles](../../CONTINUIDAD.md#fase-31--estabilización-de-escritorio-en-curso)
