// Trayectoria, regreso y recuperación de la pelota de Facu.
const recallDelay = 4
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
  p.charge = Math.min(1, p.charge + (dt * airsoftRate()) / kickDuration)
  if (p.charge >= 1 - 1e-9) {
    p.charge = 1
    tone(540, 0.105, 'triangle', 0.038, 1040)
    sparks(p.x, p.y - actorHeight(), gold, 6)
  }
}

function moveKick(b, dt) {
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
  if (!b) return false
  if (!b.loose) endBullet(b)
  shots = shots.filter(q => q !== b)
  p.recall = recallDelay
  p.cd = 0
  p.kick = 0
  sparks(b.x, b.y, gold, 5)
  sparks(p.x, p.y, ice, 6)
  tone(660, 0.1, 'triangle', 0.04, 950)
  return true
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
