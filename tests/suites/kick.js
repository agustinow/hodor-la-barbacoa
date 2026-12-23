// Facu: pelota, carga, regreso, tienda y curiosidades del Colo.
{
  const ok = check
  hero = 0
  mode('heroes')
  let q = casa.people[HERO.facu]
  greet(q)
  for (let j = 0; j < 3000 && casa.route.length; j++) updateHome(0.01)
  ok(casa.talk === q, 'Ruta patio')
  swapHome()
  start()
  choices = [71]
  choose(0)
  resume()
  ok(hero === 9 && has(71), 'Facu en guardado')
  enter(run.rooms.findIndex(v => v.kind === 'shop'))
  ok(dialogue()[0].includes('caja'), 'Autoservicio')
  draw()
  enter(1)
  walls = []
  r.mobs = []
  r.pending = false
  p.x = 200
  p.y = 185
  p.inv = 0
  spawn(0, 285, 185)
  const e = r.mobs[0]
  e.hp = e.max = 500
  const step = n => {
    for (let i = 0; i < n; i++) projectiles(0.01)
  }
  fire(0)
  let power = shots[0].d
  fire(0)
  ok(shots.filter(b => b.ball).length === 1, 'Pelota única')
  step(130)
  ok(
    Math.abs(500 - e.hp - power * 1.5) < 0.001 && !shots.some(b => b.ball),
    'Ida y vuelta ' + e.hp + ' ' + power,
  )
  fire(pi, 0.65)
  step(45)
  ok(
    shots.some(b => b.ball && b.back),
    'Rebote pared',
  )
  p.y = 280
  step(80)
  ok(!shots.some(b => b.ball), 'Recuperación')
  p.y = 185
  special()
  ok(p.power === 100, 'No gastar sin pelota')
  fire(0)
  special()
  ok(shots[0].recall && p.power === 0, 'Llamar en vuelo')
  step(60)
  ok(!ballInPlay(), 'Recibir en vuelo')
  fire(pi / 4)
  step(220)
  const loose = shots.find(b => b.loose)
  ok(loose, 'Queda en el piso')
  special()
  ok(shots.includes(loose), 'Enfriamiento')
  for (let i = 0; i < 780; i++) player(0.01)
  ok(p.power < 100, 'Recarga de 8 s')
  for (let i = 0; i < 21; i++) player(0.01)
  ok(shots.length === 1 && p.power === 100, 'No hay disparo automático')
  special()
  step(9)
  ok(shots[0] === loose && loose.altitude > 0 && loose.roll !== 0, 'Misma pelota y vuelo con giro')
  ok(!recallBall(), 'No repetir la llamada')
  fire(0)
  ok(shots.length === 1, 'No duplicar durante el regreso')
  const oldX = p.x
  p.x += 45
  step(60)
  ok(!shots.length && dist(loose, receivingFoot()) < 5, 'Recibir en movimiento')
  p.x = oldX
  keys.arrowdown = true
  keys.arrowright = true
  player(0.01)
  keys = {}
  player(0.01)
  ok(shots[0].ball && shots[0].charge < 0.1, 'Toque rápido')
  step(90)
  p.x = shots[0].x
  p.y = shots[0].y
  step(1)
  ok(!shots.length, 'Recoger a pie')
  p.x = 200
  p.y = 185
  p.cd = 0
  p.focused = 0
  held = true
  aim = { x: 400, y: 185 }
  for (let i = 0; i < 140; i++) player(0.01)
  ok(!shots.length && p.charge === 1, 'Mantener')
  draw()
  held = false
  player(0.01)
  ok(shots[0].d === 28 * (shots[0].crit ? 2 : 1) && shots[0].speed === 760, 'Carga máxima')
  step(130)
  p.x = 139
  sticks.right = { x: 384, y: 200, a: 400, b: 200 }
  p.cd = 0
  player(0.01)
  sticks = {}
  player(0.01)
  ok(shots[0].vx < 0, 'Soltar en táctil')
  step(120)
  p.x = 200
  p.cd = 0
  p.focused = 0
  e.hp = 1
  fire(0)
  step(130)
  ok(p.meal, 'Pechuga')
  p.bag[72] = p.bag[56] = 1
  refreshLinks()
  ok(linked('Facu'), 'Afinidad Facu')
  p.dc = 0
  dash()
  ok(p.boots, 'Botines')
  e.hp = 500
  p.wallCount = 3
  fire(0)
  power = shots[0].d
  let extra = false
  for (let i = 0; i < 40; i++) {
    projectiles(0.033)
    extra ||= shots.some(b => b.wallPass)
  }
  ok(
    extra && !p.meal && !p.boots && Math.abs(500 - e.hp - power * (1.3 * 1.25 + 0.5)) < 0.001,
    'Pared y devolución y cargas',
  )
  updateColo(0, false)
  const facts = new Set()
  for (let i = 0; i < 12; i++) {
    updateColo(13, true)
    facts.add(coloIdle.last)
    updateColo(7, true)
  }
  ok(facts.size === 12, 'Variedad')
  updateColo(13, true)
  updateColo(0, false)
  ok(!coloIdle.left, 'Interrumpir')
}

// Al llamarla, golpea una sola vez a cada rival del camino, también tras una pared, y no a los demás.
for (const hz of [30, 60, 120]) {
  hero = HERO.facu
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  Object.assign(p, { x: 160, y: 190 })
  fire(0, 1)
  const b = shots[0],
    full = b.d
  moveShots(0.3)
  returnKick(b)
  special()
  walls = [{ x: 225, y: 100, w: 27, h: 160 }]
  spawn(FOE.diablito, 295, 190)
  const foe = r.mobs[0]
  foe.hp = foe.max = 500
  spawn(FOE.diablito, 295, 110)
  spawn(FOE.jefe, 345, 190)
  const [, aside, boss] = r.mobs
  boss.hp = boss.max = 5000
  keys.s = true
  let steps = 0
  while (ballInPlay() && steps++ < hz) {
    const y = p.y
    player(1 / hz)
    travel(p, 0, p.y - y, playerHeight(), 1 / hz)
    moveShots(1 / hz)
  }
  check(!ballInPlay() && dist(b, receivingFoot()) < 6 && p.y > 210, 'recepción ' + hz)
  check(
    Math.abs(500 - foe.hp - full) < 1e-6 && Math.abs(5000 - boss.hp - full) < 1e-6,
    'un golpe entero a cada uno',
  )
  check(aside.hp === aside.max && b.volley.remaining === 0, 'solo a los del camino')
  releaseInput()
}
