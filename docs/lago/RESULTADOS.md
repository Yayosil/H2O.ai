# Lago Abundancia · Informe reproducible

Ejecutar `node --import tsx scripts/audit-lake.ts` desde la raíz. [Supuestos y límites](ECONOMIA.md).

147 simulaciones terminadas; 21 semillas por política (32–52). Medianas excepto los extremos y la pausa máxima entre compras. La primera compra se expresa en segundos.

|Política|Minutos|Mín.–máx.|1.ª compra (s)|Impulsos|Unidades|Manual (%)|Última familia (min)|Pausa máx. (s)|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Casual|70,7|70,0–72,2|23,0|1701|398|1,71|50,5|45|
|Mantener|64,2|63,8–64,6|5,5|7699|448|12,26|44,9|48|
|Activo|61,6|61,1–62,8|2,8|9860|443|15,91|43,0|42|
|Rápido|44,2|43,4–44,9|1,4|21203|452|40,35|32,1|27|
|Automático|72,7|72,7–72,7|5,5|12|418|0,00|52,8|50|
|Estratega|57,3|56,8–57,5|2,8|9187|375|16,06|37,2|69|
|Gastar todo|75,9|75,9–76,0|2,8|12160|846|16,18|68,6|12|

## Minutos acumulados al cerrar cada toma

|Toma|Litros extraídos|Casual|Mantener|Activo|Rápido|Automático|Estratega|Gastar todo|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|3.000|3,3|1,9|1,6|0,9|3,1|1,6|1,6|
|2|65.000|6,9|5,1|4,6|2,9|6,8|4,5|4,4|
|3|1.500.000|14,1|11,3|10,5|7,0|13,9|10,8|11,1|
|4|20.000.000|22,7|19,1|18,0|12,3|22,8|18,2|22,2|
|5|260.000.000|33,3|28,7|27,3|19,0|33,9|26,5|37,0|
|6|1.600.000.000|41,5|36,4|34,7|24,3|42,6|32,9|48,5|
|7|9.000.000.000|49,9|44,2|42,2|29,7|51,6|39,4|59,2|
|8|42.000.000.000|58,3|52,0|49,9|35,4|60,1|45,6|67,3|
|9|140.000.000.000|65,2|58,4|56,0|40,1|67,0|51,8|72,7|
|10|320.000.000.000|70,7|64,2|61,6|44,2|72,7|57,3|75,9|

A los 30 minutos el perfil activo ha vaciado el 0,15701 % del lago. Es la razón de mostrar una escala local además del total.

No son tiempos humanos ni pruebas de render. La fila «Automático» sigue comprando después de soltar la palanca. «Gastar todo» es una prueba de estrés adicional.

Prueba adicional: un impulso, cero compras y ninguna otra entrada. Tiempo hasta la última gota: **79 min 37,65 s**. Tope: 80 minutos activos desde el primer impulso.
