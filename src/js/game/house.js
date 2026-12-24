const homeSpots = [
  [510, 536],
  [403, 618],
  [210, 455],
  [320, 286],
  [479, 248],
  [580, 479],
  [637, 872],
  [566, 283],
  [455, 491],
  [144, 560],
  [510, 474],
]
let casa
let homeGrid
function openHouse() {
  const people = homeSpots.map(([x, y], id) => ({ x, y, id, name: heroes[id].name }))
  const kittens = [
    [514, 646, 460],
    [389, 288, 454],
    [629, 511, 695],
  ].map(([x, y, end], id) => ({
    x,
    y,
    id,
    cat: true,
    name: cats[id],
    a: x,
    b: end,
    face: Math.sign(end - x),
    rest: 1 + id,
    love: 0,
  }))
  casa = { people, kittens, body: people[hero], route: [], face: 1, moving: false, steps: 0 }
  cursor = -1
  followBody(1)
}

// La cámara alcanza al personaje con suavidad, también al cambiar de uno a otro.
function followBody(k) {
  const x = clamp(casa.body.x, 275, 525),
    y = clamp(casa.body.y + 13, 224, 935)
  casa.cx = k === 1 ? x : casa.cx + (x - casa.cx) * k
  casa.cy = k === 1 ? y : casa.cy + (y - casa.cy) * k
}

// Dónde se puede apoyar los pies. Los límites de arriba arrancan debajo del frente de cada pared.
const within = (x, y, a, b, c, d) => x >= a && y >= b && x <= c && y <= d
function homeFloor(x, y) {
  const slope = x * 0.284
  return (
    // Quincho, con las paredes inclinadas.
    (within(x, y, 84, 151, 589, 365) &&
      y > Math.max(336.5 - x * 0.564, 299.4 - x * 0.3135, 250.7 - x * 0.1917) &&
      y < 518 - slope) ||
    within(x, y, 181, 359, 227, 400) ||
    within(x, y, 86, 399, 270, 1020) ||
    within(x, y, 264, 592, 304, 654) ||
    // Living y cocina, menos el tabique.
    (within(x, y, 300, 376, 710, 718) &&
      y > Math.min(401, 547 - slope) &&
      !(x > 456 && x < 484 && y < 454)) ||
    within(x, y, 483, 715, 551, 902) ||
    within(x, y, 300, 756, 456, 860) ||
    within(x, y, 451, 781, 580, 814) ||
    within(x, y, 300, 896, 551, 1020) ||
    within(x, y, 579, 754, 710, 1020)
  )
}
const freeHome = (x, y) =>
  homeFloor(x, y) && !furnishings.some(([a, b, w, h]) => within(x, y, a - 8, b - 4, a + w + 8, b + h + 9))

// Caminos cortos por las puertas, incluso al tocar un personaje desde otra habitación.
function walkHome(x, y, target = null) {
  if (!homeGrid) {
    homeGrid = new Set()
    for (let j = 14; j < 130; j++)
      for (let i = 10; i < 91; i++) if (freeHome(i * 8, j * 8)) homeGrid.add(j * 100 + i)
  }
  const me = casa.body,
    queue = [],
    from = new Map()
  const pt = k => ({ x: (k % 100) * 8, y: Math.floor(k / 100) * 8 })
  let first,
    best = Infinity
  for (const k of homeGrid) {
    let n = dist(pt(k), me)
    if (n < best) {
      best = n
      first = k
    }
  }
  queue.push(first)
  from.set(first, null)
  let end = first
  best = Infinity
  for (let i = 0; i < queue.length; i++) {
    let k = queue[i],
      d = dist(pt(k), { x, y })
    if (d < best) {
      best = d
      end = k
    }
    if (best < 5) break
    for (let n of [k - 1, k + 1, k - 100, k + 100])
      if (homeGrid.has(n) && !from.has(n)) {
        from.set(n, k)
        queue.push(n)
      }
  }
  const route = []
  for (let k = end; k !== null; k = from.get(k)) route.unshift(pt(k))
  if (target) {
    const stop = route.findIndex(pos => dist(pos, target) <= 45 && closeEnough(target, pos))
    if (stop >= 0) route.length = stop + 1
  }
  casa.route = route
  casa.target = target
  casa.list = false
}

function residents() {
  return [...casa.people.filter(q => q !== casa.body), ...casa.kittens]
}

function closeEnough(q, a = casa.body) {
  if (dist(a, q) > 60) return false
  for (let j = 1; j < 10; j++)
    if (!freeHome(a.x + ((q.x - a.x) * j) / 10, a.y + ((q.y - a.y) * j) / 10)) return false
  return true
}

function nearby() {
  return residents()
    .filter(q => closeEnough(q))
    .sort((a, b) => dist(casa.body, a) - dist(casa.body, b))[0]
}

function nextGreeting(q) {
  const lines = greetings[q.id]
  if (!Array.isArray(lines)) {
    q.line = lines
    return
  }
  q.line = lines[q.turn || 0]
  q.turn = ((q.turn || 0) + 1) % lines.length
}

function greet(q) {
  if (!q) return
  if (!closeEnough(q)) return walkHome(q.x, q.y, q)
  casa.route = []
  casa.target = null
  casa.list = false
  sticks = {}
  if (q.cat) {
    q.love = 2
    q.rest = 3
    tone(535)
    toast(q.name + ' ronronea.')
    return
  }
  nextGreeting(q)
  casa.talk = q
  cursor = -1
}

function swapHome() {
  const q = casa.talk
  if (!q || !unlock(q.id)) return
  hero = q.id
  casa.body = q
  casa.talk = null
  casa.face = 1
  tone(432)
}

function updateHome(dt) {
  const h = casa,
    a = h.body
  followBody(1 - Math.exp(-9 * dt))
  h.moving = false
  const colo = h.people[HERO.colo]
  updateColo(dt, !h.list && !h.talk && !h.movingLast && dist(a, colo) < 185 && !h.route.length)
  if (h.talk || h.list) {
    a.walk = false
    a.blend = a.cycle = 0
    delete a.drop
    return
  }
  for (const q of h.kittens) {
    const prev = q.x
    q.love -= dt
    q.rest -= dt
    if (q.rest <= 0 && h.target !== q) {
      q.x += q.face * 18 * dt
      if (Math.abs(q.x - q.b) < 0.4) {
        q.x = q.b
        ;[q.a, q.b] = [q.b, q.a]
        q.face *= -1
        q.rest = 3 + q.id
      }
    }
    travel(q, q.x - prev, 0, 24, dt, true)
  }
  let dx = +(keys.d || keys.arrowright || 0) - (keys.a || keys.arrowleft || 0),
    dy = +(keys.s || keys.arrowdown || 0) - (keys.w || keys.arrowup || 0)
  let stick = sticks.left
  if (stick && Math.hypot(stick.x - stick.a, stick.y - stick.b) > 4) {
    dx = stick.x - stick.a
    dy = stick.y - stick.b
  }
  if (dx || dy) {
    h.route = []
    h.target = null
  }
  let step = dt * 145
  if (h.route.length) {
    const b = h.route[0]
    dx = b.x - a.x
    dy = b.y - a.y
    if (Math.hypot(dx, dy) <= step) {
      step = Math.hypot(dx, dy)
      h.route.shift()
    }
  }
  const oldX = a.x,
    oldY = a.y
  const len = Math.hypot(dx, dy)
  if (len) {
    const x = a.x + (step * dx) / len,
      y = a.y + (step * dy) / len
    if (freeHome(x, a.y)) a.x = x
    if (freeHome(a.x, y)) a.y = y
    if (dx) h.face = Math.sign(dx)
    h.steps += dt * 10
    h.moving = a.x !== oldX || a.y !== oldY
  }
  travel(a, a.x - oldX, a.y - oldY, 53, dt)
  for (const person of h.people) {
    person.idleAge = person === a && h.moving ? 0 : (person.idleAge || 0) + dt
  }
  h.movingLast = h.moving
  if (h.moving) updateColo(0, false)
  if (h.target && !h.route.length) {
    const q = h.target
    h.target = null
    if (closeEnough(q)) greet(q)
  }
}

function goRun() {
  if (db.save) mode('confirm')
  else start()
}

function homeKey(k) {
  const h = casa
  if (k === 'escape' || k === 'p') {
    if (h.talk || h.list) {
      h.talk = null
      h.list = false
    } else enterTitle()
    return
  }
  if (h.list) {
    if (k.startsWith('arrow'))
      cursor =
        (Math.max(cursor, 0) + buttons.length + (['arrowdown', 'arrowright'].includes(k) ? 1 : -1)) %
        buttons.length
    if (k === 'enter' || k === ' ') click(Math.max(0, cursor))
    return
  }
  if (h.talk) {
    if (k === 'r') nextGreeting(h.talk)
    if (['e', 'enter', ' '].includes(k)) {
      if (unlock(h.talk.id)) swapHome()
      else h.talk = null
    }
    return
  }
  if (k === 'e' || k === 'c') greet(k === 'c' ? h.kittens.find(q => closeEnough(q)) : nearby())
  if (k === 'tab') {
    h.list = true
    cursor = 0
    sticks = {}
  }
  if (k === 'enter') goRun()
  if (k === 'n') {
    if (db.ach[4]) hard = !hard
    else toast('Ganale al tribunal para abrir Pesadilla.')
  }
}
