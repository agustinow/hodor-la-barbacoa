function loadKit(id, ...ids) {
  releaseInput()
  hero = id
  start()
  choices = [ids.shift()]
  choose(0)
  for (const i of ids) give(i)
  enter(1)
  r.pending = false
  walls = []
  Object.assign(p, { x: 190, y: 190, inv: 30, dice: -1 })
}
function targetAt(x, y = 190, k = FOE.monitor) {
  spawn(k, x, y)
  return Object.assign(r.mobs.at(-1), { hp: 400, max: 400, fire: 7 })
}
const almostEqual = (a, b) => Math.abs(a - b) < 1e-6

loadKit(HERO.odella, ITEM.partner)
const tagPrices = () => [0, 3, 4, 5].map(price).join()
check(tagPrices() === '2,3,4,5' && serviceCost() === 3 && dicePrice === 5, 'Partner redondea solo en tienda')
give(ITEM.emulador)
check(tagPrices() === '1,2,3,4' && serviceCost() === 3, 'Emulador primero, solo en artículos')
for (const service of ['heal', 'roll']) {
  loadKit(HERO.andy, ITEM.partner)
  enter(run.rooms.findIndex(q => q.kind === 'shop'))
  act()
  p.hp -= 2
  p.money = 2
  shopService(service)
  check(!r.service && p.money === 2, 'sin saldo')
  p.money = 9
  const list = choices.join()
  shopService(service)
  check(p.money === 6 && r.service === service && !r.paid, 'cobra tres y permite comprar')
  check(service === 'heal' ? p.hp === p.max : choices.join() !== list, 'servicio efectivo')
  resume()
  shopService(service === 'heal' ? 'roll' : 'heal')
  check(r.service === service && p.money === 6, 'sin doble servicio al continuar')
  const cost = price(choices[0])
  choose(0)
  check(r.paid && p.money === 6 - cost, 'cobra lo indicado')
}

loadKit(HERO.sheppard, ITEM.cafe)
keys.d = true
movePlayer(0.1)
check(
  almostEqual(p.x - 190, walkSpeed * 0.11) && almostEqual(shotDelay(), 0.216 / 1.15),
  'caminar y disparar',
)
loadKit(HERO.facu, ITEM.cafe, ITEM.m4)
chargeKick(kickDuration / 1.15 / 1.25)
check(p.charge === 1, 'carga con Café y M4')

loadKit(HERO.odella, ITEM.linterna, ITEM.gotita)
const lit = targetAt(270),
  outside = targetAt(275, 110),
  hidden = targetAt(338),
  behind = targetAt(150)
walls = [{ x: 300, y: 155, w: 12, h: 70 }]
p.sight = 0
updateLamp()
check(slowdown(lit) === 0.65 && [outside, behind, hidden].every(e => slowdown(e) === 1), 'luz con cobertura')
const slowed = bullet(bad, lit, 0, 80, 1, red),
  normal = bullet(bad, hidden, 0, 80, 1, red)
projectiles(0.05)
check(
  almostEqual(slowed.x - 270, (0.055 * slowed.vx) / 2) && almostEqual(normal.x - 338, 0.05 * normal.vx),
  'balas',
)
fire(0)
for (let i = 0; i < 20; i++) moveShots(0.016)
check(lit.glue === 1.5 && slowdown(lit) === 0.6, 'se aplica el frenado más fuerte')
p.sight = pi
updateLamp()
check(!litByLamp(lit) && litByLamp(behind), 'el haz sigue la mirada')
lit.stun = 3
for (let i = 0; i < 151; i++) brain(lit, 0.01)
check(slowdown(lit) === 1, 'expira el adhesivo')

r.mobs = []
clearRoom()
check(p.lamp?.a === pi, 'la luz sigue encendida al terminar')
update(0.01)
check(p.lamp?.x === p.x && p.lamp.a === pi, 'mantiene la dirección en reposo')
enter(run.rooms.findIndex(q => q.kind === 'shop'))
check(r.clear && p.lamp?.x === p.x && p.lamp.y === p.y, 'enciende en la tienda al entrar')
resume()
check(p.lamp && r.clear, 'reanuda con luz')
delete p.bag[ITEM.linterna]
update(0.01)
check(!p.lamp, 'se apaga al perder el objeto')

for (const hz of [30, 60, 120]) {
  loadKit(HERO.hodor, ITEM.herramienta, ITEM.linterna, ITEM.rtx3080)
  check(!p.tool && linked('Tecnología'), 'empieza en tijera')
  useItem()
  for (let i = 0; i < hz - 1; i++) itemTick(1 / hz)
  useItem()
  check(
    p.tool === 1 && slotWait(ITEM.herramienta) > 0 && !p.cool[ITEM.herramienta],
    'bloqueo antes de un segundo',
  )
  itemTick(1 / hz)
  useItem()
  enter(2)
  resume()
  check(p.tool === 2 && p.toolWait === 1, 'conserva modo y recarga en sala y guardado')
  for (let i = 0; i < hz; i++) itemTick(1 / hz)
  useItem()
  check(p.tool === 0 && p.toolWait === 1, 'ciclo independiente de Overclock')
}

loadKit(HERO.odella, ITEM.herramienta)
const frontDummy = targetAt(260)
fire(0)
useItem()
for (let j = 0; j < 16; j++) moveShots(0.01)
check(
  shots.length === 2 && shots.every(b => !b.main && b.d === shotDamage() / 2 && b.touched.has(frontDummy)),
  'los dos fragmentos heredan tijera al lanzar',
)
const d1 = targetAt(306, 169),
  d2 = targetAt(306, 211)
for (let j = 0; j < 20; j++) moveShots(0.01)
check(d1.hp < 400 && d2.hp < 400 && !shots.length, 'sin división recursiva')
r.mobs = []
const row = [targetAt(250), targetAt(293), targetAt(337)]
for (let j = 1; j <= 3; j++) {
  fire(0)
  for (let i = 0; i < 60; i++) moveShots(0.01)
  check(
    row[0].hp === row[1].hp && row[0].hp < 400 && row[2].hp === 400,
    'tornillo alcanza dos, incluso con precisión',
  )
}
itemTick(1)
useItem()
walls = [{ x: 267, y: 130, w: 30, h: 120 }]
fire(0)
for (let i = 0; i < 25; i++) moveShots(0.01)
movePush(row[0], 0.1)
check(row[0].x === 257 && !solid(row[0].x, row[0].y, row[0].size), 'pinza y pared')
walls = []
r.mobs = []
const bossTarget = targetAt(260, 190, FOE.jefe)
fire(0)
for (let i = 0; i < 25; i++) moveShots(0.01)
movePush(bossTarget, 0.1)
check(bossTarget.x === 264, 'empuje menor al jefe')

for (const id of [HERO.fede, HERO.andy, HERO.fahrmut, HERO.facu]) {
  loadKit(id, ITEM.herramienta, ITEM.gotita)
  const foe = targetAt(250)
  fire(0, 0.5)
  for (let i = 0; i < 30; i++) moveShots(0.01)
  check(foe.glue > 0 && foe.hp < 400, 'ataque principal ' + heroes[id].name)
  check(shots.filter(b => !b.main).length === 2, 'dos fragmentos ' + heroes[id].name)
}
