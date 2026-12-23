# Pruebas

`npm test` corre las suites de `tests/suites`, cada una en un juego nuevo y con semilla fija, y la prueba de música. `node tests/run.cjs aim` corre solo las suites que coinciden con el filtro. `npm run balance 40` simula 400 partidas por dificultad.

## Versión 29 · Reorganización y disparo en ejes

- **Reorganización.** Se compararon 140 escenarios con semilla fija entre la versión 28 y la nueva. Las 143 millones de llamadas al canvas y el estado final coincidieron. En Chrome, 12 escenas dieron los mismos píxeles.
- **Navegador.** Chrome de escritorio con teclado y mouse, y emulación de iPhone 13 con dos dedos. También se abrieron `src/index.html` y el HTML offline desde el disco. Una partida guardada en la versión 28 continúa igual.
- **Rivales trabados.** Un rival detrás de una esquina podía ir y venir entre dos puntos sin acercarse. Ya no vuelve al punto que acaba de alcanzar.
- **Sin disparo automático.** Los diez personajes disparan solo al apuntar, y pueden hacerlo entre oleadas, en salas despejadas y en la base. Probado en Chrome con teclado, mouse y dos dedos.
- **Balance.** El jugador automático ahora apunta a mano, en ejes. En 400 partidas por modo supera 1,37 pisos en Normal y 0,34 en Pesadilla. No se compara con versiones anteriores, donde el bot usaba el disparo automático.

- **Animaciones.** 160 partidas con las mismas semillas dieron 1,3 millones de pasos idénticos antes y después, sin contar el dibujo. Se revisaron tiras de cuadros de personajes, enemigos, jefes, gatos y pantallas.
- **Imágenes.** De 52,8 a 10,4 MB. La carga a 20 Mbps bajó de 21,8 a 5,7 segundos. Con el procesador seis veces más lento, la sala cargada pasó de 56 a 59 cuadros por segundo y el peor cuadro de 249 a 111 ms.
- **Fondos y resolución.** Fondos a 2560 × 1440 y lienzo de hasta 3024 × 1701. En una pantalla Retina con chip M5 mantiene 60 cuadros por segundo, y 59 simulando un celular. Los fondos de los pisos 2 a 5 se bajan después de abrir el menú. La carga a 20 Mbps queda en 6,8 segundos.
- **Bloques.** El dibujo se corrió hasta donde se detienen los pies, y todo se ordena por profundidad. `walls.js` lo comprueba en las 16 salas y sus reflejos. Las colisiones no cambiaron.
- **Íconos.** 25 objetos redibujados, en `especiales.png`. Ya no quedan íconos dibujados por código.
- **Jefes.** Nueve jefes y la segunda fase del final, con cuatro o cinco poses cada uno (`jefe0.png` a `jefe9.png`).
- **Marcha en diagonal.** Cada personaje suma dos cuadros por diagonal con la otra pierna, al pie de su hoja.
- **Ventana de 1600 píxeles.** El juego se dibujaba chico en una esquina si la ventana medía justo eso. Corregido.
- **Safari.** Probado con el motor WebKit 27.2 en escritorio y como iPhone 13. Falta un teléfono físico.

El margen de impacto está en `aimAssist` en `src/js/game/aim.js`. La puntería libre reemplazó la inclinación de los tiros.

# Historial

Los comandos y archivos de estas notas son los de cada versión.

## Fase 1 · Revisión 0.5

- Ejecutar node validar.cjs desde la raíz del proyecto. Incluye expansion.js y fase1.js. Prueba las 61 fichas con sus efectos, el perfil anterior sin partida compatible, 9 afinidades, 8 temas, 4 combos, precios, reanudación, ambos resultados de Espermatrago, el cambio de ranura y Munchkin.
- Ejecutar node balance.cjs 5 para simular 45 partidas por dificultad. El bot elige la primera opción accesible y usa habilidades sin planificación. En esta revisión registró 3 victorias en Normal y 0 en Pesadilla. Se necesita probar el balance con personas.
- Ejecutar python build.py para crear Hodor-Contraataque.html. En Chromium se verificaron la página fuente en pantalla táctil emulada y la compilación de escritorio servida en local. Se probaron la selección, el combate, el consumo de whey, el inventario y el Archivo. Quedan pendientes dispositivos físicos y Safari.

## Primera expansión

## Resultados

- La versión recibida pasó node validar.cjs antes de editar. En sus nueve victorias la mediana del reloj de juego fue de 3 min 13 s.
- Diez ejecuciones de la simulación ampliada completaron 180 partidas con 176 victorias y 4 derrotas. La mediana de las victorias fue de 2 min 56 s. La comparación es orientativa. Se añadieron tres héroes y el jugador automático busca un camino hacia los enemigos si se demora en una sala. Los menús quedan fuera del reloj.
- validar.cjs ejecuta también expansion.js. Se comprueban los efectos de los 54 objetos, las cinco sinergias, los 12 enemigos comunes, ambas fases de cada uno de los diez jefes, los siete poderes, los desbloqueos, la rotación de los 75 diálogos y la conectividad de los 16 diseños en ambas orientaciones.
- El perfil de prueba fue generado con el código base en una tienda del tercer piso con Odella. Se conservaron el botín, el diálogo, el jefe clásico, las victorias y los recuerdos. Se comprobó además que la variante elegida se mantiene al continuar.
- En Chromium con red desactivada se revisaron la selección, el Archivo, el combate, la pausa y el botín en escritorio de 1366 × 768 y modo táctil horizontal de 844 × 390. Se comprobaron los cinco toques de debug, el aislamiento de su guardado y la recuperación de una partida normal tras recargar. No se registraron errores de página.

## Alcance

Chromium bloqueó abrir rutas file:// en el entorno de prueba. Se verificó el HTML autocontenido cargándolo en memoria y luego mediante una ruta local interceptada por Playwright, sin conexión a un servidor. No se probó en teléfonos físicos, Safari ni Firefox. La persistencia al abrir archivos locales depende del navegador, el perfil y la ubicación del archivo. Conservá una copia de la versión anterior antes de reemplazarla.

El equilibrio se evaluó con simulaciones. Conviene contrastarlo con partidas humanas. Los iconos y enemigos adicionales usan formas y degradados dibujados por Canvas, con menos detalle que las ilustraciones PNG originales. Fahrmut, Fede y Colo usan sus sprites de amigos con movimiento vertical al caminar.

## Música

Los seis MP3 se decodificaron con FFmpeg. La medición EBU R128 dio de −14,6 a −14,3 LUFS integrados, con pico verdadero máximo de −1,5 dBFS. El programa probar-musica.cjs simula la API Web Audio para comprobar el cambio de pistas, el estribillo de jefe, la pausa, el control de volumen y la visibilidad de la pestaña. Estas pruebas no verifican la reproducción en altavoces reales.

## Escala, proyectiles y dificultad

Comparación con node balance.cjs, con diez semillas por modo y seis héroes por semilla. Cada versión usa las mismas semillas iniciales. Las acciones y las tiradas aleatorias divergen al cambiar los encuentros.

| Modo | Victorias antes | Victorias ahora | Media de victorias antes | Media ahora |
|---|---:|---:|---:|---:|
| Normal | 60/60 | 49/60 | 174 s | 172 s |
| Pesadilla | 55/60 | 20/60 | 202 s | 200 s |

La simulación sirve para comparar versiones. El bot reacciona en intervalos de 10 ms y elige la primera recompensa. Los porcentajes no predicen la dificultad para jugadores humanos. El jugador real conserva sus controles, inventario y partidas locales.

Se revisaron escenas preparadas en Canvas con interfaz táctil y los sprites del juego, incluyendo la base del tercer piso, la carga, el aviso en cruz, el impacto y los disparos de jefe. Las pruebas de validar.cjs verifican escala, posiciones de entrada, bordes del daño, frenado ante coberturas y descarga de segunda fase. No se midió el rendimiento en un teléfono físico.

## Fede C

La versión actual cuenta con 7 personajes y 68 diálogos. Las pruebas anteriores de balance corresponden a los seis personajes disponibles en ese momento. Se verificaron la selección, las cuatro poses del fotógrafo, el guardado de la sala de amigos, el anfitrión de perfiles anteriores, el aumento de daño del Flash y su caducidad. Se revisaron escenas preparadas en Canvas. No se probó en un celular físico.

## Revisión de enemigos y bestiario

Se ejecutó node balance.cjs antes y después con los siete personajes y las mismas diez semillas iniciales por modo. Son 140 partidas por versión. El comportamiento y las elecciones del bot se mantuvieron. La composición de los grupos y las decisiones aleatorias posteriores cambian al avanzar.

| Modo | Victorias antes | Victorias ahora | Tiempo medio de victoria antes | Ahora |
|---|---:|---:|---:|---:|
| Normal | 57/70 | 40/70 | 173 s | 211 s |
| Pesadilla | 22/70 | 8/70 | 202 s | 254 s |

El bot elige la primera recompensa, esquiva automáticamente y no razona sobre el orden de los objetivos. No es una estimación de la tasa de victorias de personas. La mayor resistencia alargó las victorias. Se verificaron los doce tipos con pruebas específicas, el cierre de salas con crías tras el jefe, los grupos sin duplicados iniciales y el menú de bestiario. Las escenas de comprobación se generaron con Canvas en Node, sin probar un teléfono físico.
Versión 22 · node validar.cjs incluye patio-test.js. Se probaron ruta, guardado, tienda, ida y vuelta, carga, rebote, recuperación manual y automática con Q, Pechuga, Botines, afinidad y rotación de los globos. Render de escenas en Canvas. Pendiente prueba en navegador y celular físico.

Versión 23 · node validar.cjs incluye hud-test.js. Pruebas de interacción con dos ranuras, nueve vidas, escudos, mapa, pausa, dos barras de jefe, filtros, reloj y pérdida de sinergia. Revisión adicional en Canvas. Pendiente comprobación en navegador y teléfono.
Versión 26 · node validar.cjs cubre seis cuadros en cada una de las 80 combinaciones de personaje y orientación, 30, 60 y 120 Hz simulados, tres gatos, ocho patadas de teclado y una patada oblicua con mouse. Revisión visual en Canvas. Falta validación en navegador y dispositivo físico.

Versión 27 · node validar.cjs integra airsoft-test.js y motion-test.js. Se verifican el pasivo 73, su afinidad, persistencia, nueve cadencias, los tiempos de Facu a 30/60/120 Hz, la puntería, el toque sin carga, los apoyos, frenado, pitada y contactos con la pelota. El piloto de prueba ahora mantiene y suelta para patear con Facu. Se revisaron cuadros del juego en Canvas. El relay del navegador no estuvo disponible.

Versión 28 · motion-test.js controla que cada pose cubra los hombros, la cintura y los pies en un solo recorte. Se comprueban los anfitriones de la tienda, el Tribunal y la sala de amigos con sus respectivos diálogos. Verificación visual en Canvas. La vista previa del navegador no estuvo disponible.

## Primera entrega del plan 0.11

Base de comparación en GitHub `05190e9`. Antes de cambiar las armas, se ejecutó el bot con semilla 2077 para los diez personajes en Normal y Pesadilla. En 6.921 llamadas a `hit` coincidieron personaje, tipo de blanco, vida restante, energía, fase, vida del jugador y tiempo de partida con y sin la nueva armadura. El registro corresponde al cambio de armadura aislado.

- `quick.js` recorre 90 combinaciones de personaje y jefe, comprueba la selección por piso, las dos entradas, el guardado temporal y la vuelta al perfil normal.
- `armor.js` cubre tipos, crías, encuentros, daño de referencia y penetración parcial o superior a la armadura.
- `camera.js` cubre el cono, paredes, afinidad, ráfaga, recuperación por salas, Overclock, balas en vuelo, ráfaga del jefe y transición de fase.
- `quick.js` prueba el equipo inicial, las dos rutas, los límites de copias y ranuras, las sinergias y el aislamiento de la práctica.
- `aim.js` comprueba la puntería libre con mouse, palanca y flechas, el movimiento lateral y el homing del Mouse RGB con obstáculos y perforación.
- `hodor.js` cubre los cuatro ejes, el cambio de mano, las paredes, el gesto, el golpe con y sin escudo y los límites de invulnerabilidad.
- `kick.js` prueba llamada en vuelo, con la pelota suelta y en el rebote. Incluye recepción en movimiento y obstáculos.

Para revisar el paquete, ejecutar `npm test` y `npm run build:site`. Comprobar que Inicio Rápido aparece en la portada con y sin partida guardada, tanto en modo normal como en debug. Salir de la práctica y comprobar que Continuar retoma la partida original. Desde Inicio Rápido, elegir Fede C, piso 2, Gusano de Palmera y «Ir al jefe». Verificar el nombre en la barra del jefe y el alcance del cono al sostener la flecha hacia arriba.


## Segundo bloque de combate del plan 0.11

- `node tests/run.cjs weapons` comprueba salida y gesto en los cuatro ejes, obstáculos y corto alcance, municiones, curación, Crochet, los veinte resultados del dado y la separación entre ecos y ataques principales. A 30, 60 y 120 Hz verifica la ronda de ocho botellas, el frente de voz y el barrido de los dos joysticks. Cubre teclado, mouse y palanca táctil simulados.
- `npm test` pasó las 29 suites, la prueba de música y el arranque del sitio. Luego de `npm run build:site` se comprobó en Canvas el recorrido desde el título por el hub y el acceso a un jefe desde Inicio Rápido. Se revisaron secuencias de los siete personajes en combate con los sprites del juego. Queda la prueba en un teléfono físico.
- En una muestra de desarrollo de tres semillas (2077, 2778 y 3479), el bot con Fede S ganó las tres partidas en Normal y dos de tres en Pesadilla. Ninguno de los otros nueve ganó en esa muestra. Se conserva la curación de tres vidas. El bot se aleja de enemigos cercanos y activa el poder en cuanto puede, lo que favorece la curación y perjudica al grito. Comprobar el balance con jugadores antes de ajustar números.

## Objetos y economía

- `timing.js` y `places.js` verifican el segundo de espera en puertas, portal y desafío, incluida la pausa, la salida por interacción y el regreso a una sala despejada.
- `gear.js` verifica descuentos y servicios, Café con Facu, dirección, obstáculos y continuidad de la linterna fuera del combate, frenado sin acumulación, tres modos de herramienta, impactos y guardado. Prueba la recarga a 30, 60 y 120 Hz.
- `coins.js` prueba umbrales en los cinco pisos y las dos dificultades, cambios de fase, invocaciones, premios, recogida por proximidad, obstáculos y persistencia del oro al reanudar. En una simulación de 2.000 pisos completos por combinación con semilla inicial 2077, la media de oro base por piso fue de 14,91 a 15,17 frente a las 15 monedas fijas anteriores.

## Ambientes y arte

Se revisaron en Canvas las tarjetas de tienda, los tres modos de la herramienta, los cuatro ambientes y la fuente. Para este cambio se corrieron las pruebas específicas `places.js` y `quick.js` y el arranque del paquete compilado. Las cuatro combinaciones de ambiente y jefe del piso 2 permiten entrar a Las Caras, reanudar allí, volver y continuar al piso 3 sin repetir el oro del jefe.

## Puertas y fondos

- `doors.js` comprueba que haya una puerta por salida visible en los nueve ambientes y en Las Caras, que sigan cerradas durante la espera y que la de abajo no se dibuje.
- Se revisaron en Canvas las puertas cerradas y abiertas de cada ambiente, y las salas con bloques cerca de las salidas laterales. Falta probar en un teléfono físico.

## Duelo de Las Caras

- `duel.js` cubre la charla, el rechazo, el guardado previo a la pelea, el hueco del chat, el regreso a la marca, los ejes de cada fase, el premio, la reanudación y la derrota.
- Con el mismo equipo, el bot ganó 240 de 240 peleas contra cada rival del piso 2. Perdió 2,5 vidas con El Último Bondi, 1,6 con el Gusano de Palmera y 2,9 en el duelo siguiendo el hueco del chat. Sin seguirlo perdió 4,0.

## Música y efectos

- `sounds.js` comprueba que cada rival y los once cuerpos de jefe suenen al atacar, recibir golpes y caer, que la banda clásica no emita ningún efecto nuevo y que una pelea de 15 segundos termine igual con y sin escucha.
- `music.cjs` cubre las dos bandas, el cambio en medio de un tema, la entrada de cada jefe y el tema del duelo.
- `partitura_nueva.py` revisa que cada compás esté completo y que las melodías superpuestas no choquen. También se midieron afinación, nivel de la melodía, volumen general y empalme de los bucles. Falta la escucha de una persona.
- En un navegador real se midió la salida durante un jefe y el duelo, sin errores.

## Pantalla negra al probar en local

El servidor no indicaba cuánto guardar cada archivo y el navegador mezclaba scripts viejos con nuevos. Al aparecer un enemigo redibujado, el error borraba el cuadro entero. `npm run serve` ahora sirve sin caché, y un dibujo que falla ya no se lleva el resto de la escena. La página publicada es un solo archivo y no podía mezclarse.

Bloques más chicos, medido con 1600 partidas por dificultad: Normal pasa de 1,35 a 1,30 pisos y Pesadilla de 0,44 a 0,34. Con los bloques anteriores y todo lo demás igual, Pesadilla daba 0,45.

## Poderes y Andy

En 240 peleas por personaje se midió cuánta vida se pierde con y sin poder. Curación ahorra 28 puntos de vida sobre 100, 20 natural 16, A todo pulmón 15, Turbo 12, Six seven 11, Munición real y Ráfaga 9, Ronda de Jäger 7 y Crochet 4. Los costos siguen ese orden, salvo A todo pulmón, que queda en lo normal porque Fahrmut es el que menos avanza, y Six seven, que una persona aprovecha más que el bot.

Con los costos nuevos, en 80 partidas en Normal, Fede S baja de 4,76 a 3,16 pisos y Andy sube de 0,90 a 1,39.

## Foto con carga de Fede C

Se comparó al bot en 960 peleas por estrategia, entre salas y jefes de los pisos 1, 3 y 5. Mezclar esperas de casi un segundo con disparos rinde igual o algo mejor que disparar siempre. Esperar siempre el tope es lo peor en todos los casos.

## Trazado de los pisos

- `layout.js` arma 300 pisos de cada uno y comprueba las ocho salas conectadas, los dos combates antes del jefe, el portón único de la casa, el lugar para Las Caras y el mapa oculto.
- El mismo bot jugó 400 partidas por dificultad con el trazado anterior y el nuevo. En Normal superó 1,36 pisos con ambos. En Pesadilla, 0,46 antes y 0,41 ahora.
