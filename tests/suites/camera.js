function prepare(id) {
  hero = id
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  Object.assign(p, { x: 160, y: 180, inv: 99 })
}
prepare(HERO.fedeC)
for (const [x, y] of [
  [240, 180],
  [310, 226],
  [275, 252],
  [140, 180],
  [400, 180],
  [320, 116],
])
  spawn(FOE.monitor, x, y)
walls = [{ x: 240, y: 125, w: 22, h: 35 }]
const [center, edgeTarget, outside, behind, distant, hidden] = r.mobs
fire(0)
check(center.hp < center.max && edgeTarget.hp === center.hp && !shots.length, 'una foto en cono')
for (const e of [outside, behind, distant, hidden]) check(e.hp === e.max, 'fuera de encuadre o tras pared')
const hp = center.hp
projectiles(0.1)
check(center.hp === hp, 'un impacto por foto')
p.links['Fede C'] = 3
p.aimTime = 1
fire(0)
check(outside.hp < outside.max, 'profundidad de campo')
check(shotDelay() > 0.216 && !p.cool[ITEM.camara], 'cadencia y activable independientes')
special()
check(shotDelay() === 0.19 && r.mobs.every(e => !e.frozen), 'ráfaga sin congelar')

for (const hz of [30, 60, 120]) {
  prepare(HERO.andy)
  spawn(FOE.jefe, 375, 175)
  spawn(FOE.monitor, 90, 174)
  const [boss, ordinary] = r.mobs
  walls = [{ x: 122, y: 146, w: 18, h: 61 }]
  boss.fire = ordinary.fire = 6
  boss.volley = 0.2
  boss.volleyAngle = 0
  bullet(bad, boss, 0, 50, 1, red)
  useItem()
  check(p.cool[ITEM.camara] === 3 && boss.frozen === 1 && ordinary.frozen === 3, 'sala completa')
  projectiles(0.1)
  check(bad.length === 1 && bad[0].x > boss.x, 'las balas siguen')
  for (let i = 0; i < 3 * hz; i++) {
    if (i < hz) brain(boss, 1 / hz)
    brain(ordinary, 1 / hz)
  }
  check(!ordinary.frozen && !boss.frozen && !boss.age && !ordinary.age && boss.volley === 0.2, 'duración')
  brain(boss, 0.21)
  check(bad.length > 1, 'reanudar ráfaga pendiente')
  const total = bad.length
  brain(boss, 0.01)
  check(bad.length === total, 'no duplicar la ráfaga')
  p.links.Tecnología = 3
  for (let i = 0; i < 4; i++) {
    while (p.cool[ITEM.camara]) finishItems()
    useItem()
    check(p.cool[ITEM.camara] === 2 && boss.frozen === 1, 'Overclock y usos repetidos')
  }
  hit(boss, 9999)
  brain(boss, 1)
  check(boss.gate === 0.85 && !bad.length, 'fase detenida')
  brain(boss, 0.86)
  check(bad.length === 9, 'anillo de segunda fase')
}

// La foto carga al esperar, rinde menos hacia el tope y a tope congela medio segundo.
{
  const wait = seconds => {
    keys = {}
    for (let i = 0; i < Math.round(seconds * 100); i++) player(0.01)
  }
  const ready = (...foes) => {
    prepare(HERO.fedeC)
    Object.assign(p, { focused: 0, cd: 0, lens: 0, dice: -1 })
    for (const k of foes) {
      spawn(k, 250, 180)
      Object.assign(r.mobs.at(-1), { hp: 1000, max: 1000, awake: true })
    }
    return r.mobs
  }
  const photo = () => {
    const [e] = r.mobs,
      hp = e.hp
    fire(0)
    p.cd = shotDelay()
    return hp - e.hp
  }
  const base = heroes[HERO.fedeC].damage
  ready(FOE.monitor)
  keys = { arrowright: true }
  for (let i = 0; i < 200; i++) player(0.01)
  check(
    p.lens === 0 && Math.abs(1000 - r.mobs[0].hp - base * (1 + 1.75 + 1 + 1 + 1.75 + 1)) < 1e-6,
    'sostener es igual que antes',
  )

  const gains = [0, 1, 2, 3.2].map(seconds => {
    ready(FOE.monitor)
    p.cd = shotDelay()
    wait(0.38 + seconds)
    return photo() / base
  })
  check(
    gains[0] < 1.2 && gains[1] > 4 && gains[2] > gains[1] && Math.abs(gains[3] - 6) < 1e-6,
    'curva ' + gains,
  )
  check(gains[1] - gains[0] > 2 * (gains[3] - gains[1]), 'el primer segundo es el que más rinde')

  const [monitor] = ready(FOE.monitor)
  p.lens = 0.9
  fire(0)
  check(!monitor.frozen && p.lens === 0, 'antes del tope no congela')
  const [common, boss] = ready(FOE.monitor, FOE.jefe)
  p.lens = 1
  fire(0)
  check(common.frozen === 0.5 && !boss.frozen && boss.hp < 1000, 'congela a los comunes')
  draw()

  // El especial y los objetos de cadencia también aceleran la carga.
  const pace = setup => {
    ready(FOE.monitor)
    setup()
    wait(0.5)
    return p.lens
  }
  const normal = pace(() => {})
  check(Math.abs(pace(() => (p.special = 5)) / normal - 2) < 0.02, 'el especial carga al doble')
  check(Math.abs(pace(() => (p.bag[ITEM.m4] = 1)) / normal - 1.25) < 0.02, 'M4 acelera la carga')
  check(pace(() => (r.clear = true)) === 0, 'no carga en salas despejadas')
}
