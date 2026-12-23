function laneFX(h, vertical) {
  const w = vertical ? 270 : 584,
    progress = clamp(1 - h.delay / h.warning, 0, 1)
  const active = h.delay <= 0
  g.save()
  if (vertical) {
    g.translate(h.x, 60)
    g.rotate(pi / 2)
  } else g.translate(28, h.y)
  const heat = g.createLinearGradient(0, -16, 0, 16)
  heat.addColorStop(0, '#ff365889')
  heat.addColorStop(0.5, '#49062387')
  heat.addColorStop(1, '#ff365889')
  rect(0, -16, w, 32, heat)
  for (const sign of [-1, 1]) {
    const y = sign * 16
    line(0, y, w, y, '#260b24', 3.2)
    line(0, y, w, y, active ? gold : danger, 1.65)
    for (let x = 3; x < w - 9; x += 14) {
      line(x, y - sign * 1.8, x + 4, y - sign * 5.8, '#ffb167bb', 1.6)
      if (x % 42 === 3) line(x, y, x + 9, y, flare, 1.4)
    }
    if (!active) {
      const edge = sign * (14 - progress * 14)
      line(0, edge, w, edge, '#ffb659ce', 1.1)
      for (let x = 18; x < w; x += 48) {
        const v = sign * (11 - 8 * progress)
        poly(
          [
            [x - 4, v],
            [x, v - sign * 3],
            [x + 4, v],
          ],
          null,
          flare,
          1.3,
        )
      }
    }
  }
  if (active) {
    rect(0, -15, w, 30, '#ff174aa0')
    line(0, 0, w, 0, '#ff622c', 18)
    line(0, 0, w, 0, flare, 6)
    for (let j = 0; j < w; j += 9) {
      const y = 9 * Math.sin(j * 13 + t * 37)
      line(j, y, j + 8, 9 * Math.sin((j + 9) * 13 + t * 37), white, 1.3)
    }
  } else {
    for (let x = 42; x < w; x += 144) {
      g.save()
      g.translate(x, 0)
      g.rotate((-vertical * pi) / 2)
      poly(
        [
          [-9, 7],
          [0, -9],
          [9, 7],
        ],
        '#380b22',
        ember,
        1,
      )
      rect(-1, -3, 2, 5, flare)
      rect(-1, 3, 2, 2, flare)
      g.restore()
    }
  }
  g.restore()
}

function hazardFX() {
  const h = r.hazard
  if (!h || r.clear) return
  laneFX(h, h.vertical)
  if (h.cross) laneFX(h, !h.vertical)
  if (h.delay > 0) {
    ringAt(h.x, h.y, 12, night, 3)
    ringAt(h.x, h.y, 12, flare, 2, 1 - h.delay / h.warning)
  }
}

function chargeFX(e) {
  const w = e.range,
    s = e.size + 6,
    progress = 1 - e.tell / e.warning
  if (!w) return
  g.save()
  g.translate(e.x, e.y)
  g.rotate(e.a)
  gradient(0, -s, w, 2 * s, '#e2284d22', '#f1423677')
  for (const y of [-s, s]) {
    line(0, y, w, y, '#320822', 3)
    line(0, y, w, y, ember, 1.4)
    line(0, y, w * progress, y, flare, 2)
  }
  for (let x = (progress * 52) % 26; x < w - 10; x += 26) {
    const pts = [
      [x, -7],
      [x + 7, 0],
      [x, 7],
    ]
    poly(pts, null, '#460a2e', 4)
    poly(pts, null, gold, 2)
  }
  if (e.k === FOE.avispa)
    for (let x = 14; x < w - 8; x += 26) {
      poly(
        [
          [x + 5, -4],
          [x, 0],
          [x + 5, 4],
        ],
        null,
        cream,
        1.5,
      )
    }
  if (e.k === FOE.ariete)
    for (const side of [-1, 1])
      for (let x = 36; x < w; x += 72) {
        line(x, side * s, x, side * (s + 13), danger, 2)
        dot(x, side * (s + 13), 3, gold)
      }
  g.beginPath()
  g.arc(w, 0, s, -pi / 2, pi / 2)
  g.strokeStyle = ember
  g.lineWidth = 1.5
  g.stroke()
  ringAt(w, 0, 6, cream, 1.4, progress)
  dot(w, 0, 2, flare)
  g.restore()
}

// Dos siluetas con centro luminoso. Se guarda la textura para los anillos densos.
const ammunition = []
function ammoTexture(fast) {
  const k = +fast
  if (ammunition[k]) return ammunition[k]
  const canvas = document.createElement('canvas')
  canvas.width = 200
  canvas.height = 140
  const c = canvas.getContext('2d')
  c.scale(5, 5)
  c.translate(26, 14)
  const disc = (x, y, r, color) => {
    c.beginPath()
    c.arc(x, y, r, 0, T)
    c.fillStyle = color
    c.fill()
  }
  const aura = c.createRadialGradient(0, 0, 2, 0, 0, 13)
  aura.addColorStop(0, '#ff5358bb')
  aura.addColorStop(1, '#ff124500')
  disc(0, 0, 13, aura)
  const trail = c.createLinearGradient(-25, 0, 1, 0)
  trail.addColorStop(0, '#ee134000')
  trail.addColorStop(1, '#ff4239ee')
  c.fillStyle = trail
  c.beginPath()
  c.moveTo(fast ? -25 : -17, 0)
  c.lineTo(0, -4.8)
  c.lineTo(0, 4.8)
  c.fill()
  if (fast) {
    for (const [size, color] of [
      [6.2, '#280929'],
      [5, ember],
      [3, flare],
    ]) {
      c.beginPath()
      c.moveTo(size * 1.2, 0)
      c.lineTo(-1, -size)
      c.lineTo(-size * 1.55, 0)
      c.lineTo(-1, size)
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
  } else {
    disc(0, 0, 6, '#320a2b')
    disc(0, 0, 5, danger)
    disc(0.7, 0, 3.8, '#ff7954')
    disc(1, 0, 2.7, flare)
  }
  disc(1, -1, 1.35, '#fff')
  ammunition[k] = canvas
  return canvas
}

function enemyShot(b) {
  if (b.chat) return chatShot(b)
  if (!document.createElement) {
    dot(b.x, b.y, b.size, danger)
    return
  }
  // Aparece creciendo y late apenas. El tamaño que pega no cambia.
  b.born ??= t
  const size = Math.min(1, 0.4 + (t - b.born) * 6) * (1 + 0.06 * Math.sin(t * 19 + b.born * 40))
  g.save()
  g.translate(b.x, b.y)
  g.rotate(Math.atan2(b.vy, b.vx))
  g.scale(size, size)
  if (b.reverse > 0) {
    g.beginPath()
    g.arc(0, 0, 8, -pi / 2, pi / 2)
    g.strokeStyle = gold
    g.lineWidth = 1.5
    g.stroke()
    poly(
      [
        [-8, -3],
        [-12, 0],
        [-8, 3],
      ],
      null,
      cream,
      1.3,
    )
  }
  if (b.curve) {
    const side = Math.sign(b.curve)
    poly(
      [
        [-16, side * 6],
        [-10, side * 2],
        [-4, 0],
      ],
      null,
      ember,
      1.8,
    )
  }
  g.drawImage(ammoTexture(b.vx * b.vx + b.vy * b.vy >= 165 * 165), -26, -14, 40, 28)
  g.restore()
}

function enemyTell(e) {
  if (e.k === FOE.blindado && (e.tell > 0 || e.dash > 0) && !(e.stun > 0)) {
    g.save()
    g.translate(e.x, e.y)
    g.rotate(e.a)
    for (const [c, w] of [
      [night, 6],
      ['#7bbffc', 4],
      [white, 1.3],
    ]) {
      g.beginPath()
      g.arc(0, 0, e.size + 7, -pi / 2, pi / 2)
      g.strokeStyle = c
      g.lineWidth = w
      g.stroke()
    }
    g.restore()
  }
  if (e.lock > 0) ringAt(e.x, e.y, 19, flare, 2, 1 - e.lock / 0.72)
  if (e.burst > 0) for (let i = 0; i < e.burst; i++) dot(e.x - 3 + i * 6, e.y - 22, 2, ember)
  if (e.spin > 0)
    for (let side of [-1, 1]) {
      line(
        e.x + 14 * side * Math.cos(e.aim),
        e.y + 14 * side * Math.sin(e.aim),
        e.x + 21 * side * Math.cos(e.aim),
        e.y + 21 * side * Math.sin(e.aim),
        gold,
        2,
      )
    }
}

// Las áreas se dibujan debajo de los actores y los proyectiles, en coordenadas del mundo.
function fieldThreats() {
  for (const q of r.traps || []) {
    const { x, y, radius, left } = q
    const progress = clamp(1 - left / q.timing, 0, 1)
    const mine = q.kind === 'mine'
    dot(x, y, radius, left > 0 ? '#420e2b88' : '#ff5828aa')
    for (let j = 0; j < 4; j++) {
      const a = pi * 0.5 * j + (mine ? pi * 0.25 : 0),
        dx = Math.cos(a),
        dy = Math.sin(a)
      const u = x + dx * (radius + 2),
        v = y + dy * (radius + 2),
        gap = 4 + 6 * (1 - progress)
      poly(
        [
          [u, v],
          [u + dx * gap - dy * 3, v + dy * gap + dx * 3],
          [u + dx * gap + dy * 3, v + dy * gap - dx * 3],
        ],
        left > 0 ? ember : flare,
        night,
        1,
      )
    }
    ringAt(x, y, radius, night, 3)
    ringAt(x, y, radius, danger, 1.6)
    ringAt(x, y, radius, flare, 1.8, progress)
    if (mine) {
      for (let j = 0; j < 6; j++) {
        const a = q.angle + (j * pi) / 3
        line(x + 7 * Math.cos(a), y + 7 * Math.sin(a), x + 11 * Math.cos(a), y + 11 * Math.sin(a), ember, 1.8)
      }
      dot(x, y, 5, night)
      dot(x, y, 3, Math.sin(left * 23) > 0 ? danger : gold)
    } else if (left > 0) {
      ringAt(x, y, radius * (1 - progress), ember, 1.2)
      head('!', x, y, 14, flare, 'center')
    } else {
      glow(x, y, radius, ember)
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6,
          dx = x + Math.cos(a) * 23,
          dy = y + Math.sin(a) * 23
        line(dx, dy, dx + 2, dy - 6 - 3 * Math.sin(t * 23 + j), flare, 2)
      }
    }
  }
  for (const e of r.mobs || []) {
    if (e.hp <= 0) continue
    if (e.k === FOE.interferencia) {
      const target = shieldLink(e)
      if (target) {
        line(e.x, e.y, target.x, target.y, '#31104f', 4)
        line(e.x, e.y, target.x, target.y, '#dc90ff', 1.4)
        const u = (t * 1.9) % 1
        dot(e.x + (target.x - e.x) * u, e.y + (target.y - e.y) * u, 2.7, cream)
        ringAt(target.x, target.y, target.size + 8, '#df99ff', 2)
      }
    }
    if (e.lock > 0) {
      const dx = Math.cos(e.aim),
        dy = Math.sin(e.aim)
      let d = 0
      while (d < 660) {
        const x = e.x + dx * d,
          y = e.y + dy * d
        if (x < 28 || x > 612 || y < 60 || y > 329 || solid(x, y, 4)) break
        d += 2
      }
      const x = e.x + d * dx,
        y = e.y + d * dy
      line(e.x, e.y, x, y, '#690e3d99', 4)
      line(e.x, e.y, x, y, e.lock > 0.22 ? danger : flare, 1.45)
      ringAt(x, y, 5, red, 1.4)
    }
  }
}
