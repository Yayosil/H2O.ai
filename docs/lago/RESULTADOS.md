# Lago Abundancia · Informe reproducible

Ejecutar `node --import tsx scripts/audit-lake.ts` desde la raíz. [Supuestos y límites](ECONOMIA.md).

147 simulaciones terminadas; 21 semillas por política (32–52). Medianas excepto los extremos y la pausa máxima entre compras. La primera compra se expresa en segundos.

|Política|Minutos|Mín.–máx.|1.ª compra (s)|Impulsos|Unidades|Manual (%)|Última familia (min)|Pausa máx. (s)|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Casual|149,6|148,9–151,0|24,0|3592|510|1,73|112,5|60|
|Mantener|134,8|133,4–135,8|6,0|16173|560|12,27|102,3|56|
|Activo|129,5|127,5–131,4|3,0|20720|562|15,94|98,4|48|
|Rápido|92,2|91,6–93,3|1,5|44245|627|40,31|70,3|33|
|Automático|155,4|155,4–155,4|6,0|12|563|0,00|117,5|60|
|Estratega|106,6|106,5–107,3|3,0|17069|398|15,93|72,5|93|
|Gastar todo|163,5|163,1–163,9|3,0|26167|885|15,94|144,3|18|

## Minutos acumulados al cerrar cada toma

|Toma|Litros extraídos|Casual|Mantener|Activo|Rápido|Automático|Estratega|Gastar todo|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|1|3.000|4,9|2,9|2,4|1,2|5,7|2,3|2,3|
|2|65.000|11,2|8,3|7,5|4,6|12,0|7,7|7,4|
|3|1.500.000|24,2|19,7|18,3|12,3|25,0|18,8|20,6|
|4|20.000.000|41,2|34,8|32,8|22,6|42,1|32,2|41,9|
|5|260.000.000|63,1|56,0|53,6|38,0|65,7|48,2|70,1|
|6|1.600.000.000|82,3|73,6|70,2|50,5|85,4|60,8|92,6|
|7|9.000.000.000|102,8|92,3|88,7|63,4|107,2|73,6|114,8|
|8|42.000.000.000|122,0|109,8|105,6|75,3|127,0|85,9|135,3|
|9|140.000.000.000|137,1|123,4|118,6|84,7|142,5|97,4|152,3|
|10|320.000.000.000|149,6|134,8|129,5|92,2|155,4|106,6|163,5|

A los 30 minutos el perfil activo ha vaciado el 0,00389 % del lago. Es la razón de mostrar una escala local además del total.

No son tiempos humanos ni pruebas de render. La fila «Automático» sigue comprando después de soltar la palanca. «Gastar todo» es una prueba de estrés adicional.
