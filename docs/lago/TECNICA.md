# Arquitectura de campaña y plan de pruebas

[Hoja de ruta](../HOJA-DE-RUTA.md) · [Diseño](README.md). Piloto aislado, sin migración de campaña.

## Implementado en desarrollo · 21/12/2026

- [Entrada independiente](../../lago.html) → [piloto](../../src/game/lake/pilot.tsx). Vite en desarrollo; el build normal conserva la entrada de Villa. La imagen de cubierta vive junto al código del piloto, no en public ni en src/assets. Se reutilizan los atlas existentes y estilos de Villa. Sin escritura en las preferencias: se leen idioma, audio, HUD y límite de FPS al cargar. Sin reproductor Onda ni audio de ambiente en esta fase.
- [Sesión](../../src/game/lake/session.ts): un propietario de la pulsación, primer impulso inmediato, repetición cada diez pasos, pérdida de captura y desenfoque liberan la palanca. FrameGate 30/60, [economía](../../src/game/lake/economy.ts) 20 Hz y proyección periódica de contadores. El estado se detiene en cero. El dibujo y los recibos no cobran.
- **h2o_ai_lake_pilot_v1**, versión 1. Validar enteros, capacidad, reloj, presión y factura de las diez familias. Guardar en primer impulso, compra, cambio de toma, pausa, pérdida de foco, ocultación, salida y cada tres segundos activos. Evitar sobrescribir una versión desconocida, un dato inválido o un cambio detectado de otra pestaña. Si falla el almacenamiento, avisar y continuar solo en memoria. No usar esta ranura de ensayo como partida de campaña. Al cerrar abruptamente sin eventos pueden perderse hasta tres segundos. [Pruebas de sesión](../../tests/lake-session.test.ts).
- [Animación y medida](../../src/game/lake/fleetMotion.ts): PumpMotion acaba cada ciclo y acelera si el jugador insiste, sin aplazar el pago. FleetMeter observa la salida automática a 20 Hz, conserva fracciones y alterna recibos de un segundo salvo en la balsa, cuyo acumulado se anuncia al cruzar el 62 % del ciclo de vuelco; el primer recibo puede ser parcial. Las cantidades en movimiento se abrevian. No se guardan recibos: una recarga no reproduce cobros antiguos y el último paso queda en el resumen. [Pruebas de flota](../../tests/lake-fleet.test.ts).
- [Circuito](../../src/game/lake/hydraulics.ts) y [tuberías](../../src/game/lake/pipes.ts): dos colectores, entradas equipadas y salidas hacia el control. Una sinergia económica no es una dependencia hidráulica. El ciclo de la cubeta avanza únicamente con pasos simulados. Las demás cadencias son expresivas, no medidores. Al llegar a cero se retiran pulsos, trabajo y recibos.
- [Escenario](../../src/game/lake/basin.ts): lecho completo y máscara del agua. Profundidad gráfica = índice de toma desde 0 + fracción agotada en esa toma. No es un porcentaje global ni una altura topográfica en metros. El mismo anclaje lento mueve casco, personajes y áreas de interacción; el oleaje corto no mueve botones. La conexión del muelle compensa el descenso.
- [Tutorial](../../src/game/lake/Coach.tsx): [24 temas ES/EN](../../src/game/lake/lessons.ts) por ID. El campo opcional read pertenece a la ranura v1, no al dominio económico. Una partida antigua sin él no recibe todos los temas históricos: se ofrecen el circuito y la mejora si corresponden. Reanudar una frase pendiente puede repetir el tema, nunca una transacción. La explicación automática avanza sola, la consulta explícita espera clic; ninguna pausa el juego. El Taller y las fichas de puesto ocultan el diálogo, Turismo permite seguir leyendo y el resumen final tiene prioridad.
- [Ocho atlas locales, el banco de popa y dos fondos](ARTE.md), zonas relativas a la cubierta. [Pruebas del circuito y la guía](../../tests/lake-circuit.test.ts). No incorporar estos PNG a los recursos comunes de Villa ni usar los importes del DOM como saldo.
- [Marea](../../src/game/lake/tide.ts): segundos del render, no pasos de economía. Rotación alrededor de la quilla y transformación inversa de la boca en tierra. [Pruebas](../../tests/lake-tide.test.ts): diferencias entre fotogramas, límites, preferencia de movimiento reducido y parada. No rotar los botones del DOM.
- [Paneles](../../src/game/lake/Equipment.tsx): en v1, valves guarda un modo o null por familia y signatures los mL acumulados al firmar cada encargo. Ambos opcionales. No guardar una segunda bandera de cobro: el volumen actual y las firmas determinan las primas. Reconciliar la caja con lo extraído más primas menos compras. Guardar también al cambiar de modo, firmar y liquidar. [Pruebas de dominio y recarga](../../tests/lake-commissions.test.ts).
- [Gota](../../src/game/lake/relief.ts) y [pruebas](../../tests/lake-drop.test.ts). En v1, drop es opcional, con due (paso de aparición) y hit (paso de recogida, si lo hubo). Se persiste al cambiar de fase, no hay reloj real ni bonificación al cargar. Una orden de otra ventana no vale. El último intervalo pagado se reparte usando el inicio del paso, aunque el caudal en pantalla ya haya vuelto a la normalidad. El atajo G no roba la captura de la bomba.
- [Tripulación](../../src/game/lake/crew.ts). Las anclas del calzado y de los botones se definen juntas. Coach solo comunica quién habla al dibujo; no se conserva el gesto como progreso ni se activa una acción al cambiar de pose.
- [Atlas compartido](../../src/game/render/crewAtlas.ts): seis celdas de 512 px. Las dos escenas dibujan directamente desde el mismo PNG; ya no hay ampliación ni filtro de contraste sobre las celdas antiguas. [Pruebas de anclaje, orientación y clima](../../tests/crew-hd.test.ts).
- [Popa](../../src/game/lake/stern.ts). El render y el acceso por puntero o teclado derivan del mismo recuento de la familia crank y del mismo rectángulo. El taller físico usa el panel existente y no altera las reglas de compra. Una suma creciente de unidades dispara un ciclo; ni el cebado del sifón ni un cambio de válvula aumentan la suma. Sin escritura en v1. El primer dibujo asume reposo. Las compras rápidas permiten terminar el izado y agrupan continuaciones. [Pruebas](../../tests/lake-stern.test.ts).
- [Plataforma](../../src/game/lake/platform.ts) y [pruebas](../../tests/lake-platform.test.ts). Solo la transición de cero a uno o más pontones comprados inicia la secuencia. Pasarela en 0,55 s, refuerzos desde 0,22 s, brazos desde 0,48 s, contacto a 1,42 s y fin a 1,94 s. El reloj de dibujo se congela en pausa. Recarga con pontón, movimiento reducido o lago seco: posición final sin destellos. La animación nunca retrasa el pago ni suma caudal. No se serializa el estado visual ni se añaden botones. El control de geometría usa el giro sin amortiguar como margen de seguridad.
- **Límites:** el final técnico registra cero, caja, volumen y tiempo, no simula el viaje a la nieve. No hay cobro, desbloqueo ni carga de partida de Villa para entrar.

## Auditoría de la base d8bc840

- [App](../../src/App.tsx) coordina pantalla, referencias, simulación, guardado y carga. Hoy montar PLAYING con course.finished muestra [Finale](../../src/components/Finale.tsx), que tiene salida al menú. No existe un selector de campaña que salte automáticamente al lago.
- [entry](../../src/game/entry.ts) distingue las partidas sin course y verifica el pago del vuelo. [closeout](../../src/game/closeout.ts) guarda la venta y los relojes. No llamar otra vez a flight(), no reembolsar ni cobrar, no deducir fin a partir de un rango 10 o un río seco.
- [Tipos](../../src/game/types.ts): h2o_ai_datacenter_save_v2 guarda Villa; h2o_ai_settings_v1 guarda preferencias. [Onda](../../src/game/onda.ts) es opcional. No deducir su compra por estar en silencio. Demo y desarrollo no comparten necesariamente origen ni almacenamiento.
- Elegir módulo independiente antes que ampliar el bucle de Villa: facilita probar el clicker sin Canvas y evita tener dos simulaciones facturando. Coste: hay que enrutar pantallas, salir del reloj anterior, gestionar el audio y versionar una partida adicional. Extraer infraestructura común solo cuando la segunda escena demuestre una necesidad concreta.

## Contrato propuesto de transición

1. Mantener intacto el resumen actual. Cuando haya un destino probado, ofrecer «Continuar al lago» además de «Volver al menú». Entrada de pruebas separada, solo en desarrollo, sin desbloquear campañas reales.
2. Iniciar únicamente por acción explícita con course.finished verdadero. Usar un identificador persistente de campaña, no lastSavedAt que cambia con el autoguardado. Planificar y probar el esquema antes de escribirlo. Un nuevo inicio deliberado no debe heredar el lago de otra partida.
3. Escribir primero una copia validada y versionada del lago vinculada a esa campaña, comprobar la lectura y solo entonces marcar el destino activo. Si hay error, quedarse en el resumen con opción de reintento. Repetir la operación reanuda la misma copia; nunca reiniciar dinero, premios ni litros por un segundo clic.
4. Conservar el resumen, excedente y tiempos de Villa. Copiar únicamente metadatos necesarios y propiedad/estado de Onda 99 si existe. No transferir multiplicadores, agua, parcelas o trabajadores. Mantener preferencias compartidas. Cero pagos repetidos y un solo reproductor.
5. Fases propias: llegada, cubierta, seco, ruedas, terminado. Guardar toma y preferencias derivables solo en forma de datos fuente: volumen acumulado, lotes, caja, estado del generador aleatorio, efectos en segundos, tiempos, hitos consumidos y cola narrativa por ID. Nunca almacenar DOM, sprites, texto localizado ni instantes de performance.now(). Si una versión futura es desconocida o inválida, preservar datos y ofrecer recuperación, sin sobrescribir.
6. Al cambiar de escena: desmontar listeners, cancelar RAF y teclas mantenidas, liberar colas sonoras. El tiempo real oculto no simula progreso. Tecla Espacio solo si no hay botón, cuadro o edición enfocada; pointercancel, blur, pausa o ventana sueltan la palanca. El primer clic que revela una frase no se propaga a la bomba.

## Separación de responsabilidades

| Parte | Entrada | Salida |
|---|---|---|
| Dominio del lago | Acción, tiempo de simulación, reglas numéricas | Estado económico, hitos y recibos. Sin audio, red ni DOM. |
| Simulador | Mismas reglas y políticas de compra reproducibles | Duraciones por tramo, peso manual, secuencias problemáticas. No se importa en la aplicación. |
| Escena y taller | Estado de solo lectura, puntero o teclado | Dibujo interpolado y solicitudes de compra; jamás otorgan litros por pintar. |
| Director narrativo | Hitos inéditos y prioridades | Una conversación a la vez; aplazar cuando hay presión, prioridad de cierre sobre ofertas. |
| Adaptador de campaña | Acceso local versionado y confirmación explícita | Persistencia comprobable; fallo de grabación no destruye Villa. |

## Pruebas de salida obligatorias

| Prueba | Resultado exigido |
|---|---|
| N1 nuevo, clásico, seco en venta, embarque y terminado | Los cuatro primeros no saltan al lago; ambos saldos finales habilitan el mismo arranque sin cobrar dos veces. |
| Revelar, cancelar, saltar introducción o recargar durante el impacto | Mismo primer impulso y un solo servidor. |
| Clic, mantener, pulsar a alta frecuencia, salir de foco | Sin clic fantasma ni pagos duplicados. El sonido puede agrupar pulsos, el contador no. |
| Unidad, lote, MÁX, sin fondos y precio exacto | La suma coincide con compras individuales; nunca deuda ni cantidad parcial oculta. |
| Variación de FPS, pausa, EN/ES y recarga durante efecto | Igual estado bajo la misma secuencia de entradas económicas. Sin regalo por tiempo oculto ni relanzamiento de una gota. |
| Dos fuentes simultáneas y último litro | Litros manuales + automáticos = volumen inicial − restante. Nunca negativo; un solo cobro. |
| Llegada a cero con contrato, efectos o PR activos y caja cero | Sin deuda, compra o recarga obligatoria. Recuperar ejes; la salida queda disponible aun sin abrir eventos opcionales. |
| Datos dañados, cuota agotada, cierre brusco, campaña nueva | No borrar otras partidas ni mezclar IDs. Retomar el último punto válido. |
| Composición real | Aprobación de PNG, revisión en ejecución, revisión de PC y autorización de distribución son cuatro controles distintos. |

Usar instalación limpia, pruebas unitarias y de regresión, TypeScript y build normal. La prueba de dominio no sustituye una partida real, ni el bundle de desarrollo autoriza recompilar la demo.
