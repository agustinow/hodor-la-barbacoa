const airsoftRate = () => (has(ITEM.m4) ? 1.25 : 1)
const coffeeRate = () => (has(ITEM.cafe) ? 1.15 : 1)
const ballInPlay = () => shots.some(b => b.ball)

function shoot(dt) {
  const kicking = hero === HERO.facu
  let a = aimAngle()
  p.aimed = a
  if (!kicking && a != null) a = toAxis(a)
  if (a != null && p.sight != null && Math.cos(a - p.sight) > 0.98) p.aimTime += dt
  else p.aimTime = 0
  if (kicking) {
    if (a != null || sticks.right) return holdKick(a, dt)
    a = p.kickAim
    p.kickAim = null
  }
  p.sight = a
  if (has(ITEM.play4) && a != null && !r.clear && !r.pending) p.fan += dt
  if (p.burst > 0 && (p.burst -= dt) <= 0) bullet(shots, p, p.ba, 385, p.echoDamage, teal)
  if (p.round) return throwBarrage(dt)
  if (a == null || p.cd > 1e-9 || (kicking && ballInPlay())) return
  const path = shotPath()
  fire(path, kicking ? p.charge : 0)
  p.charge = 0
  // Conservar la fracción de cuadro sobrante en las ráfagas de la M4.
  const carry =
    !kicking && (has(ITEM.m4) || has(ITEM.cafe) || hero === HERO.fedeC || hero === HERO.andy) && p.cd > -dt
      ? p.cd
      : 0
  p.cd = carry + shotDelay()
  if (has(ITEM.visto)) {
    p.burst = 0.06
    p.ba = path
  }
}

function shotDelay() {
  const fast = p.special > 0 && (hero === HERO.fedeC || hero === HERO.andy),
    tempo = (fast ? 0.5 : 1) * (p.riposte > 0 && !(fast && hero === HERO.fedeC) ? 0.63 : 1),
    base = weaponDelay[hero] ?? 0.216,
    rate =
      (1 + 0.2 * has(ITEM.rtx3080)) *
      (p.solo > 0 ? 1.25 : 1) *
      (hero === HERO.facu ? 1 : airsoftRate() * coffeeRate())
  return (tempo * base) / rate
}

function rollCrit() {
  const odds = Math.min(0.6, 0.08 + 0.08 * has(ITEM.ubicacion) + p.dice)
  if (Math.random() < odds) return true
  if (!has(ITEM.tituloDM) || p.dm) return false
  p.dm = true
  return !!has(ITEM.dados) || Math.random() < odds
}

function shotDamage() {
  return (
    heroes[hero].damage *
    (1 + 0.2 * has(ITEM.corteVikingo)) *
    (has(ITEM.ultimaRanked) && p.hp <= 2 ? 1.5 : 1) *
    (has(ITEM.creatina) ? 1.18 : 1) *
    (p.whey > 0 ? 1.4 : 1) *
    (linked('Hodor') ? 1.15 : 1) *
    (1 + 0.04 * p.streak)
  )
}

function fire(a, charge = 0) {
  const kicking = hero === HERO.facu
  if (kicking && ballInPlay()) return
  p.shots++
  p.focused = (p.focused + 1) % 3
  p.kick = 0.065
  const precision = p.focused === 0,
    crit = rollCrit(),
    boom = has(ITEM.camisaFloreada) && p.shots % 5 === 0,
    wide = linked('Fede C') && p.aimTime >= 1,
    base = shotDamage(),
    // La barra mide tiempo. El último tramo aporta más potencia.
    power = charge * (0.6 + 0.4 * charge),
    damage = base * (kicking ? 0.625 + 2.875 * power : 1) * (crit ? 2 : 1) * (precision ? 1.75 : 1),
    speed = precision ? 510 : 385,
    color = boom || precision ? gold : crit ? white : teal,
    size = (boom || precision ? 4.5 : 3) * (wide ? 1.3 : 1),
    volley = { hit: false, a, crits: new Set(), remaining: 1 },
    origin = { x: p.x, y: p.y }
  if (wide) p.aimTime = 0
  const main = {
    main: true,
    tool: has(ITEM.herramienta) ? p.tool : null,
    crit,
    boom,
    origin,
    base,
    volley,
    d: damage,
  }
  if (hero === HERO.fedeC) takePhoto(main, wide)
  else {
    const b = bullet(shots, p, a, speed, damage, color, size, 1.55)
    Object.assign(b, main, {
      breaking: linked('Hodor'),
      remainingTurn: p.rgb > 0 ? pi / 6 : 0,
      bounce: has(ITEM.boletera),
      through: has(ITEM.wellSpoken) + has(ITEM.palillos) + (precision ? 2 : 0) + (p.safeDash > 0 ? 1 : 0),
    })
    if (hero === HERO.hodor) {
      const hand = fingerTip(a, p.shots % 2 ? -1 : 1)
      p.hand = { ...hand, a, life: 0.19 }
      releaseAt(b, { x: p.x + hand.x, y: p.y + hand.y })
    } else if (kicking) launchBall(b, a, charge, power, wide)
    else armAttack(b, a, wide)
    // Dos blancos aun en el disparo de precisión. Munición real conserva su especial.
    if (b.tool === 1 && !b.live && !b.swing) b.through = 1
  }
  if (p.quest > 0) bullet(shots, sideOf(p, a, 1), a, speed, damage * 0.55, ice)
  p.safeDash = 0
  p.echoDamage = damage * 0.5
  bonusShots(a, precision)
  if (hero === HERO.fedeC) return tone(1200, 0.045, 'square', 0.012, 110)
  if (hero === HERO.fahrmut) return tone(160, 0.17, 'sawtooth', 0.028, 62)
  if (hero === HERO.andy) return tone(420, 0.095, 'triangle', 0.026, 72)
  if (hero === HERO.mautone && p.special > 0) return tone(148, 0.085, 'square', 0.03, 48)
  if (!kicking) return tone(precision ? 735 : 415, 0.056, 'triangle', 0.019, 170)
  tone(125 + power * 85, 0.09 + 0.09 * power, 'triangle', 0.045 + 0.055 * power, 48)
  if (charge === 1) {
    shake = Math.max(shake, 2)
    sparks(p.x + 10 * Math.cos(a), p.y + 10 * Math.sin(a), gold, 8)
  }
}

// Punto a diez unidades del eje de tiro.
const sideOf = (o, a, side) => ({ x: o.x - side * 10 * Math.sin(a), y: o.y + side * 10 * Math.cos(a) })

function bonusShots(a, precision) {
  if (has(ITEM.play4)) {
    if (!p.vented && p.fan >= 3) {
      pushAway(100, false)
      p.vented = true
    }
    p.fanRest = 1
  }
  if (combo('sonido') && p.shots % 3 === 0)
    for (const side of [-1, 1]) {
      const b = bullet(shots, p, a + side * 0.38, 310, 4, '#7ceafd', 7, 2.8)
      Object.assign(b, { bounce: 4, through: 5, wave: true })
    }
  if (has(ITEM.manga) && precision) {
    if (combo('tinta')) spray(10, 5)
    else for (const side of [-1, 1]) bullet(shots, sideOf(p, a, side), a, 375, 6, '#e099ff')
  }
  if (has(ITEM.rtx5070) && p.shots % 6 === 0)
    for (const side of [-1, 1]) bullet(shots, p, a + side * 0.55, 330, 3, ice, 4, 1.4).seek = true
}

// Encuadre tanto para el visor como para el impacto instantáneo.
const exposureTime = 0.15
function photoFrame(a, wide) {
  return { x: p.x, y: p.y, a, half: (pi / 6) * (wide ? 1.3 : 1), range: 218 }
}

// Intersección del rayo con las paredes y los límites de la sala.
function frameReach(frame, a) {
  const dx = Math.cos(a) || 1e-12,
    dy = Math.sin(a) || 1e-12
  let length = Math.min(
    frame.range,
    ((dx > 0 ? 606 : 34) - frame.x) / dx,
    ((dy > 0 ? 321 : 66) - frame.y) / dy,
  )
  for (const w of walls) {
    const x1 = (w.x - frame.x) / dx,
      x2 = (w.x + w.w - frame.x) / dx,
      y1 = (w.y - frame.y) / dy,
      y2 = (w.y + w.h - frame.y) / dy,
      near = Math.max(0, Math.min(x1, x2), Math.min(y1, y2)),
      far = Math.min(length, Math.max(x1, x2), Math.max(y1, y2))
    if (near < far) length = near
  }
  return length
}

function takePhoto(b, wide) {
  const frame = photoFrame(b.volley.a, wide)
  p.snapshot = { ...frame, life: exposureTime }
  // Ordenar por distancia para los bonos de primer impacto. Las crías que
  // nacen a raíz de una baja quedan fuera de esta exposición.
  const targets = (r.mobs || [])
    .filter(e => {
      const a = angle(frame, e)
      return (
        e.hp > 0 &&
        Math.cos(a - frame.a) >= Math.cos(frame.half) - 1e-9 &&
        dist(frame, e) <= frameReach(frame, a) + 1e-9
      )
    })
    .sort((e, f) => dist(frame, e) - dist(frame, f))
  for (const e of targets) {
    if (e.hp <= 0) continue
    b.vx = e.x - frame.x
    b.vy = e.y - frame.y
    resolveImpact(b, e)
  }
  endBullet(b)
}

// El dedo y la salida del proyectil usan la misma referencia en las cuatro vistas.
function fingerTip(a, side) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    scale = playerHeight() / 43
  return {
    side,
    x: (18 * dx - side * 6 * dy) * scale,
    y: 14 + (-20 + (dy < 0 ? 17 : 13) * dy + side * 3 * dx) * scale,
  }
}
