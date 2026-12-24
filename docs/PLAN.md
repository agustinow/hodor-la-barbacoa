# Plan de desarrollo 0.11

**HODOR · La Barbacoa**  /  Revisión del 22 de diciembre

La versión 0.10 describía la v26. Esta revisión parte de la [versión 33 publicada](https://hodor-la-barbacoa.juicyazure128.chatgpt.site) y del [código 05190e9](https://github.com/agustinow/hodor-la-barbacoa/tree/05190e9). La v33 es la línea de base para comparar. El avance posterior figura a continuación.

## Versiones publicadas

| Producción | Código en main | Cambio |
| --- | --- | --- |
| v34 | [ccce65a](https://github.com/agustinow/hodor-la-barbacoa/commit/ccce65a) | Inicio Rápido en debug, armadura, Hodor, Fede C, Cámara Full Frame y Facu |
| v35 | [e878dcf](https://github.com/agustinow/hodor-la-barbacoa/commit/e878dcf) | Menú de sinergias en tres páginas |
| v36 | [db358ad](https://github.com/agustinow/hodor-la-barbacoa/commit/db358ad) | Inicio Rápido siempre visible con perfil de práctica aislado |
| v37 | [d61f9bb](https://github.com/agustinow/hodor-la-barbacoa/commit/d61f9bb) | Ataques y poderes de los siete personajes pendientes |

La v36 es la referencia para comparar los próximos ataques, los objetos y las partidas guardadas. Para la validación aislada de armadura se conserva la referencia v33.

## Avance sobre la v33

- [x] **Inicio Rápido.** Siempre visible en la portada. Elegir personaje, piso y un jefe válido. Ambas rutas admiten equipo inicial opcional. Con la lista vacía, «Desde la base» ofrece el objeto inicial e «Ir al jefe» entra con el equipo de origen y la energía llena. Ambos usan dificultad normal y un perfil temporal.
- [x] **Armadura.** Valores individuales en los 12 tipos comunes y los nueve encuentros. Penetración inicial cero. Las crías y las invocaciones heredan la definición de su tipo.
- [x] **Hodor.** Alterna las manos. Six seven exige 1 s quieto, sin atacar ni hacer dash. Un impacto, aunque lo absorba el escudo de vida, cancela el gesto y consume la carga. Al completarlo limpia las balas y concede 5 s de invulnerabilidad.
- [x] **Fede C.** El cono base cubre 60° hasta 218 unidades. Hace 6,4 de daño base cada 0,38 s, manteniendo un daño por segundo similar contra un blanco. La ráfaga duplica la cadencia por 5 s. La afinidad ensancha el encuadre. Las paredes cortan la foto.
- [x] **Cámara Full Frame.** Activable independiente, reutilizable. Congela toda la sala, incluidos los ataques pendientes de los jefes. Los proyectiles en vuelo siguen activos.
- [x] **Facu.** La pelota vuelve al pie en un arco de 0,18 a 0,55 s. La llamada cruza obstáculos, golpea con toda la fuerza de la patada a cada rival del camino y se recarga en 8 s. Un rebote natural conserva su medio daño.
- [x] **Segundo bloque de combate.** Odella, Mautone, Fahrmut, Fede S, Colo, Andy y el básico de Belén. Crochet se conserva. Se probaron los diez personajes. Queda ajustar el balance con partidas de personas.
- [x] **Objetos y economía.** Linterna, Café, La Gotita, Partner de Twitch, Multiherramienta y monedas por baja.
- [x] **Segunda tanda de objetos.** Chumbera, Raid, Cuadro Misterioso, Barra de Odella y Escudo Hyliano, que reemplaza a la Carta Misteriosa. El Maple pasa a Raro y el nivel Dorado se llama Legendario.
- [x] **Seis enemigos redibujados.** Avispa, Gemelo, Ariete, Péndulo, Francotirador y Hélice, en `enemigos2.png`.
- [x] **Duelo de Las Caras.** Rival opcional en la sala de la fuente. El chat cruza la sala con un hueco, vuelve con lag a su marca y dispara en los cuatro ejes. Premio a elegir entre dos objetos.
- [x] **Banda sonora nueva.** Siete temas de dos a tres minutos, con las melodías originales, secciones nuevas y tema propio para el duelo. Ajustes → Banda sonora permite volver a la clásica.
- [x] **Efectos de sonido.** Ataque, golpe y caída de cada rival, dos sonidos por jefe, sala, objetos y menús. Se apagan con la banda clásica.
- [x] **Tienda más clara.** Monedas en grande, precio con moneda, lo que falta en cada carta y cuánto queda después de comprar.
- [x] **Dados de Colo.** D6 que ruedan y un D20 con el número que salió, con un aspecto por resultado. Las reglas no cambiaron.
- [x] **Aviso de Las Caras.** Siempre se abre detrás del jefe del piso 2. Ahora el cartel late y la ayuda lo indica hasta que entrás.
- [x] **Tiros con inercia.** Con las flechas, el proyectil hereda el 55 % de la marcha lateral, hasta unos 11° a velocidad normal. No afecta al mouse, al táctil ni a los ataques de área.
- [x] **Todo desbloqueado para probar.** `allItems` libera los objetos y muestra el Archivo completo. Hay que apagarlo antes de una versión final.
- [x] **Foto con carga.** La cámara de Fede C carga al no disparar, con rendimiento decreciente. A tope congela 0,5 s a los comunes. El ataque se ve como un destello que sale de la cámara.
- [x] **Andy, joysticks del caos.** Combo de tres golpes como Kratos, con estela de fuego. Pasa de 6 a 8 vidas y de 38° a 58° por lado. El remate en línea llega a 176.
- [x] **Carga de poderes.** Un costo por personaje, medido con y sin poder. Los objetos que dan energía no cambian.
- [x] **Escudo visible.** Burbuja por cada golpe que podés bloquear, que se rompe al usarla.
- [x] **Diagonales con teclado.** Facu conserva la diagonal 0,15 s al soltar y Fede C, con carga, espera 0,07 s la segunda flecha.
- [x] **Guille redibujado.** Nuevo sprite en `amigos.png`, a partir de su foto.
- [x] **M4 de Mautone redibujada.** Hoja propia con el arma en las dos manos, cinco vistas y seis pasos (`m4.png`). El tiro sale de la boca. Las bolitas largan gas. El fogonazo y la vaina son de Munición real. El daño y la cadencia no cambian.
- [x] **Sonido propio por ataque.** Grabaciones reales CC0, con varias tomas por personaje (`assets/sfx`, créditos incluidos). Reemplazan la primera versión sintetizada. La banda clásica conserva los tonos de antes.
- [x] **Nombres.** Fede S pasa a llamarse **Sheppard** y Fede C, **Fede**. Más abajo este plan conserva los nombres viejos. Las partidas guardadas se convierten solas.
- [x] **Cartas de Sheppard.** Nueve cartas al azar, sin repetir la anterior, y un as dorado para los críticos (`cartas.png`).
- [x] **Botellas de Odella.** Seis botellas dibujadas a partir de fotos (`botellas.png`), una al azar por ataque. La especial pasa a llamarse Ronda de la casa y tira seis, una de cada una: una por rival y las que sobran dan otra vuelta. Caen corridas entre 9 y 18. Cada una hace 10,7 en vez de 8, para que la ronda entera siga valiendo 64.
- [x] **Reinicio rápido.** Sostener R 1,1 s empieza otra partida con el mismo personaje y dificultad, o con las mismas opciones de Inicio Rápido. Un toque sigue usando el objeto. También funciona al morir.
- [x] **Enzo.** Personaje nuevo con la Pacifica blanca: nota al tocar, tríada a los 0,8 s y séptima a los 1,6 s. Cuatro escalas con Q, sin energía. Guitarra real grabada (`guitarra.wav`), afinada con cada tema. Frases improvisadas dentro de la escala, que no se repiten, y cuatro acordes por escala. Suma Cejilla, Piano de Enzo, Daga de Katarina y la sinergia Shunpo. La Guitarra eléctrica pasa de Odella a Enzo.
- [x] **Textos por personaje.** Los objetos que hacen algo distinto con alguien muestran su propio texto (`ownTexts`). El general no nombra a nadie.
- [x] **Balance de Enzo.** En 96 peleas simuladas por estrategia gana entre 67 % y 82 %, contra 84 % de Hodor.
- [x] **Casa nueva.** `casa.png` rehecha con pisos, paredes y muebles ilustrados que arma `tools/house.cjs`. Cada habitante tiene algo suyo: moto, rascador, lana, trípode, guitarra y piano, mesa de rol. Las paredes no cambian y los obstáculos se regeneran con el dibujo. Brasas, pantallas y lámparas titilan.
- [x] **Casa: choques, heladera y puerta.** Ya no se puede pisar ningún mueble ni los ladrillos del fondo. La heladera y la cómoda van contra la pared de atrás, con el frente hacia el ambiente. La puerta de calle y su felpudo son ilustrados.
- [x] **Crítico a la vista.** El HUD muestra la probabilidad del próximo ataque debajo de las vidas y se enciende cuando algo la sube. Cada golpe crítico salta con un «¡Crítico!» sobre el rival. «Cómo jugar» explica que hace el doble de daño.
- [x] **Portal sin chat.** Al vencer a un jefe ya no aparece «Leer el chat». Los mensajes se siguen desbloqueando y se leen en Archivo.
- [x] **Inicio Rápido rehecho.** Cada piso muestra sus dos ambientes y el número lo deja al azar. «Justo» viene elegido y reparte lo que suele tener una partida normal: 3, 5, 7 y 9 objetos al azar en los pisos 2 a 5, con 8, 12, 16 y 20 monedas y un gato por piso superado, hasta tres. Ir al jefe suma dos objetos. «Elegir objetos» sigue igual. El casillero libre tiene un personaje misterioso.
- [x] **Portal sin saltos.** Si terminás la pelea en el centro, el portal queda apagado hasta que te alejes. Con mouse se entra caminando o con E, porque un clic ahí suele ser un disparo.
- [x] **Espera al elegir.** Los premios que aparecen solos no se pueden elegir durante un segundo. La tienda abre al toque.
- [x] **Obstáculos por ambiente.** Los bloques de las salas dejaron de ser siempre iguales. Cada ambiente tiene dos objetos, en versión angosta y ancha, que se sortean por bloque: leña y cajones, macetas y canteros, rocas y contenedores, barriles y cañones, archivadores y escritorios, cajas y tambores, parlantes y cajas fuertes, arcades y computadoras, columnas y libros. Los choques no cambian. Los arma `tools/blocks.cjs`.
- [x] **Todo más nítido.** El lienzo coincide píxel a píxel con la pantalla, llega hasta 4K y escala con la mejor calidad del navegador. La casa tiene el doble de detalle y va en seis partes. Fondos y portada pasan a 3840 × 2160. También se ampliaron los obstáculos, los retratos de la casa y los objetos viejos. A cambio, las imágenes pesan más.
- [x] **Esquiva sin contra.** El dash solo evita el daño. Atravesar una bala da 0,6 s de protección, que se renueva con cada una. La espera pasa de 1,05 a 1,2 s. Tecla Enter, Una más y me voy, Jäger, la Bata de Los Simpson y la sinergia de Chat reaccionan a eso.
- [ ] **Contra.** En pausa: puede volver más adelante. Devolvía tres tiros, daba energía, aceleraba los ataques y golpeaba a los rivales atravesados. Está completa en el commit `5607e23`, en `counter()`.
- [x] **Rarezas medidas.** Cada objeto se probó solo en unos 1.300 pisos con los once personajes, contando cuántas vidas menos se pierden. Cambiaron 41 de 76. Regla: hasta 6 % Común, hasta 12 % Raro, hasta 20 % Épico y más arriba Legendario, corregida a mano donde el bot no representa a una persona. Mouse RGB merece Legendario y queda en Épico a propósito, porque es divertido. Maple, Chumbera y Barra de Odella conservan la rareza pedida.
- [ ] **Multiherramienta floja.** Es Legendaria por pedido, pero ahorra solo un 5 % de vidas. Conviene mejorarla antes que bajarla.
- [x] **Limpieza de código.** Sin cambios en las reglas. El menú abre con la portada y el resto carga detrás: 1,5 s en lugar de 14,8 s a 10 Mbps. El guardado, la foto de Fede, las botellas de Odella y los sonidos de disparo tienen archivo propio, los íconos salen de una sola tabla y el globo de Colo no tapa al personaje.
- [ ] **Final secreto.** El Cuadro Misterioso abre una pantalla antes del final. Falta definir qué pasa ahí.
- [x] **Escenarios.** Patio, Fortín, Depósito y El Ciber de Hodor, con selector de ambiente en Inicio Rápido. Las Caras queda conectada al segundo jefe. Los fondos tienen la misma resolución que los originales.
- [x] **Trazado al azar.** Ocho salas por piso con una forma distinta en cada uno, en `src/js/game/layout.js`. El mapa se descubre al avanzar y Ubicación en vivo lo revela.
- [ ] **Salas secretas.** Propuesta, sin definir.
- [x] **Puertas.** Cada ambiente tiene su puerta, visible solo donde hay salida. Cierran durante el combate y abren con la espera de un segundo. La parrilla de La barbacoa es más chica y deja libre el centro. Todos los ambientes tienen muros laterales, y las puertas de los costados tienen dibujo propio, sin deformar.
- [x] **Bloques más chicos.** Ocupan un cuarto de lo que ocupaban y se pueden rodear por los cuatro lados.

Los tiempos, el daño, el alcance y las reglas de interrupción sin valor previo son ajustes iniciales para probar. Las secciones siguientes distinguen la base v33 del alcance total pedido.

## Qué cambia

- **Combate.** Los diez personajes pasan a tener ataques y poderes definidos. Todos apuntan en 360°. Se conservan la contra y el poder de Belén.
- **Objetos.** Cinco altas y una modificación. El catálogo pasó de 64 a 69 objetos. El ataque y el especial de Fede C son independientes de la Cámara Full Frame.
- **Recorrido.** Cuatro ambientes alternativos, una sala lateral en el segundo piso y monedas al derrotar enemigos. La armadura entra sin alterar el balance inicial.

## Orden de trabajo propuesto

| Entrega | Trabajo | Criterio para avanzar |
| --- | --- | --- |
| 1 · Inicio Rápido | Elegir personaje, piso y jefe desde la portada. Guardar mediciones de la v33. | Repetir el mismo encuentro con distintos héroes sin modificar el perfil. |
| 2 · Armadura | Asignar armadura a enemigos y jefes. Mantener la penetración en cero. | Mismos impactos, vida, energía y fases que en la v33, antes de cambiar armas. |
| 3 · Ataques y poderes | Probar primero Hodor, Fede C y Facu. Extender a los diez con animación y controles. | Ver el origen y alcance real de cada ataque. Probar teclado, mouse y táctil. |
| 4 · Objetos y tienda | Integrar la cámara y las cinco altas. Medir caídas de monedas y precios. | Comparar ingresos por piso y compras. Revisar efectos secundarios y guardado. |
| 5 · Escenarios | Separar ambiente y jefe. Probar Las Caras desde los dos jefes del piso 2. | Volver, continuar y reanudar sin repetir premios ni perder el piso. |

**Cómo leerlo.** «Publicado» describe la v33. «Pedido» recoge las decisiones del 22/12. «Propuesta» identifica detalles de implementación o balance que todavía se pueden cambiar. Las secciones 1 a 8 mantienen la numeración anterior.

# 1. Objetos y afinidades

**Publicado.** Hay 64 objetos, diez afinidades de personaje, ocho sinergias temáticas y cuatro combos. Tres piezas distintas activan una afinidad. R usa el activable y X el consumible. Espermatrago se consume al recogerlo y deja una única marca. La creatina sigue siendo pasiva.

## Cambios pedidos

| Objeto | Cambio | Efecto |
| --- | --- | --- |
| Linterna de Mautone | Alta · Mautone | El halo permanece encendido en todas las salas mientras tengas el objeto. Sigue la mirada y ralentiza las balas enemigas y los rivales que quedan dentro. |
| Cámara Full Frame | Cambio · ID 68 · Fede C | Un flash abarca la sala y congela a los enemigos 3 s y a los jefes 1 s. |
| Café | Alta | Aumenta la velocidad de ataque y de movimiento. |
| La Gotita | Alta | Los disparos ralentizan al objetivo al impactar. |
| Partner de Twitch | Alta | Los precios de tienda se dividen por dos y se redondean hacia arriba. |
| Multiherramienta de Mautone | Alta · Mautone | Legendaria y activable. Cada pulsación cambia el modo y su sprite. Recarga de 1 s entre cambios. |

## Fede C y el objeto Cámara Full Frame

**Ataque de Fede C.** La foto hace daño en un cono. Su cadencia base es menor que la habitual. El encuadre del visor debe coincidir con el área dañina.

**Especial de Fede C.** Acelera la toma de fotos. La primera implementación duplica la cadencia por 5 s. Se retira el antiguo Flash que marcaba y aturdía objetivos.

**Objeto equipable sin límite de usos.** La recarga base es de tres salas, dos con Overclock. Cualquier personaje puede activar la Cámara Full Frame, incluso sin tener un blanco delante. Se elimina la marca de daño del objeto. El flash detiene a los enemigos de toda la sala, incluidos los que quedan fuera del encuadre. El pedido no incluye congelar proyectiles.

**Compatibilidad.** Conservar el ID 68, la afinidad de Fede C, la rareza épica y las tres salas de recarga base. Reservar IDs nuevos después del 73. Definir tipo, uso y rareza de cada alta que no los tenga especificados.

# 1. Multiherramienta y tienda

## Multiherramienta de Mautone

**Pedido.** Un solo activable legendario con tres sprites. Cada activación cambia de modo y deja el siguiente cambio disponible al cabo de un segundo. [Leatherman Wave Plus](https://www.leatherman.com/products/wave) es la referencia visual para las tijeras, la punta y las pinzas.

| Modo | Efecto | Lectura y prueba propuestas |
| --- | --- | --- |
| Tijera | Al impactar, el ataque se divide en dos pequeños. Cada uno hace el 50 % del daño. | Dibujar las dos hojas abiertas. Evitar que los fragmentos vuelvan a dividirse. |
| Tornillo | El disparo atraviesa al primer enemigo y puede golpear a un segundo. Dos enemigos en total. | Destacar la punta. Probar tres rivales alineados y verificar que el tercero quede intacto. |
| Pinza | Cada impacto empuja ligeramente al blanco. | Mostrar las mordazas. Limitar el desplazamiento contra paredes. Validar jefes. |

**Propuesta.** Seguir el orden de la tabla y conservar el modo al cambiar de sala y al continuar la partida. Mostrar el sprite del modo activo en la ranura R. La recarga por segundos queda separada de las recargas por sala y del descuento de Overclock.

**Implementado.** La herramienta aparece como legendaria y comparte precio, color y sorteo con el resto de los legendarios. El ataque conserva el modo con que salió. Tijera se activa una vez por ataque principal, incluso en conos y barridos. Tornillo limita el proyectil de ida a dos blancos, incluida la precisión, salvo la munición real de Mautone. No recorta el alcance de los ataques en área. Pinza desplaza 14 unidades en 0,1 s, o 4 a los jefes.

**Pasivos nuevos.** La linterna ilumina un cono de 60° y 175 unidades hasta las paredes. Reduce la velocidad enemiga un 35 % y la de las balas un 45 %. La Gotita reduce un 40 % el ritmo del blanco durante 1,5 s al acertar un ataque principal. Se toma el frenado más fuerte. Café agrega 10 % al caminar y 15 % a la cadencia o carga. Partner descuenta también los servicios, después de descontar el Emulador solo del objeto.

## Partner de Twitch

| Precio original | 3 | 5 | 7 | 10 |
| --- | --- | --- | --- | --- |
| Con Partner | 2 | 3 | 4 | 5 |
| Con Emulador y Partner¹ | 1 | 2 | 3 | 4 |

¹ **Propuesta de acumulación.** Aplicar el descuento de 2 del Emulador de PS6 al objeto, respetar el mínimo de una moneda y después dividir por dos, redondeando hacia arriba. Mostrar y cobrar siempre el mismo importe.

**Servicios.** Probar Partner también en botiquín y reroll, de 5 a 3 cada uno. Se mantiene un servicio por piso antes de comprar, una sola compra y el uso propio de Munchkin. El D20 de la sala de amigo queda fuera de la tienda.

**Arma y objeto.** Mautone arranca con su M4 visual. El pasivo M4 de Airsoft, ID 73, sigue dando +25 % de cadencia o de velocidad de carga para Facu al conseguirlo. El arma base no otorga una pieza gratis.

# 2. HUD, Archivo e Inicio Rápido

## Sinergias en pausa

En Equipo → Sinergias se muestran el personaje o tema, el nombre del bono, su efecto y el progreso o estado. Las 18 sinergias se reparten en tres páginas. Los objetos se consultan en Equipo y en el Archivo con el filtro de afinidad.

## Lo que ya está publicado

El HUD muestra corazones, vida numérica, escudo, saldo y sinergias. Mapa y pausa están a la derecha. Tiempo y equipo se consultan en pausa. En táctil, los controles se atenúan si tapan amenazas. El Archivo incluye filtros, logros, mensajes y un bestiario con 12 enemigos comunes y 9 jefes. La tienda ya diferencia el botiquín y el reroll con íconos.

## Inicio Rápido · pedido

Mostrar **Inicio Rápido** en el menú principal, con o sin partida guardada y también en debug. Los cinco toques en el título quedan reservados para activar o desactivar debug.

| Paso | Acción | Comprobación |
|---|---|---|
| 1 | Elegir uno de los diez personajes. | Mostrar su nombre, retrato y poder actualizado. |
| 2 | Elegir el piso del 1 al 5. | Al cambiar de piso, descartar un jefe incompatible. |
| 3 | Elegir el jefe de ese piso. | Listar las dos opciones de los pisos 1–4 y la única del 5. |
| 4 | Elegir objetos opcionales, también sin debug. | Mostrar todo el catálogo, permitir dos copias de los apilables y respetar las ranuras de uso. |
| 5 | Iniciar la prueba. | Forzar y conservar el jefe elegido. No volver a sortearlo al entrar en la arena. |

**Equipo inicial.** Con objetos elegidos, iniciar desde la base o ante el jefe con ese equipo, sin sorteo adicional. Aplicar las sinergias y los efectos de entrada a sala. Espermatrago se consume al arrancar, después del resto del equipo. Conservar la selección en memoria para repetir la prueba y permitir vaciarla.

**Aislamiento.** En modo normal, iniciar la práctica con una copia temporal sin activar debug. Restaurar el perfil al volver al menú o a la casa. En debug se conserva su copia temporal propia. El guardado, los logros, los desbloqueos, el historial y los récords reales deben seguir intactos. Repetir tras cerrar la pestaña.

## Señales de combate

- Mostrar el D20 de Colo sobre la cabeza sin tapar enemigos ni la barra de jefe.
- Hacer legibles la preparación de Hodor, su interrupción y el inicio real de la invulnerabilidad. Diferenciar el efecto de la contra.
- En la tienda y el HUD, sincronizar precio, saldo y cantidad recogida. En Equipo, describir el modo de la herramienta y su recarga de un segundo.

# 3. Sprites y animaciones

**Base publicada.** Conservar el estilo pixel art, las proporciones del elenco y los seis cuadros de caminata por dirección. Hay cinco vistas dibujadas y tres reflejadas. La orientación del torso sigue la puntería al retroceder. Mantener los ciclos propios de los tres gatos.

## Qué debe verse al atacar

| Personaje | Prueba de animación |
| --- | --- |
| Hodor | Alternar izquierda y derecha. El proyectil nace en la punta del dedo. El gesto six seven tiene inicio, interrupción y salida. |
| Odella | Mostrar agarre, lanzamiento y caída de cada botella. En la especial se deben poder contar ocho lanzamientos. |
| Mautone | Alinear la boca de la M4 con el tiro. Distinguir bolita plástica y bala real por forma y estela. Mantener el gesto de fumar en reposo. |
| Fahrmut | Anticipar con aire y hombros. Expandir el frente del grito con el alcance real de la especial. |
| Fede S y Belén | Dar poses de suelta distintas a la carta plana y al ovillo. Mantener la cadencia más lenta de Belén. |
| Fede C | Elevar el visor, mostrar el cono y cerrar el obturador. Reservar el destello de sala para el activable. |
| Andy | Mostrar dos joysticks, tensión del cable, golpe y recuperación. El arco visible debe cubrir la zona que hace daño. |
| Colo | Sincronizar salida, giro y número del cuarto dado. Mantener los globos de Dark Souls solo en reposo. |
| Facu | Conservar dominio y conducción. Mostrar giro, altura, sombra y recepción al pedir la pelota con Q. |

**Control de calidad.** Revisar los diez personajes en ocho orientaciones, quietos, caminando y retrocediendo. Verificar apoyo de los pies, continuidad entre piernas y torso, manos sin saltos y origen del impacto. Comparar a 30 y 60 cuadros por segundo y en celular.

**Reposo.** Las propuestas anteriores siguen disponibles como referencia. Para Andy revisar el gesto de comprobar el aplicador de pegamento, porque ahora lleva joysticks. Los gestos opcionales ceden ante el ataque.

# 4. Ataques y especiales

**Pedido del 22/12.** Esta tabla sustituye los básicos propuestos en la 0.10 y las especiales anteriores donde cambian. Se interpreta «la ulti de Fede» como la de Fede S porque el pedido asigna la ráfaga fotográfica a Fede C.

| Personaje | Ataque básico | Especial |
| --- | --- | --- |
| Hodor | Alterna las manos. Levanta una, apunta con los dedos como pistola y dispara el proyectil actual. | Six seven. Gesto inmóvil de 1 s. Un golpe durante el gesto lo cancela. Si lo completa, gana 5 s de invulnerabilidad. |
| Odella | Arroja botellas de Jäger. Sustituyen las dos púas del borrador. | Lanza 8 botellas en sucesión rápida. Cada una cae, estalla y hace daño en área. |
| Mautone | Apunta la M4 de airsoft y dispara bolitas de plástico. | Por 5 s usa balas reales, perforantes y con 50 % más de daño. |
| Fahrmut | Grita cuerpo a cuerpo. El frente de sonido es corto y ancho. Un impacto por blanco por grito. | Duplica el tamaño del ataque durante 5 s. El daño por impacto se mantiene. |
| Fede S | Tira cartas con la mano. La carta sale de los dedos al soltarla. | Recupera 3 de vida, hasta su máximo. |
| Fede C | Saca una foto. Daña en un cono a menor cadencia que la normal. Un impacto por objetivo por foto. | Modo ráfaga. Saca fotos más rápido. Doble cadencia por 5 s. |
| Belén | Lanza a mano bolas de crochet con menor cadencia que la normal. | Conserva Crochet. Tres ovillos orbitan e interceptan balas durante 6 s. |
| Andy | Balancea dos joysticks, uno en cada mano, y los usa como látigos a media distancia. | Ataca al doble de velocidad durante 5 s. |
| Colo | Arroja dados. Cada cuarto disparo muestra un número sobre su cabeza y ese resultado modifica el cuarto ataque. | Durante 5 s todos los dados del ataque dan 20. |
| Facu | Conserva la patada cargada, el rebote y la pelota suelta si falla. | Llamar pelota. La pelota vuelve animada hasta sus pies, incluso si sigue caminando. |

**Puntería base.** Los diez personajes apuntan en 360° con mouse o palanca táctil y en ocho direcciones con flechas. El movimiento no desvía los tiros. Los conos, los arcos, el visor y la linterna comparten la misma dirección. Facu conserva el ángulo de la patada al soltar.

**Mouse RGB.** Pasivo épico de Tecnología con afinidad de Odella. Los proyectiles del ataque tienen homing desde el lanzamiento. Buscan blancos visibles y pueden cambiar de objetivo al perforar. La pelota solo busca enemigos a la ida. El ataque instantáneo y los arcos conservan la dirección manual. Breaking Run mantiene su daño adicional y otorga homing tras 48 unidades si falta el Mouse RGB.

# 4. Interacciones de combate

## Hodor · un segundo de riesgo

**0 a 1 s.** El gesto inmoviliza a Hodor. Si recibe un golpe antes de completarlo, se cancela. La limpieza de balas se aplaza hasta que termina el gesto.

**1 a 6 s.** Si termina el gesto, Hodor queda invulnerable durante 5 s. Probar un impacto justo antes y justo después del cambio. Si el escudo de vida absorbe un golpe durante el gesto, se interrumpe y consume la carga.

**Contra publicada.** Una contra exitosa ya da 0,6 s de protección sin acortar una invulnerabilidad mayor. El objeto Una más y me voy modifica la ventana de respuesta. Probar ambos efectos con la especial.

## Segundo bloque de combate · valores de partida

- **Odella** lanza una botella por ataque. La ronda apunta a rivales visibles por turnos cada 0,12 s y fija el lugar de caída al soltar cada botella. Cada una hace 8 de daño en un radio de 54. La animación termina al despejar la sala y se corta al salir.
- **Mautone** dispara cada 0,29 s. La munición real atraviesa enemigos y se detiene en las paredes. **Fede S** tira cartas cada 0,216 s y conserva su carga si intenta curarse con la vida completa. **Belén** lanza un ovillo cada 0,32 s.
- **Fahrmut** grita cada 0,30 s con un alcance de 88 que pasa a 176 con la especial. **Andy** alcanza 144 con cada barrido y 176 con el remate. Pasa de 0,32 s por ataque a 0,16 s. Ambos pueden alcanzar varios blancos, una sola vez a cada uno por ataque.

## Colo · tres dados distintos

- **Ataque.** Contar ataques principales, sin sumar fragmentos ni ecos. El cuarto dado muestra el número y aplica el resultado al mismo ataque. Sustituye la perforación automática del cuarto lanzamiento. Tabla inicial para probar en partida. Del 1 al 4 suma un rebote, del 5 al 9 perfora un blanco más, del 10 al 14 suma 50 % de daño y del 15 al 19 duplica el daño. El 20 duplica el daño y el primer impacto válido hace daño base a los otros rivales dentro de 52 unidades sin atravesar paredes.
- **Especial.** Durante 5 s todas las tiradas ofensivas dan 20. El efecto se aplica a cada ataque principal mientras dura la especial.
- **Objeto y mesa.** Dados del Colo sigue siendo un activable de crítico. La mesa aparece con 20 % de probabilidad y cuesta 5 monedas. Mantener su azar separado. Revisar Título de DM y el tercer disparo de precisión sin hacer que un fragmento vuelva a tirar.

## Facu · una sola pelota

La patada actual pasa de 5 a 28 de daño base al cargar 1,4 s, o 1,12 s con M4. Si golpea pared o enemigo, vuelve con la mitad del daño. Al fallar queda suelta. En la v33, Q la eliminaba al instante.

**Cambio.** Hacer volver la pelota existente hacia la posición actual de Facu. Probar en vuelo, suelta y de regreso, con obstáculos y durante la marcha. Evitar otra patada hasta la recepción y un segundo cobro al pulsar Q otra vez. Sin pelota afuera, conservar la carga. El retorno pedido es visual y el retorno natural conserva su daño.

**Pared y devolución.** Maple de 200 huevos, Pechuga de Pollo y Botas de F5. Cada cuarto impacto principal devuelve un proyectil. Este proyectil adicional debe distinguirse de la pelota física. El whey continúa fuera del conteo.

# 4. Armadura y penetración

**Pedido.** Cada enemigo y jefe tiene una cantidad explícita de armadura. Con penetración cero, el mismo personaje, equipo y golpe deben producir exactamente el mismo resultado que en la v33. La penetración de armadura futura será independiente de atravesar enemigos.

## Cómo conservar el daño de hoy

**Implementación.** Usar como referencia el daño que habría llegado a la vida del objetivo. Para cada blanco, compensar su armadura base y aplicar la reducción de su armadura restante. Calcular en un solo paso y devolver el daño original sin operaciones cuando la penetración sea cero.

- D es el daño de referencia, A la armadura base del enemigo y P los puntos de penetración.
- Armadura restante = máximo entre cero y A − P.
- Daño final = D × (100 + A) / (100 + armadura restante).

| Ejemplo con D = 10 | Armadura base | Penetración | Daño final |
|---|---|---|---|
| Sin armadura | 0 | 0 | 10 |
| Blindado, sin penetración | 40 | 0 | 10 |
| Blindado, con Chumbera | 40 | 30 | 12,73 |
| Blindado, penetración total | 40 | 40 o más | 14 |

El Blindado usa 40 de armadura. El redondeo solo aparece en la tabla. La compensación usa la armadura base fija para que una reducción posterior sí aporte daño. La Chumbera es el único objeto con penetración: ignora el 75 % de la armadura. Para que se note, toda la armadura se duplicó. Sin ella el daño no cambia.

## Validación aislada antes de cambiar los ataques

- Cubrir los 12 rivales y 9 jefes, incluidas crías e invocaciones. Definir la armadura del jefe por encuentro, porque los nueve comparten un tipo de enemigo.
- Comparar lado a lado disparos, críticos, áreas, gatos, poderes, dash, rebotes y pelota con las mismas entradas y semilla. Conservar la protección frontal del Blindado y el enlace de Interferencia.
- Verificar vida tras cada golpe, energía del poder, número de impactos, bajas y transición de fase. En la v33 la energía se calcula antes del multiplicador de exposición. Mantener ese orden.
- Comprobar que una bala perforante puede atravesar cuerpos sin ignorar armadura. El modo Tornillo y la munición real de Mautone perforan blancos.

# 5. Pisos y Las Caras

**Publicado.** Cada piso contiene una base, tres combates, una tienda, una sala de amigo, un desafío y un jefe. Para combate y desafío se sortean cuatro de 16 disposiciones. La casa queda fuera de la ampliación de arenas.

## Variantes pedidas

| Piso | Actual | Variante | Dirección de arte propuesta |
| --- | --- | --- | --- |
| 1 | La barbacoa | Patio | Piso de baldosas junto a la casa, césped y cerco verde. Usar el patio idealizado del hub, sin ropa ni objetos temporales. |
| 2 | Ciudad de la Costa | Fortín | Fortín de Santa Rosa, Canelones. Patio central, galerías en U y bosque costero entre dos barrancos. |
| 3 | Recursos Humanos | Depósito | Galpón tipo warehouse. Estanterías, pasillos de carga y marcas de piso que dejen visibles los disparos. |
| 4 | Mafia | El Ciber de Hodor | Otro servidor de Discord. Diferenciar canales y puestos de PC. Evitar atribuirle miembros o historias sin confirmar. |
| 5 | El tribunal | Sin cambio | Se mantiene Soporte de Riot. La segunda forma cuenta como parte del mismo encuentro. |

**Referencia verificada.** La [hostería del Fortín de Santa Rosa](https://www.fortindesantarosa.com.uy/es/hotel.html) describe la construcción de 1933, las galerías, el bosque frente al mar y los barrancos. Usar la U como motivo visual y conservar salidas legibles. El lugar está en Canelones, Uruguay.

**Sorteo implementado.** Cada ambiente tiene un 50 % de probabilidad en los pisos 1–4. Se guarda en run.variant. El jefe depende únicamente de run.alt. Inicio Rápido muestra ambas junto a cada piso y la opción al azar.

## Salidas después del combate

Tras la última baja de un combate, desafío o jefe, esperar un segundo de juego antes de habilitar las puertas y el portal. El jugador puede moverse y recoger oro mientras tanto. Si queda quieto sobre una puerta, salir requiere avanzar hacia ella o pulsar el cartel. En el desafío el premio comparte ese segundo y se elige antes de salir. Las salas pacíficas y las revisitas no tienen espera.

## Las Caras · sala lateral del piso 2

1. Derrotar a El Último Bondi o al Gusano de Palmera en cualquiera de los dos ambientes del piso 2. La muerte del jefe abre el camino una sola vez.
2. Entrar a **Las Caras**. Únicamente una fuente centrada. Sin oleadas, NPC, recompensas, monedas, curación ni interacción adicional.
3. Se conserva el portal al piso 3 en la sala del jefe. Se puede volver por la puerta y reanudar desde la fuente sin repetir premios.

**Prueba de aceptación.** Recorrer las cuatro combinaciones de ambiente y jefe, salir y volver, guardar dentro de Las Caras y continuar. Comprobar que el camino nunca se abra antes del jefe ni en otro piso.

**Pendiente anterior.** Comparar salas de tamaño actual, +15 % y +25 % por dimensión después de validar el combate. La comparación de cámara y zoom sigue abierta. Evitar estirar fondos o alterar la zona de impacto por razones visuales.

# 5. Monedas al derrotar enemigos

**Pedido.** Que las monedas caigan al morir los enemigos, con una probabilidad que conserve aproximadamente los ingresos de hoy. Se sustituye el pago base al limpiar. El saldo sigue perteneciendo a la partida.

## Qué se gana hoy

Cada combate, desafío y jefe entrega 3 monedas al limpiar. Tres combates, un desafío y un jefe suman **15 por piso completo**. El Emulador de PS6 agrega 2 por sala, hasta **25** en un piso completo. Gaming suma otra moneda cada diez bajas y se calcula aparte. Una ruta corta de dos combates y jefe paga 9 de base.

## Distribución implementada

Sea N el número de enemigos originales de todas las oleadas de la sala. Al morir cada uno, sortear una moneda con probabilidad 3 / N. Así una sala con muchas oleadas da más ocasiones de cobrar, sin multiplicar el ingreso medio. Calcular N para la dificultad elegida.

| Ejemplo en Normal | Enemigos originales | Probabilidad por baja | Media |
|---|---|---|---|
| Combate del piso 1 | 2 oleadas de 3 | 50 % | 3 |
| Desafío del piso 1 | 3 oleadas de 4 | 25 % | 3 |
| Combate del piso 5 | 2 oleadas de 6 | 25 % | 3 |
| Jefe | 1 encuentro | 100 % de soltar un grupo de 3 | 3 |

**Casos especiales.** Excluir crías e invocaciones del reparto base para evitar que los jefes sean una fuente ilimitada. Conservar el bono del Emulador una sola vez por sala y el contador de Gaming. Mantener intactos el botiquín, el reroll y la tirada del Colo salvo los descuentos que correspondan.

**Variación.** El objetivo es una media de 15 por piso completo. Se admiten partidas de 12, 13, 17 o 18 y otros resultados del sorteo, sin corregir el total al final del piso.

**Recogida.** Las monedas dan un salto y quedan en el piso. Se recogen a 40 unidades o menos, sin paredes de por medio. Al limpiar la sala se guardan las monedas pendientes para poder volver a buscarlas en el mismo piso. Los bonos de Gaming y Emulador se acreditan directamente. El desafío conserva su segundo de espera.

**Simulación del modelo.** En 100.000 sorteos de piso, 10.000 por piso y dificultad, las medias por grupo quedaron entre 14,95 y 15,04 monedas base. Con Emulador, entre 24,95 y 25,04. La ruta corta promedió entre 8,96 y 9,04. Se usaron las oleadas de la v33 y la semilla 1122, sin gastos ni Gaming y suponiendo recogida completa.

**Riesgo a medir en juego.** En el piso 5 normal, los percentiles 5 y 95 fueron 10 y 20 monedas. Revisar cuántas visitas a la tienda ocurren con menos de 5, especialmente si aparece temprano.

# 6. Diálogos

Conservar los contextos, el historial sin repeticiones consecutivas y las curiosidades de Colo en reposo. El resultado de los dados tiene prioridad durante el combate. Los borradores de conversaciones se revisan por separado.

# 7. Jefes y selección de prueba

**Publicado.** Nueve encuentros, dos posibles por piso del 1 al 4 y uno en el 5. El arte adicional de Soporte de Riot corresponde a su segunda forma. El bestiario y el selector de Inicio Rápido deben usar el mismo catálogo.

| ID | Piso | Encuentro | Vida normal | Aviso de segunda fase |
| --- | --- | --- | --- | --- |
| 0 | 1 | El Parrillero | 190 | Se prendió la grasa |
| 5 | 1 | El Chori Cósmico | 190 | ¡Saltó el chimichurri! |
| 1 | 2 | El Último Bondi | 304 | Sin paradas hasta Solymar |
| 6 | 2 | Gusano de Palmera | 304 | ¡Se cayó de la palmera! |
| 2 | 3 | El Currículum | 476 | Segunda entrevista |
| 7 | 3 | Recursos Humanos | 476 | Te vamos a estar llamando |
| 3 | 4 | El Eco de Fahrmut | 706 | Fahrmut activó el micrófono |
| 8 | 4 | Alan Sineiro | 706 | ¡Se sacó el saco! |
| 4 | 5 | Soporte de Riot | 994 | También las cuentas asociadas |

**Dificultad y fases.** En Pesadilla la vida se multiplica por 1,24. Al cruzar la mitad de la vida, el jefe pasa al 49 %, limpia proyectiles hostiles y se protege 0,85 s. La cámara congela al jefe 1 s. Probarla antes, durante y después del cambio de fase sin adelantar ni duplicar los ataques pendientes.

**Cambio frente a la 0.10.** Salen del inventario vigente La Medusa del Pinar, La Vacante Junior, El Reloj Marcador, El Router Poseído, El Ban Permanente y El Candado Eterno. Los nombres actuales y sus identificadores figuran en la tabla. Mantener el registro actual de victorias sobre los nueve jefes y el logro Doble turno.

## Objetivo a largo plazo

Se conserva la meta de al menos 15 encuentros diferentes y exactamente tres finales. A partir de nueve hacen falta seis altas netas, dos de ellas finales. La Heladera, La Rotonda, La Fotocopiadora y El Retorno siguen como candidatos para los pisos 1–4. Los Electricistas aportarían otro final. Quedaría un final por definir.

**Los Electricistas.** Mantener el diseño de dos cuerpos y un solo encuentro. A entra solo, al 50 % aparece B con vida completa y ambos siguen activos. La victoria exige derrotarlos a los dos. Mantener barras independientes y probar el cruce de fase con impactos simultáneos. La cifra de vida por cuerpo sigue abierta. Los ambientes alternativos no cuentan como jefes adicionales.

# 8. Progresión y control de cambios

**Publicado.** El perfil barbacoa.v1 conserva logros, victorias, derrotas, récord, objetos vistos, recuerdos e historial de jefes y diálogos. El guardado de una partida reanuda al inicio de la sala. No hay árbol permanente por personaje.

**Pendiente previo.** Se mantiene el objetivo de progresión a largo plazo incluso tras perder. Siguen abiertas las opciones global, individual e híbrida. El oro que cae durante la partida no crea por sí mismo una moneda permanente. Solo Hodor empieza con Julio César.

## Decisiones que quedan abiertas

| Tema | Propuesta para probar |
|---|---|
| Balance | Revisar con jugadores la tabla inicial del D20, el riesgo de acercarse con Fahrmut y la frecuencia con que Fede S vuelve a curarse. |
| Cadencias y alcance | Medir fotos y ovillos frente al ritmo normal. Probar duración de ráfaga, alcance del grito y los joysticks, y superposición de áreas de Jäger. |
| Objetos | Revisar con jugadores los porcentajes del Café y de los dos efectos de ralentización. |

## Arte de objetos

Usar la hoja de sprites especiales como referencia de materiales, contornos y luz. La hoja objetos38 reúne los cinco objetos, los tres modos de la herramienta y los servicios. La hoja objetos42 trae los cinco de la segunda tanda. La tienda, el Archivo y la ranura R usan los mismos recortes.

## Dónde revisar el código

- **Perfil y pruebas.** src/js/core/profile.js, ui/title.js, game/run.js y tests/suites/debug.js.
- **Combate.** Dentro de src/js/game, revisar aim, shooting, weapons, powers, kick, player, enemies, bullets, brain e item-effects. Vincular el movimiento visible con render/actors, render/weapons y render/arena.
- **Economía y salas.** data/items, data/zones, game/inventory, game/offers, game/encounters y game/run. Actualizar el texto del Archivo, las ayudas y las pruebas de precios y de equipo.
