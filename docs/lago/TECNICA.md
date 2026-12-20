# Arquitectura de campaña y plan de pruebas

[Hoja de ruta](../HOJA-DE-RUTA.md) · [Diseño](README.md). Diseño propuesto, no migración ya ejecutada.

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
