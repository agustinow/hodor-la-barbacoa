// Cada piso sortea uno de sus dos jefes, salvo el último. `rage` anuncia la segunda fase.
const zones = [
  {
    name: 'La barbacoa',
    glow: '#ff9859',
    boss: { armor: 28, name: 'El Parrillero', rage: 'Se prendió la grasa' },
    alt: { armor: 20, name: 'El Chori Cósmico', rage: '¡Saltó el chimichurri!' },
  },
  {
    name: 'Ciudad de la Costa',
    glow: '#56ead9',
    boss: { armor: 40, name: 'El Último Bondi', rage: 'Sin paradas hasta Solymar' },
    alt: { armor: 24, name: 'Gusano de Palmera', rage: '¡Se cayó de la palmera!' },
  },
  {
    name: 'Recursos Humanos',
    glow: '#c49aff',
    boss: { armor: 32, name: 'El Currículum', rage: 'Segunda entrevista' },
    alt: { armor: 36, name: 'Recursos Humanos', rage: 'Te vamos a estar llamando' },
  },
  {
    name: 'Mafia',
    glow: '#79c7ff',
    boss: { armor: 44, name: 'El Eco de Fahrmut', rage: 'Fahrmut activó el micrófono' },
    alt: { armor: 40, name: 'Alan Sineiro', rage: '¡Se sacó el saco!' },
  },
  {
    name: 'El tribunal',
    glow: '#ff5d59',
    boss: { armor: 50, name: 'Soporte de Riot', rage: 'También las cuentas asociadas' },
  },
]
const variants = ['Patio', 'Fortín', 'Depósito', 'El Ciber de Hodor']
const zoneName = () => (run.variant && variants[run.z] ? variants[run.z] : zones[run.z].name)
// Espera en Las Caras y se pelea solo si lo desafiás.
const duelist = {
  armor: 44,
  name: 'Pixelcapo',
  rage: '¡Chat, clipead esto!',
  attack: 'Tira en los cuatro ejes, vuelve con lag a su marca y el chat cruza la sala.',
  tactic: 'Quedate en diagonal, alejate de la marca y pasá por el hueco verde.',
}
const floorBoss = () => (isDuel() ? duelist : run.alt ? zones[run.z].alt : zones[run.z].boss)
const bossName = () => floorBoss().name

const duelArt = 10
// Índice en `bossFrames`. El jefe final cambia de cuerpo en la segunda fase.
function bossArt(awake = false) {
  if (r?.kind === 'faces') return duelArt
  if (run.alt) return 5 + run.z
  return run.z === 4 && awake ? 9 : run.z
}

// Índices de las ilustraciones: 0–4 principales, 5–8 alternativos.
const bossGuide = [
  [
    'Alterna abanicos de fuego con anillos de doce balas.',
    'Abrite para pasar entre las llamas. En la segunda fase suma dos por abanico.',
  ],
  [
    'Alterna una embestida con un anillo de catorce tiros.',
    'Salí de su carril de costado. Con poca vida también dispara un abanico.',
  ],
  [
    'Dispara cinco tiros e invoca un Monitor y un Murciélago.',
    'Bajá primero al Monitor para que no te cierre la salida.',
  ],
  [
    'Dispara anillos que giran en sentidos opuestos y a distinta velocidad.',
    'Buscá el hueco del segundo anillo antes de cruzar el primero.',
  ],
  [
    'Combina embestidas, anillos y abanicos. Cambia de forma a mitad del combate.',
    'Guardá el dash para el cruce entre el anillo y la ráfaga rápida.',
  ],
  [
    'Suelta un anillo en cada ataque y carga cada tres.',
    'Contá los anillos y salí de la línea de carga al tercero.',
  ],
  [
    'Lanza dos tiros rápidos y un abanico lento en el centro.',
    'Pasá entre los dos primeros y rodeá el abanico por un costado.',
  ],
  [
    'Gira una cruz de cuatro balas e invoca avispas.',
    'Alterná entre diagonales y ejes. Dejá espacio para esquivar las avispas.',
  ],
  [
    'Abre dos ráfagas simétricas y embiste cada cuatro ataques.',
    'Queda un pasillo en el centro. Salí de ahí antes de la embestida.',
  ],
]
