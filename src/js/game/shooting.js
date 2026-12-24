const airsoftRate = () => (has(ITEM.m4) ? 1.25 : 1)
const coffeeRate = () => (has(ITEM.cafe) ? 1.15 : 1)
const ballInPlay = () => shots.some(b => b.ball)

function shoot(dt) {
  const kicking = hero === HERO.facu
  let a = aimAngle()
  const keyed = keyAngle() != null && a === keyAngle()
  if (keyed || a == null) a = steadyKeys(keyed ? a : null, dt)
  // Después de una pausa, el combo de Andy vuelve a empezar.
  p.rest = a == null ? p.rest + dt : 0
  if (hero === HERO.andy && p.rest > 0.9) p.focused = 0
  p.aimed = a
  p.drift = shotDrift(a, keyed)
  if (a != null && p.sight != null && Math.cos(a - p.sight) > 0.98) p.aimTime += dt
  else p.aimTime = 0
  if (kicking) {
    if (a != null || sticks.right) return holdKick(a == null ? a : a + p.drift, dt)
    a = p.kickAim
    p.kickAim = null
  }
  p.sight = a
  if (has(ITEM.play4) && a != null && !r.clear && !r.pending) p.fan += dt
  if (p.burst > 0 && (p.burst -= dt) <= 0) playerShot(p, p.ba, 385, p.echoDamage, teal)
  if (p.round) return throwBarrage(dt)
  if (hero === HERO.enzo) return strum(a, dt)
  if (a == null && hero === HERO.fede) chargeLens(dt)
  if (a == null || p.pendingAim != null || p.cd > 1e-9 || (kicking && ballInPlay())) return
  release(a + p.drift, dt, kicking ? p.charge : 0)
}

function release(a, dt, charge = 0, chord = null) {
  const kicking = hero === HERO.facu
  fire(a, charge, chord)
  p.charge = 0
  // Conservar la fracción de cuadro sobrante en las ráfagas de la M4.
  const carry =
    !kicking && (has(ITEM.m4) || has(ITEM.cafe) || hero === HERO.fede || hero === HERO.andy) && p.cd > -dt
      ? p.cd
      : 0
  p.cd = carry + shotDelay()
  if (has(ITEM.visto)) {
    p.burst = 0.06
    p.ba = a
  }
}

function shotDelay() {
  const fast = p.special > 0 && (hero === HERO.fede || hero === HERO.andy),
    tempo = (fast ? 0.5 : 1) * (p.riposte > 0 && !(fast && hero === HERO.fede) ? 0.63 : 1),
    base = weaponDelay[hero] ?? 0.216,
    rate =
      (1 + 0.2 * has(ITEM.rtx3080)) *
      (has(ITEM.cejilla) ? 1.1 : 1) *
      (p.solo > 0 ? 1.25 : 1) *
      (hero === HERO.facu ? 1 : airsoftRate() * coffeeRate())
  return (tempo * base) / rate
}

const baseCrit = 0.08
const critChance = () => Math.min(0.6, baseCrit + 0.08 * has(ITEM.ubicacion) + (p.dice || 0))
function rollCrit() {
  const odds = critChance()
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
    (has(ITEM.barraOdella) ? 1.1 : 1) *
    (p.whey > 0 ? 1.4 : 1) *
    (linked('Hodor') ? 1.15 : 1) *
    (1 + 0.04 * p.streak)
  )
}

function fire(a, charge = 0, chord = null) {
  const kicking = hero === HERO.facu
  if (kicking && ballInPlay()) return
  p.shots++
  p.focused = (p.focused + 1) % 3
  p.kick = 0.065
  const precision = p.focused === 0,
    crit = rollCrit() || !!p.shunpo,
    boom = has(ITEM.camisaFloreada) && p.shots % 5 === 0,
    wide = linked('Fede') && p.aimTime >= 1,
    base = shotDamage(),
    // La barra mide tiempo. El último tramo aporta más potencia.
    power = charge * (0.6 + 0.4 * charge),
    damage =
      base *
      (kicking ? 0.625 + 2.875 * power : 1) *
      (crit ? 2 : 1) *
      ((precision ? 1.75 : 1) + lensBoost(p.lens)),
    speed = precision ? 510 : 385,
    color = boom || precision ? gold : crit ? white : teal,
    size = (boom || precision ? 4.5 : 3) * (wide ? 1.3 : 1),
    volley = { hit: false, a, crits: new Set(), remaining: 1 },
    origin = { x: p.x, y: p.y }
  if (wide) p.aimTime = 0
  p.shunpo = false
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
  const extras = {
    breaking: linked('Hodor'),
    bounce: has(ITEM.boletera),
    through: has(ITEM.wellSpoken) + has(ITEM.palillos) + (precision ? 2 : 0) + (p.safeDash > 0 ? 1 : 0),
  }
  if (hero === HERO.fede) takePhoto(main, wide)
  else if (chord) strumChord(main, a, chord, speed, damage, size, extras)
  else {
    const b = playerShot(p, a, speed, damage, color, size, 1.55)
    Object.assign(b, main, extras)
    if (hero === HERO.hodor) {
      const hand = fingerTip(a, p.shots % 2 ? -1 : 1)
      p.hand = { ...hand, a, life: 0.19 }
      releaseAt(b, { x: p.x + hand.x, y: p.y + hand.y })
    } else if (kicking) launchBall(b, a, charge, power, wide)
    else armAttack(b, a, wide)
    // Dos blancos aun en el disparo de precisión. Munición real conserva su especial.
    if (b.tool === 1 && !b.live && !b.swing) b.through = 1
  }
  if (p.quest > 0) playerShot(sideOf(p, a, 1), a, speed, damage * 0.55, ice)
  p.safeDash = 0
  p.echoDamage = damage * 0.5
  bonusShots(a, precision)
  weaponSound(precision, power, chord)
  if (charge === 1) {
    shake = Math.max(shake, 2)
    sparks(p.x + 10 * Math.cos(a), p.y + 10 * Math.sin(a), gold, 8)
  }
}

// Punto a diez unidades del eje de tiro.
const sideOf = (o, a, side) => ({ x: o.x - side * 10 * Math.sin(a), y: o.y + side * 10 * Math.cos(a) })

function bonusShots(a, precision) {
  if (has(ITEM.piano) && p.shots % 4 === 0) {
    const b = playerShot(p, a, 430, p.echoDamage, cream, 3, 1.4)
    Object.assign(b, { weapon: 'enzo', scale: p.scale || 0, age: 0 })
    // Con los demás personajes el piano toca solo.
    const n = hero === HERO.enzo ? lastNote : nextNote(scales[1])
    pluck(tonic() + n + (n > 9 ? 0 : 12), p, { delay: 0.09, loud: 1.1, length: 0.6, notes: pianoNotes })
  }
  if (has(ITEM.play4)) {
    if (!p.vented && p.fan >= 3) {
      pushAway(100, false)
      p.vented = true
    }
    p.fanRest = 1
  }
  if (combo('sonido') && p.shots % 3 === 0)
    for (const side of [-1, 1]) {
      const b = playerShot(p, a + side * 0.38, 310, 4, '#7ceafd', 7, 2.8)
      Object.assign(b, { bounce: 4, through: 5, wave: true })
    }
  if (has(ITEM.manga) && precision) {
    if (combo('tinta')) spray(10, 5)
    else for (const side of [-1, 1]) playerShot(sideOf(p, a, side), a, 375, 6, '#e099ff')
  }
  if (has(ITEM.rtx5070) && p.shots % 6 === 0) {
    sfx('missile', p)
    for (const side of [-1, 1]) bullet(shots, p, a + side * 0.55, 330, 3, ice, 4, 1.4).seek = true
  }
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
