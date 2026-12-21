# Lago Abundancia · Gota de presión

Ejecutar `node --import tsx scripts/audit-lake.ts --drops`. Minutos activos hasta cero. Medianas de 21 semillas (32–52) por configuración. Con Turismo y todas las válvulas elegibles del mismo tipo.

|Estrategia|Válvula|Ignorar|A los 2 s|Último paso|Recogidas a los 2 s|
|---|---|---:|---:|---:|---:|
|Casual|Caudal|65,44|63,60|63,59|32|
|Casual|Impulso|69,30|67,00|67,11|34|
|Mantener|Caudal|58,82|57,23|57,18|29|
|Mantener|Impulso|59,52|58,08|58,18|30|
|Activo|Caudal|56,15|54,28|54,41|30|
|Activo|Impulso|56,16|54,28|54,49|30|
|Rápido|Caudal|39,67|38,78|38,79|22|
|Rápido|Impulso|36,99|35,93|35,75|20|
|Automático|Caudal|68,00|65,21|65,47|35|
|Automático|Impulso|72,04|70,86|70,66|38|
|Estratega|Caudal|52,56|51,25|51,27|28|
|Estratega|Impulso|52,25|50,89|50,95|28|
|Gastar todo|Caudal|74,20|73,42|73,33|40|
|Gastar todo|Impulso|73,85|73,05|73,03|40|

882 simulaciones completas, 882 con los tres encargos pagados. Control de un impulso sin compras: 95553 pasos de 50 ms.

Las decisiones de inversión se mantienen; recoger no sustituye compras ni pulsaciones en la simulación. «Automático» deja la palanca tras contratar, pero sigue comprando. El último paso ocurre a los 14,95 s. Son pruebas de economía, no tiempos humanos.
