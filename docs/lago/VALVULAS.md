# Lago Abundancia · Válvulas y Turismo

Ejecutar `node --import tsx scripts/audit-lake.ts --contracts`. Minutos activos hasta cero, mediana de las semillas 32–52.

|Estrategia|Sin extras|Solo Turismo|Turismo + Caudal|Turismo + Impulso|
|---|---:|---:|---:|---:|
|Casual|70,74|69,58|65,44|69,30|
|Mantener|64,15|63,23|58,82|59,52|
|Activo|61,58|60,40|56,15|56,16|
|Rápido|44,17|43,52|39,67|36,99|
|Automático|72,68|72,04|68,00|72,04|
|Estratega|57,28|56,12|52,56|52,25|
|Gastar todo|75,92|75,57|74,20|73,85|

588 simulaciones completas. En 441 se terminaron los tres encargos. Las partidas base no aceptan ninguno.

Se firma al revisar compras, sin cobrar por litros del pasado. Cada válvula elegible recibe el mismo modo al revisar. Se conserva la política de inversión por L/s, sin valorar el bono manual al ordenar compras ni descontar tiempo por pulsar menús. No son partidas humanas.

Control sin compras ni firmas: 95553 pasos de 50 ms. [Condiciones](ECONOMIA.md).
