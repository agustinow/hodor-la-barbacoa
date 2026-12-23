const walkSpeed = 140

// Dirección de marcha pedida, con módulo entre 0 y 1 en el joystick táctil.
function walk() {
  const v = sticks.left
  if (!v) return { x: +!!keys.d - !!keys.a, y: +!!keys.s - !!keys.w }
  const x = v.x - v.a,
    y = v.y - v.b,
    n = Math.hypot(x, y)
  if (n <= 3) return { x: 0, y: 0 }
  const scale = Math.min(1, (n - 3) / 19) / n
  return { x: x * scale, y: y * scale }
}

function heal(n) {
  p.hp = Math.min(p.max, p.hp + n)
}

function gainPower(n) {
  p.power = Math.min(100, p.power + n)
}

function player(dt) {
  const casting = p.cast > 0
  tickPlayer(dt)
  if (casting) {
    p.move = false
    p.vx = p.vy = 0
    p.cast = Math.max(0, p.cast - dt)
    if (p.cast < 1e-9) {
      p.cast = 0
      p.inv = Math.max(p.inv, 5)
      p.special = 5
      powerPulse()
      toast('Six seven · 5 s de invulnerabilidad')
    }
    return
  }
  const ox = p.x,
    oy = p.y
  movePlayer(dt)
  // La IA observa la marcha normal, sin seguir el salto de un dash.
  if (!p.dash && dt > 0) {
    p.vx = (p.x - ox) / dt
    p.vy = (p.y - oy) / dt
  }
  p.move = Math.hypot(ox - p.x, oy - p.y) > 0.001
  shoot(dt)
}

function tickPlayer(dt) {
  p.kick = Math.max(0, p.kick - dt)
  if (hero === HERO.facu) {
    gainPower((100 * dt) / recallDelay)
    p.recall = recallDelay * (1 - p.power / 100)
  }
  if (p.hand && (p.hand.life -= dt) <= 0) p.hand = null
  if (p.snapshot && (p.snapshot.life -= dt) <= 0) p.snapshot = null
  p.shutter = Math.max(0, p.shutter - dt)
  if (p.throwPose && (p.throwPose.life -= dt) <= 0) p.throwPose = null
  if (p.rollResult && (p.rollResult.life -= dt) <= 0) p.rollResult = null
  p.special = p.special - dt < 1e-9 ? 0 : p.special - dt
  for (const timer of ['cd', 'inv', 'dc', 'pulse', 'riposte']) p[timer] -= dt
  for (const timer of ['scaleShown', 'shoutWait']) if (p[timer] > 0) p[timer] -= dt
  if (p.buffered > 0) {
    p.buffered -= dt
    if (p.dc <= 0) dash()
  }
  if (p.dash > 0 && p.dash <= dt && linked('Mautone')) p.safeDash = 2
  p.dash = Math.max(0, p.dash - dt)
}

function movePlayer(dt) {
  let { x, y } = walk(),
    l = Math.hypot(x, y)
  const gear = Math.min(1.3, 1 + 0.08 * has(ITEM.championes) + 0.15 * has(ITEM.chancletas))
  let speed = walkSpeed * gear * (has(ITEM.cafe) ? 1.1 : 1) * Math.min(1, l)
  if (p.dash > 0) {
    if (l) {
      // El dash gira hacia donde apunta la marcha.
      const turn = Math.atan2(p.dx * y - p.dy * x, p.dx * x + p.dy * y),
        a = Math.atan2(p.dy, p.dx) + clamp(turn, -dt * 11, dt * 11)
      p.dx = Math.cos(a)
      p.dy = Math.sin(a)
    }
    x = p.dx
    y = p.dy
    l = 1
    speed = 380 + (345 * p.dash) / 0.135
    sparks(p.x, p.y, teal, 1)
  }
  if (!l) return
  const ox = p.x,
    oy = p.y
  slide(p, clamp(p.x + (dt * speed * x) / l, 42, 598), clamp(p.y + (dt * speed * y) / l, 81, 310), 8)
  if (inHub()) {
    p.x = clamp(p.x, 72, 543)
    if (p.y < 187 && oy < 187) p.x = clamp(p.x, 264, 370)
    p.y = Math.max(p.y, p.x > 263 && p.x < 371 ? 148 : 187)
  }
  if (Math.abs(x) > 0.08) p.face = Math.sign(x)
  const moved = Math.hypot(p.x - ox, p.y - oy)
  if (!r.clear && linked('Odella')) p.walkCharge = Math.min(200, p.walkCharge + moved)
  p.stride += moved / 13
  if (p.deal === 1) walkForBurger(moved)
}

function walkForBurger(moved) {
  p.steps += moved
  if (p.steps < 1600) return
  p.deal = 2
  p.max++
  heal(4)
  award(GOAL.cardio)
  toast('¡Hamburguesa! +1 vida máxima · +4 vidas')
}

function dashCD() {
  return 1.05 * (1 - 0.1 * has(ITEM.championes)) * (linked('Transporte') ? 0.85 : 1)
}

function dash() {
  if (state !== 'play' || memoOpen || p.cast > 0) return
  if (p.dc > 0) {
    if (p.dc < 0.125) p.buffered = 0.13
    return
  }
  const { x, y } = walk(),
    a = x || y ? Math.atan2(y, x) : aim && !touch ? angle(p, aim) : p.face < 0 ? pi : 0
  p.dx = Math.cos(a)
  p.dy = Math.sin(a)
  p.buffered = 0
  if (has(ITEM.botines) && !r.clear) p.boots = true
  if (linked('Enzo') && !r.clear) p.shunpo = true
  p.dash = 0.135 * (has(ITEM.nafta) ? 1.25 : 1)
  p.dc = dashCD()
  p.countered = false
  p.inv = Math.max(p.inv, 0.23)
  tone(100, 0.13, 'triangle', 0.065, 450)
  if (has(ITEM.auriculares) && !r.clear) itemArea(p, 73, 5, gold)
}

function counter() {
  if (p.countered) return
  if (has(ITEM.bataSimpson)) donutRing()
  if (linked('Chat')) for (const b of bad) if (dist(b, p) < 60) b.muted = true
  p.countered = true
  p.inv = Math.max(p.inv, 0.6)
  p.dc *= has(ITEM.jager) ? 0.45 : 0.9
  p.pulse = 0.32
  p.riposte = 0.85 * (has(ITEM.unaMas) ? 2 : 1)
  gainPower(10)
  tone(550, 0.22, 'triangle', 0.07, 1200)
  sparks(p.x, p.y, gold, 13)
  run.counters = (run.counters || 0) + 1
  if (run.counters === 10) award(GOAL.elVar)
  if (has(ITEM.teclaEnter) && ++p.enterCount % 2 === 0 && p.shield < 2) p.shield++
  const e = nearest(p)
  if (e) for (let i = -1; i <= 1; i++) playerShot(p, angle(p, e) + i * 0.16, 415, 4 + run.z, gold, 4, 0.9)
}

function hurt() {
  if (p.inv > 0 || p.dash > 0 || state !== 'play') return
  if (p.cast > 0) {
    p.cast = 0
    toast('Six seven · Interrumpido')
  }
  if (p.shield > 0) p.shield--
  else {
    p.hp--
    p.waveHit = true
    r.hit = true
    run.floorHit = true
  }
  p.safeDash = 0
  if (has(ITEM.malViaje) && !p.decoy) {
    p.decoy = true
    p.smoke = { x: p.x, y: p.y, life: 3 }
  }
  p.inv = 0.96 + 0.5 * has(ITEM.casco) + (linked('Indumentaria') ? 0.3 : 0)
  if (has(ITEM.chatDeAll)) spray(10, 6)
  shake = 5
  tone(165, 0.24, 'sawtooth', 0.06, 44)
  sparks(p.x, p.y, red, 16)
  if (p.hp > 0) return
  if (p.revives >= has(ITEM.smurf)) return finish(false)
  p.revives++
  heal(3)
  p.inv = 3
  toast('Cuenta secundaria activada')
}
