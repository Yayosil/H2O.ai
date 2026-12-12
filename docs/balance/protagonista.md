# Propuesta C · El protagonista dirige el acarreo

Base 3365037. Hipótesis para revisión, sin cambios de juego. Sustituir el protagonismo del bombeo pasivo de B por entregas que resuelvan problemas locales. Los resultados de duración, solvencia y cobertura de B no se trasladan a C.

## Por qué revisar los canales

Interpreto canales como la tubería clandestina y sus multiplicadores. En la versión actual, una sola tubería pide 10 L/s y reparte hasta 3,5 L/s útiles antes de desbordes. S1 H1 a calor 6 consume 0,2914 L/s. Un solo asalariado inicial en S1 mueve en promedio 7 / (2 × 252 / 32 + 0,45) = 0,432 L/s. Ambas alternativas pueden sustituir al protagonista por sí solas. No hay nivel de personaje independiente. La tienda comprueba dependencias y presenta requisitos futuros.

## Escalera provisional

Los hitos conceden nivel una sola vez, sin comprar experiencia ni subir por tiempo, por verter sobrantes o por pulsaciones repetidas. Las entradas de la tercera columna aparecen al subir, siempre respetando dependencias. Los límites de apoyo corresponden al trabajador de mayor grado permitido, aplicados a cada servidor contratado, nunca a la producción de dinero.

| Nivel | Hito propuesto | Revelación | Máximo de apoyo |
|---|---|---|---|
| 1 | Paseo y machete de Paco | Manos, limpieza y S1 gratuita | 0 % |
| 2 | Primera entrega útil a S1 | Cubeta 14 L, botas, H2 y S2 | 0 % |
| 3 | Abastecer S2 manualmente | Radio, guantes, soplador y primer trabajador | 10 % |
| 4 | Primera entrega manual con un trabajador en servicio | Pico, S3, cubeta 24 L y H3 | 15 % |
| 5 | Producir con tres servidores abastecidos | Hacha, S4, trabajador II e imagen corporativa inicial | 20 % |
| 6 | Entregar en cuatro parcelas distintas desde el inicio | Carretilla 40 L, H4, trabajador III y S5 | 24 % |
| 7 | Cinco centros produciendo a la vez | S6, refrigeración avanzada y subsidios | 28 % |
| 8 | Seis centros en producción | S7, H5, trabajador IV | 32 % |
| 9 | Siete centros operativos y río al 50 % o menos | S8–S9, H6–7, trabajador V, navegación y carretilla 60 L | 36 % |
| 10 | Ocho centros operativos y río al 25 % o menos | S10, H8 y trabajador VI | 40 % |

Evitar que la primera contratación sea obligatoria permitiendo también subir a nivel 4 al mantener S1 y S2 en producción tras una segunda ronda de reparto manual. Los hitos hídricos deben validarse por su riesgo de espera. Si causan estancamiento, usar como alternativa la primera ruta de reparto eficiente entre dos centros y después tres. No exigir que todos estén calientes, que ocurra un sabotaje o que el jugador pierda dinero. Asegurar capacidad de completar cada hito con la tienda del nivel anterior.

Topes de botas, radio y guantes por nivel 1–10, sujetos a la aparición de cada rama, 0/1/1/2/2/3/3/4/5/5. Sopladores desde nivel 3, máximo min(6,nivel−2). Herramientas II y III a partir de 6 y 8. Revelar lágrimas y stickers a nivel 5 en orden. Sus niveles máximos son min(máximo de ficha, 2 × (nivel−4)). Subsidio desde 7 con dos grados adicionales disponibles por nivel. Navegación desde 9 requiere guantes 5. Mantener disponibles las funciones gratuitas de defensa y relaciones públicas. Ocultar precios, nombres, tarjetas y niveles futuros en todos los accesos, incluidos atajos. Usar la misma regla al comprar. Conservar las adquisiciones antiguas y asignar como mínimo el nivel de su mejora más avanzada sin repetir recompensas.

## Ensayo de capacidad

Ejecutar `node docs/balance/acarreo.mjs` desde la raíz con Node 24. Veinte combinaciones de cinco estados, dos distancias y dos hipótesis de recuperación. Se usan capacidades, pulsos, velocidad, geometría, datos de los trabajadores y consumo de `types.ts`. Calor fijo 6, sin ataques. Distancia recta o 35 % adicional para el jugador. Los trabajadores siguen el recorrido en ángulo. Se suma el menor de demanda y oferta por lote. Son promedios de capacidad, sin modelar llegadas discretas, colisiones, solapamiento de servicios o depósitos vacíos.

| Nivel | Centros y hardware | Consumo L/s | Trabajadores actuales útiles sin tubería L/s | Apoyo C L/s | Protagonista C L/s |
|---|---|---:|---:|---:|---:|
| 1 | 1 × H1 | 0,291 | 0 | 0 | 0,291 |
| 3 | 2 × H2 | 0,887 | 0,759 | 0,089 | 0,798 |
| 5 | 4 × H3 | 2,515 | 2,280 | 0,503 | 2,012 |
| 8 | 7 × H5 | 7,217 | 7,217 | 2,309 | 4,907 |
| 10 | 10 × H8 | 16,815 | 16,815 | 6,726 | 10,089 |

La tabla supone todos los trabajadores disponibles y sin recuperación interna. En C conviene despachar cargas pequeñas según consumo real acumulado y hueco previsto. Evitar retirar agua para desecharla. Mantener el presupuesto común de río, descontar solo litros recogidos y respetar carga en tránsito. Las entregas manuales enfrían 76 × potencia frente a 28 puntos del trabajador por depósito equivalente. Conservar esa ventaja y pagar únicamente litros admitidos. Así el jugador decide entre salvar un servidor caliente, abastecer el más rentable o repartir por la ruta corta.

Con diez servidores el acarreo puro al 60 % exigiría 6,73 cargas equivalentes de 90 L por minuto. Es una estimación optimista del esfuerzo porque cada depósito H8 admite solo 61 L. Probar conservar el sobrante para la siguiente parada. La variante circuito=1 ensaya reutilizar internamente parte del agua, limitando demanda fresca a 6,85 L/s en el conjunto, prorrateada entre servidores, sin creación de agua ni bombeo adicional. En H8 implica recuperar 59,3 % del consumo, quedando 2,74 L/s de apoyo y 4,11 manuales. Eso equivale a 2,74 cargas completas por minuto. No establecer una cuota obligatoria de viajes. Esta variante necesita verificar balances de depósitos, arranque y posibilidad de alcanzar los hitos; no se ha probado en una partida completa.

## Decisiones que requieren autorización

1. Retirar la extracción autónoma de pipe y el multiplicador de aquifer. Conservar identificadores y recursos. Evaluar reutilizar la tubería solo como distribución de agua ya transportada y la turbina solo como recuperación térmica, sin toma propia. Evitar dos redes de suministro paralelas.
2. Retirar la renta fija de stickers con servidores parados si se aprueba una vía de recuperación de caja. Mantener su utilidad social. Conservar trabajadores, herramientas, navegación y sopladores hasta evaluar el reparto manual.
3. Mantener 273 niveles como referencia histórica. Si se retiran las dos ramas de 15 y 8 niveles sin sustitutos, quedan 250 y la meta pasa a 188. Si solo cambia la función, recalcular según las compras que permanezcan. Comparar con y sin cada familia, sin exigir un porcentaje dentro del juego.

Próximo ensayo tras autorización: enfrentar acarreo activo, solo trabajadores e híbrido en cada tramo, medir litros admitidos por fuente, dinero neto, tiempo caminando, calor, ociosidad, desbloqueos y recuperación de guardados. Comprobar que la ruta híbrida supera a ambas alternativas, que la contribución manual sigue siendo mayoritaria en operación plena y que el ritmo no obliga a repetir el mismo viaje durante dos horas. Los cambios de presentación deben pasar por la aprobación visual previa.
