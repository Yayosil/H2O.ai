# Villa Cuenca · Auditoría y propuesta del nivel 1

**20 diciembre de 2026 · Lago Abundancia (base d8bc840).** La [economía del lago](../lago/ECONOMIA.md) corresponde al escenario 2. Los pilotos de Villa Cuenca son antecedentes: ni sus precios, ni los rangos 1–10, ni sus tiempos se heredan en el barco.

**Vigente a 19 de diciembre:** [Parcelas, PR y cierre del nivel 1](../qa/CIERRE-VILLA-CUENCA-2026-12-19.md). El informe del día 18 sigue documentando la demanda; su mecanismo de cobro por informes queda sustituido. Se conserva el precio de $100.000: solo si falta caja, Lucas vende el campus por la diferencia. Los simuladores históricos no implementan este final.

**Archivo de experimentos.** [Demanda y resultados históricos, 18 de diciembre](../qa/AUDITORIA-GAMEPLAY-2026-12-18.md). El simulador de esta carpeta NO representa el juego de main. Desde la raíz usar `node --import tsx scripts/audit-gameplay.ts` para contrastar la demanda. La demo Windows sigue congelada.

**Revisión del acarreo.** [Propuesta C](protagonista.md) para priorizar al protagonista, revelar mejoras por nivel y ralentizar la automatización inicial. Banco de 20 casos estacionarios sobre 3365037. Se evalúa retirar la toma directa de la red. Sin eliminaciones ni cambios jugables autorizados. Validar reparto y duración antes de aplicar B o C.

**Decisión pendiente de aprobación.** Base de main `5b114d21a3a6b79366e46a4755c1505fda7f8203`. El escenario completo, pueblo, habitantes, río y diez parcelas forman el primer nivel para PC Windows. El objetivo son al menos 120 minutos **activos**, excluyendo prólogo, pausas y ausencia. Se conserva el canon de Don Paco, el machete prestado, las dos matas y S1 gratuita. Ningún parámetro experimental está conectado a la aplicación.

La llegada sin capital conduce al acarreo manual, infraestructura, contratación, refrigeración y automatización. El negocio debe financiar su expansión mientras crecen las protestas y desaparece el río. El objetivo es que distintas estrategias necesiten alrededor de tres cuartas partes de las mejoras para agotar el cauce y dispongan de capital para una última compra, un helicóptero. El nivel concluye al escapar. No se desarrolla la continuación.

[Inventario y amortización](inventario.md) · [Presión social y ambiente](social.md) · [Tablas de resultados](resultados.md) · [Simulador](simular.mjs)

## Dictamen

La referencia A se seca en 17,38–78,58 minutos simulados entre los siete perfiles centrales. Seis terminan en +100 de opinión. El candidato B conserva 50.000 L y los precios, limita la toma efectiva por infraestructura y demanda, y reduce la lluvia y las ayudas universales. En el escenario central se seca en 153,78–195,63 minutos. Cuatro rutas pagan de inmediato. Las siete pueden pagar si protegen la caja al final, tres a costa de acabar en −100. La última decisión económica pasa a ser cuánto vale sostener la imagen ante el pueblo.

**Recomiendo solo un piloto instrumentado.** Estos tiempos corresponden a segundos de simulación atendida supuesta. No demuestran 120 minutos de actividad humana. El perfil equilibrado deja de invertir al minuto 72,52 y todavía tiene 93,75 minutos por delante. El experto también se queda pronto sin inversiones atractivas. Abanicar repetidamente para mantener el margen no bastaría como diseño. Hay que medir los intervalos sin decisiones antes de aprobar la duración.

## Diagnóstico numérico

- En `src/game/types.ts`, `computeDerivedStats` calcula por parcela. En `src/App.tsx` se ejecutan las compras, el presupuesto común, las entregas, los ataques y el clima. `src/game/riverBudget.ts` limita todas las tomas. La llegada tiene $0, 35 de opinión y manos de 6 L. Al construir se asignan 76 % de agua y 6 de calor. S1 arranca con 19,76 L y $0,45/s. Si el calor se mantuviera a 6, alcanzaría el umbral de apagado en (19,76−0,13)/0,2914 ≈ 67,4 s. El primer viaje es relevante, aunque hoy no es obligatorio. El agua inicial de los diez lotes suma 197,6 L externos. Subir hardware conserva el porcentaje y aumenta los litros implícitos. Para un piloto posterior, conservar litros al ampliar y ensayar la primera carga manual antes del arranque, sin cambiar el paseo.
- A 50.000 L hacen falta 6,944 L/s **netos medios** para 120 min. Una tubería sola pide 10 L/s. Con cosecha 5, tubería 1, acuífero 1 y turbina 1 se gastan $1.828 y se piden 152 L/s. En seco meteorológico son 329 s desde lleno, sin otros aportes. Al máximo se piden 42.949,67 L/s, suficientes para retirar casi todo en un segundo. La mayor parte se pierde por reparto al 35 % y saturación. La autorización de cada toma sigue limitada al saldo real.
- La lluvia aporta 0,38 puntos/s × 500 L/punto = 190 L/s durante 600 s de cada 1.800. Son 114.000 L potenciales por episodio, limitados por el espacio libre. Sin tomas se pasa de 0 a 100 % en 263,16 s de lluvia. Desde el inicio de despejado pueden transcurrir 1.200 s hasta que vuelva a llover. A 10 L/s en seco y 180 netos durante lluvia, una fase de lluvia repone los 12.000 L drenados en las dos fases anteriores en 66,7 s. Comprar solo ese nivel puede estancar el progreso.
- Los diez servidores H8 fríos consumen 1,225 × 13,6 = 16,66 L/s. A calor 100 consumen 19,244. Una distribución uniforme al 35 % necesita 60,2 L/s nominales para cubrir incluso S10 fría sin trabajadores. Con todos los subsidios, stickers y hardware, sin sequía ni prestigio, el bruto alcanza $1.650,12/s. Los $509.321 de catálogo equivalen a 309 s a ese ritmo final, sin contar la rampa. El salto de H4 a H5 multiplica el incremento marginal por 5,33. La fuerte renta de S10 favorece acumular hardware y subsidios.
- El prestigio en `handlePrestige` se habilita por litros acumulados y reinicia la partida. En A equilibrada sucede al minuto 43,65, frente al cauce seco a 49,92. Puede destruir el ahorro de salida. Evitar ese reinicio en el futuro itinerario del nivel. Las partidas con prestigio previo tienen multiplicadores de 2 elevado al prestigio y requieren validación independiente.
- El dinero por descargar incluso en depósitos llenos, la generación pasiva de stickers con racks apagados, la asistencia térmica global, el rescate insuficiente de herramientas y las campañas repetibles distorsionan las decisiones. Véanse los anexos para retornos marginales, umbrales de fauna, ingresos por servidor y recuperación de crisis. Un trabajador no devenga salario recurrente en el código. No se le imputó uno.

## Candidato B, valores reproducidos

| Sistema | A | B |
|---|---|---|
| Altas, niveles, precios, requisitos, calor y consumo base | Inventario | Conservar para aislar el efecto de caudales y renta |
| Capacidad y fase | 50.000 L, 600 s por fase | Igual. Lluvia de 0,0012 puntos/s, 0,6 L/s y 360 L por episodio |
| Red automática con tubería | (10p + 85t) × 1,6^a en partida nueva | (0,65p + 0,42t) × (1 + 0,055a) L/s, cero sin tubería |
| Depósitos | 35 % pasivo con desborde | 100 % de la parte pedida según hueco más consumo del paso, cuota máxima por servidor igual a caudal dividido entre servidores |
| Manual y trabajadores | Se cobra todo vertido manual | Limitar retirada al hueco estimado y remunerar lo admitido al entregar. Los trabajadores conservan ruta, velocidad, carga y enfriamiento |
| Refrigeración global | 0,035 y luego 0,14 por lágrimas, 0,22 por turbina | 0,010 por lágrima y 0,015 por turbina. Conservar sopladores locales |
| Subsidio | ×1,32 por nivel | ×1,09 por nivel. Retorno marginal = coste / (0,09 × renta ordinaria previa) |
| Multa, reputación y campañas | Mitigación hasta 95 %, campaña cada 2,5 s | Hasta 60 %, campaña cada 30 s, coste creciente y recuperación decreciente según [fórmulas sociales](social.md). Reglas de manifestantes intactas |
| Final | Prestigio acumulativo opcional | Evaluar saldo cero efectivo y solvencia por separado. Compra solo conceptual |

Para p tuberías, a acuíferos, t turbinas y d = max(0, 1 − río%/75), la capacidad instalada F en L/s es la suma por parcela construida de 0,19 + 0,032(H−1) + 0,038C + 0,042T, más 0,036p + 0,045a + 0,055t. C es soplador y T es trabajador. El límite de entrada fresca es min(6,85, max(0,12, F − 7,65 d^12)). Los caudales son parámetros de diseño, no hidrología observada. El término final representa pérdida de presión en el último tramo. El exponente concentra el efecto al final y es sensible a la lluvia. Con 10 % de agua cuesta alrededor de 1,37 L/s de capacidad y con 0 % cuesta 7,65. El extremo de 0,12 permite recuperar con trabajo aun si la red está subdimensionada, pero puede producir una cola excesiva.

El crédito para tomas discontinuas comienza en cero, acumula hasta 110 L de permiso de bombeo y se gasta en orden operador, trabajadores y red. No almacena agua. El río se debita solo por retiradas reales antes de recargar. Incluso sin lluvia, 50.000/6,85 = 121,65 minutos de bombeo ideal desde lleno. Es un límite físico propuesto, **no** una garantía de juego activo. Si el jugador alcanza el techo y queda esperando, descartar esta curva. La pérdida de presión no debe convertir los últimos litros en un trámite. Alternativa de mayor coste técnico para comparar en el piloto, repartir capacidad entre ramales según calor y contratos de producción, con más ingresos por cumplir pedidos y menos agua disponible para enfriar. Medir si redistribuir evita tiempos muertos sin alargar el nivel.

## Progresión, decisiones y límites del 75 %

| Minutos de B equilibrada | Evidencia y decisión que debe ofrecer el piloto |
|---|---|
| Antes de S1 | Recorrido, paseo y limpieza excluidos del reloj del modelo. Medir aparte el juego activo de esta introducción. |
| 0–20 | Cinco lotes y 58 compras. Aprender a llevar agua, elegir entre contratar o acelerar hardware. La expansión inicial puede abrumar. |
| 20–60 | S6 en 32,30 y S9 en 58,90. Equilibrar personal, bombas y servidores. Río aún al 75,32 %. |
| 60–92 | S10 en 66,18. Última inversión en 72,52. Río al 50 % en 91,68. Probar decisiones de prioridad entre ramales antes de que se agote la tienda útil. |
| 92–123 | Renta, fauna y opinión cambian. Se cruza el 25 % en 122,98. Comparar mantener reputación y proteger caja. |
| 123–166,27 | Al minuto 140 hay $685.688 y 11 % de agua. Al cierre solo quedan $547.385. Elegir qué servidores enfriar y cuándo dejar de financiar campañas. |
| Salida | Con saldo hídrico cero y capital suficiente, efectuar la compra final. Sin demora adicional de diseño. |

De 273 niveles pagables, 205 equivalen al 75,09 %. En B central se compran entre 205 y 243, pero eso mide preferencia. En los ensayos con topes de compra y reserva, el primer tope solvente probado por perfil es 195, 185, 200, 200, 200, 195 y 200. Mediana 200/273 = 73,26 %. La excepción de 185 llega en 198,05 minutos con 62,65 % de cobertura familiar. Ninguna ruta ensayada de 170 niveles termina en 240 minutos. No se deduce un mínimo universal. La matriz sin reserva muestra que más compras pueden empeorar el desenlace. Solo secar es aún más fácil que secar y pagar. El 75 % no se consulta en el cálculo del éxito.

Sin trabajadores o sin sopladores, la ruta equilibrada aún conserva 2,11 % o 1,32 % de agua tras cuatro horas. Sin turbina sí sale con $508.488. Sin botas y sus dependencias también sale. Sin abanicar pierde solvencia aun con 219 niveles. Esto identifica sustitutos y una probable dependencia excesiva del trabajo manual. Las ponderaciones de presión y las preferencias de los bots favorecen explícitamente infraestructura. Probar un optimizador independiente que descarte herramientas y navegación, reasigne por retorno marginal y combine recortes con reserva. Medir por separado cobertura al secar y solvencia. No aprobar el 75 % hasta contrastarlo con partidas humanas y búsquedas adversarias.

## Salida y recuperación

Propuesta de **$400.000** por el helicóptero. El menor saldo solvente central sin reserva es $452.512. Al reservar, los tres perfiles inicialmente insolventes llegan con $400.888, $405.587 y $401.140. La holgura es estrecha. El precio enfrenta la renta industrial al gasto social. Los $400.000 son una hipótesis calibrada en la muestra, no una tasación externa.

Anticipar el precio desde la primera automatización. Al 25 % sugerir reservar fondos sin obligación ni pago. Registrar el primer cero real tras aplicar lluvia como hito persistente, incluso si después llueve. Requerir ese hito y caja suficiente, sin exigir opinión, número de compras, tiempo transcurrido ni prestigio. Confirmar la operación y guardar pago y final en una única transición idempotente. La compra cierra el comercio. Idea de remate corporativo para revisión: «Hemos reducido a cero el consumo de agua de Villa Cuenca. La dirección celebrará el logro desde otra cuenca». Sin arte ni implementación.

Si faltan fondos, mantener el hito y las operaciones. No depender de esperar lluvia. Ofrecer primero volver a una copia automática anterior al 25 %, sin sobrescribir el guardado original. Para partidas heredadas sin copia, proponer un contrato de emergencia repetible de procesamiento en seco con refrigeración manual, accesible desde S1 sin capital, agua, mejoras ni reputación mínima. Acreditar el trabajo efectivamente entregado y permitir ceder infraestructura como parte del pago sin destruirla antes de confirmar. Dimensionar el rescate en un piloto propio para evitar otra rutina de espera. Estas salvaguardas no se simularon. No declarar resuelto un bloqueo por el mero hecho de que exista renta pasiva o lluvia. Con B y sin tomas, recuperar apenas 1 % requiere 833,33 segundos de lluvia efectiva repartidos en dos episodios. Sin recarga y con todos los depósitos secos, g=0 y caja cero, la producción actual no ofrece recuperación autónoma.

## Reproducción y fidelidad

Desde la raíz del repositorio, con Node 24 y los módulos originales en sus rutas, ejecutar en PowerShell:

```powershell
node docs/balance/simular.mjs | Set-Content -Encoding utf8 resultados.json
$r = Get-Content resultados.json -Raw | ConvertFrom-Json
$r.Count
$r | Where-Object { $_.rain -eq 1 -and $_.pace -eq 1 -and !$_.omit -and $_.limit -eq 273 } | Format-Table name,B,dry,money,op,k,pct,ready
```

Dos ejecuciones con Node 24.24.0 produjeron JSON idéntico. SHA-256 de stdout UTF-8 con LF sin BOM `90d14d56466b08adf55895c37b50df68c3d82299acf82ba086209e37e20341f8`. Son 126 ejecuciones factoriales, 14 exclusiones/variantes, 63 límites de compra, 7 pruebas de reserva y 63 límites con reserva. Hay aserciones de saldo fluvial, identidad de caja, suma de niveles, número de escenarios y duración mínima de las rutas B que secan. No son 273 jugadores independientes.

- A usa directamente las funciones de precios, dependencias, lotes, estado, estadísticas, trabajadores y presupuesto del juego. B transforma únicamente en memoria. Se modela una partida nueva sin prestigio. Paso de 1 s. Se inicia tras el paseo con el machete y ambas matas, agrupando la limpieza requerida con cada alta. Se incluye rescate del lote y se omiten desvíos de recolección. Cada perfil prioriza compras asequibles según utilidad heurística dividida por (precio+20)^0,36. El experto es una política rápida, no un óptimo probado. El principiante tarda más y reacciona tarde. B incluye preferencias de parada por familia visibles en el script. La variante libre compra todo.
- La carga manual se agrupa por viaje con distancia recta, pulsos rápidos y retorno. B reduce viajes tras automatizar a una ocasión por minuto si hace falta. Los trayectos de trabajadores se aproximan con dos tramos y tiempo de toma. Se conserva el orden de débitos. Puede haber desbordes por entregas en tránsito. Los trabajadores enfrían al llegar. El servicio manual prioriza el servidor más caliente durante tres segundos, sin resolver desplazamiento ni colisiones. Las campañas se modelan por umbral y disponibilidad. El modelo aproxima llegadas de atacantes a uno cada cinco segundos, distribuidos por orden de parcela, conservando umbrales, retirada, penalización y calor. Omite oficina, dispersión y bonificación local de descarga. No sustituye la simulación de fotogramas ni reproduce rutas humanas. La comparación A/B incluye cambios de conducta además de parámetros.
- `min` es tiempo simulado con acciones supuestas, `first` el cruce acumulado y `dry` el primer cero tras lluvia. Cero en estos dos indicadores significa hito no alcanzado. `ready` exige secar y poder pagar. `heat` sigue S1–S10, ignorar lotes sin construir. `snap` recoge minuto, lotes, niveles, caja, ingresos, campañas, río y opinión. `hits` guarda cruces hídricos. `loss` es ingreso perdido por ataques. `spent` agrupa altas y niveles. `ultima` es la última inversión. Las pruebas de sensibilidad son perturbaciones, no climas adicionales existentes.

## Orden de implementación sujeto a aprobación

1. Instrumentar sin afectar guardados. Separar tiempo en misión, decisiones, desplazamiento y operación del prólogo, menús, pérdida de foco e inactividad. Contrastar pausas de entrada de 15/30/60 s con observación. No contar presencia automática en la oficina. Medir intervalos entre decisiones, viajes por fase y saturación de tareas.
2. Probar en un entorno aislado la conservación al ampliar depósitos, entregas simultáneas, lluvia en el último paso, cero con carga en tránsito y orden de prioridades. Contrastar 1 s contra el paso real. Revisar reparto por orden de lote y la posible desventaja de S10. Contrastar B con una curva menos abrupta y redistribución voluntaria.
3. Validar S1, diez altas, servicio térmico, sabotajes, campañas, ahorro y omisión de familias. Comparar rutas con igual cadencia. Rechazar si esperar, estacionarse en oficina o repetir una sola acción domina, si se puede evitar gran parte del catálogo sin coste o si la duración activa cae por debajo de 120 minutos.
4. Probar salida y recuperación antes de integrar. Matriz de caja cero, lluvia, reputación −100, sin stickers, guardados previos con y sin prestigio, carga tras el último litro y doble confirmación. Nunca inferir río seco solo por acumulado. Conservar IDs y almacenamiento anterior. Toda presentación visual requiere PNG y aprobación previa.
5. Tras autorización y con checkout completo, ejecutar npm ci, npm test, npm run lint y npm run build, más partida nueva y guardada en Windows. En esta auditoría se ejecutó solo el laboratorio con los módulos recuperados de GitHub. Faltó el checkout completo para la batería de aplicación. Sin cambios de producción, instaladores, arte, interfaces ni prólogo.
