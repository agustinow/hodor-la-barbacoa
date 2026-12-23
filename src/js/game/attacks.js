function foeAttack({ e, a, d, fan, charge }) {
  const fire = (theta, v) => bullet(bad, e, theta, v, 1, red, 4, 4)
  switch (e.k) {
    case FOE.diablito:
      trap(e, 'fire')
      e.fire = 2.15
      break
    case FOE.monitor:
      e.aim = a
      e.burst = 2
      e.gap = 0.15
      fire(a, 145)
      break
    case FOE.blindado:
      charge()
      break
    case FOE.murcielago:
      if (!e.pup && d > 70) fan(2, 0.5, 123)
      break
    case FOE.interferencia:
      fan(shieldLink(e) ? 1 : 3, 0.29, 128)
      break
    case FOE.vigia:
      trap(e, 'mine')
      e.fire = 2.25
      break
    case FOE.avispa:
      charge()
      e.fire = 2.06
      break
    case FOE.gemelo:
      for (const side of [-1, 1]) fire(a + side * 0.24, 161).reverse = 0.84
      break
    case FOE.ariete:
      charge()
      e.sideTime = 0.09
      break
    case FOE.pendulo:
      for (const side of [-1, 1]) {
        const sign = e.phase % 2 ? 1 : -1
        fire(a + side * 0.16 - sign * 0.49, 135).curve = sign * 1.15
      }
      e.fire = 1.14
      break
    case FOE.francotirador:
      e.lock = 0.72
      e.aim = a
      e.fire = 2.1
      break
    case FOE.helice:
      e.spin = 7
      e.aim = a
      e.gap = 0.04
      e.fire = 2.45
      break
  }
}

function advanceAttack(e, dt) {
  if (e.burst > 0 && (e.gap -= dt) <= 0) {
    e.gap = 0.15
    e.burst--
    bullet(bad, e, e.aim, 145, 1, red, 4, 4)
  }
  if (e.lock > 0 && (e.lock -= dt) <= 0) bullet(bad, e, e.aim, 305, 1, red, 4, 3)
  if (e.spin > 0 && (e.gap -= dt) <= 0) {
    ring(e, 2, e.aim, 115)
    e.aim += 0.38
    e.gap = 0.12
    e.spin--
  }
  if (e.k === FOE.ariete && e.dash > 0 && (e.sideTime -= dt) <= 0) {
    ring(e, 2, e.a + pi / 2, 121)
    e.sideTime = 0.16
  }
}

function trap(e, kind) {
  const mine = kind === 'mine'
  const timing = mine ? 1.65 : 0.91
  r.traps ??= []
  r.traps.push({ kind, x: p.x, y: p.y, radius: mine ? 13 : 34, angle: angle(e, p), left: timing, timing })
}

function updateTraps(dt) {
  if (!r.traps?.length) return
  r.traps = r.traps.filter(q => {
    q.left -= dt
    if (q.kind === 'mine') {
      if (p.dash > 0 && dist(p, q) < q.radius + 6) {
        sparks(q.x, q.y, teal)
        counter()
        return false
      }
      if (q.left <= 0) {
        ring(q, 6, q.angle, 114)
        return false
      }
      return true
    }
    if (q.left <= 0 && dist(p, q) < q.radius) hurt()
    return q.left > -0.38
  })
}

function hazard(dt) {
  if (isDuel()) return chatWave(dt)
  if ((!run.z && !hard && r.kind !== 'boss') || (r.pending && !r.hazard)) return
  r.timer -= dt
  if (r.timer <= 0) {
    r.timer = 4.25 - run.z * 0.33 - (hard ? 0.45 : 0)
    r.strikes = (r.strikes || 0) + 1
    const vertical = (run.z + r.strikes) % 2 === 1
    const cross = (run.z >= 2 || hard) && (r.strikes % 2 === 0 || r.kind === 'boss')
    const warning = cross ? 1.15 : 1.04
    r.hazard = { x: p.x, y: p.y, vertical, cross, warning, delay: warning }
  }
  const h = r.hazard
  if (!h) return
  h.delay -= dt
  const dx = Math.abs(h.x - p.x),
    dy = Math.abs(h.y - p.y)
  if (h.delay <= 0 && (h.cross ? Math.min(dx, dy) : h.vertical ? dx : dy) < 16) hurt()
  if (h.delay < -0.23) r.hazard = null
}
