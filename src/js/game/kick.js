// Trayectoria, regreso y recuperación de la pelota de Facu.
const recallDelay = 8
const kickDuration = 1.4
function prepareKick(a) {
  if (state !== 'play' || hero !== HERO.facu || memoOpen) return
  if (p.cd > 0 || ballInPlay()) return
  p.kickAim = a ?? p.sight ?? frontAngle()
}

// Mantener carga la patada. Soltar la dispara desde `shoot`.
function holdKick(a, dt) {
  prepareKick(a)
  if (p.kickAim != null) {
    chargeKick(dt)
    p.face = Math.cos(p.kickAim) < 0 ? -1 : 1
  }
  p.sight = p.kickAim
}

function chargeKick(dt) {
  if (p.charge >= 1) return
  p.charge = Math.min(1, p.charge + (dt * airsoftRate() * coffeeRate()) / kickDuration)
  if (p.charge >= 1 - 1e-9) {
    p.charge = 1
    tone(540, 0.105, 'triangle', 0.038, 1040)
    sparks(p.x, p.y - actorHeight(), gold, 6)
  }
}

function moveKick(b, dt) {
  if (b.recall) return flyHome(b, dt)
  if (b.loose) {
    if (dist(b, p) <= 26) {
      sparks(p.x, p.y, ice, 4)
      return false
    }
    shots.push(b)
    return false
  }
  b.elapsed += dt
  b.roll += ((Math.hypot(b.vx, b.vy) * dt) / b.size) * (b.vx < 0 ? -1 : 1)
  b.altitude += b.vz * dt - 290 * dt * dt
  b.vz -= 580 * dt
  if (b.altitude <= 0) {
    b.altitude = 0
    b.vz = b.vz < -26 ? -b.vz * 0.52 : 0
  }
  if (!b.back && b.elapsed >= b.turnAt) returnKick(b)
  if (!b.back && b.elapsed * b.speed >= b.range) {
    if (b.touched.size || b.ricochet) returnKick(b)
    else {
      endBullet(b)
      b.loose = true
      b.vx = b.vy = 0
      shots.push(b)
      return false
    }
  }
  if (!b.back) return true
  const d = dist(b, p),
    v = Math.max(b.speed * 1.35, d / Math.max(0.01, 1.2 - b.elapsed))
  if (d <= Math.max(9, v * dt) || b.elapsed >= 1.2) {
    endBullet(b)
    sparks(p.x, p.y, ice, 3)
    return false
  }
  b.vx = ((p.x - b.x) * v) / d
  b.vy = ((p.y - b.y) * v) / d
  if (blocked(b, p, b.size)) b.high = true
  return true
}

function returnKick(b) {
  if (b.back) return
  b.back = true
  b.touched.clear()
  b.d *= 0.5
  b.bounce = 0
  sparks(b.x, b.y, ice, 4)
}

function recallBall() {
  const b = shots.find(q => q.ball)
  if (!b || b.recall) return false
  // Una pelota que quedó en el suelo ya cerró su disparo.
  if (!b.loose) endBullet(b)
  const distance = dist(b, p)
  b.recall = {
    x: b.x,
    y: b.y,
    start: b.loose ? 0 : b.high ? 25 : b.altitude,
    duration: clamp(0.17 + distance / 960, 0.18, 0.55),
    arc: clamp(distance * 0.14, 9, 34),
    spin: b.x > p.x ? -1 : 1,
    time: 0,
  }
  // Vuelve con toda la fuerza de la patada. A quien ya golpeó al volver no le pega de nuevo.
  if (b.back) b.d *= 2
  else b.touched.clear()
  b.loose = b.high = false
  b.back = true
  p.recall = recallDelay
  p.cd = 0
  p.kick = 0
  sparks(b.x, b.y, gold, 5)
  tone(660, 0.1, 'triangle', 0.04, 950)
  return true
}

// La llamada cruza obstáculos y golpea una vez a cada rival del camino. El punto de
// recepción sigue al pie incluso al girar o hacer dash durante el vuelo.
function flyHome(b, dt) {
  const q = b.recall
  q.time += dt
  if (q.time >= q.duration) {
    sparks(b.x, b.y, ice, 5)
    tone(240, 0.07, 'triangle', 0.04, 95)
    return false
  }
  const u = q.time / q.duration,
    k = u * (1.35 - 0.35 * u),
    foot = receivingFoot(),
    x = q.x + (foot.x - q.x) * k,
    y = q.y + (foot.y - q.y) * k
  b.roll += (q.spin * Math.hypot(x - b.x, y - b.y)) / b.size
  b.vx = (x - b.x) / dt
  b.vy = (y - b.y) / dt
  b.x = x
  b.y = y
  b.altitude = (1 - u) * (q.start + 4 * q.arc * u)
  for (const e of [...(r.mobs || [])]) {
    if (e.hp <= 0 || b.touched.has(e) || dist(b, e) >= b.size + e.size) continue
    b.touched.add(e)
    resolveImpact(b, e)
    pop(e.x, e.y, 24, gold, 0.25)
  }
  shots.push(b)
  return false
}

function launchBall(b, a, charge, power, wide) {
  const speed =
    (260 + 500 * power) * (1 + 0.2 * has(ITEM.rtx3080)) * (p.solo > 0 ? 1.25 : 1) * (p.riposte > 0 ? 1.4 : 1)
  Object.assign(b, {
    ball: true,
    charge,
    speed,
    vx: speed * Math.cos(a),
    vy: speed * Math.sin(a),
    vz: 60 + charge * 66,
    altitude: 0,
    roll: 0,
    elapsed: 0,
    range: 135 + 245 * power,
    size: wide ? 8 : 6,
    life: 1.3,
  })
  p.kick = 0.16
  p.face = Math.cos(a) < 0 ? -1 : 1
}
