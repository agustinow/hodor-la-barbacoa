// Disparo en cuatro ejes con inclinación al caminar. Facu patea libre.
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
const north = -pi / 2

setup()
check(near(shotAngle({ arrowup: true }), north), 'quieto sale recto')
const west = shotAngle({ a: true })
check(near(west, north - maxDrift), 'al oeste se desvía a la izquierda')
check(near(shotAngle({ a: false }), north), 'al detenerse vuelve a salir recto')
check(near(shotAngle({ w: true }), north), 'en paralelo no se desvía')
const diagonal = shotAngle({ d: true })
check(diagonal > north && diagonal < north + maxDrift, 'en diagonal se desvía menos')

setup()
p.x = 42
check(near(shotAngle({ arrowup: true, a: true }), north), 'contra la pared no hay desvío')

// Manda la última flecha y el eje no parpadea cerca de una diagonal.
setup()
const press = k => {
  keys[k] = true
  playKey(k)
}
press('arrowup')
check(near(shotAngle(), north), 'primera flecha')
press('arrowright')
check(near(shotAngle(), 0), 'última flecha')
keys.arrowright = false
check(near(shotAngle(), north), 'vuelve a la que sigue apretada')

setup()
held = true
for (let d = 0; d < 360; d += 5) {
  const a = (d * pi) / 180
  aim = { x: p.x + 100 * Math.cos(a), y: p.y + 100 * Math.sin(a) }
  const fired = shotAngle()
  check(
    Object.values(axes).some(q => near(q, fired)),
    'mouse en eje ' + d,
  )
  check(Math.cos(fired - a) > Math.cos(pi / 4 + 0.13), 'eje cercano ' + d)
}
held = false

setup()
sticks.right = { a: 500, b: 200, x: 508, y: 178 }
check(near(shotAngle(), north), 'joystick en eje')
sticks.left = { a: 100, b: 200, x: 78, y: 200 }
check(near(shotAngle(), north - maxDrift), 'joystick con desvío')
sticks.left.x = 89
const half = shotAngle()
check(half < north && half > north - maxDrift, 'desvío según el joystick')

// El Mouse RGB deja libre la ranura y apunta sin redondear ni sumar desvío.
setup()
give(ITEM.metaQuest)
give(ITEM.mouseRgb)
checkpoint()
resume()
check(has(ITEM.mouseRgb) && slot('Activable') === ITEM.metaQuest, 'pasivo junto al activable')
held = true
for (let d = 0; d < 360; d += 15) {
  const a = (d * pi) / 180
  aim = { x: p.x + 100 * Math.cos(a), y: p.y + 100 * Math.sin(a) }
  check(near(shotAngle({ d: true }), angle(p, aim)), 'Mouse RGB en movimiento ' + d)
}
releaseInput()
press('arrowup')
press('arrowright')
check(near(shotAngle(), -pi / 4), 'diagonal con flechas')
releaseInput()
sticks.right = { a: 500, b: 200, x: 508, y: 178 }
check(near(shotAngle(), Math.atan2(-22, 8)), 'ángulo táctil libre')
delete p.bag[ITEM.mouseRgb]
check(near(shotAngle(), north), 'vuelve a los ejes al perder el pasivo')

for (const id of [HERO.fedeC, HERO.fahrmut, HERO.andy]) {
  setup(id)
  give(ITEM.mouseRgb)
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
