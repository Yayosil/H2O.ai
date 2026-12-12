# Villa Cuenca · Inventario económico del nivel 1

Base 5b114d2. Tablas calculadas con las funciones de src/game/types.ts (getUpgradeCost, getPlot…Cost, computeDerivedStats, getPlotNatureRemaining) y contrastadas con compras, entregas y producción de src/App.tsx. Moneda en $, tiempo en segundos. Cada secuencia sigue el orden de compra. Los importes acumulados excluyen campañas y otros gastos opcionales.

## Tienda

Precio = parte entera inferior de base × crecimiento elevado al número de niveles previos, descontando solo el nivel inicial de harvest para ese exponente. El paseo da machete 1, cuyo precio de ficha sería 16. Se omite ese desembolso. Cada adquisición exige saldo y el nivel anterior de la propia rama.

| ID | Niveles pagados | Requisito adicional | Base × crecimiento por paso | Costes marginales | Total |
|---|---|---|---|---|---:|
| boots | 1–5 | — | 14 × 1.58 | 14 · 22 · 34 · 55 · 87 | 212 |
| aura | 1–5 | boots 1 | 26 × 1.65 | 26 · 42 · 70 · 116 · 192 | 446 |
| gloves | 1–5 | aura 1 | 34 × 1.72 | 34 · 58 · 100 · 173 · 297 | 662 |
| fastnav | 1 | gloves 5 | 1400 × 1 | 1400 | 1400 |
| harvest | 2–5 | — | 12 × 1.72 | 12 · 20 · 35 · 61 | 128 |
| pipe | 1–15 | harvest 5 | 180 × 1.48 | 180 · 266 · 394 · 583 · 863 · 1278 · 1891 · 2799 · 4143 · 6132 · 9075 · 13432 · 19879 · 29422 · 43544 | 133881 |
| aquifer | 1–8 | pipe 1 | 420 × 1.78 | 420 · 747 · 1330 · 2368 · 4216 · 7504 · 13358 · 23778 | 53721 |
| turbine | 1–10 | aquifer 1 | 1100 × 1.65 | 1100 · 1815 · 2994 · 4941 · 8153 · 13452 · 22197 · 36625 · 60431 · 99712 | 251420 |
| tears | 1–10 | — | 22 × 1.56 | 22 · 34 · 53 · 83 · 130 · 203 · 317 · 494 · 771 · 1203 | 3310 |
| greenwash | 1–6 | tears 1 | 34 × 1.65 | 34 · 56 · 92 · 152 · 252 · 415 | 1001 |
| subsidy | 1–6 | greenwash 1 | 180 × 1.82 | 180 · 327 · 596 · 1085 · 1974 · 3594 | 7756 |
| scythe | 2–3 | — | 16 × 2.2 | 35 · 77 | 112 |
| pickaxe | 1–3 | — | 28 × 2.3 | 28 · 64 · 148 | 240 |
| axe | 1–3 | — | 42 × 2.4 | 42 · 100 · 241 | 383 |

Globales = 454672. operator 2720, extraction 439150, greenwashing 12067, utilities 735.

## Concesiones y producción

Todas requieren paseo, limpieza de dos matas y construcción de la parcela anterior salvo S1. Se indica el obstáculo adicional. El alta fija 76 % de agua (19,76 L), 6 de calor, hardware 1 y auxiliares 0. El agua inicial de las diez altas suma 197,6 L sin cargo al río.

Ingreso base por segundo en hardware h de parcela i = [0,45 min(h,4) + 2,4 max(h−4,0)] × [1 + 0,38(i−1)]. La tabla presupone servicio continuo, prestigio y subsidio cero, sin multa, intervención ni ataques. Recuperación simple de cada inversión = coste / incremento de ingreso frente al estado inmediatamente anterior, sin sumar requisitos. Son comparaciones marginales, no tiempos de compra.

| Parcela | Extra | Alta | Altas acumuladas | $/s en H1 → H8 | Recuperación del alta en H1 (s) |
|---|---|---:|---:|---|---:|
| S1 | — | 0 | 0 | 0.45 · 0.9 · 1.35 · 1.8 · 4.2 · 6.6 · 9 · 11.4 | 0 |
| S2 | — | 22 | 22 | 0.621 · 1.242 · 1.863 · 2.484 · 5.796 · 9.108 · 12.42 · 15.732 | 35.427 |
| S3 | roca | 65 | 87 | 0.792 · 1.584 · 2.376 · 3.168 · 7.392 · 11.616 · 15.84 · 20.064 | 82.071 |
| S4 | árbol | 150 | 237 | 0.963 · 1.926 · 2.889 · 3.852 · 8.988 · 14.124 · 19.26 · 24.396 | 155.763 |
| S5 | roca | 320 | 557 | 1.134 · 2.268 · 3.402 · 4.536 · 10.584 · 16.632 · 22.68 · 28.728 | 282.187 |
| S6 | árbol | 680 | 1237 | 1.305 · 2.61 · 3.915 · 5.22 · 12.18 · 19.14 · 26.1 · 33.06 | 521.073 |
| S7 | roca | 1400 | 2637 | 1.476 · 2.952 · 4.428 · 5.904 · 13.776 · 21.648 · 29.52 · 37.392 | 948.509 |
| S8 | árbol | 2800 | 5437 | 1.647 · 3.294 · 4.941 · 6.588 · 15.372 · 24.156 · 32.94 · 41.724 | 1700.061 |
| S9 | roca | 5600 | 11037 | 1.818 · 3.636 · 5.454 · 7.272 · 16.968 · 26.664 · 36.36 · 46.056 | 3080.308 |
| S10 | árbol | 11000 | 22037 | 1.989 · 3.978 · 5.967 · 7.956 · 18.564 · 29.172 · 39.78 · 50.388 | 5530.417 |

## Las 190 mejoras locales

Se requiere parcela construida. Las tres ramas son independientes. H = hardware, C = soplador y T = transportista (tankLevel). El multiplicador de precio según i es 1 + 0,25(i−1) en H y 1 + 0,22(i−1) en C y T. Se redondea hacia abajo al final. Bases 14, 16 y 15 con crecimiento 1,68, 1,62 y 1,6 por compra previa, respectivamente.

| Parcela | H2 → H8 | Retorno H2 → H8 (s) | C1 → C6 | T1 → T6 | Total local |
|---|---|---|---|---|---:|
| S1 | 14 · 23 · 39 · 66 · 111 · 187 · 314 | 31.111 · 51.111 · 86.667 · 27.5 · 46.25 · 77.917 · 130.833 | 16 · 25 · 41 · 68 · 110 · 178 | 15 · 24 · 38 · 61 · 98 · 157 | 1585 |
| S2 | 17 · 29 · 49 · 82 · 139 · 234 · 393 | 27.375 · 46.699 · 78.905 · 24.758 · 41.969 · 70.652 · 118.659 | 19 · 31 · 51 · 82 · 134 · 217 | 18 · 29 · 46 · 74 · 119 · 191 | 1954 |
| S3 | 21 · 35 · 59 · 99 · 167 · 281 · 472 | 26.515 · 44.192 · 74.495 · 23.438 · 39.536 · 66.525 · 111.742 | 23 · 37 · 60 · 97 · 158 · 257 | 21 · 34 · 55 · 88 · 141 · 226 | 2331 |
| S4 | 24 · 41 · 69 · 116 · 195 · 327 · 550 | 24.922 · 42.575 · 71.651 · 22.586 · 37.967 · 63.668 · 107.087 | 26 · 43 · 69 · 112 · 182 · 296 | 24 · 39 · 63 · 101 · 163 · 261 | 2701 |
| S5 | 28 · 47 · 79 · 132 · 223 · 374 · 629 | 24.691 · 41.446 · 69.665 · 21.825 · 36.872 · 61.839 · 104.001 | 30 · 48 · 78 · 127 · 207 · 335 | 28 · 45 · 72 · 115 · 184 · 295 | 3076 |
| S6 | 31 · 52 · 88 · 149 · 250 · 421 · 708 | 23.755 · 39.847 · 67.433 · 21.408 · 35.92 · 60.489 · 101.724 | 33 · 54 · 88 · 142 · 231 · 374 | 31 · 50 · 80 · 129 · 206 · 330 | 3447 |
| S7 | 35 · 58 · 98 · 165 · 278 · 468 · 786 | 23.713 · 39.295 · 66.396 · 20.96 · 35.315 · 59.451 · 99.848 | 37 · 60 · 97 · 157 · 255 · 414 | 34 · 55 · 89 · 142 · 228 · 364 | 3820 |
| S8 | 38 · 64 · 108 · 182 · 306 · 515 · 865 | 23.072 · 38.859 · 65.574 · 20.719 · 34.836 · 58.629 · 98.474 | 40 · 65 · 106 · 172 · 279 · 453 | 38 · 60 · 97 · 156 · 249 · 399 | 4192 |
| S9 | 42 · 70 · 118 · 199 · 334 · 562 · 944 | 23.102 · 38.504 · 64.906 · 20.524 · 34.447 · 57.962 · 97.36 | 44 · 71 · 115 · 187 · 304 · 492 | 41 · 66 · 105 · 169 · 271 · 434 | 4568 |
| S10 | 45 · 76 · 128 · 215 · 362 · 608 · 1022 | 22.624 · 38.21 · 64.354 · 20.268 · 34.125 · 57.315 · 96.342 | 47 · 77 · 125 · 202 · 328 · 531 | 44 · 71 · 114 · 183 · 292 · 468 | 4938 |

Costes totales H, C y T = 16055 · 8737 · 7820. Locales = 32612. Altas = 22037. Mejoras = 487284. **Capital invertido para comprar todo = 509321.**

## Beneficios y recuperación según el estado

Se distingue la tarifa teórica de la caja realizable. En cada servidor, multiplicar la tarifa por 1,32^subsidy × 2^prestigio y por su disponibilidad (0 con agua ≤0,5 %, 0,5 con agua suficiente y calor ≥99,5, 1 en otro caso). Añadir el ingreso verde. Aplicar multa ambiental y la bonificación local del servidor atendido. Multiplicar por max(0,35, 1−0,14 × atacantes efectivos). Los premios manuales y de desbroce se añaden aparte. Diez H8 suman 308,94/s de base, o 1650,12/s con ambas ramas económicas al máximo, sin multiplicador de prestigio, multa, ataque ni intervención. S10 H1 sola tarda 92,17 minutos en cubrir el alta. El paquete alta + H2–H8 cuesta 13456 y devuelve su coste en unos 267 s a plena carga una vez terminado. Esa diferencia premia acumular antes de abrir.

Para cada coste marginal C de las tablas, el retorno de una mejora indirecta es el primer instante en que la caja adicional acumulada respecto a repetir el mismo escenario sin ella cubre C. Comparar igual clima, ataques y acciones, descontando costes inducidos. Si no mejora el flujo, no se amortiza por dinero en ese escenario. Usar estas reglas para cuantificar el valor específico:

- **Operador.** boots da 94 × (1 + 0,14 n) unidades/s, multiplicadas por 0,36 en maleza. aura multiplica los radios de estación y dispersión por 1 + 0,16 n. fastnav ordena caminar a destinos, sin aportar velocidad por sí mismo. El ahorro monetario es nulo si se repite el mismo recorrido efectivo a igual velocidad. Para una ruta manual de duración T y carga B, el beneficio directo por segundo es B(0,2 + 0,1h) × 2^prestigio / T. Dividir cada precio por la diferencia entre tasas de ruta para estimar el retorno del acarreo sin contar producción recuperada.
- **Carga.** harvest 1–5 da 6/14/24/40/60 L y 3/5/8/14/20 L por pulso. gloves multiplica capacidad por 1 + 0,1 n y pulso por M = 1 + 0,25 n, con redondeo. Recoger cada 0,48 s o 0,25 con Espacio. Descargar max(3, techo(0,34 × capacidad × M)) cada 0,26/0,16 s. Enfría 76 M puntos por depósito equivalente. Abanicar sin carga quita 6/12 puntos por segundo × M y en oficina se obtienen 3,5/6,5 de opinión por segundo × M. El multiplicador local es 1,45/1,8 al descargar y 1,25/1,5 al abanicar. Se cobra todo el volumen vertido incluso si el depósito desborda. Revisar esa recompensa antes de encarecer el equipo.
- **Automatización.** Con pipe ≥1, el flujo pedido es (10 pipe + 85 turbine) × 1,6^aquifer × 2^prestigio L/s. Solo se acredita el 35 % del caudal autorizado dividido a partes iguales, sujeto al tope de los depósitos. En una red ya abastecida, comprar más caudal no genera renta industrial adicional. Puede anticipar tanto la sequía como la multa. Solo las tres ramas automáticas cuestan 439022, el 90,1 % del presupuesto de mejoras.
- **Agua y refrigeración.** Capacidad K = 26 + 5(h−1) L. Drenaje en L/s = [0,28 + 0,135(h−1) + 0,0019 × calor] × [1 + 0,08(i−1)]. Con C de soplador, calor/s = (0,11 + 0,065(h−1))(1 + 0,04(i−1)) × 0,84^C − 0,045 C − asistencia. Restar 0,03 si agua >10 %, sumar 0,55 + 0,08(h−1) si ≤0,5 % y 1,1 por atacante local. Asistencia = 0,035 por cada uno de los cinco primeros tears, 0,14 por cada uno posterior y 0,22 por turbine. Las fichas de 0,04 y 0,25 difieren del cálculo. Si se evita de forma continua la penalización térmica en un servidor con tarifa efectiva plena R, se recupera cada inversión en 2 × precio / R segundos de penalización evitada. No imputar ese beneficio si ya estaba frío.
- **Transporte.** tankLevel contrata o mejora un trabajador, sin salario periódico ni aumento de K. Velocidades 32/52/66/92/114/142, cargas 7/10/13/17/22/30 L, recogida 0,45 s y enfriamiento de 28 puntos por depósito equivalente. Para distancia de ida D siguiendo los giros, caudal aproximado = carga / (2D/velocidad + 0,45), sujeto a saldo y a discretización. Si evita el apagado, necesita precio / R segundos de funcionamiento recuperados. Si el flujo pasivo ya cubre todo, puede limitarse a desperdiciar agua.
- **Relaciones públicas.** greenwash suma 0,5/s por nivel antes de multiplicadores, 0,42 opinión/s y mitigación min(95,18 n) % sobre la multa máxima de 35 % que crece linealmente bajo 60 % de río. El sexto nivel aporta solo 5 puntos extra de mitigación. Sin multa ni otros multiplicadores, cada nivel recupera su precio en 68/112/184/304/504/830 s, incluso con servidores apagados. subsidy suma 0,52 opinión/s y multiplica la renta ordinaria por 1,32 cada vez. Recuperación = precio / (0,32 × renta efectiva anterior). Con S1 H1 y greenwash 1 estables, tarda 592/815/1125/1552/2139/2950 s respectivamente. Campaña consumible cada 2,5 s por max(12, redondeo de 4,5 × renta bruta), devuelve 18 + 4 greenwash puntos hasta +100. Valorar por pérdidas evitadas. No hay rama específica de blindaje.
- **Herramientas.** Radios 0/36/54 para machete y 0/28/44 para pico y hacha. Rescate por objeto 0/0/1, 0/3/6 y 0/5/10 respectivamente. Hay 434 matas, 14 rocas y 16 árboles en WORLD_OBSTACLES. El machete 2+3 recupera 112 con 112 matas restantes. El pico 2 y 3 necesitarían 22 y 50 rocas respectivamente por incremento marginal, el hacha 20 y 49 árboles. Ni siquiera el mapa intacto cubre esas inversiones por rescate. Su valor restante es el tiempo ahorrado. Pico 1 habilita S3 y hacha 1 habilita S4.

## Cómo verificar el objetivo de tres cuartas partes

Contar 85 niveles globales menos manos y machete gratuito, más 190 locales. Medir al primer agotamiento real y de nuevo antes de pagar la salida. El denominador fijo es 273, por lo que 205 niveles equivalen al 75,09 %. Registrar aparte altas, consumibles y dinero desembolsado. No descontar las ramas ignoradas ni contar compras posteriores como necesarias para secar.

Publicar además la media de las siete fracciones de cobertura, operador /16, extracción /37, greenwashing /22, herramientas /8, hardware /70, sopladores /60 y transporte /60. La media reduce el sesgo de las diez réplicas. Para medir utilidad estratégica, repetir cada ruta suprimiendo por turno el último nivel comprado de cada rama y sus dependencias, con reasignación del capital liberado y mismas condiciones. Medir cambios en minutos hasta el final, saldo, apagados y fallos de escape. Reportar qué familias tienen sustitutos y repetir con combinaciones de recortes. Una ruta barata que sigue funcionando con muchas menos compras refuta la necesidad aunque el bot de referencia compre todo. Estas pruebas de necesidad son criterios para validar candidatos, no resultados observados ni condiciones de desbloqueo.
