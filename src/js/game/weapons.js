// Segundos entre ataques. El resto de los personajes usa la cadencia común.
const weaponDelay = {
  [HERO.mautone]: 0.29,
  [HERO.fahrmut]: 0.3,
  [HERO.andy]: 0.32,
  [HERO.belen]: 0.32,
  [HERO.fede]: 0.38,
  [HERO.enzo]: 0.26,
}

// Acercar la salida al sprite sin saltar una pared ni un blanco a quemarropa.
function releaseAt(b, tip) {
  if (tip.x < 28 || tip.x > 612 || tip.y < 58 || tip.y > 330) return
  const reach = dist(p, tip)
  if (blocked(p, tip, b.size) || (r.mobs || []).some(e => e.hp > 0 && dist(p, e) < e.size + reach)) return
  b.x = tip.x
  b.y = tip.y
}

// Línea de tiro de la M4 o mano que suelta el objeto.
function releasePoint(id, a) {
  const h = playerHeight(),
    scale = h / 43,
    dx = Math.cos(a),
    dy = Math.sin(a),
    rifle = id === HERO.mautone,
    reach = rifle ? 17 : id === HERO.belen ? 11 : 12,
    side = rifle ? (dy < 0 ? 3.3 : 0) : dy < -0.7 ? 7 : 5
  return {
    x: p.x + scale * (reach * dx - side * dy),
    y: footY() + scale * (-21 + dy * (dy < 0 ? reach : reach * 0.88)),
  }
}

// Boca del arma dibujada, según la vista del sprite.
function rifleMuzzle(a) {
  const dir = compass(a),
    [x, y] = rifleTips[viewRow[dir]],
    h = playerHeight()
  return { x: p.x + (dir >= 3 && dir <= 5 ? -x : x) * h, y: footY() - y * h }
}

function throwFrom(a, duration) {
  p.throwPose = { a, life: duration, duration }
  return releasePoint(hero, a)
}

const goldenAce = 9
function armAttack(b, a, wide) {
  b.weapon = heroes[hero].key
  b.age = 0
  if (hero === HERO.enzo) {
    b.scale = p.scale
    if (b.c !== gold) b.c = scales[p.scale].color
    return releaseAt(b, releasePoint(hero, a))
  }
  if (hero === HERO.fahrmut || hero === HERO.andy) {
    const shout = hero === HERO.fahrmut
    b.swing = {
      a,
      half: (shout ? 1.08 : 1.02) * (wide ? 1.3 : 1),
      range: shout ? (p.special > 0 ? 176 : 88) : 144,
      duration: Math.min(shotDelay(), shout ? 0.25 : 0.29),
    }
    if (!shout) {
      // Combo de Andy: un brazo, el otro y los dos juntos en línea. El remate es el tiro de precisión.
      b.swing.step = (p.focused + 2) % 3
      if (b.swing.step === 2) Object.assign(b.swing, { range: 176, lane: 17 * (wide ? 1.3 : 1) })
    }
    return
  }
  releaseAt(b, throwFrom(a, Math.min(0.21, shotDelay())))
  if (hero === HERO.mautone) {
    // Solo visual: sale de la boca y baja hasta la línea de tiro.
    const tip = rifleMuzzle(a)
    b.rise = { x: tip.x - b.x, y: tip.y - b.y }
    if (p.special > 0) {
      b.live = true
      b.through = Infinity
      b.d *= 1.5
    }
  }
  if (hero === HERO.odella) {
    const last = p.drink
    b.drink = p.drink = pick([...drinks.keys()].filter(i => i !== last))
  }
  if (hero === HERO.sheppard) {
    // El as dorado sale con los críticos. Las demás, al azar y sin repetir la anterior.
    const last = p.card
    b.card = p.card = b.crit ? goldenAce : pick([...Array(goldenAce).keys()].filter(i => i !== last))
  }
  if (hero === HERO.colo && (p.special > 0 || p.shots % 4 === 0))
    enchantDie(b, p.special > 0 ? 20 : 1 + Math.floor(Math.random() * 20))
}

// 0 rebota, 1 perfora, 2 suma la mitad, 3 duplica y 4 duplica con área.
const dieTier = roll => (roll < 5 ? 0 : roll < 10 ? 1 : roll < 15 ? 2 : roll < 20 ? 3 : 4)

// El resultado pertenece al dado que sale, nunca al impacto de un dado anterior.
function enchantDie(b, roll) {
  b.roll = roll
  let effect
  if (roll <= 4) {
    b.bounce++
    effect = 'Rebote'
  } else if (roll <= 9) {
    b.through++
    effect = 'Perfora'
  } else {
    b.d *= roll < 15 ? 1.5 : 2
    effect = roll === 20 ? 'Doble + área' : roll < 15 ? '+50%' : 'Doble'
  }
  p.rollResult = { roll, effect, life: 0.68 }
  if (!(p.special > 0)) sfx(roll === 20 ? 'jackpot' : 'dice', p, 0.85 + roll * 0.02, 0.6)
}

// Frente expansivo para el grito y barridos de lado a lado para los joysticks.
// Ambos usan las mismas dimensiones en el dibujo y en la colisión.
function swingPose(b, age) {
  const u = clamp(age / b.swing.duration, 0, 1)
  if (b.weapon === 'fahrmut')
    return { u, radius: b.swing.range * easePose((u - 0.11) / 0.72), angle: b.swing.half }
  const { half, range, lane } = b.swing,
    extend = easePose(u / (lane ? 0.36 : 0.2)) * easePose((1 - u) / (lane ? 0.3 : 0.2)),
    radius = 15 + (range - 15) * extend
  if (lane) return { u, radius, blades: [1, -1].map(side => ({ side, angle: 0 })) }
  // Cada brazo entra por su lado y termina en el opuesto.
  const side = b.swing.step ? -1 : 1,
    sweep = easePose((u - 0.12) / 0.66)
  return { u, sweep, radius, blades: [{ side, angle: side * half * (1 - 2 * sweep) }] }
}

function advanceSwing(b, dt) {
  const { a, half, duration, lane, range } = b.swing,
    shout = b.weapon === 'fahrmut',
    prev = swingPose(b, b.age)
  b.age += dt
  const now = swingPose(b, b.age)
  // El grito viaja desde el punto de salida. Los joysticks siguen a Andy.
  if (!shout) {
    b.x = p.x
    b.y = p.y
  }
  const active = shout
    ? now.u >= 0.11 && prev.u < 0.83
    : lane
      ? prev.u < 0.7
      : now.sweep > 0 && prev.sweep < 1
  if (active) {
    for (const e of [...(r.mobs || [])]) {
      if (e.hp <= 0 || b.touched.has(e) || e.gate > 0) continue
      const d = dist(b, e),
        theta = angle(b, e),
        turn = Math.atan2(Math.sin(theta - a), Math.cos(theta - a)),
        margin = Math.asin(Math.min(1, e.size / Math.max(1, d)))
      if (blocked(b, e, 0)) continue
      if (lane) {
        const along = d * Math.cos(turn)
        if (along < 0 || along - e.size > now.radius || Math.abs(d * Math.sin(turn)) > lane + e.size) continue
      } else if (Math.abs(turn) > half + margin) continue
      else if (shout) {
        if (d - e.size > now.radius || d + e.size < prev.radius) continue
      } else {
        const [from, to] = [prev.blades[0].angle, now.blades[0].angle]
        if (d - e.size > range || turn < Math.min(from, to) - margin || turn > Math.max(from, to) + margin)
          continue
      }
      if (!shout) pop(e.x, e.y, lane ? 30 : 20, '#ffae3a', 0.24)
      b.touched.add(e)
      b.vx = Math.cos(theta)
      b.vy = Math.sin(theta)
      resolveImpact(b, e)
    }
  }
  if (b.age < duration) shots.push(b)
  else endBullet(b)
}

const bottleRadius = 54
// Jäger, Fernet, Buchanan's, Captain Morgan, Aperol y Amarula. El color es el de lo que salpica.
const drinks = ['#5fc46c', '#b98a4a', '#cfe36c', '#ffb53c', '#ff6030', '#e6c29c']
// Cuántas botellas de la ronda actual recibió cada rival.
const served = new Map()

function startBarrage() {
  served.clear()
  const order = drinks.map((_, i) => ({ i, luck: Math.random() })).sort((u, v) => u.luck - v.luck)
  p.round = { order: order.map(q => q.i), next: 0 }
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
