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
  if (b.rise) {
    const k = Math.max(0, 1 - b.age / 0.14)
    g.translate(b.rise.x * k, b.rise.y * k)
  }
  if (b.crit || b.boom || (!b.roll && b.c === gold)) glow(0, 0, 13, '#ffd44caa')
  const scale = clamp(b.size / 3, 1, b.roll || (b.card ?? b.drink) != null ? 1.15 : 1.5)
  g.scale(scale, scale)
  switch (b.weapon) {
    case 'mautone': {
      g.rotate(a)
      // La estela nunca empieza detrás del cañón.
      const trail = b.age * Math.hypot(b.vx, b.vy)
      if (b.live) {
        line(-Math.min(22, trail), 0, 0, 0, '#fe642799', 2)
        line(-Math.min(14, trail), 0, 1, 0, '#fff298', 0.9)
        rect(-3, -1.7, 6.4, 3.4, ink)
        rect(-2.3, -1, 5, 2, '#ffa335')
        rect(-1, -1, 3.7, 0.9, cream)
      } else {
        line(-Math.min(15, trail), 0, 0, 0, '#95e7ff66', 1.6)
        line(-Math.min(8, trail), 0, 0, 0, '#dcf6ffcc', 1)
        dot(0, 0, 2.5, ink)
        dot(0, 0, 1.8, '#c4e0f0')
        dot(-0.4, -0.4, 1.1, white)
      }
      break
    }
    case 'odella':
      g.rotate(a + turn)
      drawPart(bottleArt, b.drink * 108, 0, 108, 252, -4.1, -9.5, 8.2, 19)
      break
    case 'sheppard':
      g.rotate(a + turn)
      drawPart(cardArt, (b.card % 5) * 120, Math.floor(b.card / 5) * 160, 120, 160, -5.6, -7.5, 11.2, 15)
      break
    case 'enzo':
      drawNote(b)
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
      if (b.roll) drawD20(b, a)
      else drawD6(b, a)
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
    c = dieColor(roll)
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
  if (b.weapon === 'andy') return drawChainSwing(b)
  const { u, radius, angle } = swingPose(b, b.age)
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
}

// La M4 sigue apuntando entre dos disparos.
function heldPose() {
  if (hero !== HERO.mautone || p.sight == null) return p.throwPose
  const a = p.sight
  return p.throwPose && Math.cos(a - p.throwPose.a) > 0.9 ? p.throwPose : { a, life: 0, duration: 1 }
}

function behindActor(pose) {
  return Math.sin(pose.a) < (hero === HERO.mautone ? -0.7 : 0.7)
}

// Gas para las bolitas de plástico. El fogonazo y la vaina quedan para la munición real.
function rifleBlast({ x, y }, a, u) {
  const scale = playerHeight() / 43,
    live = p.special > 0
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  if (live && u < 0.9) {
    const side = Math.cos(a) < -0.1 ? 1 : -1
    g.save()
    g.translate(-9 * Math.cos(a) + side * 15 * u, -7 * Math.sin(a) - 16 * u + 34 * u * u)
    g.rotate(u * 11)
    rect(-1.6, -0.8, 3.2, 1.6, ink)
    rect(-1.2, -0.5, 2.4, 1, gold)
    g.restore()
  }
  g.rotate(a)
  if (live && u < 0.42) {
    const k = 1 - u / 0.42
    glow(3, 0, 13 * k, '#ff9a32b0')
    for (const [size, c] of [
      [1, '#ff7a24'],
      [0.68, '#ffd25a'],
      [0.36, cream],
    ]) {
      const d = size * (0.55 + 0.45 * k)
      poly(
        [
          [-1, 0],
          [2 * d, -2.6 * d],
          [5 * d, -6 * d],
          [6 * d, -2 * d],
          [14 * d, 0],
          [6 * d, 2 * d],
          [5 * d, 6 * d],
          [2 * d, 2.6 * d],
        ],
        c,
      )
    }
  } else if (!live && u < 0.7) {
    const k = u / 0.7
    g.globalAlpha = 0.75 * (1 - k)
    for (const [far, up, size] of [
      [7, 0, 2.2],
      [4.5, -2.2, 1.6],
      [4.5, 2.2, 1.6],
    ])
      dot(1 + far * k, up * k, size * (0.6 + 0.6 * k), far > 5 ? white : '#c9e6f2')
  }
  g.restore()
}

// Animación de suelta. Cada mano parte del costado y vuelve al cuerpo.
function drawThrow(pose, foot, h) {
  const { a, life, duration } = pose,
    k = life / duration,
    point = releasePoint(hero, a),
    facing = Math.cos(a) < -0.1 ? -1 : 1,
    scale = h / 43
  if (hero === HERO.mautone) return rifleBlast(rifleMuzzle(a), a, 1 - k)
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
    sleeve = hero === HERO.sheppard ? '#524159' : hero === HERO.odella ? '#cbc4ca' : null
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
  if (hero === HERO.sheppard) line(x, y, x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3, '#ffc798', 1.3 * scale)
  g.restore()
}
