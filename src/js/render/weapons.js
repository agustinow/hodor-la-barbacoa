// Las siluetas pequeñas se pintan en coordenadas locales del arma.
function drawWeaponShot(b) {
  if (b.swing) return drawSwing(b)
  const a = Math.atan2(b.vy, b.vx),
    turn = b.age * 13
  if (b.landing) {
    const q = b.landing
    ringAt(q.x, q.y, bottleRadius, '#ffbf605e', 1.1)
    shadow(b.x, b.y + 3, 5)
  }
  g.save()
  g.translate(b.x, b.y - (b.altitude || 0))
  if (b.crit || b.boom || b.roll === 20 || b.c === gold) glow(0, 0, 13, '#ffd44caa')
  const scale = clamp(b.size / 3, 1, 1.5)
  g.scale(scale, scale)
  switch (b.weapon) {
    case 'mautone':
      g.rotate(a)
      if (b.live) {
        line(-21, 0, 0, 0, '#fe642799', 3)
        line(-14, 0, 1, 0, '#fff298', 1.4)
        rect(-3, -2, 7, 4, ink)
        rect(-2, -1, 6, 2, '#ffa335')
        rect(-1, -1, 4, 1, cream)
      } else {
        line(-8, 0, 0, 0, '#95e7ff88', 1.4)
        dot(0, 0, 3.2, ink)
        dot(0, 0, 2.45, '#b7d7eb')
        dot(-0.55, -0.55, 1.55, white)
      }
      break
    case 'odella':
      g.rotate(a + turn)
      rect(-3, -4, 7, 10, ink)
      rect(-2, -3, 5, 8, '#176350')
      rect(-1, -3, 1, 8, '#50b08a')
      rect(-1, -8, 3, 5, ink)
      rect(0, -7, 1, 4, '#469770')
      rect(-1, -8, 3, 1, '#ff933c')
      rect(-2, -1, 5, 4, cream)
      rect(-2, 0, 5, 2, '#eb5924')
      break
    case 'fedeS':
      g.rotate(a + turn)
      rect(-4, -6, 9, 12, ink)
      rect(-3, -5, 7, 10, cream)
      rect(-2, -4, 1, 1, red)
      rect(2, 3, 1, 1, red)
      poly(
        [
          [0, -3],
          [2.5, 0],
          [0, 3],
          [-2, 0],
        ],
        '#d52c44',
      )
      break
    case 'belen':
      g.rotate(a)
      for (let i = 1; i <= 13; i++) rect(-i - 3, 1.8 * Math.sin(i * 0.53 - turn), 1.3, 1.3, '#65e9dc')
      g.rotate(turn)
      dot(0, 0, 6, ink)
      dot(0, 0, 5, '#198883')
      for (let i = -2; i <= 2; i += 2) line(-3, i + 1, 3, i - 2, '#7ff7da', 1)
      line(-2, -4, 2, 4, '#0e535c', 1.6)
      line(-3, -4, 1, 4, '#ddfff1', 0.9)
      break
    case 'colo':
      g.rotate(turn)
      poly(
        [
          [0, -6],
          [5, -3],
          [5, 3],
          [0, 6],
          [-5, 3],
          [-5, -3],
        ],
        b.roll ? gold : '#fb6751',
        ink,
        1.2,
      )
      poly(
        [
          [0, -6],
          [5, 3],
          [-5, 3],
        ],
        b.roll ? '#ffaf2b' : '#b72848',
        cream,
        0.75,
      )
      line(0, 6, 0, 3, ink, 0.7)
      break
  }
  g.restore()
}

function drawRoll(foot, height) {
  const { roll, effect, life } = p.rollResult,
    top = foot - height - 13 - 4 * (1 - life / 0.68),
    offset = top < 78 || Math.sin(p.sight ?? p.throwPose?.a ?? 0) < -0.7,
    x = offset ? p.x + (p.x < 320 ? 60 : -60) : clamp(p.x, 56, 584),
    y = Math.max(78, top),
    c = roll === 20 ? gold : ice
  g.save()
  g.globalAlpha = Math.min(1, life / 0.14)
  plate(x - 37, y - 9, 74, 18, '#120d24f2', c, 3)
  head(String(roll), x - 25, y, 13, c, 'center')
  head(effect, x + 8, y, 10, cream, 'center', 50)
  g.restore()
}

// Trazo recortado por las paredes, con el mismo origen y apertura que el daño.
function waveFront(b, radius, half, color, thickness, center = b.swing.a) {
  const points = []
  for (let j = -20; j <= 20; j++) {
    const a = center + (half * j) / 20,
      d = frameReach({ x: b.x, y: b.y, range: radius }, a)
    points.push([b.x + Math.cos(a) * d, b.y + Math.sin(a) * d])
  }
  g.beginPath()
  g.moveTo(...points[0])
  for (let i = 1; i < points.length; i++) g.lineTo(...points[i])
  g.strokeStyle = color
  g.lineWidth = thickness
  g.stroke()
}

function drawSwing(b) {
  const { u, radius, angle } = swingPose(b, b.age)
  if (b.weapon === 'fahrmut') {
    g.save()
    g.globalAlpha = Math.min(1, (1 - u) / 0.22)
    if (radius > 3) {
      waveFront(b, radius, angle, '#168aacaa', 4.5)
      waveFront(b, radius, angle, '#d5ffff', 1.6)
      for (let j = 1; j <= 2; j++) {
        const r = radius - j * 10
        if (r > 3) waveFront(b, r, angle * (1 - j * 0.15), '#77ecffab', 1.4)
      }
    }
    g.restore()
    return
  }
  for (const side of [-1, 1]) {
    const a = b.swing.a + side * angle,
      length = frameReach({ x: b.x, y: b.y, range: radius }, a),
      x = b.x + Math.cos(a) * length,
      y = b.y + Math.sin(a) * length,
      hx = p.x + side * 5 + 3 * Math.cos(a),
      hy = footY() - playerHeight() * 0.46,
      slack = (1 - radius / b.swing.range) * 9,
      midX = (hx + x) / 2 + side * slack,
      midY = (hy + y) / 2 + slack,
      color = side < 0 ? ice : '#ff7575'
    g.save()
    if (u > 0.32 && u < 0.82) {
      const trail = (swingPose(b, b.age - b.swing.duration * 0.17).angle - angle) / 2
      waveFront(b, b.swing.range, trail, color + '99', 2.3, a + side * trail)
    }
    const wrist = p.x + side * playerHeight() * 0.085
    line(wrist, hy - 4, hx, hy, ink, 3.8)
    line(wrist, hy - 4, hx, hy, '#efac81', 2.4)
    dot(hx, hy, 2, ink)
    dot(hx, hy, 1.4, '#ffbf8b')
    for (const [width, c] of [
      [2.5, ink],
      [0.9, color],
    ]) {
      g.beginPath()
      g.moveTo(hx, hy)
      g.quadraticCurveTo(midX, midY, x, y)
      g.strokeStyle = c
      g.lineWidth = width
      g.stroke()
    }
    g.translate(x, y)
    g.rotate(a + pi / 2 + side * (u - 0.5))
    rect(-6, -4, 12, 7, ink)
    rect(-6, 1, 3, 4, ink)
    rect(3, 1, 3, 4, ink)
    rect(-5, -3, 10, 5, '#414760')
    rect(-4, -1, 3, 1, white)
    rect(-3, -2, 1, 3, white)
    dot(3, -1, 1.2, color)
    dot(1, 0, 0.7, gold)
    g.restore()
  }
}

// En vista lateral el lanzamiento sale del brazo lejano. El brazo que se ve
// en el sprite queda libre. La M4 sigue en las manos entre dos disparos.
function heldPose() {
  if (hero !== HERO.mautone || p.sight == null) return p.throwPose
  const a = shotPath()
  return p.throwPose && Math.cos(a - p.throwPose.a) > 0.9 ? p.throwPose : { a, life: 0, duration: 1 }
}

function behindActor(pose) {
  return Math.sin(pose.a) < (hero === HERO.mautone ? -0.7 : 0.7)
}

// Animación de suelta. Cada mano parte del costado y vuelve al cuerpo.
function drawThrow(pose, foot, h) {
  const { a, life, duration } = pose,
    k = life / duration,
    point = releasePoint(hero, a),
    facing = Math.cos(a) < -0.1 ? -1 : 1,
    scale = h / 43
  if (hero === HERO.mautone) {
    const kick = Math.sin(pi * clamp((1 - k) * 2, 0, 1))
    g.save()
    g.translate(point.x, point.y)
    g.rotate(a)
    g.scale(scale, scale * facing)
    g.translate(-1.4 * kick, 0)
    if (Math.abs(Math.cos(a)) > 0.7) {
      // Antebrazo que sostiene el guardamanos.
      for (const [width, c] of [
        [4.4, ink],
        [3.2, '#b26443'],
        [1.8, '#f9b476'],
      ]) {
        line(-20, -5, -16, 4, c, width)
        line(-16, 4, -7, 1, c, width)
      }
    }
    // Culata, cuerpo, cargador, mira, guardamanos y punta naranja.
    rect(-25, -2, 8, 6, ink)
    rect(-24, -1, 6, 3, '#464459')
    rect(-19, -3, 11, 6, ink)
    rect(-18, -2, 9, 2, '#605972')
    rect(-16, -5, 5, 2, ink)
    rect(-15, -4, 3, 1, '#bccec9')
    rect(-15, 2, 4, 5, ink)
    rect(-14, 3, 2, 3, '#4c485a')
    rect(-10, -2, 8, 4, ink)
    rect(-10, -1, 7, 1, '#9591a5')
    rect(-4, -1, 4, 2, ink)
    rect(-2, -1, 2, 2, p.special > 0 ? gold : '#ff682a')
    for (const x of [-17, -8]) {
      rect(x, 1, 3, 2, '#c57140')
      rect(x, 1, 3, 1, '#ffc184')
    }
    g.restore()
    if (k > 0.65) muzzle(a, (k - 0.65) / 0.35, point.x, point.y)
    return
  }
  const extend = easePose(k / 0.93),
    vertical = Math.abs(Math.sin(a)) > 0.7,
    side = vertical ? -Math.sign(Math.sin(a)) : facing,
    underhand = hero === HERO.belen,
    baseX = p.x + side * scale * (vertical ? 5 : 1),
    baseY = foot - h * 0.67,
    restX = p.x + side * scale * (underhand ? 4 : vertical ? 6 : 0),
    restY = foot - h * (underhand ? 0.56 : 0.42),
    x = restX + (point.x - restX) * extend,
    y = restY + (point.y - restY) * extend + (underhand ? 2 : -3) * Math.sin(pi * k) * scale,
    elbowX = baseX + (x - baseX) * 0.37 - side * scale * (vertical ? -2 : 1),
    elbowY = baseY + (y - baseY) * 0.5 + (underhand ? 4 : 2.5) * scale,
    sleeve = hero === HERO.fedeS ? '#524159' : hero === HERO.odella ? '#cbc4ca' : null
  g.save()
  g.lineCap = 'round'
  for (const [width, color] of [
    [4.7, ink],
    [3.3, '#b56346'],
    [2.3, '#e49c6d'],
    [1.1, '#ffce98'],
  ]) {
    line(baseX, baseY, elbowX, elbowY, sleeve && width < 4 ? sleeve : color, width * scale)
    line(elbowX, elbowY, x, y, color, width * scale)
  }
  dot(x, y, 1.75 * scale, '#ffcb9a')
  if (hero === HERO.fedeS) line(x, y, x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3, '#ffc798', 1.3 * scale)
  g.restore()
}
