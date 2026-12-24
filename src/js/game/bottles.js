// La ronda de Odella: seis botellas que caen sobre los rivales.
const bottleRadius = 54
// Jäger, Fernet, Buchanan's, Captain Morgan, Aperol y Amarula. El color es el de lo que salpica.
const drinks = ['#5fc46c', '#b98a4a', '#cfe36c', '#ffb53c', '#ff6030', '#e6c29c']
// Cuántas botellas de la ronda actual recibió cada rival.
const served = new Map()

function startBarrage() {
  served.clear()
  p.round = { order: shuffled([...drinks.keys()]), next: 0 }
  throwBarrage(0)
}

// Una por rival, del más cercano al más lejano. Si sobran, otra vuelta.
function nextServed() {
  return (r.mobs || [])
    .filter(e => e.hp > 0)
    .sort((u, v) => (served.get(u) || 0) - (served.get(v) || 0) || dist(p, u) - dist(p, v))[0]
}

// Cada botella cae un poco corrida, para que varias sobre el mismo rival no se encimen.
function landingNear(e, n) {
  for (let i = 0; i < 8; i++) {
    const a = 2.4 * n + 0.8 * i + 0.6 * Math.random(),
      far = 9 + 9 * Math.random(),
      spot = { x: clamp(e.x + far * Math.cos(a), 36, 604), y: clamp(e.y + far * Math.sin(a), 70, 318) }
    if (!blocked(spot, e)) return spot
  }
  return { x: e.x, y: e.y }
}

function throwBarrage(dt) {
  const round = p.round
  round.next -= dt
  while (round.next <= 1e-9 && round.order.length) {
    const left = round.order.length,
      drink = round.order.shift(),
      target = nextServed()
    let spot
    if (target) {
      const n = served.get(target) || 0
      served.set(target, n + 1)
      spot = landingNear(target, n)
    } else {
      const a = (p.sight ?? frontAngle()) + (left - 3.5) * 0.17,
        range = frameReach({ x: p.x, y: p.y, range: 156 }, a)
      spot = { x: p.x + Math.cos(a) * range, y: p.y + Math.sin(a) * range }
    }
    const a = angle(p, spot),
      range = dist(p, spot),
      from = throwFrom(a, 0.12),
      b = bullet(shots, from, a, 0, 10.7, drinks[drink])
    Object.assign(b, { weapon: 'odella', age: 0, drink })
    b.landing = {
      from,
      ...spot,
      time: 0.31 + Math.min(0.2, range / 1500),
      height: 29 + Math.min(23, range * 0.11),
    }
    round.next += 0.12
    if (!sfx('bottle', p, 1.15 - left * 0.04)) tone(785 - left * 55, 0.08, 'triangle', 0.032, 200)
  }
  if (!round.order.length) p.round = null
}

function flyBottle(b, dt) {
  b.age += dt
  const q = b.landing,
    u = Math.min(1, b.age / q.time)
  b.x = q.from.x + (q.x - q.from.x) * u
  b.y = q.from.y + (q.y - q.from.y) * u
  b.altitude = 4 * q.height * u * (1 - u)
  if (u < 1) return shots.push(b)
  if (!r.clear) itemArea(b, bottleRadius, b.d, b.c)
  pop(b.x, b.y, bottleRadius, b.c, 0.24)
  if (!sfx('smash', b)) tone(235, 0.09, 'triangle', 0.037, 67)
}
