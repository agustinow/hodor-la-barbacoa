// Jugador automático. Elige la primera opción accesible y esquiva lo que tiene cerca.
function takeOffer() {
  const i = choices.findIndex(id => eventType !== 'shop' || p.money >= price(id))
  if (i < 0) return leaveOffer()
  choose(i)
  if (swapId != null) choose(i)
  check(state === 'play', 'oferta resuelta')
}

function walkTo(i) {
  const d = r.links.indexOf(i)
  check(d >= 0, 'ruta ' + run.idx + ' ' + i)
  ;[p.x, p.y] = inHub() ? [320, 149] : gates[d]
  const key = ['d', 's', 'a', 'w'][d]
  keys[key] = true
  update(0.01)
  delete keys[key]
  check(run.idx === i, 'puerta ' + i)
}

function visitRoom() {
  act()
  if (state === 'choice') takeOffer()
}

// Se alinea con el rival más cercano y toma distancia. Sin nadie a la vista, da vueltas.
function botKeys(k, walker) {
  const e = nearest(p)
  if (e && k % 400 < 300) {
    const dx = e.x - p.x,
      dy = e.y - p.y,
      close = Math.hypot(dx, dy) < 95,
      column = Math.abs(dx) < Math.abs(dy)
    return {
      a: column ? dx < -5 : close && dx > 0,
      d: column ? dx > 5 : close && dx < 0,
      w: column ? close && dy > 0 : dy < -5,
      s: column ? close && dy < 0 : dy > 5,
    }
  }
  if (k > 1200 && r.mobs.length) {
    const q = steer(Object.assign(walker, { x: p.x, y: p.y, age: k * 0.01 }), r.mobs[0])
    return { a: q.x < p.x - 1, d: q.x > p.x + 1, w: q.y < p.y - 1, s: q.y > p.y + 1 }
  }
  const a = k * 0.015
  return { a: Math.cos(a) < -0.25, d: Math.cos(a) > 0.25, w: Math.sin(a) < -0.25, s: Math.sin(a) > 0.25 }
}

// Dispara hacia el eje del rival más cercano. Facu apunta con el mouse.
function botAim() {
  const e = hero !== HERO.facu && nearest(p)
  if (!e) return {}
  const dx = e.x - p.x,
    dy = e.y - p.y
  if (Math.abs(dx) > Math.abs(dy)) return { [dx > 0 ? 'arrowright' : 'arrowleft']: true }
  return { [dy > 0 ? 'arrowdown' : 'arrowup']: true }
}

function battle() {
  const walker = { size: 8 }
  let k = 0
  while (!r.clear && state === 'play' && k < 9000) {
    keys = { ...botKeys(k, walker), ...botAim() }
    if (hero === HERO.facu) {
      aim = nearest(p)
      held = !!aim && p.charge < 0.69
    }
    if (p.power >= 100) special()
    if (!r.pending && k % 30 === 0) {
      const id = slot('Activable')
      if (id != null && id !== ITEM.munchkin && !p.cool[id]) useItem()
      if (slot('Consumible') != null) useItem(true)
    }
    const threatened =
      r.hazard?.delay < 0.15 || bad.some(b => dist(b, p) < 22) || r.mobs.some(e => dist(e, p) < 29)
    if (threatened) dash()
    update(0.01)
    k++
  }
  releaseInput()
  if (state === 'dead') return false
  const where = [hero, r.layout, r.mirror, p.x, p.y, r.mobs.map(e => [e.k, e.x, e.y, e.hp]), p.bag]
  check(r.clear, 'bloqueo ' + JSON.stringify(where))
  for (let i = 0; i < 101 && r.exitDelay > 0; i++) update(0.01)
  if (state === 'choice') takeOffer()
  return true
}

// Camino más corto hasta una sala, peleando en las que falten.
function travelTo(goal) {
  while (run.idx !== goal) {
    const from = { [run.idx]: null },
      queue = [run.idx]
    for (const i of queue)
      for (const j of run.rooms[i].links)
        if (j >= 0 && !(j in from)) {
          from[j] = i
          queue.push(j)
        }
    check(goal in from, 'sala aislada ' + goal)
    let next = goal
    while (from[next] !== run.idx) next = from[next]
    walkTo(next)
    if (!r.clear && !battle()) return false
  }
  return true
}

function playFloor(z) {
  check(run.z === z, 'piso')
  if (z) visitRoom()
  walkTo(1)
  if (z === 1) {
    resume()
    check(run.idx === 1, 'guardado')
  }
  if (!battle()) return false
  const at = kind => run.rooms.findIndex(q => q.kind === kind)
  for (const [goal, visit] of [
    [at('shop'), true],
    ...(hero ? [[at('friend'), true]] : []),
    ...run.rooms.map((q, i) => [i]).filter(([i]) => run.rooms[i].kind === 'fight'),
    [at('trial')],
    [3],
  ]) {
    if (!travelTo(goal)) return false
    if (visit) visitRoom()
  }
  return true
}

// Una partida por personaje.
function playBot(nightmare) {
  return heroes.map((_, id) => {
    hero = id
    hard = nightmare
    start()
    takeOffer()
    act()
    draw()
    buttons[0].fn()
    let floors = 0
    while (floors < 5 && playFloor(floors)) {
      floors++
      Object.assign(p, portal)
      act()
    }
    draw()
    return {
      hero: heroes[id].name,
      won: ['win', 'secret'].includes(state),
      floors,
      kills: p.kills,
      time: run.time,
    }
  })
}

// Un objeto cualquiera de cada rareza, para probar precios sin atarse a uno.
const oneOfEach = () => Object.keys(tiers).map(tier => activeIds.find(i => loot[i].tier === tier))
