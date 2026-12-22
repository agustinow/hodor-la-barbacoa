# Fase 1 · Revisión 0.5

- Ejecutar node validar.cjs desde la raíz del proyecto. Incluye expansion.js y fase1.js. Prueba las 61 fichas con sus efectos, el perfil anterior sin partida compatible, 9 afinidades, 8 temas, 4 combos, precios, reanudación, ambos resultados de Espermatrago, el cambio de ranura y Munchkin.
- Ejecutar node balance.cjs 5 para simular 45 partidas por dificultad. El bot elige la primera opción accesible y usa habilidades sin planificación. En esta revisión registró 3 victorias en Normal y 0 en Pesadilla. Se necesita probar el balance con personas.
- Ejecutar python build.py para crear Hodor-Contraataque.html. En Chromium se verificaron la página fuente en pantalla táctil emulada y la compilación de escritorio servida en local. Se probaron la selección, el combate, el consumo de whey, el inventario y el Archivo. Quedan pendientes dispositivos físicos y Safari.

## Historial de revisiones anteriores

# Verificación de HODOR · La Barbacoa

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
