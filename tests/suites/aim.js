// Puntería libre desde el inicio, independiente de la marcha y del equipo.
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-6
function setup(id = HERO.hodor) {
  hero = id
  start()
  choices = [ITEM.burgerVilas]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  r.mobs = []
  releaseInput()
  Object.assign(p, { x: 320, y: 190, inv: 99 })
}
function shotAngle(input = {}) {
  shots = []
  p.cd = 0
  Object.assign(keys, input)
  player(0.01)
  const b = shots.find(b => b.main)
  return Math.atan2(b.vy, b.vx)
}

setup()
held = true
for (let d = 0; d < 360; d += 5) {
  const a = (d * pi) / 180
  aim = { x: p.x + 100 * Math.cos(a), y: p.y + 100 * Math.sin(a) }
  check(near(shotAngle(), a), 'mouse en reposo ' + d)
  check(near(shotAngle({ d: true }), angle(p, aim)), 'mouse en movimiento ' + d)
  keys.d = false
}

setup()
keys = { arrowup: true, a: true }
playKey('arrowup')
const lean = Math.atan2(walkSpeed * carriedSpeed, 385)
check(lean > 0.15 && lean < 0.25 && near(shotAngle(), -pi / 2 - lean), 'hereda la marcha')
keys.a = false
check(near(shotAngle(), -pi / 2), 'quieto sale derecho')
for (const [walkKey, shootKey, expected] of [
  ['w', 'arrowright', -lean],
  ['s', 'arrowright', lean],
  ['w', 'arrowleft', pi + lean],
  ['d', 'arrowdown', pi / 2 - lean],
  ['w', 'arrowup', -pi / 2],
  ['s', 'arrowup', -pi / 2],
]) {
  releaseInput()
  Object.assign(p, { x: 320, y: 190 })
  check(
    near(shotAngle({ [walkKey]: true, [shootKey]: true }), expected),
    'marcha ' + walkKey + ' y ' + shootKey,
  )
}
// Contra una pared no hay marcha que heredar.
releaseInput()
p.y = 81
check(near(shotAngle({ w: true, arrowright: true }), 0), 'contra la pared')
for (const id of steadyAim) {
  setup(id)
  keys = { w: true, arrowright: true }
  player(0.01)
  check(near(p.snapshot?.a ?? shots[0].swing.a, 0), 'sin desvío ' + heroes[id].name)
}
setup(HERO.facu)
keys = { w: true, arrowright: true }
for (let i = 0; i < 20; i++) player(0.01)
check(near(p.kickAim, -lean), 'la patada muestra el desvío')
keys = { w: true }
player(0.01)
check(near(Math.atan2(shots[0].vy, shots[0].vx), -lean), 'la pelota sale hacia donde mostraba')
setup()
keys = { arrowup: true }
keys.arrowright = true
playKey('arrowright')
check(near(shotAngle(), -pi / 4), 'diagonal con dos flechas')
keys.arrowup = false
check(near(shotAngle(), 0), 'vuelve a la flecha que sigue apretada')
releaseInput()
sticks.right = { a: 500, b: 200, x: 508, y: 178 }
sticks.left = { a: 100, b: 200, x: 78, y: 200 }
check(near(shotAngle(), Math.atan2(-22, 8)), 'palanca libre incluso caminando')

setup()
give(ITEM.metaQuest)
give(ITEM.mouseRgb)
checkpoint()
resume()
check(has(ITEM.mouseRgb) && slot('Activable') === ITEM.metaQuest, 'pasivo junto al activable')
walls = []
spawn(FOE.blindado, p.x + 125, p.y - 55)
const rival = r.mobs[0]
fire(0)
const guided = shots[0]
const speed = Math.hypot(guided.vx, guided.vy)
walls = [{ x: p.x + 60, y: p.y - 85, w: 10, h: 100 }]
moveShots(0.01)
check(!guided.vy, 'ignora rivales tras una pared')
walls = []
moveShots(0.01)
check(guided.vy < 0 && near(Math.hypot(guided.vx, guided.vy), speed), 'homing inmediato sin frenar')
guided.through = 1
for (let j = 0; j < 50 && !guided.touched.has(rival); j++) moveShots(0.01)
check(guided.touched.has(rival), 'corrige el rumbo hasta impactar')
spawn(FOE.blindado, guided.x + 60, guided.y + 70)
moveShots(0.01)
check(guided.target === r.mobs[1], 'al perforar cambia de blanco')
delete p.bag[ITEM.mouseRgb]
check(near(shotAngle({ arrowup: true, arrowright: true }), -pi / 4), 'mantiene diagonales sin el pasivo')
moveShots(0.01)
check(near(Math.atan2(shots[0].vy, shots[0].vx), -pi / 4), 'sin homing al perder el pasivo')

setup(HERO.facu)
give(ITEM.mouseRgb)
spawn(FOE.blindado, p.x + 120, p.y + 50)
fire(0, 1)
const kick = shots[0]
moveShots(0.01)
check(kick.vy > 0, 'pelota con homing de ida')
kick.x += 40
returnKick(kick)
moveShots(0.006)
check(near(Math.atan2(kick.vy, kick.vx), angle(kick, p)), 'pelota de vuelta al jugador')

for (const id of [HERO.fedeC, HERO.fahrmut, HERO.andy]) {
  setup(id)
  give(ITEM.linterna)
  held = true
  aim = { x: 420, y: 130 }
  player(0.01)
  updateLamp()
  const a = angle(p, aim)
  check(near(p.snapshot?.a ?? shots[0].swing.a, a) && near(p.lamp.a, a), 'cono, arco y luz ' + id)
}

// Nadie dispara si no apuntás, aunque haya un rival alineado.
for (const id of heroes.keys()) {
  setup(id)
  spawn(FOE.blindado, 420, 190)
  for (let i = 0; i < 100; i++) player(0.01)
  check(!shots.length && p.sight == null, 'disparo automático de ' + heroes[id].name)
}

// Se puede disparar sin rivales: antes de una oleada, en una sala despejada y en la base.
for (const id of [HERO.hodor, HERO.facu])
  for (const place of ['espera', 'despejada', 'base']) {
    setup(id)
    if (place === 'espera') Object.assign(r, { pending: true, delay: 9 })
    if (place === 'despejada') r.clear = true
    if (place === 'base') enter(0)
    keys = { arrowup: true }
    for (let i = 0; i < 20; i++) update(0.01)
    keys = {}
    update(0.01)
    const b = shots.find(b => b.main)
    check(b, heroes[id].name + ' no dispara en ' + place)
    const { y } = b
    draw()
    update(0.01)
    check(b.y < y, 'el tiro no avanza en ' + place)
    for (let i = 0; i < 400; i++) update(0.01)
    check(!shots.some(b => !b.loose), 'el tiro no termina en ' + place)
  }

// Facu puede llamar la pelota en una sala despejada sin gastar el fernet.
setup(HERO.facu)
r.clear = true
give(ITEM.fernet)
p.fernet = true
fire(0)
p.power = 100
special()
check(shots[0].recall && p.power === 0 && p.fernet, 'llamar en sala despejada')

// Terminar una oleada con la patada cargada no la pierde.
setup(HERO.facu)
r.wave = 1
keys = { arrowright: true }
for (let i = 0; i < 40; i++) update(0.01)
check(r.pending && p.charge > 0.25, 'carga entre oleadas')

// El flash también llega en diagonal.
setup()
spawn(FOE.blindado, 390, 260)
give(ITEM.camara)
held = true
aim = { x: 390, y: 260 }
player(0.01)
useItem()
check(r.mobs[0].frozen === 3, 'cámara en diagonal')

// Facu suelta en el ángulo exacto, incluso caminando.
setup(HERO.facu)
held = true
aim = { x: 420, y: 140 }
keys.a = true
player(0.01)
const exact = angle(p, aim)
held = false
player(0.01)
const ball = shots.find(b => b.ball)
check(near(Math.atan2(ball.vy, ball.vx), exact) && Math.abs(ball.vy) > 1, 'Facu patea libre')

// Un tiro que roza el dibujo pega. Los disparos derivados no tienen margen.
setup()
spawn(FOE.blindado, 380, 190 + 14 + 3 + 5)
const [target] = r.mobs
for (const main of [true, false]) {
  target.hp = target.max
  shots = []
  const b = bullet(shots, { x: 380, y: 190 }, 0, 0, 5, gold)
  Object.assign(b, main && { main, origin: p, base: 5, volley: { crits: new Set(), remaining: 1 } })
  projectiles(0.001)
  check(target.hp < target.max === main, 'margen ' + main)
}

// Soltar o apretar dos flechas con unos cuadros de diferencia conserva la diagonal.
{
  const run = (seconds, input) => {
    keys = { ...input }
    for (let i = 0; i < Math.round(seconds * 100); i++) player(0.01)
  }
  const both = { arrowright: true, arrowup: true },
    one = { arrowright: true }
  setup(HERO.facu)
  run(0.5, both)
  run(0.1, one)
  run(0.01, {})
  check(near(Math.atan2(shots[0].vy, shots[0].vx), -pi / 4), 'Facu patea en diagonal')
  setup(HERO.facu)
  run(0.5, both)
  run(0.3, one)
  run(0.01, {})
  check(near(Math.atan2(shots[0].vy, shots[0].vx), 0), 'si seguís con una flecha, patea derecho')
  setup(HERO.facu)
  run(0.5, both)
  run(0.02, { arrowleft: true })
  check(near(p.kickAim, pi), 'girar para el otro lado es inmediato')

  setup(HERO.fedeC)
  p.lens = 1
  run(0.04, one)
  check(!p.snapshot && p.lens === 1, 'con carga espera la segunda flecha')
  run(0.02, both)
  check(near(p.snapshot.a, -pi / 4) && !p.lens, 'Fede C saca la foto en diagonal')
  setup(HERO.fedeC)
  p.lens = 1
  run(0.03, one)
  run(0.01, {})
  check(near(p.snapshot?.a, 0), 'un toque corto también saca la foto')
  setup(HERO.fedeC)
  p.lens = 1
  run(0.09, one)
  check(near(p.snapshot?.a, 0), 'con una sola flecha sale derecho')
  setup(HERO.fedeC)
  run(0.01, one)
  check(near(p.snapshot?.a, 0), 'sin carga dispara enseguida')
  keys = {}
}
