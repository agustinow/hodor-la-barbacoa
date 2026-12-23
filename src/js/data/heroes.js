// `cost` es cuánto tarda en cargar el poder: 1 es lo normal y más alto, más lento. Facu recarga por tiempo.
// El orden es el del guardado. `goal` habilita al personaje y `winGoal` se gana con él.
// prettier-ignore
const heroes = [
  { key: 'hodor', name: 'Hodor', lives: 6, power: 'Six seven', cost: 1.25, damage: 3.6, blurb: '6 vidas · Julio César · Six seven' },
  { key: 'odella', name: 'Odella', lives: 5, power: 'Ronda de la casa', cost: 0.85, damage: 4.8, blurb: '5 vidas · Botellas al azar · Ronda de seis', goal: GOAL.sinAntecedentes, requires: 'Ganá con Hodor', winGoal: GOAL.unaMas },
  { key: 'mautone', name: 'Mautone', lives: 7, power: 'Munición real', cost: 1, damage: 5, blurb: '7 vidas · M4 de airsoft · Munición real', goal: GOAL.unaMas, requires: 'Ganá con Odella' },
  { key: 'fahrmut', name: 'Fahrmut', lives: 4, power: 'A todo pulmón', cost: 1, damage: 7.2, blurb: '4 vidas · Grito cuerpo a cuerpo · Doble alcance', goal: GOAL.teEscucho, requires: 'Vencé al jefe de Mafia', winGoal: GOAL.sinFiltro },
  { key: 'sheppard', name: 'Sheppard', lives: 6, power: 'Curación', cost: 2, damage: 3.4, blurb: '6 vidas · Cartas · Recupera 3 vidas', goal: GOAL.admin, requires: 'Comprá en 3 pisos', winGoal: GOAL.servidorEstable },
  { key: 'colo', name: 'Colo', lives: 5, power: '20 natural', cost: 1.4, damage: 3.7, blurb: '5 vidas · D20 cada cuatro tiros · 20 natural', goal: GOAL.guia, requires: 'Ganá 3 desafíos', winGoal: GOAL.creditos },
  { key: 'fede', name: 'Fede', lives: 5, power: 'Ráfaga', cost: 1, damage: 6.4, blurb: '5 vidas · Foto que carga al esperar · Ráfaga' },
  { key: 'andy', name: 'Andy', lives: 8, power: 'Turbo', cost: 1.15, damage: 5.8, blurb: '8 vidas · Joysticks del caos · Doble cadencia' },
  { key: 'belen', name: 'Belén', lives: 5, power: 'Crochet', cost: 0.65, damage: 5.5, blurb: '5 vidas · Ovillos de lana · Crochet' },
  { key: 'facu', name: 'Facu', lives: 6, power: 'Llamar pelota', cost: 1, damage: 8, blurb: '6 vidas · Llamar pelota' },
  { key: 'enzo', name: 'Enzo', lives: 5, power: 'Cambiar de escala', cost: 1, damage: 4.7, blurb: '5 vidas · Notas y acordes de guitarra · Cuatro escalas' },
]
const HERO = Object.fromEntries(heroes.map((q, i) => [q.key, i]))
const cats = ['Julio César', 'Chihiro', 'Hijo']
const startingCats = id => (id === HERO.hodor ? [0] : [])
// Qué dice la casa sobre el poder.
const powerNote = who => (who.key === 'enzo' ? 'Q cambia de escala' : 'Carga ' + chargePace(who))
// Los sprites 6 y 7 son los anfitriones Guille y Facu.
const guestGuille = 6
const vendorFacu = 7
const heroSprite = id => (id >= HERO.fede ? id + 2 : id)
const heroBySprite = Object.fromEntries(heroes.map((_, id) => [heroSprite(id), id]))
const chargePace = ({ key, cost }) =>
  key === 'facu'
    ? 'por tiempo'
    : cost >= 1.8
      ? 'muy lenta'
      : cost > 1.1
        ? 'lenta'
        : cost < 0.9
          ? 'rápida'
          : 'normal'
