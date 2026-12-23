function prepare(id) {
  releaseInput()
  hero = id
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  Object.assign(p, { x: 180, y: 180, power: 100, inv: 99, dice: -1 })
}
function dummy(x, y = 180) {
  spawn(FOE.monitor, x, y)
  return Object.assign(r.mobs.at(-1), { hp: 1000, max: 1000 })
}
const nearValue = (a, b) => Math.abs(a - b) < 1e-7

for (const id of [HERO.odella, HERO.mautone, HERO.sheppard, HERO.colo, HERO.belen]) {
  prepare(id)
  for (const a of [0, pi / 2, pi, -pi / 2]) {
    fire(a)
    const b = shots.at(-1)
    check(b.weapon === heroes[id].key && dist(b, releasePoint(id, a)) < 1e-6, 'sale de la mano o el cañón')
    check(p.throwPose.a === a, 'gesto orientado')
    friendlyShot(b)
    tickPlayer(0.24)
    check(!p.throwPose, 'termina la suelta')
  }
  walls = [{ x: 189, y: 122, w: 12, h: 107 }]
  fire(0)
  check(shots.at(-1).x === p.x, 'sin cruzar obstáculos al soltar')
  walls = []
  dummy(188)
  fire(0)
  check(shots.at(-1).x === p.x, 'blanco a quemarropa')
}

prepare(HERO.sheppard)
special()
check(p.power === 100, 'con vida completa se conserva la carga')
p.hp = 1
special()
check(p.hp === 4 && !p.power && !p.guard, 'cura tres vidas')
p.power = 100
special()
check(p.hp === p.max, 'sin superar el máximo')
const cardDelay = shotDelay()
{
  // Nueve cartas al azar, nunca dos iguales seguidas. El as dorado queda para los críticos.
  const dealt = []
  for (let i = 0; i < 200; i++) {
    fire(0)
    const b = shots.pop()
    check(b.card === goldenAce ? b.crit : !b.crit && b.card !== dealt.at(-1), 'carta ' + b.card)
    dealt.push(b.card)
    friendlyShot(b)
  }
  check(new Set(dealt).size === goldenAce, 'todas las cartas')
  p.dice = 1
  fire(0)
  while (!shots.at(-1).crit) fire(0)
  check(shots.at(-1).card === goldenAce, 'as dorado')
  shots = []
  p.dice = -1
}
prepare(HERO.belen)
check(shotDelay() > cardDelay, 'ovillos más lentos que cartas')
special()
check(p.yarn === 6 && intercepted({ ...yarnBall(1), size: 3 }), 'Crochet sigue bloqueando balas')

prepare(HERO.mautone)
// La bala se ve salir de la boca de la M4 en las ocho direcciones y baja sola a la línea de tiro.
for (let i = 0; i < 8; i++) {
  const a = (i * pi) / 4
  fire(a)
  const b = shots.pop(),
    tip = rifleMuzzle(a)
  check(Math.abs(b.x + b.rise.x - tip.x) + Math.abs(b.y + b.rise.y - tip.y) < 1e-6, 'boca de la M4 ' + i)
  check(Math.abs(b.rise.x) < 8 && Math.abs(b.rise.y) < 26, 'M4 lejos de la línea de tiro ' + i)
}
Object.assign(p, { shots: 0, focused: 0 })
const targets = [dummy(250), dummy(300), dummy(350)]
fire(0)
const plastic = shots[0]
check(!plastic.live && !plastic.through && !has(ITEM.m4), 'BB sin regalar el pasivo')
for (let i = 0; i < 40; i++) moveShots(1 / 60)
check(targets[0].hp < 1000 && targets[1].hp === 1000, 'la BB se detiene')
special()
fire(0)
const liveRound = shots[0]
check(liveRound.live && liveRound.d === plastic.d * 1.5, 'munición real')
for (let i = 0; i < 40; i++) moveShots(1 / 60)
check(
  targets.every(e => liveRound.touched.has(e)),
  'perfora la fila',
)
tickPlayer(5)
fire(0)
check(!shots.at(-1).live, 'fin de munición real')

// La ronda reparte: una por rival y las que sobran dan otra vuelta. Nunca dos en el mismo punto.
for (const [rivalsHere, shares] of [
  [1, [6]],
  [2, [3, 3]],
  [4, [2, 2, 1, 1]],
  [6, [1, 1, 1, 1, 1, 1]],
  [8, [1, 1, 1, 1, 1, 1, 0, 0]],
]) {
  prepare(HERO.odella)
  const crowd = Array.from({ length: rivalsHere }, (_, i) => dummy(230 + (i % 4) * 95, i < 4 ? 110 : 290)),
    thrown = new Set()
  walls = [{ x: 205, y: 90, w: 6, h: 60 }]
  special()
  for (let i = 0; i < 100; i++) {
    for (const b of shots) thrown.add(b.landing)
    player(0.01)
  }
  const got = crowd.map(e => [...thrown].filter(q => dist(q, e) <= 18.001).length)
  check(got.toSorted((a, b) => b - a).join() === shares.join(), 'reparto entre ' + rivalsHere + ': ' + got)
  const spots = [...thrown]
  check(
    spots.every(
      (q, i) =>
        !blocked(q, crowd.toSorted((a, b) => dist(a, q) - dist(b, q))[0]) &&
        spots.every((o, j) => i === j || dist(q, o) > 1),
    ),
    'caídas corridas',
  )
}
walls = []

// El básico tira una botella al azar, distinta de la anterior.
prepare(HERO.odella)
{
  const poured = Array.from({ length: 120 }, () => {
    fire(0)
    friendlyShot(shots.at(-1))
    return shots.pop().drink
  })
  check(new Set(poured).size === 6 && poured.every((n, i) => n !== poured[i - 1]), 'botellas al azar')
}

prepare(HERO.colo)
p.quest = 2
for (let n = 1; n <= 4; n++) {
  fire(0)
  const [primary, echo] = shots.splice(0)
  check(!!primary.roll === (n === 4) && !echo.roll && p.shots === n, 'solo cuenta el principal')
}
p.quest = 0
for (let n = 1; n <= 20; n++) {
  const die = { d: 2, through: 0, bounce: 0 }
  enchantDie(die, n)
  check(die.roll === n && p.rollResult.roll === n, 'número del dado')
  check(die.bounce === +(n < 5) && die.through === +(n >= 5 && n < 10), 'rebote o perforación')
  check(die.d === (n < 10 ? 2 : n < 15 ? 3 : 4), 'multiplicador')
}
const center = dummy(250),
  nextTo = dummy(250, 218),
  away = dummy(250, 241)
special()
fire(0)
check(shots[0].roll === 20 && p.rollResult.roll === 20 && !has(ITEM.dados), '20 fuera del cuarto tiro')
for (let j = 0; j < 20; j++) moveShots(1 / 60)
check(
  nearValue(1000 - center.hp, 2 * shotDamage()) &&
    nearValue(1000 - nextTo.hp, shotDamage()) &&
    away.hp === 1000,
  'área sin duplicar',
)
tickPlayer(5)
fire(0)
check(!shots.at(-1).roll && !p.rollResult, 'vuelve la frecuencia normal')

for (const hz of [30, 60, 120]) {
  prepare(HERO.odella)
  const target = dummy(315),
    bottles = new Set()
  special()
  const neighbor = dummy(315, 212),
    outside = dummy(315, 260)
  for (const e of [neighbor, outside]) served.set(e, 99)
  // Un solo blanco. Verificar la primera caída antes de la segunda.
  for (let i = 0; i < hz * 1.6; i++) {
    for (const b of shots) if (b.landing) bottles.add(b)
    player(1 / hz)
    moveShots(1 / hz)
    if (i < 0.26 * hz) check(target.hp === 1000, 'sin daño en vuelo')
    if (i === Math.floor(0.42 * hz))
      check(
        nearValue(target.hp, 989.3) && nearValue(neighbor.hp, 989.3) && outside.hp === 1000,
        'radio al caer',
      )
  }
  check(bottles.size === 6 && !p.round && !shots.length && !p.shots, 'seis lanzamientos separados del básico')
  check(new Set([...bottles].map(b => b.drink)).size === 6, 'una botella de cada una')
  for (const id of [HERO.fahrmut, HERO.andy]) {
    const shout = id === HERO.fahrmut
    for (const boosted of [false, true]) {
      prepare(id)
      const baseDelay = shotDelay()
      if (boosted) special()
      check(shotDelay() === baseDelay * (!shout && boosted ? 0.5 : 1), 'cadencia del barrido')
      const close = dummy(226),
        behind = dummy(130),
        middle = dummy(312),
        far = dummy(390),
        hidden = dummy(240, 143)
      walls = [{ x: 211, y: 144, w: 17, h: 22 }]
      fire(0)
      const swing = shots[0]
      check(swing.swing.range === (shout ? (boosted ? 176 : 88) : 144), 'alcance del frente')
      for (let j = 0; j < hz * 0.36; j++) moveShots(1 / hz)
      check(nearValue(close.max - close.hp, swing.d), 'un solo impacto por blanco')
      check(middle.hp < 1000 === (!shout || boosted), 'límite del alcance')
      check(!shots.length && [far, hidden, behind].every(e => e.hp === 1000), 'distancia, pared y espalda')
      tickPlayer(5)
      check(!p.special && shotDelay() === baseDelay, 'fin del poder')
    }
  }
}

prepare(HERO.odella)
special()
clearRoom()
const lastRound = new Set(shots)
for (let k = 0; k < 90; k++) {
  player(1 / 60)
  moveShots(1 / 60)
  for (const b of shots) lastRound.add(b)
}
check(lastRound.size === 6 && !shots.length, 'termina la animación de la ronda aun si se despeja la sala')
enter(0)
check(!p.round && !p.throwPose && !shots.length, 'sin botellas en la sala siguiente')

for (const id of [HERO.andy, HERO.fahrmut, HERO.sheppard, HERO.mautone, HERO.belen, HERO.odella, HERO.colo]) {
  for (const mode of ['mouse', 'touch', 'keys']) {
    prepare(id)
    if (mode === 'mouse') {
      held = true
      aim = { x: 280, y: 182 }
    } else if (mode === 'touch') sticks.right = { a: 5, b: 12, x: 38, y: 10 }
    else keys.arrowright = true
    player(0.01)
    const expected = mode === 'mouse' ? Math.atan2(2, 100) : mode === 'touch' ? Math.atan2(-2, 33) : 0
    check(shots[0]?.weapon === heroes[id].key && nearValue(p.sight, expected), 'arma y mira con ' + mode)
    check(nearValue(shots[0].volley.a, expected), 'ángulo exacto del ataque con ' + mode)
    moveShots(0.01)
    draw()
  }
}
releaseInput()

// Los dados: caras opuestas que suman siete, veinte triángulos y el número a la vista.
{
  for (const [normal, , , value] of cubeFaces) {
    const other = cubeFaces.find(([n]) => n.every((x, i) => x === -normal[i] || (!x && !normal[i])))
    check(other[3] + value === 7 && pipSpots[value].length === value, 'D6')
  }
  check(icosahedron.length === 20 && icosahedron[0].every(v => v[2] > 0.7), 'D20 de frente')
  const texts = [],
    realHead = head
  head = (s, ...rest) => {
    texts.push(s)
    realHead(s, ...rest)
  }
  const looks = new Set()
  for (let n = 1; n <= 20; n++) {
    texts.length = 0
    drawD20({ roll: n, age: 0.3 }, 0)
    check(texts.at(-1) === String(n), 'número en el dado')
    looks.add(dieColor(n))
  }
  head = realHead
  check(looks.size === 5, 'un aspecto por efecto')
}

// Combo de Andy: un brazo, el otro y los dos en línea con más alcance y daño. Se reinicia al parar.
{
  prepare(HERO.andy)
  Object.assign(p, { focused: 0, dice: -1 })
  const [front, upper, lower, beyond] = [dummy(260), dummy(250, 110), dummy(250, 250), dummy(342)]
  const strike = () => {
    const before = [front, upper, lower, beyond].map(e => e.hp)
    fire(0)
    const b = shots.at(-1),
      arms = swingPose(b, 0.1).blades.map(q => q.side)
    for (let i = 0; i < 40; i++) moveShots(0.01)
    return { arms: arms.join(), dealt: [front, upper, lower, beyond].map((e, i) => before[i] - e.hp) }
  }
  const base = shotDamage(),
    [one, two, three, again] = [strike(), strike(), strike(), strike()]
  check(
    one.arms === '1' && two.arms === '-1' && three.arms === '1,-1' && again.arms === '1',
    'orden del combo',
  )
  for (const q of [one, two])
    check(q.dealt.slice(0, 3).every(d => nearValue(d, base)) && !q.dealt[3], 'barrido de lado a lado')
  check(nearValue(three.dealt[0], base * 1.75) && nearValue(three.dealt[3], base * 1.75), 'remate en línea')
  check(!three.dealt[1] && !three.dealt[2], 'el remate no pega a los costados')
  keys = {}
  for (let i = 0; i < 100; i++) player(0.01)
  check(strike().arms === '1', 'vuelve a empezar después de una pausa')
  for (const step of [0, 2]) {
    p.focused = step
    fire(0)
    for (let i = 0; i < 40; i++) {
      draw()
      moveShots(0.01)
    }
  }
}

// Cada poder carga según lo que vale.
{
  const charge = id => {
    prepare(id)
    p.power = 0
    hit(dummy(300), 10)
    return p.power
  }
  check(charge(HERO.sheppard) * 2 === charge(HERO.fede), 'la curación tarda el doble')
  check(
    charge(HERO.belen) > charge(HERO.odella) && charge(HERO.odella) > charge(HERO.colo),
    'los más débiles cargan antes',
  )
  check(
    heroes.every(q => q.cost > 0 && chargePace(q)),
    'todos tienen costo',
  )
}
