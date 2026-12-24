# HODOR · La Barbacoa

[Plan de desarrollo y avance](docs/PLAN.md)

Roguelite de navegador en Canvas y JavaScript, sin dependencias. Hodor apela su ban en cinco pisos, con once personajes, 76 objetos, 12 enemigos, nueve jefes y un rival opcional.

## Jugar

- **Desde las fuentes:** `npm run serve` y abrí http://localhost:8000. También podés abrir `src/index.html` directamente, pero algunos navegadores bloquean la música.
- **Sin servidor:** `npm run build` genera `Hodor-Contraataque.html`, un único archivo de unos 83 MB que funciona sin conexión.

El guardado queda en el navegador, en `barbacoa.v1`. Depende del perfil y de la dirección desde la que abrís el juego.

## Desarrollo

Hace falta Node 22.8 o posterior, fijado en `mise.toml`, y Python 3 para armar el HTML.

| Comando | Qué hace |
| --- | --- |
| `npm test` | Corre todas las pruebas |
| `node tests/run.cjs aim` | Corre solo las suites que coinciden con el filtro |
| `npm run balance 40` | Simula 400 partidas por dificultad |
| `npm run build` | Arma el HTML offline |
| `npm run build:site` | Arma el sitio en `dist/` con el JavaScript integrado en la página |
| `npm run images` | Convierte los originales a WebP |
| `npm run format` | Aplica Prettier |

```
src/
  index.html      orden de carga de los scripts
  style.css
  assets/         imágenes, música y tipografías
  js/core/        estado compartido, canvas, colores, guardado, sonido
  js/data/        personajes, objetos, logros, enemigos, pisos, diálogos, recortes
  js/game/        reglas: sala, movimiento, puntería, disparo, enemigos, objetos, guardado, casa
                  lo propio de un personaje va aparte: kick, enzo, bottles, photo
  js/render/      dibujo del mundo, actores, íconos, avisos y HUD
                  también por personaje: hodor, smoke, camera, chains, ball, enzo, colo
  js/ui/          pantallas, menús y entrada
  js/main.js      bucle principal
tests/            suites, jugador automático y perfil de ejemplo
tools/            HTML offline, balance, fondo de la casa y banda sonora
art/originales/   PNG en tamaño completo, de donde salen los WebP del juego
art/originales/generadas, baja   dibujos sin recortar y fondos antes de ampliarlos
```

Los scripts son clásicos y comparten variables globales, porque los módulos ES no cargan al abrir el archivo desde el disco. Por eso importa el orden en `index.html`.

Las listas de `js/data` definen los identificadores del guardado. Agregá siempre al final y no reordenes. En el código se usan por nombre, por ejemplo `has(ITEM.dados)`, `HERO.facu`, `FOE.jefe` o `award(GOAL.elVar)`.

- **Imágenes:** editá el PNG en `art/originales`, después `npm install --no-save sharp` y `npm run images`. Las que se dibujan chicas se achican según el número de `src/js/render/textures.js`.
- **Fondo de la casa:** `npm install --no-save @napi-rs/canvas` y `node tools/house.cjs`. Escribe las seis partes de `casa-*.webp` y sus obstáculos: cada mueble bloquea todo su dibujo. Los límites de las paredes están en `homeFloor`, en `game/house.js`.
- **Arte ampliado:** lo que se veía estirado pasa por `tools/upscale.cjs`, con Real-ESRGAN, y queda en `art/ampliadas`, fuera del repositorio. Fondos y portada van a 3840 × 2160, y las piezas de la casa y los obstáculos al doble. `images.cjs`, `house.cjs` y `blocks.cjs` leen de ahí, así que corré eso primero.
- **Obstáculos:** `node tools/blocks.cjs` junta las hojas `generadas/bloques-*.jpg` en `obstaculos.png` y exporta `data/block-frames.js`. Van dos objetos por ambiente, en el orden de las puertas.
- **Fondos:** los de `art/originales/baja` se ampliaron con Real-ESRGAN (modelo `realesrgan-x4plus`) y se guardaron a 2560 × 1440. Para el juego se vuelven a ampliar a 3840 × 2160. Las escenas generadas en `generadas` siguen el mismo camino. El centro de la pared del fondo queda libre para la puerta, y los muros laterales ocupan los 34 puntos que nadie pisa. Las Caras se dibuja por código en `fountain.js`.
- **Puertas:** `puertas.png` trae una por ambiente, de frente. `puertas-lado.png` trae las de los costados, anchas y bajas, en el mismo orden. Se rebaten con el muro, sin estirarlas. `src/js/render/doors.js` las dibuja y las abre al habilitarse la salida. Si cambiás la hoja, actualizá los recortes de `doorTiles`.
- **Arranque:** la portada se baja primero y abre el menú. El resto llega detrás, y si entrás antes a otra pantalla aparece la barra de carga (`prepareArt` en `main.js`).
- **Resolución:** el lienzo usa los píxeles exactos de la pantalla, hasta 3840 de ancho. Si el equipo no llega, baja solo (`watchPace` en `main.js`).
- **Animaciones:** `src/js/render/anim.js` observa la partida y guarda el estado visual. No cambia reglas ni se guarda. Los movimientos de cada enemigo están en `foes.js`.
- **Música:** `python3 tools/music/producir.py`, con NumPy, SciPy y FFmpeg. Acepta números de tema del 0 al 5. La composición está en `partitura.py`. La banda nueva sale de `producir_nueva.py` y `partitura_nueva.py`, con temas del 0 al 6, y se guarda en `src/assets/music/nueva`.
- **Efectos:** `src/js/core/sfx.js` los sintetiza al sonar por primera vez y `listen.js` decide cuándo, mirando la partida sin tocar las reglas. En Banda sonora, «Clásica» vuelve a la música y los efectos de antes.

## Controles

| Acción | Teclado y mouse | Celular |
| --- | --- | --- |
| Moverse | WASD | Arrastrar a la izquierda |
| Disparar | Flechas o mantener clic | Arrastrar a la derecha |
| Esquivar | Espacio | Dash |
| Poder | Q | Poder |
| Objeto activable, consumible | R, X | Íconos junto a Poder |
| Interactuar, acariciar | E, C | Tocar |
| Reiniciar la partida | R sostenida | — |
| Pausa, mapa | P, Tab | Botones de arriba |
| Pantalla completa, silencio | F, M | Botón junto al mapa |

En iPhone, si Safari no permite pantalla completa, usá Compartir → Agregar a inicio y abrí el juego desde el ícono. La app instalada puede tener un guardado aparte.

## Reglas

### Disparo

- Solo disparás cuando apuntás. Se puede en cualquier sala, haya rivales o no. Los gatos atacan por su cuenta.
- Todos los personajes apuntan en 360° con mouse o palanca táctil. Con flechas hay ocho direcciones. El movimiento no desvía el tiro.
- Cada tercer tiro hace 75 % más de daño y atraviesa dos rivales más.
- Un crítico hace el doble de daño. La probabilidad de base es 8 %, sube con objetos hasta 60 % y se ve debajo de las vidas.
- El Mouse RGB da homing a tus proyectiles desde que salen. Breaking Run por sí sola da homing tras 48 unidades.
- La cámara y la espada espiral usan el ángulo exacto, o van hacia el rival más cercano si no estás apuntando.

### Combate

- El dash se recarga en 1,2 s y podés girar durante el movimiento. Pasa por balas y rivales sin recibir daño ni hacerlo. Atravesar una bala te protege 0,6 s más, y algunos objetos reaccionan a eso.
- Con las flechas, los proyectiles heredan parte de tu movimiento: si subís mientras tirás a la derecha, salen un poco hacia arriba. Con mouse o táctil van a donde apuntaste.
- Las paredes frenan los disparos. Los rombos son balas rápidas y los círculos, lentas.
- Las flechas en el piso marcan una carga. Si el rival choca, queda aturdido. Las franjas y los círculos se cierran antes del impacto.
- Al perder la mitad de la vida, el jefe cambia de fase y puede anunciar una descarga radial con una corona de luces.
- El portal se abre al vencer al jefe. Si estás en el centro, alejate y volvé.
- Al subir de piso recuperás una vida. En los primeros cuatro pisos puede tocar Patio, Fortín, Depósito o El Ciber de Hodor, respectivamente. El ambiente y el jefe se sortean por separado.
- Cada sala muestra puertas solo donde hay salida. La de abajo se ve como luz en el piso. Se abren un segundo después de la última baja. Si quedaste parado en una puerta, avanzá hacia ella o tocá su cartel.
- Al vencer al jefe del piso 2 se abre una puerta hacia Las Caras. Podés volver por el mismo camino para usar el portal al tercer piso.
- En Las Caras hay alguien jugando en su computadora. Si lo desafiás, es una pelea de jefe un poco más dura que las del piso. Perder termina la partida y ganar te deja elegir un objeto entre dos, nunca común.

### Partida

- Cada piso sortea su trazado con las mismas ocho salas. La barbacoa es compacta, la Costa es larga, Recursos Humanos da vueltas, Mafia gira alrededor de una sala central y El tribunal va casi derecho. Siempre hay al menos dos combates antes del jefe.
- El mapa muestra las salas visitadas y sus vecinas. Ubicación en vivo lo revela entero.
- Cada piso sortea uno de dos jefes, salvo el último, y cuatro diseños de sala. La tienda vende una mejora por piso, los amigos suman un gato y los desafíos dan un objeto por tres oleadas.
- Se guarda al entrar y al completar cada sala. Si salís en medio de un combate, volvés al comienzo de esa sala. Una derrota termina la partida, pero conservás logros y recuerdos.
- **Inicio Rápido** está siempre en la portada. Elegí personaje, piso con su ambiente y jefe. «Justo» te da objetos al azar, monedas y gatos según el piso (`fairStart` en `run.js`). En «Elegir objetos» podés equipar cualquier objeto antes de ir a la base o al jefe. El equipo elegido reemplaza el sorteo inicial. Se conserva hasta que lo limpies o recargues la página. La práctica no se guarda y mantiene intacta tu partida de «Continuar».
- Cinco toques seguidos en HODOR activan el modo debug con todo desbloqueado. Cinco toques más vuelven al perfil normal.

### Objetos

- Hay 57 pasivos, 9 activables, 6 consumibles y Espermatrago. Los pesos de Común, Raro, Épico y Legendario son 52, 30, 14 y 4. Cuestan 3, 5, 7 y 10 monedas.
- Tres piezas distintas de la misma afinidad o tema activan una sinergia. Los consumibles y las copias no cuentan. Los cuatro combos funcionan aparte: Prueba de sonido, Zarpazo, Doble página y Doble abrigo.
- Espermatrago se consume al recogerlo. Tiene 50 % de dar dos pasivos y 50 % de sacarte una copia al azar.
- La Multiherramienta de Mautone comparte el sorteo Legendario. R alterna entre tijera, tornillo y pinza con un segundo de espera. El modo aparece en la ranura y se conserva al continuar.
- Acercate a las monedas que sueltan los enemigos para juntarlas. Podés volver a buscarlas hasta que cambies de piso. Los jefes sueltan tres. Partner de Twitch reduce a la mitad los precios de objetos y servicios, redondeando hacia arriba. Se aplica después del Emulador.
- Mientras dure la etapa de pruebas, todos los objetos están disponibles desde el principio. Se cambia con `allItems` en `goals.js`.
- Munchkin cambia una oferta por piso, con R o su botón.

### Personajes

| Personaje | Vidas | Poder | Cómo se habilita |
| --- | ---: | --- | --- |
| Hodor | 6 | Six seven · 1 s de gesto y 5 s invulnerable si lo completás | Desde el comienzo, con Julio César |
| Odella | 5 | Ronda de la casa · seis botellas distintas, repartidas entre los rivales, con daño en área | Ganá con Hodor |
| Mautone | 7 | Munición real · atraviesa blancos y hace 50 % más de daño por 5 s | Ganá con Odella |
| Fahrmut | 4 | A todo pulmón · doble alcance del grito por 5 s | Vencé al jefe de Mafia |
| Sheppard | 6 | Curación · recupera hasta tres vidas | Comprá en tres pisos |
| Colo | 5 | 20 natural · todos los dados de ataque dan 20 por 5 s | Superá tres desafíos |
| Fede | 5 | Ráfaga · el doble de fotos y de carga por 5 s | Desde el comienzo |
| Andy | 8 | Turbo · los dos joysticks atacan al doble de velocidad por 5 s | Desde el comienzo |
| Belén | 5 | Tres ovillos frenan balas por 6 s | Desde el comienzo |
| Facu | 6 | Llama la pelota en vuelo o desde el piso | Desde el comienzo |
| Enzo | 5 | Cambiar de escala · siempre disponible, sin energía | Desde el comienzo |

Si a Hodor le pegan durante el gesto pierde la carga, aunque el escudo absorba el golpe.

Colo tira un D20 cada cuatro ataques. Del 1 al 4 suma un rebote, del 5 al 9 atraviesa un rival más, del 10 al 14 suma 50 % de daño y del 15 al 19 hace el doble. Con un 20 duplica el daño y alcanza también a los rivales cercanos. Los tiros comunes son D6 y el cuarto es un D20 con su número, con color y estela según el resultado. El objeto Dados del Colo y la mesa de la sala de amigo conservan sus propias tiradas.

Andy revolea dos joysticks del cable en un combo: un brazo, el otro y los dos en línea, con más alcance y 75 % más de daño. Si para un segundo, vuelve a empezar.

Cada poder carga a su ritmo según lo que vale (`cost` en `heroes.js`). Curación es el más lento, con el doble de lo normal, y Crochet el más rápido.

Fede hace daño en cono con el ataque básico. Si dejás de disparar, la cámara carga: en un segundo la foto pega casi cinco veces más y a los tres llega al tope, seis veces, y congela medio segundo a los enemigos comunes. Su especial acelera las fotos y la carga al doble. Cualquier personaje puede equiparse la Cámara Full Frame y usar R para congelar a los enemigos de toda la sala 3 s y a los jefes 1 s. Recarga en 3 salas o en 2 con Overclock. Se puede volver a usar cada vez que se recarga.

Enzo tira una nota con cada toque. Si mantenés, arma un acorde que sale al soltar: tríada a los 0,8 s y séptima a los 1,6 s. Q cambia de escala, incluso mientras carga. Mayor empuja y borra balas, Menor frena y congela, Blues salta y explota, y Disminuida marca para que el rival reciba 20 % más de daño. Tres acordes seguidos en Disminuida, Blues y Menor duplican el último efecto. Las notas son de una guitarra real y siguen la tonalidad del piso. La energía de los objetos no tiene barra: hace que cargue al doble.

Facu carga la patada en 1,4 s, o 1,12 s con la M4. Hace 5 de daño con un toque y 28 a carga completa. Si erra, tiene que recoger la pelota o llamarla. Al llamarla golpea a los rivales del camino con toda la fuerza de la patada, y se recarga en 8 s.

## Publicar

El sitio es HODOR · La Barbacoa, con acceso público. Ejecutá `npm run build:site` y publicá el contenido de `dist` desde main después de pasar las pruebas. Revisá los recuerdos del chat antes de compartirlo: incluyen mensajes reales.
