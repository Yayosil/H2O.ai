# Villa Cuenca · presión social y recuperación

Corte `5b114d2`. Cálculos analíticos sobre estados fijos, sin avance del río ni desplazamiento. Los ejemplos extremos sirven para probar límites, aunque una partida no permanezca en ellos.

## Qué ocurre hoy

En `src/game/types.ts` (1168–1271), la opinión parte de +35 y `src/App.tsx` (2290–2293) la limita a ±100. Sea R el porcentaje de río, d = max(0,1−R/75), g el nivel de greenwashing, s el de subsidio y B las parcelas construidas.

- Industria I = 0,08 max(0,B−3) + 0,04 Σ max(0,hardware−3) + 0,10 tubería + 0,22 acuífero. Solo cuentan parcelas construidas.
- Calor H = promedio de 0, 0,7 o 1,8 según el calor individual esté por debajo de 84, desde 84 o desde 99,5. Sin parcelas vale cero. Añadir servidores fríos diluye este castigo.
- Mitigación M = min(95,18g). Multa sobre producción = 35 max(0,1−R/60) × (1−M/100) %. En seco baja de 35 % a 1,75 % con g=6. Los stickers aún producen 0,5g × multiplicadores antes de multa y ataques aunque todos los depósitos estén secos. El subsidio también multiplica el bruto por 1,32 elevado a s.
- Puntos/s = 0,04 + 0,42g + 0,52s − I − H − 3,2d(1−M/135). Con industria moderada, comprar subsidio es simultáneamente una defensa reputacional y una inversión de ingresos. Con g=s=6 y R=0 aún se recuperan 4,732 puntos/s antes de I y H. Por eso una ruta que omita hardware puede eludir el conflicto.

### Qué conserva la propuesta

En `App.tsx` (2085–2194, 2259–2269) la población objetivo es 0 con opinión ≥0, 2 bajo cero, 3 desde −35 y 5 desde −70. Aparece uno cada 1,8 s si hay plazas y servidores. Se mueve a 38 unidades/s hacia una parcela construida y ataca a distancia ≤8. Volver a cero frena nuevas apariciones. **Para retirar a todos hace falta +12** o dispersarlos individualmente. No reducir al instante un grupo de cinco cuando el objetivo baja a dos. Rocas solo en ataque activo y opinión ≤−90 según el contrato visual.

Cada atacante suma 1,1 puntos de calor/s a su objetivo y recorta 14 puntos porcentuales del ingreso de producción global hasta el suelo de 35 %. Con 2, 3 y 5 atacantes queda 72, 58 y 35 %. El pago adicional por entrega queda fuera de este recorte. El temporizador de 1,1 s y el azar del 45 % controlan el texto de boicot, no el daño. No hay destrucción permanente en este cálculo. La defensa directa usa radio (22 o 30 con Espacio) × (1+0,16 × aura) y suma +5 o +7 por dispersión. Conservar estas reglas y probar vigilancia estacionaria en el punto de aparición, donde el radio base cubre toda la variación inicial. Puede anular ataques a cambio de inmovilizar al operador.

**Recuperación térmica.** En S1 con hardware 1, agua >10 %, soplador 3 y sin asistencia global, la pendiente es 0,11 × 0,84³ − 0,135 − 0,03 = −0,0998 puntos/s. Un atacante invierte la pendiente a +1,0002. Desde 84 tarda unos 15,5 s en reducir la producción a la mitad. Retirado el atacante, bajar de 100 a menos de 99,5 lleva algo más de 5 s y a menos de 84 unos 160,4 s si se repone agua. Sin soplador ni asistencia sube a +0,08 incluso con agua. Dispersar por sí solo no asegura recuperación. El aviso global se apaga cuando el máximo baja de 80, separado de la recuperación productiva local.

## Hipótesis social para probar, pendiente de aprobación

| Parámetro | Actual | Propuesta |
|---|---|---|
| M sobre multa | min(95,18g) | min(60,10g) |
| Recuperación pasiva/s | 0,04 + 0,42g + 0,52s | 0,04 + (0,04g + 0,02s)(1−d) |
| Pérdida/s | I + H + 3,2d(1−M/135) | 0,08I + 0,25H + 0,85d²(1−0,05g) |
| Campaña en segundos de ingreso bruto | 4,5 | 4,5 + 8d² |
| Enfriamiento de campaña | 2,5 s | 30 s |
| Oficina por segundo | (3,5 o 6,5 con Espacio) × (1+0,25 × guantes) | multiplicar lo actual por 1−0,9d² |

Mantener el mínimo de $12, redondeo al entero más próximo y recuperación de 18+4g por campaña. La fuente es `App.tsx` (1966–1977, 2720–2739). El coste toma el bruto teórico, incluso de racks parados. Nunca exigir campaña ni una opinión mínima para escapar.

| Servidores × hardware | Tubería / acuífero | g / s | R % | H | Hoy, puntos/s | Propuesta, puntos/s |
|---|---|---|---:|---:|---:|---:|
| 1 × 1 | 0 / 0 | 0 / 0 | 100 | 0 | +0,040 | +0,040 |
| 4 × 4 | 1 / 0 | 0 / 0 | 100 | 0 | −0,300 | +0,013 |
| 6 × 5 | 4 / 2 | 3 / 2 | 50 | 0 | +0,140 | −0,058 |
| 10 × 8 | 15 / 8 | 6 / 6 | 25 | 0 | −0,772 | −0,570 |
| 10 × 8 | 15 / 8 | 6 / 6 | 0 | 0 | −1,088 | −1,021 |
| 10 × 8 | 15 / 8 | 6 / 6 | 0 | 1,8 | −2,888 | −1,471 |

Con seis servidores del ejemplo, +35 dura unos 10 minutos antes de cruzar cero en la propuesta. A R=25 y máxima industria fría, desde +35 queda un minuto. Al agotarse el río, cinco ataques y g=6 dejan como máximo 0,86 × 0,35 = 30,1 % del bruto sin bonus si todos siguen abastecidos. Una campaña cuesta entonces unos 41,5 s de esa producción. Desde −100 hasta +12, hoy tres campañas máximas separadas 2,5 s bastan con la pendiente fría indicada. Con la propuesta, tres campañas en 60 s dejan −35,24. Aun con fondos ilimitados harían falta ocho en 210 s a esa pendiente sin ayuda directa. En sobrecalentamiento extremo se pierden 44,12 puntos por cada 30 s frente a 42 recuperables. Combinar enfriamiento, intervención directa y ahorro previo. Con guantes al máximo, la oficina turbo todavía aporta 1,4625/s en seco. Probar si estacionarse allí permite abandonar la partida mientras la automatización la completa. Medir tiempo ausente por separado y contrastar con la ruta de vigilancia.

## Señales ambientales y pruebas

Según `docs/CONTINUIDAD.md` (ribera, fauna de sequía, reacciones, herrería y árboles ornamentales), bajo 72/48/25 % cambian los gestos humanos. Los peces caen por separado al 49/46/43/40 %, los primeros cuerpos terrestres y ranas desde 39 % y patos desde 24 %. La pescadería abre al 35 % y cierra por debajo. Bajo 25 % se enfría el horno visual. Vegetación y árboles se degradan gradualmente. Los restos requieren umbral propio y 12–27 s antes de convertirse en huesos. Estos estados visuales se recuperan con el entorno. No contabilizar cada pez como multa adicional ni deducir que el horno bloquea compras por su aspecto.

Probar R a ambos lados de cada umbral, incluidos rebotes de lluvia. Registrar tiempo visible de cada transición, presión, gasto de campaña sobre ingreso efectivo, segundos sin agua, número real de atacantes por parcela y duración hasta recuperar producción. Verificar cargas con opinión −100, caja vacía y servidores secos. Si las rutas normales exigen vigilar un punto fijo, revisar primero la rentabilidad de la atención activa. Mantener las condiciones de manifestación hasta disponer de evidencia jugable.
