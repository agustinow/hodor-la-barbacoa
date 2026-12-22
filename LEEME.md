# HODOR · La Barbacoa

Abrí src/index.html en un navegador de escritorio o ejecutá python build.py desde esta carpeta para producir Hodor-Contraataque.html. El juego funciona sin servidor, instalación ni conexión. Cada archivo puede tener su propia partida según el navegador. Usá la misma ubicación y el mismo perfil para continuar.

El arte de la barbacoa, Hodor y los gatos se carga en src/luz.js. En el celular, arrastrá sobre el lado izquierdo para moverte y usá el derecho para apuntar. Tocá Responder o el cartel Salir en el portón. También podés tocar las puertas una vez despejada cada sala.

## Fase 1 · Ítems

El catálogo en src/loot.js tiene 64 objetos. Elegí entre tres opciones. Hay 48 pasivos, 9 activables, 6 consumibles manuales y Espermatrago. Usá R para activar y X para consumir, o tocá los íconos bajo las vidas. El número en la ranura indica cuántos combates quedan para recargar. Munchkin actúa en la oferta con R o su botón una vez por piso. Confirmá dos veces para sustituir un objeto en una ranura ocupada. Podés dejar una recompensa posterior a la inicial.

En pausa, entrá en Equipo y tocá Sinergias. Tres piezas distintas de la misma afinidad o tema habilitado activan un bono. Los consumibles manuales y las copias extra no suman. Si perdés la tercera pieza, perdés el efecto hasta recuperar el conjunto. Los cuatro combos clásicos funcionan además de estas sinergias.

Los pesos de Común, Raro, Épico y Dorado son 52, 30, 14 y 4. La tienda cobra 3, 5, 7 y 10 monedas respectivamente. Emulador de PS6 descuenta 2, con un mínimo de 1.

Este formato descarta la partida en curso de versiones anteriores. Conserva logros, recuerdos, descubrimientos y opciones con el mismo origen y perfil de navegador. Cada partida se guarda al resolver una oferta, al entrar en una sala y al completarla. Si interrumpís el combate, se retoma desde el comienzo de esa sala con su inventario inicial.

## Cómo jugar

WASD mueve al personaje. Los tiros buscan al enemigo más cercano. Para apuntar vos, mantené el botón del mouse o las flechas. Espacio esquiva y Q activa el poder con la barra llena. E interactúa en salas tranquilas y C acaricia al gato. P pausa y muestra el inventario. F alterna pantalla completa. M activa o silencia el sonido. En menús podés usar clic o flechas y Enter.

Cruzá los carteles de los bordes. Las tiendas venden una mejora por piso. Las salas de amigos suman compañeros y los desafíos dan objetos por tres oleadas. Tras vencer al jefe, entrá al círculo de luz. En Archivo podés consultar los logros, objetos y fragmentos del chat.

El progreso se guarda al entrar y al resolver salas cuando el navegador permite almacenamiento local. Una derrota termina la partida. Conservás los logros y el archivo de recuerdos. Solo se admite una partida en curso.

## Para editar

- src/world.js contiene personajes, combos, progresión, audio sintetizado y guardado local.
- src/art.js dibuja el pixel art y los escenarios.
- src/play.js implementa combate, enemigos, oleadas y habilidades.
- src/ui.js controla los menús. src/actions.js incluye los diálogos y recuerdos. src/combat.js dibuja el combate y el mapa.
- prueba.js es una simulación para evaluar desde validar.cjs con Node.js. Puede modificar el guardado. Las partidas aleatorias pueden terminar en derrota.

El juego carga ilustraciones locales y sintetiza el sonido. El texto incluye una selección de mensajes reales entre amigos y diálogos ficticios. Revisá los recuerdos antes de publicar el proyecto.

Los cuatro cuadros de cada personaje están en src/duo.png. Los recortes y el orden de animación se definen en src/art.js. Ejecutá node validar.cjs para simular partidas y comprobar ambos ciclos.
Facu, Chihiro e Hijo usan src/banda.png. Tocá al gato que quieras acariciar en una sala despejada o usá C para alternar entre compañeros.
Solo Hodor empieza con Julio César. Los demás arrancan sin gatos. En la sala de amigos de cada piso podés sumar un compañero hasta reunir a los tres.

## Combate y pruebas

Con puntería manual, cada tercer disparo hace un 75 % más de daño y atraviesa dos objetivos adicionales. Durante el dash podés girar. Cruzá una bala o un enemigo para devolver tres tiros si hay un blanco visible, recuperar energía y acelerar la cadencia durante 0,85 s. Las coberturas de src/salas.js frenan los disparos. Los pisos nuevos eligen cuatro diseños distintos para combates y desafíos.

Tocá cinco veces seguidas HODOR en la portada para entrar en modo debug. Repetí el gesto para recuperar el perfil original. En debug se habilitan personajes, Pesadilla, objetos, recuerdos y logros, sin escribir el progreso en el disco. Al recargar, volvés al perfil normal.

Las frases de src/actions.js rotan por personaje. Cada sala conserva la frase activa al continuar una partida. Para ejecutar las pruebas aisladas usá node validar.cjs.

## Expansión de La Barbacoa

Seguís jugando cinco pisos. Cada piso elige uno de dos jefes y cuatro diseños distintos para las salas de combate y desafío. El Archivo tiene tres páginas de objetos y dos de logros. Los mensajes se recuperan con cualquiera de los jefes de su piso. Los 22 objetos originales vigentes siguen dando el logro Coleccionista.

| Personaje | Cómo se habilita | Poder |
| --- | --- | --- |
| Fahrmut | Vencé al jefe de Mafia | Grito de corto alcance y descarga radial |
| Fede S | Comprá en tres pisos en una partida | Dos escudos y recarga de los gatos |
| Colo | Superá tres desafíos en una partida | Doce proyectiles que rebotan |

Seleccioná un objeto en Equipo durante la pausa para ver qué te falta para completar una sinergia.

- **Doble abrigo** combina las dos batas. La de Los Simpson dispara ocho donas en círculo con cada contra. Si también tenés la de Bob Esponja, el primer balazo absorbido de cada sala dispara otra ronda sin gastar el dash.
- **Prueba de sonido** combina Guitarra eléctrica, RTX 3080 y Auriculares. Cada tercer tiro lanza dos ondas que rebotan.
- **Zarpazo** combina Garra charrúa y Lata de atún. Al atacar, los gatos eliminan proyectiles cercanos.
- **Doble página** combina Manga de Guille y Well spoken. Cada tercer disparo manual lanza tinta en todas direcciones.

Los índices anteriores se mantienen. El tipo 6 sigue reservado para los jefes. Los enemigos nuevos usan los índices 7 a 12. En el perfil local barbacoa.v1, run.alt conserva el jefe sorteado y db.bosses registra las victorias por variante desde esta expansión. Como antes, al continuar se reinicia el combate de la sala en curso.

El arte adicional se dibuja en src/sprites.js y las ilustraciones anteriores quedan en sus archivos PNG. Los tres héroes nuevos aprovechan sus retratos de amigos con movimiento vertical al caminar. Para verificar cambios, ejecutá node validar.cjs y después python build.py desde la carpeta del proyecto. El perfil de ejemplo perfil-v1.json es sintético. Las pruebas de Node lo usan en memoria.

## Pantalla completa

Tocá Pantalla completa en la portada, usá el ícono junto al mapa durante la partida o pulsá F. También está disponible en Pausa y Ajustes. Volvé a tocar para salir. El juego intenta orientar el celular en horizontal cuando el navegador lo permite. Conserva la proporción del escenario para mantener visibles todos los controles.

Si Safari en iPhone no permite activar la pantalla completa, abrí el sitio publicado en Safari, elegí Compartir → Agregar a inicio y abrí el juego desde el ícono. Activá Abrir como app web si aparece esa opción. El navegador y la app instalada pueden usar guardados separados.

## Banda sonora

En Ajustes → Banda sonora podés elegir y reiniciar los seis temas, y ajustar el volumen de la música sin cambiar los efectos. La tecla M sigue silenciando todo. El sonido se habilita con el primer toque, clic o tecla. En la pausa la mezcla se atenúa y al enfrentar a un jefe se adelanta al estribillo.

| Lugar | Tema | Compás | BPM |
| --- | --- | --- | --- |
| Menú | Última conexión | 4/4 | 76 |
| La barbacoa | Ceniza en el patio | 4/4 | 106 |
| Ciudad de la Costa | Salitre en los cables | 6/8 | 92 |
| Recursos Humanos | Experiencia excluyente | 7/8 | 119 |
| Mafia | Micrófono abierto | 4/4 | 134 |
| El tribunal | Apelación final | 4/4 | 146 |

Los MP3 ya están incluidos. Para jugar sin servidor abrí Hodor-Contraataque.html generado por python build.py. Al abrir directamente src/index.html con file://, algunos navegadores bloquean la lectura de archivos de audio. Para trabajar sobre las fuentes, serví src por HTTP.

La composición está en partitura.py y los instrumentos, arreglo y mezcla en producir.py. Para regenerar todo usá python producir.py con NumPy, SciPy y FFmpeg instalados. Para rehacer temas concretos, pasá sus números del 0 al 5 como argumentos. Ejecutá node probar-musica.cjs para comprobar las transiciones con un contexto de audio simulado, node validar.cjs para el resto del juego y python build.py para actualizar el HTML offline.

## Combate y señales de peligro

- Las balas rápidas tienen forma de rombo y las más lentas son redondas. La estela indica la dirección y no hace daño.
- Las flechas en el suelo indican el trayecto de una carga hasta el obstáculo o el borde. Si el enemigo choca, queda aturdido un instante.
- Las franjas rayadas se cierran hacia el centro antes del impacto. En una cruz, salí de las dos franjas. El círculo sobre el piso indica cuánto falta para que se active el ataque.
- Cuando el jefe pierde la mitad de su vida, puede aparecer una corona de luces que anticipa una descarga radial. Cada punto marca una dirección.
- Algunos tiradores alternan entre tu posición y una predicción de hacia dónde te movés. Cambiar de dirección y buscar cobertura ayuda.
- Al subir de piso recuperás una vida. El dash se recarga en 1,05 segundos sin mejoras. Tecla Enter da un escudo en las contras impares hasta dos.

Usá node balance.cjs para simular diez tandas reproducibles de siete partidas por dificultad. El argumento opcional cambia el número de tandas. El jugador automático esquiva cada vez que detecta una amenaza cercana y usa el poder en cuanto está listo.

## Fede C

Podés elegirlo desde el comienzo. Lleva cinco vidas y una cámara. Con Q o Poder, el Flash aturde a los enemigos presentes y les aplica una marca de enfoque por 3,5 segundos. Los marcados reciben un 50 % más de daño. Los jefes se recuperan antes del aturdimiento.

Cuando jugás con otro personaje, Fede C recibe a la banda en la sala de amigos de los pisos 1, 3 y 5. Si elegís a Fede C, te recibe Mautone. Las salas de partidas anteriores conservan su anfitrión. Fede S, el del Discord, sigue siendo un personaje aparte. La ilustración está en src/fedec.png. El identificador jugable es 6 y el sprite es 8 para conservar los índices de Guille y Facu.

## Bestiario

En Cómo jugar → Bestiario podés consultar el ataque y la respuesta recomendada para cada rival. Desde la pausa entrá por Ayuda. La primera oleada de cada sala combina enemigos distintos y cada oleada siguiente vuelve a sortear su grupo. Los seis tipos iniciales se amplían en los pisos 2, 3 y 4. Las invocaciones y crías pueden repetir especie.

src/enemies.js contiene los perfiles, ataques, zonas de fuego, minas, disparos especiales y protecciones. Los cambios de fase, movimiento e impactos se integran en src/play.js. En src/combat.js se dibujan los avisos. Las pruebas de probar-enemigos.js se ejecutan desde node validar.cjs.

## Objetos de Mafia

Jäger con Monster reduce a la mitad la espera habitual tras una contra. La barrita de proteína sube la vida máxima en uno y cura uno. La bata de Bob Esponja absorbe el primer proyectil que te haría daño en cada sala. La RTX 5070 Ti agrega dos misiles guiados cada seis tiros. La 3080 sigue disponible para Prueba de sonido. Los logros obtenidos se conservan.

Las Chancletas aumentan un 15 % la velocidad al caminar, con un tope conjunto de +30 % con los Championes rojos. La velocidad base pasa de 159 a 140 unidades por segundo. Las Chancletas no cambian el dash ni se acumulan consigo mismas.

## La casa · versión de prueba

Nueva partida abre la casa. Movete con WASD, flechas, arrastrando o tocando el piso. Tocá un personaje o usá E cerca de él. Si está desbloqueado, podés aceptar el cambio. Tocá un gato para acariciarlo o usá C cerca suyo. Buscar (Tab) permite caminar automáticamente a cada uno. Usá N para cambiar la dificultad si desbloqueaste Pesadilla. Enter inicia la partida y Escape vuelve al menú. Continuar mantiene la partida anterior.

La casa idealizada se controla desde src/casa.js. El fondo y los obstáculos están incluidos en src/casa.png y src/plano.js. Para regenerarlos tras cambiar decorar.cjs, ejecutá npm install --no-save @napi-rs/canvas y node decorar.cjs. Para el HTML basta con python build.py.

## Espermatrago

Se consume al recogerlo. Hay un 50 % de ganar dos pasivos distintos y un 50 % de perder una copia de equipo al azar. Sin equipo, esa pérdida queda en cero. Deja una única marca por partida para Fede S y Bebida. El resultado y la marca quedan guardados junto con la elección.

## Andy y Belén

Desde Buscar en la casa podés ir al encuentro de Andy en la barbacoa y Belén entre la cocina y el living. Ambos están disponibles de entrada. Con Otra frase o R podés recorrer los diálogos. Usá E o el botón para cambiar de personaje.

Andy arranca con 6 vidas. Pegamento industrial ralentiza los movimientos y ataques de los enemigos un 60 % durante 5 segundos (35 % en jefes). Belén empieza con 5 vidas. Crochet hace girar tres ovillos a su alrededor durante 6 segundos. Cada ovillo intercepta los tiros que toca. Los disparos que cruzan los huecos siguen siendo peligrosos.

## Publicación de HODOR

Por indicación de Odella, publicar en producción los cambios implementados que ya pasaron las pruebas. Usar el sitio existente HODOR · La Barbacoa en /workspace/sites/hodor, conservar el acceso público y comprobar el resultado del despliegue. Las propuestas de diseño permanecen en el plan hasta autorizar su implementación. Esta instrucción de publicación reemplaza la indicación anterior de PROMPT.md para este juego.

## Patio · versión 22

Buscá a Facu en el patio o con Buscar. Mantené clic, flechas o el lado derecho y soltá para patear. Un toque hace 5 de daño base. A los 1,4 s hace 28. Con la M4 de Airsoft tarda 1,12 s. Al chocar vuelve con la mitad de daño. Si errás recogela o llamala con Q o Llamar (4 s de recarga). En la tienda, usá la caja. Para Pared y devolución juntá Maple, Pechuga y Botines. La Creatina es pasiva y suma 18 % de daño principal. Dejá quieto a Colo cuatro segundos en casa o en una sala despejada para escuchar sus curiosidades.

## HUD · versión 23

Activá el reloj en Ajustes. El puntaje está en pausa. En celular, las ranuras de objetos aparecen junto a Poder y Dash. En PC se usan R y X. En Equipo → Sinergias se ven las piezas equipadas de cada conjunto activo, las que faltan en los demás y la última sinergia perdida. Archivo permite combinar rareza, tema, uso y afinidad.

## Fase 4 · regla confirmada para implementar más adelante

El ataque básico elige uno de cuatro ejes cardinales. Quieto, el tiro sale recto. En movimiento, la trayectoria inicial se inclina ligeramente hacia la dirección de desplazamiento. Al caminar al oeste y disparar al norte, el proyectil sube con un pequeño desvío a la izquierda. Al detenerse, los tiros nuevos vuelven a salir rectos. El movimiento paralelo al eje no añade desvío lateral. Mantener esa diferencia en teclado, mouse y controles táctiles.

Facu queda fuera de la regla cardinal y del desvío por movimiento. Las flechas permiten ocho direcciones al combinar dos perpendiculares. Con el mouse, la pelota sigue el ángulo exacto hacia el cursor al soltar. Se conserva la dirección libre del joystick táctil. La orientación del sprite nunca redondea la patada.

## Sprites y animaciones · versión 26

La caminata de los diez personajes usa seis cuadros por dirección. Cinco vistas dibujadas y tres reflejadas cubren ocho direcciones. La distancia recorrida marca el paso. Colo y Fahrmut usan las nuevas referencias también en reposo. Los demás conservan las poses originales al detenerse. Los archivos andar0.png a andar10.png se recortan con cuadros.js desde motion.js. El último contiene los tres gatos.

El catálogo conserva los IDs. Burger Vilas sigue siendo el 26, Smash Burger es el 70. Los 16 íconos nuevos están en src/equipo.png con recortes definidos por kitTiles. La puntería de fase 4 sigue pendiente.

## Versión 27 · Movimiento y patadas

La M4 de Airsoft (73) es un pasivo raro de Tecnología asociado a Mautone. Aumenta la cadencia un 25 %. En Facu ese multiplicador acelera exclusivamente la carga.

La marcha de los diez usa las cinco vistas de referencia y tres reflejos con apoyo y flexión continuos. Los gatos conservan seis cuadros. Mautone fuma después de dos segundos en reposo en casa o en una sala despejada. El gesto se repite cada doce segundos. Facu levanta la pelota con el empeine y la conduce al desplazarse.

## Versión 28 · Cuerpos completos y anfitriones

La carpeta src contiene los archivos del juego publicados en la versión 28, revisión 87310b04babe0fd20a342a53cd2c5c49bbfb43fd. Para servirlos localmente usá python3 -m http.server 8000 --directory src y abrí http://localhost:8000. Para crear un único HTML sin servidor, usá python3 build.py. Para las pruebas ejecutá node validar.cjs desde la raíz del proyecto.

Esta versión reemplaza el montaje de piernas y torso de la versión 27. Los sprites de marcha están en andar0.png a andar9.png, las poses de reposo en reposo.png y los jueguitos de Facu en facu.png. El índice de las poses está en cuadros.js y motion.js. El anfitrión de la sala se obtiene del nombre del diálogo. Facu en la tienda y Guille en el Tribunal conservan sus propios dibujos.
