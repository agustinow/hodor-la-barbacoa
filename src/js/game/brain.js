const chargeSpeed = 450
const chargeTime = 0.44

function chargeLength(e) {
  const dx = Math.cos(e.a),
    dy = Math.sin(e.a)
  let length = chargeSpeed * chargeTime
  if (dx) length = Math.min(length, ((dx > 0 ? 588 : 52) - e.x) / dx)
  if (dy) length = Math.min(length, ((dy > 0 ? 302 : 89) - e.y) / dy)
  // El aviso y el movimiento usan el mismo límite, incluso en las esquinas.
  for (let i = 1; i < length; i++) if (solid(e.x + i * dx, e.y + i * dy, e.size)) return i - 1
  return Math.max(0, length)
}

const freezeTime = e => (e.k === FOE.jefe ? 1 : 3)

function brain(e, dt) {
  if (e.hp <= 0) return
  if (e.glue > 0) e.glue = Math.max(0, e.glue - dt)
  if (e.marked > 0) e.marked = Math.max(0, e.marked - dt)
  // Suspender también la transición de fase y su anillo pendiente.
  if (e.frozen > 0) {
    const paused = Math.min(dt, e.frozen)
    e.flash -= paused
    e.frozen -= paused
    if (e.frozen < 1e-9) e.frozen = 0
    dt -= paused
    if (dt < 1e-9) return
  }
  if (e.gate > 0) {
    e.gate -= dt
    if (e.gate <= 0) ring(e, 9 + run.z, angle(e, p) + 0.22, 78)
    return
  }
  if (e.push) movePush(e, dt)
  e.flash -= dt
  if (e.stun > 0) {
    e.stun -= dt
    return
  }
  const isBoss = e.k === FOE.jefe,
    ox = e.x,
    oy = e.y
  // Los tiempos de inmunidad y aturdimiento siguen en segundos reales.
  if (p.remote > 0 && !isBoss) return
  dt *= slowdown(e)
  e.age += dt
  e.fire -= dt
  if (e.lag && (e.lag.left -= dt) <= 0) return snapBack(e)
  advanceAttack(e, dt)
  if (isBoss && e.volley > 0 && (e.volley -= dt) <= 0) ring(e, volleySize(), e.volleyAngle, 132)
  if (e.tell > 0) windUp(e, dt)
  else if (e.dash > 0) rush(e, dt)
  else roam(e, dt)
  settle(e, ox, oy)
}

function slowdown(e) {
  return Math.min(
    litByLamp(e) ? 0.65 : 1,
    e.glue > 0 ? 0.6 : 1,
    p.remote > 0 ? 0.7 : 1,
    p.zone && dist(p.zone, e) < 48 ? 0.8 : 1,
    p.puddle && dist(p.puddle, e) < 62 ? 0.65 : 1,
  )
}

function windUp(e, dt) {
  e.tell -= dt
  if (e.tell > 0) return
  e.dash = e.range / chargeSpeed
  if (!e.dash) e.stun = 0.45
}

function rush(e, dt) {
  const step = Math.min(dt, e.dash) * chargeSpeed
  e.dash -= dt
  e.x += Math.cos(e.a) * step
  e.y += Math.sin(e.a) * step
  if (e.dash > 0) return
  if (e.k === FOE.avispa) {
    e.returning = !e.returning
    if (e.returning) {
      e.a += pi
      e.dash = e.travel / chargeSpeed
    } else e.stun = 0.37
  } else if (e.shortCharge) {
    e.stun = 0.78
    sparks(e.x, e.y, sun)
  }
}

function roam(e, dt) {
  const { k } = e,
    prey = k !== FOE.jefe && p.smoke ? p.smoke : p,
    a = angle(e, prey),
    d = dist(e, prey)
  let v = rivals[k].speed * (hard ? 1.23 : 1.06) * (1 + run.z * 0.075),
    m = a
  if (rivals[k].keepsAway) m += d < 121 ? pi : d < 207 ? 1.45 : 0
  if (k === FOE.avispa) m += Math.sin(e.age * 9) * 1.15
  if (k === FOE.pendulo && d < 207) m = a + 1.3 * Math.sign(Math.cos(e.age * 2))
  if (k === FOE.ariete && e.fire < 0.5) v *= 1.8
  if (k === FOE.murcielago) m += 0.87 * Math.sin(e.age * 6)
  if (k === FOE.jefe && d < 124) m += 1.4
  if (k === FOE.diablito && d < 145 && e.fire < 0.32) v *= 1.9
  const target = steer(e, prey)
  if (target !== p) m = angle(e, target)
  else if (k === FOE.diablito) m += 0.62 * Math.sin(e.seed + e.age * 3)
  if (e.pup) v *= 1.18
  if (e.pup && e.age < 0.3) {
    m = e.a
    v = 101
  }
  if (e.burst > 0 || e.spin > 0 || e.lock > 0) v = 0
  e.x += Math.cos(m) * v * dt
  e.y += Math.sin(m) * v * dt
  if (e.fire <= 0 && !blocked(e, p)) attack(e, prey, a, d)
}

function attack(e, prey, a, d) {
  const isBoss = e.k === FOE.jefe,
    low = e.hp < e.max * 0.5,
    j = ++e.phase
  e.fire = ((isBoss ? (low ? 0.58 : 0.82) : 1.3) * (hard ? 0.82 : 1)) / (1 + 0.067 * run.z)
  // Los tiradores alternan entre tu posición actual y el punto de intercepción.
  if (prey === p && rivals[e.k].leads && j % 2 === 0 && d > 82) {
    const lead = Math.min(0.38, d / 340) * (hard ? 1 : 0.8)
    a = angle(e, { x: clamp(p.x + lead * p.vx, 42, 598), y: clamp(p.y + lead * p.vy, 81, 310) })
  }
  const fan = (n, s = 0.22, v = 110) => {
    for (let i = 0; i < n; i++) bullet(bad, e, a + (i - (n - 1) / 2) * s, v, 1, '#ff596a', 4, 6)
  }
  const charge = () => {
    e.a = a
    e.tell = e.warning = e.k === FOE.ariete ? 0.72 : e.k === FOE.avispa ? 0.43 : 0.53
    e.fire = 1.8
  }
  if (isBoss) bossAttack({ e, a, j, low, fan, charge })
  else foeAttack({ e, a, d, fan, charge })
}

// Resuelve paredes, prepara la próxima carga y comprueba el contacto.
function settle(e, ox, oy) {
  const nx = clamp(e.x, 52, 588),
    ny = clamp(e.y, 89, 302)
  e.x = ox
  e.y = oy
  if (slide(e, nx, ny, e.size) && e.dash > 0) {
    e.dash = 0
    e.stun = 0.55
    sparks(e.x, e.y, sun)
  }
  if (e.tell > 0 && e.range == null) {
    e.range = chargeLength(e)
    if (e.k === FOE.avispa) {
      e.range = Math.min(e.range, 148)
      e.travel = e.range
      e.returning = false
    }
    e.shortCharge = e.range < chargeSpeed * chargeTime
  }
  if (e.tell <= 0) e.range = null
  if (p.dash > 0 && dist(e, p) < e.size + 9 && !p.countered) {
    hit(e, 7 + run.z, true)
    counter()
  }
  if (dist(e, p) < e.size + 6) hurt()
}
