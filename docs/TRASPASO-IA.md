# H2O.AI — Traspaso obligatorio de dirección y desarrollo

**Corte del 22 de diciembre de 2026 · tras 0e8cd26 · P5.** El creador da por bueno el movimiento en su PC. Ahora [lago.html](../lago.html) incluye las voces de la orilla: leer [guion](lago/GUION.md), [señales y guardado](lago/TECNICA.md) y [control](CONTINUIDAD.md). Solo desarrollo en main, sin tocar demo. No añadir otra cola de llamadas. La revisión 5 del guion mantiene la ranura v1. La pescadora del muelle es Marina y no hace falta contratarla para oírla. Paco interviene por radio, no hay una lancha física aprobada. Próximo: revisar ritmo y espacio de la lancha en Paso de las islas y preparar su muestra antes de producir arte. No convertir el recuerdo de la escuela en otro trabajo de IA.

**20 diciembre de 2026 · Lago Abundancia (base d8bc840).** El creador está satisfecho con Villa Cuenca. La prioridad ya no es recalibrar ese nivel: continuar el segundo escenario por la [nueva ruta](HOJA-DE-RUTA.md) y el [diseño del lago](lago/README.md). Cinco escenarios, clicker finito sin prestigio en el segundo y gestión industrial en la nieve en el tercero. Leer la especificación de transición y comprobar el estado real de cada hito. Mantener main como línea de trabajo. No alterar el vuelo ni conceder acceso desde una partida sin terminar. No sustituir Demo-Windows. Las notas anteriores sobre «Sin nivel 2» caducan; no las use como orden de trabajo.

**Corte del 22 de diciembre de 2026 · tras 4401fe0:** [movimiento y señal de producción](lago/TECNICA.md). La grabación del creador motivó revisar el caso de movimiento reducido: no congelar maquinaria, agua ni saltos. Compartir la pose con las conexiones, no con los botones. Ver [control y pendientes](CONTINUIDAD.md); confirmar la sensación en PC antes de añadir vecinos. La demo de Windows sigue cerrada.

**Base jugable · 22 de diciembre de 2026 · tras 4653d70:** [lago.html](../lago.html), solo desarrollo. Leer [instrucciones](lago/README.md), [estado técnico](lago/TECNICA.md), [arte](lago/ARTE.md), [guía](lago/GUION.md) y [balance](lago/ECONOMIA.md). Conservar composición A, flota tropical, balsa, tubos, ficha y pared alta aprobados; no restaurar la orilla plana. Un alta por familia en el Taller; lotes solo desde el puesto. Un pago por litro, el número de la cubeta se ve al verter. El ordenador no absorbe todo el caudal: central del muelle → centros en tierra → otro valle. La bajada visual usa las diez tomas, no el porcentaje global. El tutorial no bloquea. Conservar el vaivén con blancos estables y la orilla con espuma irregular. Válvulas y Turismo aprobados e integrados; la prima es caja, no agua. Mantener los campos opcionales read, valves, signatures y drop y la compatibilidad de h2o_ai_lake_pilot_v1, no convertirlo en partida de campaña. Tope de **80 minutos activos** tras el primer impulso: 95.553 pasos sin compras. Gota aprobada e integrada. [Simulaciones](lago/GOTA.md). **Aprobadas e integradas** las poses de Lucas y Solís en ambos mapas, sin rediseñar los retratos. La flecha de obra ya no apunta al rostro. El banco de popa, también aprobado, aparece con la primera manivela. Es un acceso al Taller, nunca un generador. La grúa sigue las compras, no el tiempo de partida. La plataforma industrial está aprobada e integrada: solo se despliega al instalar el primer pontón. No depende de una toma ni de un temporizador. Al cargar, reconstruirla montada según el recuento de pontones. Las cuatro [reformas de cada uno de los diez puestos](lago/ARTE.md) y sus intercambios ES/EN están en el piloto. Al comprar por lotes anunciar solo el modelo alcanzado. El contador del puesto selecciona el mismo cuerpo en el mapa y en la ficha; no mover blancos ni duplicar pagos. La IA de toda la campaña sirve para revivir a [Súper Robo-Amigo](SUPER-ROBO-AMIGO.md). No borrar la venganza inicial ni revelar el desenlace en la tienda. Las pistas del mando se activan por toma, sin máquinas obligatorias. Fábrica flotante aprobada e integrada. Ver [prueba y guardado](lago/TECNICA.md): la compra del primer reactor despliega la planta de frío; la primera Garganta infinita instala el Titán aprobado. El guion pasa a revisión 4 sin cambiar la partida v1. Lucas repasa primero el Titán y luego la fábrica cuando existen. Conservar el circuito animado, el vertido de la balsa y las [cifras enteras](lago/TECNICA.md) sin redondear la simulación. Las vías se comentan en Estación (toma 8). Siguiente: P5, coordinar las reacciones de los vecinos con los descubrimientos de la orilla y con las pistas del mando. Presentar una muestra antes de cualquier arte nuevo. No reabrir Villa ni tocar Demo-Windows.

## Antecedentes de Villa Cuenca · no sustituyen el alcance del 20 de diciembre

**19 diciembre · [Parcelas, PR y cierre del nivel 1](qa/CIERRE-VILLA-CUENCA-2026-12-19.md) (base 0cf3f29).** Última instrucción: solo desarrollo, NO tocar Demo-Windows. Leer primero el informe enlazado. Las entradas previas son históricas. Mantener la prioridad del cero antes de la lluvia y la cola de llamadas única. El guardado del piloto conserva course.dry y añade closing, sale, lastRain, opinionCall, powerCall, totalSeconds y partialClock. No resucitar report, ingreso por estaciones, visita al 0 % ni compra por la tienda. Revisar closeout.ts, storyCalls.ts, phone.ts, entry.ts, render/plotModules.ts, Closeout.tsx, Finale.tsx y pruebas de cierre antes de modificar la interacción. Siguiente: validar la transición en la partida real del creador y comprobar legibilidad con lluvia antes de ajustar balance.

**19 diciembre · Cierre solicitado (base 4d43d2a).** El nuevo corte jugable está en Demo-Windows. El cambio excepcional solicitado por el creador reemplaza la antigua demo 75952a6 sin cambiar el lanzador, el origen local ni la ubicación de las partidas. Consultar desktop/README.md para regenerar los datos en una futura entrega autorizada. cinematicRaster.ts procesa cada celda de forma independiente; no hornear el efecto en los PNG ni cambiar el ancla de llegada. Ver pruebas y límites en CONTINUIDAD.md.

**19 diciembre · Paseo, baile y HUD (base 449beb0).** src/game/pacoTour.ts conserva las ocho frases, pasos ×1,2 en crucero, pausas automáticas y fin en S1; App conserva el préstamo y el guardado. Mantener el muelle, la pescadería, la plaza y los carriles sin atravesar al otro personaje. Consultar tests/paco-motion.test.ts. El reloj de reposo y los saltos están en stageMotion.ts; la danza se comparte con las celebraciones y usa los atlas existentes. HUD_SCALE en hudLayout.ts gobierna Canvas y DOM. Probar en Windows con y sin carga; no sustituir Demo-Windows.

**19 diciembre · Incremental satírico y fluidez (base 866b322).** La identidad incremental se expresa al recoger, entregar y reinvertir. Leer src/game/incremental.ts y tests/incremental.test.ts. Los avisos no pagan; conservar una sola contabilidad en App. Los precios, el volumen, los rangos, el operador, el arte aprobado y la demo de Windows no se rediseñan. Prioridad siguiente: probar el ritmo y la mezcla sonora en Windows, con y sin Onda 99.

**18 diciembre · [Auditoría jugable y criterios de prueba](qa/AUDITORIA-GAMEPLAY-2026-12-18.md) (base 1bbb4fd).** Usar el juego de main, sin compilar ni sustituir la demo. Leer el diagnóstico antes de tocar economía. Verificar en PC los rangos 8–10, gasto tardío y saldo al agotar el río. course.secondsByLevel solo registra simulación desde esta revisión. No comparar el piloto D con una partida actual.

**14 diciembre · Expresiones y lluvia (base cacf1ae). Demo Windows sin cambios.** Expresiones por clave, no por texto traducido: expressions.ts, npcLine y Phone. La lluvia interrumpe los gestos de sequía sin cambiar el caudal. Conservar alarmas y tutorial; no tocar la demo. Revisar cambios de clima en PC.

**14 diciembre · Animaciones del operador en main (base 426fafb). Demo Windows sin cambios.** La marcha del protagonista se compone en render/gait.ts y render/heroCell.ts con los atlas aprobados. La fase se calcula por distancia y los dos apoyos gobiernan el sonido. Mantener el agarre, la lámina de agua y Onda en el mismo sistema de coordenadas. No sustituir la demo.

**14 diciembre · Juego en main, base 75952a6. La demo queda congelada por orden expresa posterior.** No recompilar ni sustituir Demo-Windows sin nueva indicación. Para probar esta revisión usar npm.cmd run dev. En la edición activa: cubeta lateral con agarre y agua solidarios, aura dorada aprobada por PNG solo al recoger, marcha de Paco ×1,2 sin acortar diálogos. GPS retirado con devolución de $1.400 en guardados que lo tenían. Lucas avisa al 75 % de calor; al 100 % ese servidor deja de facturar. Comentario de S6, llamada de nivel 10 sin adelantar la fuga, plan al 20 % del río y aviso de entrega al poder pagar $100.000 con el hito de sequía cumplido, incluso si vuelve a llover. Sin aparición por nivel ni subsidio. Ver [balance](balance/entrada/revision-2026-12-14.md) y [localización](LOCALIZACION.md).

Las instrucciones de recompilar la demo que siguen son históricas. El corte de trabajo activo es el código de main. No usar la demo como referencia del balance ni de la traducción nuevos.

**14 diciembre · Demo Windows x64 de escritorio.** El creador solicita recibir la carpeta compilada al actualizar main. Abrir `Demo-Windows/H2O.exe`, no el lanzador web. Compartir la carpeta completa. Ventana Win32 con WebView2 Evergreen, sin navegador externo, servidor, Node ni consola. Guardado separado en %LOCALAPPDATA%\H2O.AI-VillaCuenca-Demo. La instrucción de recompilar tras cada cambio quedó anulada: no sustituir esta demo. La edición de navegador anterior es independiente.

**14 diciembre · Demo de Villa Cuenca sobre 24f73a7.** Aprobación explícita de la muestra conceptual de operador, extractor, cruce, arco y final. Iconos de equipo y vista compartida con el héroe, cambios por nivel y comentarios de compra al cerrar el panel. Arco en el sendero norte, aparición en (252,62), cruce redondeado y captación de cobre hasta el cauce. Diez visitas únicas de 90 % a 0 % con respuesta del protagonista, sin duplicar tras lluvia ni reproducir el pasado de partidas antiguas. Al comprar la salida, viñeta animada de 14,3 s con cámara, partículas, rotor, fuego y tema original «Última gota». Esc permite saltarla. El montaje mueve la cámara y efectos sobre una ilustración, no tiene animación independiente de los tres personajes.

**13 diciembre · Llamadas de Villa Cuenca (base b27e396).** Aprobada por el creador la muestra PNG con los dos interlocutores. Lucas explica las mejoras tras cada ascenso (2–10), incluida la condensación al 6. Solís introduce PR al 2, el colector al 5, macetas y subsidios al cumplir requisitos y avisa al terminar la espera de la campaña. La cola de llamadas se guarda, sin reproducir ascensos históricos. Pausa al leer, Espacio para revelar/avanzar, Esc para colgar. Timbre y escritura por el mezclador de efectos. Clic directo sobre Lucas con lote apto, cursor activo y conversación de obra sin cobro automático. S1 sigue gratis. Siguiente validación: comprobar timbre, volumen, frecuencia y comodidad de lectura en Windows.

**13 de diciembre · Segunda prueba de Villa Cuenca.** El creador aprobó la propuesta PNG de macetas, colector de lágrimas, oficina, extractor y helicóptero y autorizó integrar los sprites. Los acarreadores aportan a extracción al recoger y al objetivo al entregar agua al depósito, sin duplicar litros. Desde nivel 6 aumenta la demanda y la lluvia; Lucas avisa una vez por teléfono. La ayuda máxima por parcela ahora es 0, 0, 0, 0, 20, 42, 55, 65, 75 y 80 %. Se mantienen el tutorial y la contratación en nivel 5. Las mejoras corporativas cuestan diez veces la base anterior y cada habilidad y campaña PR tiene 300 segundos activos de espera persistente. La turbina queda retirada del juego actual y se reembolsa su coste original en partidas guardadas. El agotamiento queda registrado incluso durante la lluvia. [Balance, arte y validación](balance/entrada/revision-2026-12-13.md).

**13 de diciembre · Onda 99.** El creador aprobó la muestra PNG y la publicación de las siete canciones. Oferta permanente de $1.999 en Utilidades. El jugador lo activa o desactiva en Operador. Solo al equiparlo aparecen los audífonos RGB, el dispositivo y los controles debajo del equipo.

**12 de diciembre · Primera prueba de Villa Cuenca en PC.** El creador detectó saturación al llegar, solapamientos en el paseo y poca actividad con la cubeta. El curso abre solo con la libreta. Esc conserva el acceso a opciones. Tras el paseo aparece el machete, al construir S1 la carga y el aviso local, al alcanzar el nivel 2 los recursos y el minimapa, y desde el 3 las noticias. Cada lote despejado se encarga a Lucas desde la tarea, el personaje o el terreno. S1 sigue gratis. Desde S2 se confirma y cobra el importe de la parcela una sola vez. Las partidas clásicas sin curso mantienen el montaje directo.

**Balance anterior (12 de diciembre, superado por la revisión del 13).** Primera contratación en nivel 5. Ayuda máxima por parcela de niveles 1 a 10 en porcentaje — 0, 0, 0, 0, 10, 18, 24, 30, 35, 40. Se respeta el personal comprado antes del cambio. Mayor demanda y calor en niveles 2–6, con máximo relativo en el 3. Ventilar sin carga recupera importancia. Probar ritmo entre las entregas, tiempo disponible para explorar y duración total antes de seguir ajustando. La simulación histórica de 75,65 minutos es anterior a estos cambios.

**12 de diciembre · Rendimiento y localización.** Opciones → Pantalla y Resize permite elegir 30 o 60 FPS (60 por defecto), y español o inglés preliminar. Guardar ambos ajustes fuera de la partida, con migración de preferencias antiguas. El render del Canvas está limitado en menú, mapa, cinemática, llegada, retratos, H2O TV y celebraciones. La actualización del juego mantiene su cadencia de hasta 60 Hz y dt en segundos, independiente de la opción gráfica; las animaciones CSS dependen del navegador. No hay cambios de economía, arte, diálogos protegidos ni progresión. La GPU de Windows sigue pendiente de comprobación junto con el piloto. [Guía de localización ES/EN](LOCALIZACION.md). El inglés todavía es parcial. Todo texto nuevo debe usar claves estables y traducción con respaldo español.

**Histórico · piloto 1b71536, cifras y final sustituidos.** Las partidas nuevas usan el [piloto D](balance/entrada/README.md) con libreta contextual, diez niveles del protagonista y ascenso inicial al entregar 6 L. La ayuda de trabajadores escala del 0 al 40 %. Los canales y la extracción del acuífero quedan fuera de esta prueba. Las partidas sin `course` mantienen las reglas anteriores. Se conserva el prólogo. El cierre tras agotar el río y pagar $210.000 muestra una confirmación y pantalla final. Falta la secuencia de vuelo.

**Siguiente prueba.** Medir en Windows a 1080p el tiempo activo del escenario completo, las pausas durante premios, la utilidad de las mejoras y el reparto del agua. Objetivo de 60–90 minutos sin prólogo ni pausas. Los 75,65 min de la simulación histórica y el objetivo de utilidad del 75 % siguen pendientes de validación humana. Los diagnósticos anteriores se conservan como antecedentes.

**Revisión del acarreo.** [Propuesta C](balance/protagonista.md) para priorizar al protagonista, revelar mejoras por nivel y ralentizar la automatización inicial. Banco de 20 casos estacionarios sobre 3365037. Se evalúa retirar la toma directa de la red. Estudio histórico previo al piloto D integrado; mantenerlo como referencia.

**Nivel 1 · Villa Cuenca.** Todo el escenario, habitantes, río y diez parcelas forman un único nivel de PC. Objetivo de 60–90 minutos activos desde la llegada sin capital, sin contar prólogo, pausas ni ausencia. Extracción manual, industria, trabajadores, automatización, refrigeración, crisis ambiental y social, aproximadamente 75 % de mejoras por utilidad, agotamiento real y helicóptero como última compra y salida. Sin nivel 2. [Auditoría y propuesta](balance/README.md) sobre main 5b114d2. La nueva definición de alcance está vigente. El piloto D ya se integra para prueba; falta validar la duración y utilidad de las compras. Las propuestas anteriores quedan como antecedentes. Se debe probar la integración aprobada en una partida real antes de reajustar valores.

**Corte funcional:** integración de Villa Cuenca en `1b71536` y ampliación posterior de opciones (FPS e idiomas) en main. Confirmar HEAD antes de actuar.

## 1. Qué leer antes de tocar nada

1. `AGENTS.md`: instrucciones obligatorias para cualquier agente.
2. Este documento: estado operativo y orden de continuación.
3. `DIRECTRICES-VIGENTES.md`: restricciones y decisiones actuales; `HOJA-DE-RUTA.md`: prioridades; `CONTINUIDAD.md`: historial y resultados.
4. Para arte: `COHERENCIA_VISUAL.md`, `H2O_MASTER_VISUAL_BIBLE.md`, `ASSET_BASELINE.json` y PNG reales del repositorio.
5. Código y pruebas del subsistema afectado antes de afirmar cómo funciona.

Jerarquía: última instrucción explícita del creador > decisiones vigentes del repositorio > implementación y pruebas como evidencia del estado real > notas, propuestas y planes históricos. Una nota antigua no autoriza revertir una decisión posterior. Si código y documentación divergen, registrar la discrepancia y verificar el historial; nunca rellenar huecos inventando aprobaciones. No modificar reglas o arte ajenos al encargo.

## 2. Identidad y límites del proyecto

- Juego incremental satírico en 2D cenital, Villa Cuenca, agua, centros de datos y consecuencias sociales/ambientales. El protagonista quiere eliminar el agua de la existencia por una venganza personal absurda y para que su amigo no se vuelva a mojar al regresar; los vecinos desconocen su plan. La crítica apunta a la hipocresía institucional/corporativa, no al sufrimiento de las víctimas. Humor visual y seco incluso en crisis.
- Desarrollo PC Windows, teclado y ratón, objetivo 1920 × 1080 y 60 FPS. El creador aceptó 59,75 FPS en un recorrido de 60 s con lluvia. No repetir benchmarks manuales, desarrollar móvil, generar instaladores o crear pantallas de carga ahora.
- Repositorio GitHub Yayosil/H2O.ai; **main es la línea de trabajo autorizada** desde la promoción cinematográfica del 6 de diciembre. No reescribir historial ni borrar ramas antiguas. Mantener `visual-reboot-conceptual` y `backup/main-pre-cinematica-2026-12-06` como referencias. Verificar HEAD y publicar sin sobrescribir avances concurrentes.
- No cambiar economía/balance, costes, desbloqueos, IDs, geometría, colisiones, persistencia o narrativa sin un diagnóstico y una autorización para el cambio concreto. Corregir errores dentro del alcance autorizado, sin rehacer áreas que funcionan.

## 3. Contrato visual inviolable

- Retro-premium pixel art: proporciones naturales por identidad, contornos y luz coherentes, pixel art sin desenfoque global, densidad consistente. Entorno verde que se degrada orgánicamente; meta visual no es hacer todo más oscuro.
- Protagonista canónico: traje azul marino completo, camisa blanca, corbata roja, peinado castaño puntiagudo, gafas azules con borde dorado sobre la cabeza, mochila marrón, zapatos marrones. `hero-motion.png` y atlas de acción son referencia obligatoria. No reemplazar por chaleco o diseño alternativo.
- Don Paco: sombrero de paja, barba canosa, camisa azul, chaleco oliva; diálogo, paseo, pesca y préstamo del machete al final son protegidos.
- NPC, trabajadores, manifestantes y fauna: conservar identidad, estatura, anclaje de pies y huella de colisión independientes. Las rocas de manifestantes solo en ataque activo con opinión ≤ −90. Caricia a fauna terrestre tranquila: «Te liberaré de esta pesadilla de agua»; no añadir ventajas económicas ni burlas al sufrimiento animal.
- Prólogo siete capítulos **cerrado por aprobación del creador**: conservar historia, composición, tiempos, diálogos y personajes; no reabrir porque una nota antigua sugiera rediseño. Mantener salida normal y salto al mismo estado jugable; camino del autobús coherente, sin cubeta flotante.
- Servidores ocupan visualmente la parcela en todos los niveles. Calor individual por servidor, no global. No dibujar aros de interacción en suelo; proximidad y clic directo permanecen, sombras/etiquetas/aura funcional no son aros de interacción.
- HUD modular aprobado, pergamino cálido, madera/metal, minimapa cartográfico evolutivo sin puntos de color sustituyendo edificios; paneles de mejoras, construcción y comercio aprobados. H2O TV satírica y avisos discretos.
- Cualquier diseño nuevo requiere PNG conceptual representativo de cómo se verá en el juego, con referencias del repositorio, a escala real. Mostrarlo, esperar aprobación explícita, integrar solo lo aprobado. No repetir aprobación de arte ya aprobado. PNG conceptual ≠ captura real ≠ validación jugable.
- `ASSET_BASELINE.json` protege arte aprobado mediante SHA-256 y dimensiones. Nunca cambiar hashes solo para hacer pasar pruebas; registrar autorización real y razón.

## 4. Estado actual por subsistema

| Área | Estado comprobado al corte |
|---|---|
| Cinemática | Piloto ampliado predeterminado, siete capítulos, escritura y sonido, botón siguiente tras el texto, conejo y descenso corregidos; creador la da por cerrada para esta fase. |
| Escenario | Ribera, cascada, terreno, empedrado B por defecto, degradación, árboles ornamentales verde/florido/seco, herrería y yunque integrados. No extender renovación a objetos no identificados. |
| Personajes | Héroe canónico y acciones, Don Paco, NPC, familia, niños, sombrillas, retratos, trabajadores, protestas y fauna integrados; revisión visual PC de algunos ciclos pendiente. |
| Raster | Perfil suavizado selectivo aprobado y por defecto, `?visual=nitido` para comparación; preservar modo pixel_crisp. |
| Industria | Servidores con huella visual completa y estados locales; extracción manual, automática y turbina con piezas animadas. |
| HUD | 11 iconos RGBA 64×64, seis pantallas TV 96×72 (dos poses por tono), fallback y movimiento reducido. |
| Agua | Corrección funcional b686418: saldo compartido por paso, extracción limitada, reanudación con lluvia. |
| QA | 103/103 juego, 3/3 guardado, TypeScript y build correctos al corte. No certifican fluidez de cada animación en máquina física. |

No considerar el menú principal renovado aprobado visualmente: fue publicado como candidato y no debe convertirse en referencia automática. No confundir pendientes de revisión PC con arte rechazado o no integrado.

## 5. Arquitectura y autoridades

| Ruta | Responsabilidad |
|---|---|
| `index.html → src/main.tsx → src/App.tsx` | Entrada, React, interacción, bucle de simulación, extracción, clima y persistencia. |
| `src/game/types.ts` | GameState, reglas/costes, estadísticas derivadas, obstáculos, parcelas, NPC, geometría. |
| `src/game/riverBudget.ts` | Cantidad disponible, límite por toma, saldo tras recarga. |
| `src/game/serverOperations.ts` | Operación individual y avisos de servidores. |
| `src/game/worldCollision.ts` | Colisiones y movimiento; no derivar huellas de imágenes. |
| `src/game/pixelRenderer.ts`, `render/ConceptArt.ts` | Capas Canvas, cámara, clima, entidades, minimapa, carga PNG y fallbacks; no otorgar agua ni dinero desde el render. |
| `src/game/render/rasterSampling.ts` | Muestreo selectivo, aislamiento de celdas, ajuste de píxeles. |
| `src/game/*Visual.ts`, `npcScale.ts`, `hudArt.ts` | Selección de poses, escala y rutas gráficas; mantener estados de simulación separados. |
| `src/components/IntroComicModal.tsx`, `TownEntranceScene.tsx`, `comic*.ts` | Prólogo, entrada, ritmo y audio. |
| `UpgradeHubModal.tsx`, `NewsBulletinBar.tsx`, `src/index.css` | Interfaz y noticias; `newsBulletins.ts` contiene titulares. |
| `public/art/reboot/`, `public/art/intro/` | Arte de producción; originales y fallback no deben eliminarse por comodidad. |
| `desktop/save.cjs`, `desktop/save.test.cjs` | Validación de guardado de escritorio (no generar distribución ahora). |

Mapa 920×540 unidades internas; no confundir con resolución CSS. Salud río en estado/estadísticas 0..100, en render 0..1. Guardado local `h2o_ai_datacenter_save_v2`. No cambiar IDs de parcelas, estaciones ni WORLD_OBSTACLES; conservar `removedObstacles` y compatibilidad de partidas. S1 gratuita, dos matas, machete mínimo Nv.1 tras paseo; no alterar condiciones.

### Agua y crisis: reglas actuales, no propuestas

- Capacidad 50.000 L (`PRESTIGE_LITERS_GOAL`); clima sol → nubes → lluvia cada 600 s; recarga lluvia 0,38 puntos porcentuales/s.
- En cada tick se consume un saldo compartido: operador, transportistas, extracción pasiva (en ese orden). No permitir sobreconsumo ni volver a sumar agua ya debitada. El saldo final y la recarga determinan el nuevo porcentaje.
- Depósitos reciben únicamente flujo pasivo real y entregas efectivamente transportadas, con fórmula de reparto existente. Una carga ya recogida puede entregarse durante sequía.
- A 0% no hay nueva extracción; el trabajador espera y el operador no reproduce toma/sonido, muestra aviso. La lluvia recupera agua; el siguiente tick permite reanudar. El umbral artístico de cauce seco (2%) no es el límite funcional de extracción.
- HUD muestra tasa pasiva efectiva; rotor y tubería siguen presión visual. Palanca sincronizada con pulso normal 0,48 s y rápido 0,25 s. No confundir `litersPerSec` derivado con cantidad efectivamente extraída en un tick.
- La recuperación **hídrica** está probada por simulación unitaria; la solvencia económica de una partida en crisis no está certificada. No introducir rescates automáticos, pozos gratuitos, cambios de precio o nuevos sistemas sin evidencia y decisión.

## 6. Próximo trabajo (no adelantar etapas)

1. Diagnóstico de balance sin cambiar valores: leer funciones y medir en escenarios reproducibles (inicio S1, progreso, industria, sequía y lluvia, opinión negativa). Revisar ingresos/costes, consumo y recarga, refrigeración individual, exposición al calor y ataques, desbloqueos, mejoras redundantes, recuperación con diferentes reservas y niveles.
2. Distinguir hechos reproducidos, hipótesis y decisiones de diseño; cuantificar el problema, documentar alternativas y efectos/risgos. Proponer solo ajustes justificados y solicitar decisión si modifican economía o mecánicas.
3. Revisar partida nueva y guardada cuando sea posible; comprobar que S1, marcha de Don Paco y desbloqueos siguen intactos. Validar audiovisual en PC las animaciones pendientes, sin repetir benchmark manual.
4. Cerrar únicamente defectos observables; inventario de accesorios legacy si aparecen capturas o evidencia. Para nuevo arte, mantener puerta de PNG/aprobación.
5. Actualizar esta guía, directrices, hoja de ruta y continuidad según los resultados; nunca declarar etapa terminada sin evidencia.

## 7. Rutina de trabajo y verificación

```powershell
git status
git switch main
git pull --ff-only origin main
npm.cmd ci
npm.cmd run dev
```

Abrir la dirección que indique Vite (por defecto http://localhost:3000). Usar npm.cmd en PowerShell; no borrar modificaciones locales ni forzar el pull. Para desarrollo automatizado:

```bash
npm ci
npm test
npm run lint
npm run build
node --test desktop/save.test.cjs
```

Si Chromium no funciona, registrar el bloqueo; no simular una captura real ni afirmar que se ejecutó. El último intento local no pudo iniciar Chromium (binario faltante). Usar pruebas unitarias y de Canvas simulado donde proceda, claramente diferenciadas. DEV en Opciones altera estado real y autoguarda: usar partida de pruebas, no la partida del creador. Verificar saldos, estados ambientales, interacciones, guardado y fallback. No repetir benchmark aceptado ni empaquetar.

Cada entrega debe registrar: commit de origen y destino, archivos afectados, aprobación, cambios y qué se conservó, casos probados, resultados y límites, siguiente paso. Si delegas tareas complejas a Work u otras IA, entregar siempre este documento y referencias exactas, asignar ámbitos no solapados, verificar sus resultados e integrar por una única línea de trabajo. No depender de memoria de conversación ni de recursos fuera del repositorio para conservar el canon.
