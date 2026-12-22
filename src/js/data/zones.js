// Cada piso sortea uno de sus dos jefes, salvo el último. `rage` anuncia la segunda fase.
const zones = [
  {
    name: 'La barbacoa',
    glow: '#ff9859',
    boss: { name: 'El Parrillero', rage: 'Se prendió la grasa' },
    alt: { name: 'El Chori Cósmico', rage: '¡Saltó el chimichurri!' },
  },
  {
    name: 'Ciudad de la Costa',
    glow: '#56ead9',
    boss: { name: 'El Último Bondi', rage: 'Sin paradas hasta Solymar' },
    alt: { name: 'Gusano de Palmera', rage: '¡Se cayó de la palmera!' },
  },
  {
    name: 'Recursos Humanos',
    glow: '#c49aff',
    boss: { name: 'El Currículum', rage: 'Segunda entrevista' },
    alt: { name: 'Recursos Humanos', rage: 'Te vamos a estar llamando' },
  },
  {
    name: 'Mafia',
    glow: '#79c7ff',
    boss: { name: 'El Eco de Fahrmut', rage: 'Fahrmut activó el micrófono' },
    alt: { name: 'Alan Sineiro', rage: '¡Se sacó el saco!' },
  },
  {
    name: 'El tribunal',
    glow: '#ff5d59',
    boss: { name: 'Soporte de Riot', rage: 'También las cuentas asociadas' },
  },
]
const floorBoss = () => (run.alt ? zones[run.z].alt : zones[run.z].boss)
const bossName = () => floorBoss().name

// Índice en `bossFrames`. El jefe final cambia de cuerpo en la segunda fase.
function bossArt(awake = false) {
  if (run.alt) return 5 + run.z
  return run.z === 4 && awake ? 9 : run.z
}
