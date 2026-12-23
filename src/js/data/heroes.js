// El orden es el del guardado. `goal` habilita al personaje y `winGoal` se gana con él.
// prettier-ignore
const heroes = [
  { key: 'hodor', name: 'Hodor', lives: 6, power: 'Six seven', damage: 3.6, blurb: '6 vidas · Julio César · Six seven' },
  { key: 'odella', name: 'Odella', lives: 5, power: 'Ronda de Jäger', damage: 4.8, blurb: '5 vidas · Botellas de Jäger · Ronda de ocho', goal: GOAL.sinAntecedentes, requires: 'Ganá con Hodor', winGoal: GOAL.unaMas },
  { key: 'mautone', name: 'Mautone', lives: 7, power: 'Munición real', damage: 5, blurb: '7 vidas · M4 de airsoft · Munición real', goal: GOAL.unaMas, requires: 'Ganá con Odella' },
  { key: 'fahrmut', name: 'Fahrmut', lives: 4, power: 'A todo pulmón', damage: 7.2, blurb: '4 vidas · Grito cuerpo a cuerpo · Doble alcance', goal: GOAL.teEscucho, requires: 'Vencé al jefe de Mafia', winGoal: GOAL.sinFiltro },
  { key: 'fedeS', name: 'Fede S', lives: 6, power: 'Curación', damage: 3.4, blurb: '6 vidas · Cartas · Recupera 3 vidas', goal: GOAL.admin, requires: 'Comprá en 3 pisos', winGoal: GOAL.servidorEstable },
  { key: 'colo', name: 'Colo', lives: 5, power: '20 natural', damage: 3.7, blurb: '5 vidas · D20 cada cuatro tiros · 20 natural', goal: GOAL.guia, requires: 'Ganá 3 desafíos', winGoal: GOAL.creditos },
  { key: 'fedeC', name: 'Fede C', lives: 5, power: 'Ráfaga', damage: 6.4, blurb: '5 vidas · Foto en cono · Ráfaga' },
  { key: 'andy', name: 'Andy', lives: 6, power: 'Turbo', damage: 5.8, blurb: '6 vidas · Dos joysticks · Doble cadencia' },
  { key: 'belen', name: 'Belén', lives: 5, power: 'Crochet', damage: 5.5, blurb: '5 vidas · Ovillos de lana · Crochet' },
  { key: 'facu', name: 'Facu', lives: 6, power: 'Llamar pelota', damage: 8, blurb: '6 vidas · Llamar pelota' },
]
const HERO = Object.fromEntries(heroes.map((q, i) => [q.key, i]))
const cats = ['Julio César', 'Chihiro', 'Hijo']
const startingCats = id => (id === HERO.hodor ? [0] : [])
// Los sprites 6 y 7 son los anfitriones Guille y Facu.
const guestGuille = 6
const vendorFacu = 7
const heroSprite = id => (id >= HERO.fedeC ? id + 2 : id)
const heroBySprite = Object.fromEntries(heroes.map((_, id) => [heroSprite(id), id]))
