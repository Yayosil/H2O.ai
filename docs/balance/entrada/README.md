# Villa Cuenca · Nivel de entrada, piloto D

**Vigente a 19 de diciembre:** [Parcelas, PR y cierre del nivel 1](../../qa/CIERRE-VILLA-CUENCA-2026-12-19.md). El informe del día 18 sigue documentando la demanda; su mecanismo de cobro por informes queda sustituido. Se conserva el precio de $100.000: solo si falta caja, Lucas vende el campus por la diferencia. Los simuladores históricos no implementan este final.

**Archivo de experimentos.** [Demanda y resultados históricos, 18 de diciembre](../../qa/AUDITORIA-GAMEPLAY-2026-12-18.md). El simulador de esta carpeta NO representa el juego de main. Desde la raíz usar `node --import tsx scripts/audit-gameplay.ts` para contrastar la demanda. La demo Windows sigue congelada.

**Actualización del 13 de diciembre:** [revisión de acarreo, demanda, lluvia y arte](revision-2026-12-13.md). Las cifras del piloto original se conservan como antecedente, no como estimación del balance actual.

**12 de diciembre · Primera prueba de Villa Cuenca en PC.** El creador detectó saturación al llegar, solapamientos en el paseo y poca actividad con la cubeta. El curso abre solo con la libreta. Esc conserva el acceso a opciones. Tras el paseo aparece el machete, al construir S1 la carga y el aviso local, al alcanzar el nivel 2 los recursos y el minimapa, y desde el 3 las noticias. Cada lote despejado se encarga a Lucas desde la tarea, el personaje o el terreno. S1 sigue gratis. Desde S2 se confirma y cobra el importe de la parcela una sola vez. Las partidas clásicas sin curso mantienen el montaje directo.

**Balance en prueba.** Primera contratación en nivel 5. Ayuda máxima por parcela de niveles 1 a 10 en porcentaje — 0, 0, 0, 0, 10, 18, 24, 30, 35, 40. Se respeta el personal comprado antes del cambio. Mayor demanda y calor en niveles 2–6, con máximo relativo en el 3. Ventilar sin carga recupera importancia. Probar ritmo entre las entregas, tiempo disponible para explorar y duración total antes de seguir ajustando. La simulación histórica de 75,65 minutos es anterior a estos cambios.

## Archivo del piloto previo a la primera prueba

Los tiempos, porcentajes y scripts siguientes corresponden al experimento anterior. Las reglas vigentes están en src/game/entry.ts, src/game/types.ts y src/App.tsx.

**Alcance vigente desde b8c3288 y la nueva decisión del creador.** Villa Cuenca entera dura idealmente 60–90 minutos activos. Abarca el aprendizaje de las mecánicas básicas y diez niveles del personaje. Sustituye la meta previa de dos horas. La cinemática inicial, las pausas, las celebraciones bloqueantes y la ausencia no se computan. El escenario sigue siendo exclusivo para PC. Se presenta un candidato aislado, pendiente de aprobación visual y validación de juego.

[Resultados](resultados.md) · [Simulador](nivel.mjs) · [Controlador del tutorial](tutorial.cjs) · [Pruebas](probar.cjs)

## Ritmo de la ruta equilibrada

Cada ascenso se obtiene por entregas manuales efectivamente admitidas y cobertura de servidores diferentes desde el comienzo. Las tareas sugieren cómo progresar y no obligan a comprar todas las ramas. Solo cuenta agua realmente entregada. Los objetivos de volumen se calibraron considerando el aumento del transporte. Son una alternativa para ensayar, con riesgo de repetición. No se exige tiempo de espera, lluvia, ataques, porcentaje de compras ni una opinión mínima.

|Nivel|Entrada min|Litros acumulados / destinos|Aprendizaje y novedades|Ayuda máxima por parcela|
|---|---:|---:|---|---:|
|1|0|0 / 0|Traje ya hecho, río, paseo, machete, dos matas, S1 gratis, manos|0 %|
|2|2,57|6 / 1|Cubeta, botas, H2 y S2|0 %|
|3|5,98|100 / 2|Radio, guantes, soplador y contratación|10 %|
|4|10,43|300 / 2|Pico, cubeta grande, S3, H3|15 %|
|5|15,87|700 / 3|Hacha, S4, stickers, lágrimas, trabajador II|20 %|
|6|21,93|1.450 / 4|Carretilla, S5, H4, trabajador III|24 %|
|7|29,57|2.800 / 5|S6, subsidios y gestión térmica|28 %|
|8|38,43|4.700 / 6|Turbina térmica, S7, H5 y trabajador IV|32 %|
|9|49,95|8.100 / 7|S8 y S9, H6–7, navegación, carretilla XL, trabajador V|36 %|
|10|59,40|11.800 / 8|S10, H8, trabajador VI, ahorro y huida|40 %|

En el escenario central equilibrado el desenlace llega al minuto 75,65. La lista muestra hasta tres objetivos y conserva logros anticipados. Las pistas a 20 y 45 s son parámetros de ayuda ante falta de progreso. Nunca dan experiencia. El consumidor debe ocultar entradas futuras también en accesos rápidos, rechazar compras prematuras y pausar el mundo durante la presentación. La prueba de recarga serializa solo este estado experimental. Para migrar partidas anteriores se deberá inferir el nivel mínimo por compras y misiones sin reproducir premios antiguos.

## Qué se calculó

- Siete perfiles, tres cadencias y tres intensidades de lluvia dan 63 rutas mixtas. Se añaden siete rutas sin trabajador, siete con abandono del acarreo después de alcanzar el nivel 3 y 35 ensayos con topes de inversión. Se compararon también las mismas 112 condiciones con 50.000 L. Las siete centrales antiguas tardaron 123,45–124,55 min en el modelo D. Las nuevas usan 24.000 L. La equilibrada recibe 720 L de lluvia y retira 24.720 L en 75,65 min, unos 5,45 L/s brutos. La lluvia añade 0,60 L/s durante 600 s de cada 1.800, salvo perturbaciones. Conservar el presupuesto único de operador y trabajadores.
- Se importan costes, referencias de parcelas, geometría, equipo, calor, producción y consumo de types.ts, y toma limitada de riverBudget.ts. El modelo parte de $0. Las altas empiezan vacías, conservan litros al ampliar y respetan las herramientas. El trayecto usa distancia euclídea ×1,22 × ritmo, más carga y descarga. Se atienden centros bajo 50 %, priorizando los aún no visitados y luego la necesidad. Se conserva el sobrante. Ensayo de capacidad base con guantes multiplicada por 1,35 desde nivel 4, por 2 desde 6 y por 2,8 desde 9. La carretilla final llega a 252 L. Es un supuesto para transporte de varias entregas. En la ruta equilibrada se pasó de 239 a 160 viajes al ampliar carga y modificar el punto de reposición. Medir fatiga y rutas reales antes de aceptar.
- La carga industrial relativa por centro es 0,65 + 0,35 × min(1, (sopladores + trabajador)/hardware). El límite conjunto de demanda fresca es min(9,2, 5 + 0,18 × suma de grados de trabajadores) L/s. Se escala consumo y facturación local en la misma proporción. El apoyo gana crédito con el consumo multiplicado por el porcentaje de la tabla y la fracción del grado local sobre el máximo accesible. Nunca se acredita dinero por extracción o desborde. Sin trabajador el máximo de 5 L/s puede penalizar excesivamente al jugador manual. El híbrido tiene ventaja. El protagonista aporta el 71–78 % en las rutas centrales.
- No se emplean tubería ni acuífero. La turbina solo enfría (0,015 puntos/s por grado) y lágrimas aporta 0,01. No hay reinicio. Se utiliza la propuesta social B, con subsidio ×1,09, sin renta autónoma de stickers ni castigo por tuberías. Se conservan los umbrales y la penalización máxima de ataque del 65 %. Las campañas se suspenden si comprometen la reserva bajo 25 % de río. Se eligieron $210.000 para la última compra hipotética. El simulador mide solvencia al agotar el río después de la recarga. No implementa el helicóptero. La propuesta de recuperación y registro permanente del primer cero de B sigue pendiente.
- Cobertura hipotética de 250 grados al excluir 23 de tubería y acuífero. Se necesitan 188 para superar el 75 %. **Las siete rutas aún pueden pagar con un tope de 150.** No confundir las compras habituales con necesidad. No incorporar un candado. Próximo contraste: mayor dependencia del rendimiento sostenido respecto de refrigeración local y reparto, con búsqueda de inversiones mínimas. Probar rescate de caja tras sequía y sin PR. No migrar la capacidad del río de guardados existentes sin preservar porcentajes y validar saldos.

## Límites y reproducción

El paso es 1 s. Se supone una introducción activa de 150 s multiplicada por la cadencia y un intento de compra cada 19–22 s en los perfiles centrales. El reloj incluye operaciones automáticas entre decisiones y no detecta inactividad humana. Los hitos se cronometran por el bucle de simulación. Se omiten colisiones, viajes a tiendas, tiempo exacto de limpieza y animaciones, dispersión directa y oficina. Los ataques usan aproximación por grupos. El controlador y el modelo son pruebas separadas. No es una partida ejecutada en Windows ni una certificación de duración o diversión.

Desde la raíz con Node 24, ejecutar:

```powershell
node docs/balance/entrada/probar.cjs
node docs/balance/entrada/nivel.mjs | node docs/balance/entrada/registro.cjs
$env:LITROS='50000'
node docs/balance/entrada/nivel.mjs
Remove-Item Env:LITROS
```

El verificador de la tabla está destinado al candidato de 24.000 L. Para variantes usar directamente el JSON de nivel.mjs. Los precios y la capacidad se pueden explorar con PRECIO y LITROS. Ninguna prueba escribe en la partida.

## Producción y revisión

Se conserva el canon de hero-motion, traje azul marino, corbata, gafas y pies (90,117) en celdas 180×150. El piloto externo contiene atlas de baile, saludo, hallazgo, cinco objetos y cinco efectos, seis señales de audio originales, trece PNG y montaje de revisión. Utiliza los recursos aprobados como material y no reemplaza los PNG protegidos. La guía de tareas y los títulos se presentan como propuestas. Tras aprobación de los PNG, conectar en un candidato único el controlador con CrayonTodoList, la tienda, audio, render y persistencia. Probar simultaneidad, omisión con Espacio, pérdida de foco, menús y reanudación sin premios repetidos. Comprobar un guardado anterior y otro nuevo en PC y ejecutar npm ci, npm test, npm run lint y npm run build. Sin cambios al prólogo, nivel 2 ni instaladores.
