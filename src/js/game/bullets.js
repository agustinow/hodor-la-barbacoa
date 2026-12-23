function sparks(x, y, c, n = 8) {
  for (let i = 0; i < n; i++)
    fx.push({
      x,
      y,
      c,
      vx: Math.random() * 120 - 60,
      vy: Math.random() * 120 - 60,
      life: 0.15 + Math.random() * 0.28,
    })
}

function bullet(arr, o, a, v, d, c, size = 3, life = 2) {
  if (arr === bad) v *= 1.1 + 0.055 * run.z + (hard ? 0.09 : 0)
  let b = {
    x: o.x,
    y: o.y,
    vx: v * Math.cos(a),
    vy: v * Math.sin(a),
    d,
    c,
    size,
    life,
    through: 0,
    bounce: 0,
    touched: new Set(),
  }
  arr.push(b)
  return b
}

// Solo los tiros del jugador y sus derivados reciben el efecto del Mouse RGB.
function playerShot(...args) {
  const b = bullet(shots, ...args)
  b.homing = !!has(ITEM.mouseRgb)
  return b
}

function ring(e, n, a, v = 80) {
  for (let j = 0; j < n; j++) bullet(bad, e, a + (T * j) / n, v, 1, red, 4, 5)
}

function spray(n, d) {
  for (let i = 0; i < n; i++) playerShot(p, (i * T) / n, 280, d, gold, 4, 1)
}

function donutRing() {
  for (let i = 0; i < 8; i++) {
    const icing = i % 2 ? '#59e3ff' : '#ff77c0'
    bullet(shots, p, (T * i) / 8, 235, 4, icing, 6, 0.85).donut = true
  }
}

function nearest(o, except) {
  let n = null,
    d = 9999
  for (let e of r.mobs || [])
    if (e.hp > 0 && !blocked(o, e) && e !== except && dist(e, o) < d) {
      n = e
      d = dist(e, o)
    }
  return n
}

function orbit(i) {
  let a = t * 3 + (T * i) / has(ITEM.escudoHyliano)
  return { x: p.x + 37 * Math.cos(a), y: p.y + 37 * Math.sin(a) }
}

function yarnBall(i) {
  const a = (T * i) / 3 - p.yarn * 4
  return { x: p.x + 31 * Math.cos(a), y: p.y + 31 * Math.sin(a) }
}

// Priorizá rivales cercanos en la dirección elegida y mantené el blanco
// hasta que muera, se cubra o el proyectil lo atraviese.
function homingTarget(b) {
  const visible = e => e.hp > 0 && !b.touched.has(e) && !blocked(b, e, b.size)
  if (b.target && visible(b.target)) return b.target
  const heading = Math.atan2(b.vy, b.vx)
  let best = Infinity
  b.target = null
  for (const e of r.mobs || []) {
    if (!visible(e)) continue
    const score = dist(b, e) * (2 - Math.cos(angle(b, e) - heading))
    if (score < best) {
      b.target = e
      best = score
    }
  }
  return b.target
}

function guide(b, dt) {
  const q = b.homing ? homingTarget(b) : nearest(b)
  if (!q) return
  const current = Math.atan2(b.vy, b.vx),
    target = angle(b, q)
  const change = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  const speed = Math.hypot(b.vx, b.vy)
  // Acortar el radio cerca del blanco evita que el tiro quede girando alrededor.
  const turn = dt * (b.homing ? speed / clamp(dist(b, q) * 0.45, 14, 40) : 5)
  const a = current + clamp(change, -turn, turn)
  b.vx = speed * Math.cos(a)
  b.vy = speed * Math.sin(a)
}

function endBullet(b) {
  if (b.main && --b.volley.remaining === 0 && !b.volley.hit) p.streak = p.chain = 0
}

function projectiles(dt) {
  bad = bad.filter(b => {
    if (b.muted) return false
    const step = litByLamp(b) ? dt * 0.55 : dt
    moveHostile(b, step)
    b.life -= step
    if ((!b.chat && solid(b.x, b.y, b.size)) || intercepted(b)) return false
    if (dist(b, p) < (p.dash > 0 ? 16 : 10)) {
      takeBullet()
      return false
    }
    return b.life > 0 && b.x > 28 && b.x < 612 && b.y > 60 && b.y < 329
  })
  if (linked('Chat')) bad = bad.filter(b => !b.muted)
  moveShots(dt)
}

// La pelota avanza en pasos cortos para no atravesar paredes.
function moveShots(dt) {
  const slices = ballInPlay() ? Math.ceil(dt / 0.008) || 1 : 1
  for (let i = 0; i < slices; i++) moveFriendly(dt / slices)
}

function intercepted(b) {
  if (p.yarn > 0)
    for (let j = 0; j < 3; j++)
      if (dist(b, yarnBall(j)) < 9 + b.size) {
        sparks(b.x, b.y, ice, 5)
        sfx('clang', b, 1.3, 0.6)
        return true
      }
  for (let i = 0; i < has(ITEM.escudoHyliano); i++)
    if (dist(b, orbit(i)) < 18) {
      sfx('clang', b)
      return true
    }
  return false
}

function takeBullet() {
  if (p.dash > 0) return counter()
  if (p.inv > 0) return
  if (has(ITEM.bataBob) && !r.soaked) {
    r.soaked = true
    p.inv = 0.35
    sparks(p.x, p.y, gold, 14)
    if (!combo('abrigo')) return toast('La bata absorbió el tiro')
    donutRing()
    return toast('Doble abrigo · ¡Van 8 donas!')
  }
  if (p.guard || p.ball) {
    if (p.guard) p.guard = false
    else p.ball = false
    return sparks(p.x, p.y, ice)
  }
  hurt()
}

function moveFriendly(dt) {
  const old = shots
  shots = []
  for (const b of old) {
    if (b.swing) {
      advanceSwing(b, dt)
      continue
    }
    if (b.landing) {
      flyBottle(b, dt)
      continue
    }
    if (b.weapon) b.age += dt
    if (b.ball && !moveKick(b, dt)) continue
    if (b.wallPass && dist(p, b) < 10) continue
    steerShot(b, dt)
    const from = { x: b.x, y: b.y }
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.life -= dt
    const wall = b.back ? 'libre' : hitWall(b, from)
    if (wall === 'libre') strike(b)
    if (wall !== 'fin' && b.life > 0) shots.push(b)
    else endBullet(b)
  }
}

function steerShot(b, dt) {
  if (b.wallPass) {
    b.vx = 460 * Math.cos(angle(b, p))
    b.vy = 460 * Math.sin(angle(b, p))
  }
  if (!b.back && !b.turnAt && (b.homing || (b.main && b.breaking && dist(b.origin, b) >= 48))) guide(b, dt)
  const q = b.seek && nearest(b)
  if (q) {
    const a = angle(b, q),
      f = Math.min(1, dt * 10)
    b.vx += (385 * Math.cos(a) - b.vx) * f
    b.vy += (385 * Math.sin(a) - b.vy) * f
  }
}

// 'libre' sigue y puede impactar, 'vuelve' es la pelota de regreso y 'fin' se destruye.
function hitWall(b, from) {
  const block = solid(b.x, b.y, b.size),
    outX = b.x < 28 || b.x > 612,
    outY = b.y < 58 || b.y > 330
  if (!block && !outX && !outY) return 'libre'
  if (b.ball) {
    if (b.bounce <= 0) {
      Object.assign(b, from)
      returnKick(b)
      return 'vuelve'
    }
    b.ricochet = true
  }
  if (b.bounce-- <= 0) {
    if (block) sparks(b.x, b.y, b.c, 2)
    if (block && !b.back) sfx('wall', b)
    return 'fin'
  }
  if (block) {
    if (solid(b.x, from.y, b.size)) b.vx *= -1
    else b.vy *= -1
  } else {
    if (outX) b.vx *= -1
    if (outY) b.vy *= -1
  }
  Object.assign(b, from)
  return 'libre'
}

function resolveImpact(b, e) {
  const counts = b.main && !(e.gate > 0),
    d = rangedDamage(e, b) * (b.main ? mainBoost(b, e, counts) : 1)
  hit(e, d)
  if (b.crit) sfx('crit', e)
  if (b.roll) dieImpact(b, e)
  if (counts) {
    mainImpact(b, e, d, e.hp <= 0)
    if (b.chord) chordImpact(b, e)
    if (b.roll === 20 && !b.detonated) {
      b.detonated = true
      itemArea(e, 52, b.base, gold, e)
    }
  }
}

function strike(b) {
  if (b.high) return
  for (const e of r.mobs || []) {
    if (e.hp <= 0 || b.touched.has(e) || dist(b, e) >= b.size + e.size + aimAssist(b)) continue
    b.touched.add(e)
    resolveImpact(b, e)
    if (b.ball) {
      if (!b.back && b.through-- <= 0 && !b.turnAt) b.turnAt = b.elapsed + (e.size + b.size) / b.speed
    } else if (b.through-- <= 0) {
      b.life = 0
      return
    }
  }
}

// `counts` es falso mientras el jefe cambia de fase. No se gastan bonos en ese caso.
function mainBoost(b, e, counts) {
  const far = dist(b.origin, e)
  let boost =
    (has(ITEM.celularRoto) && far > 175 ? 1.4 : 1) *
    (has(ITEM.pua) && far < 94 ? 1.45 : 1) *
    (has(ITEM.denver) && e.hp > e.max / 2 ? 1.25 : 1) *
    (has(ITEM.raid) && e.hp < e.max / 2 ? 1.25 : 1)
  if (counts) {
    boost *= (p.meal ? 1.3 : 1) * (p.boots ? 1.25 : 1)
    p.meal = p.boots = false
  }
  return boost
}

function moveHostile(b, dt) {
  if (b.reverse > 0 && (b.reverse -= dt) <= 0) {
    b.vx *= -1
    b.vy *= -1
  }
  if (b.curve) {
    const x = b.vx,
      c = Math.cos(b.curve * dt),
      s = Math.sin(b.curve * dt)
    b.vx = x * c - b.vy * s
    b.vy = x * s + b.vy * c
  }
  b.x += b.vx * dt
  b.y += b.vy * dt
}
