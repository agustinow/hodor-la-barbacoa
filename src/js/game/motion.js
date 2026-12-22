// En cada pose los hombros, la cintura y los dos pies pertenecen al mismo
// dibujo. El eje de apoyo de cuadros.js estabiliza los cambios de zancada.
const strideLength = 1.08
const compass = a => ((Math.round((a * 4) / pi) % 8) + 8) % 8
function orientSprite(from, to, dt) {
  if (from == null) return to
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + clamp(delta, -dt * 22, dt * 22)
}

function travel(q, dx, dy, h, dt, cat = false) {
  const dist = Math.hypot(dx, dy)
  if (
    !cat &&
    (q.id === HERO.facu || (q === p && hero === HERO.facu)) &&
    dist > 0.001 &&
    !q.walk &&
    q.idleAge > 0.33
  ) {
    const last = facuMotion(q.idleAge, 0, 0, false)
    q.drop = { height: (89 - last.y) * 0.01, age: 0 }
  }
  if (q.drop) {
    q.drop.age += dt
    if (q.drop.age > 0.32) delete q.drop
  }
  q.walk = dist > 0.001
  if (q.walk) {
    if (!cat) q.roll = ((q.roll || 0) + dist / (h * 0.11)) % T
    if (cat && Math.abs(dx) > 0.001) q.facing = Math.sign(dx)
    q.bearing = orientSprite(q.blend ? q.bearing : null, Math.atan2(dy, dx), dt)
    q.cycle =
      ((q.cycle || 0) + Math.min(dt * (cat ? 3.5 : 2.65), dist / (h * (cat ? 1.06 : strideLength)))) % 1
  }
  q.blend = clamp((q.blend || 0) + (q.walk ? 13 : -9) * dt, 0, 1)
  if (!q.blend) q.cycle = 0
}

function facuMotion(age, cycle, amount, playing) {
  const charging = playing && p.kickAim != null
  const shot = playing && p.kick > 0
  const away = playing && shots.some(b => b.ball)
  if (charging || shot || away) {
    const swing = shot ? easePose(p.kick / 0.16) : 0
    return { swing, wind: charging ? p.charge : 0, away, x: 30, y: 89, spin: 0 }
  }
  // Se controla en el suelo, se levanta con el empeine y se vuelve a tocar
  // en el descenso. El contacto ocurre en el cambio de velocidad vertical.
  const elapsed = Math.max(0, age - 0.55),
    period = 0.82
  const u = (elapsed / period) % 1
  const contact = Math.min(u, 1 - u) * period
  const ready = easePose((age - 0.27) / 0.26)
  const lift = ready * easePose(1 - contact / 0.23) * (1 - amount)
  const arc = 4 * u * (1 - u)
  const stride = (cycle * 2) % 1
  return {
    swing: lift,
    wind: 0,
    away: false,
    x: 29 + ready * (20 + 1.8 * Math.sin((T * elapsed) / (period * 2))),
    y: 89 - ready * (49 + 30 * arc),
    spin: elapsed * 4.1,
    reach: 0.32 + 0.095 * 4 * stride * (1 - stride),
    hop: 0.044 * 4 * stride * (1 - stride),
  }
}

function smokePose(age) {
  const s = (age % 12) - 2
  if (s < 0 || s > 4.65) return null
  const lift = easePose(s / 0.79) - easePose((s - 1.82) / 0.82)
  return { s, lift, ember: easePose((s - 0.7) / 0.45) - easePose((s - 1.75) / 0.45) }
}
