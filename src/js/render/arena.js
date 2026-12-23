// Los carteles crecen al habilitarse las salidas.
function exits() {
  if (state !== 'play' || !exitsOpen()) return
  const size = outBack(anim.cleared / 0.42)
  if (inHub()) {
    let i = r.links.findIndex(k => k >= 0)
    plate(276, 108, 81, 22, '#081724e9', ice)
    head('Salir', 316, 119, 13, ice, 'center')
    hot(265, 99, 103, 50, () => enter(r.links[i], i))
    glow(316, 153, 49, '#00d2ff4a')
    return
  }
  r.links.forEach((j, i) => {
    if (j < 0) return
    const q = run.rooms[j],
      c = exitColor(q),
      x = [604, 320, 36, 320][i],
      y = [245, 321, 245, 49][i]
    g.save()
    g.translate(x, y)
    g.scale(size, size)
    if (newFaces(j)) {
      const beat = 1.18 + 0.1 * Math.sin(t * 5)
      glow(0, 0, 46, ice + '88')
      g.scale(beat, beat)
    }
    plate(-27, -6.5, 54, 13, '#0d0b1af5', c, 3)
    head(kinds[q.kind], 0, 0, 9, c, 'center', 48)
    g.restore()
    // El toque cubre la puerta entera y su cartel.
    hot(
      ...[
        [568, 165, 72, 90],
        [284, 309, 72, 40],
        [0, 165, 72, 90],
        [284, 42, 72, 46],
      ][i],
      () => enter(j, i),
    )
  })
}

function visit() {
  if (!exitsOpen()) return
  if (r.kind === 'boss') {
    glow(320, 184, 55, '#35f9d898')
    for (let i = 0; i < 25; i++) {
      let a = t * 2 + (i * T) / 25
      dot(320 + 29 * Math.cos(a), 184 + 13 * Math.sin(a), 1.5, ice)
    }
    plate(264, 134, 112, 23, night, ice)
    head(run.z === 4 ? 'Ver final' : 'Siguiente piso', 320, 146, 12, ice, 'center')
    hot(255, 132, 130, 68, nextFloor)
    if (memoOpen) {
      plate(102, 76, 436, 210, '#100e21fa', '#84624a')
      chat(run.z, 122, 98, 395)
      btn('Cerrar', 263, 247, 114, 27, () => (memoOpen = false))
    } else btn('Leer el chat', 245, 241, 150, 28, () => (memoOpen = true))
    return
  }
  if (canDuel()) drawDuelButton()
  if (!isCalm()) return
  if (hasDiceTable()) drawDiceButton()
  if (r.paid) return
  let name = speaker(),
    msg = dialogue()[0]
  let y = inHub() ? 48 : 82
  plate(103, y, 434, 44, '#110e20f4', '#866446')
  head(name, 115, y + 11, 11, gold)
  label(msg, 115, y + 28, 11.6, cream, 'left', 294)
  btn(
    r.kind === 'shop' ? 'Comprar' : r.kind === 'friend' ? 'Hablar' : !run.z ? 'Responder' : 'Recibir',
    420,
    y + 8,
    106,
    28,
    () => act(true),
    true,
  )
}

function coloBubble(x, y) {
  if (!coloIdle.left) return
  const words = coloFacts[coloIdle.last][0].split(' '),
    lines = ['']
  for (const w of words) {
    let j = lines.length - 1
    if (lines[j].length + w.length > 33) lines.push(w)
    else lines[j] += (lines[j] ? ' ' : '') + w
  }
  const h = 23 + lines.length * 13,
    w = 209,
    l = clamp(x - w / 2, 6, 634 - w)
  const below = y - h < 43,
    top = below ? y + 90 : y - h
  const tip = clamp(x, l + 12, l + w - 12),
    base = below ? top : top + h
  plate(l, top, w, h, '#130e20f7', '#e29f57', 6)
  poly(
    [
      [tip - 6, base],
      [tip + 6, base],
      [tip, base + (below ? -6 : 6)],
    ],
    gold,
  )
  tag('Colo   /   Dark Souls', l + 11, top + 10, gold)
  lines.forEach((s, i) => label(s, l + 11, top + 24 + i * 13, 11, cream, 'left', w - 22))
}

function arena() {
  g.save()
  if (shake && db.shake !== false)
    g.translate(Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake))
  if (anim.slide > 0 && roomShot) drawSlide()
  else drawWorld()
  g.restore()
  if (p.shutter > 0) {
    g.save()
    g.globalAlpha = 0.62 * (p.shutter / 0.28) ** 2
    rect(0, 0, 640, 360, '#d9fbff')
    g.restore()
  }
  if (anim.hurt > 0) hurtVignette()
  if (r.pending && !r.clear) waveBanner()
  visit()
  hud()
  if (hero === HERO.colo && !p.rollResult && r.clear && !memoOpen)
    coloBubble(p.x, footY() - playerHeight() - 7)
}

// Los gatos no chocan con las paredes, así que caminan por arriba.
function petDepth(q) {
  const under = walls
    .map(wallBox)
    .filter(w => q.x > w.x - 8 && q.x < w.x + w.w + 8 && q.y > w.top && q.y < w.foot)
  return Math.max(q.y, ...under.map(w => w.foot + 0.1))
}

function drawPet(q) {
  const home = inHub()
  catPose(q, home ? 38 : 22, q.love > 0)
  if (q.love > 0) loveHearts(q.x, q.y - (home ? 37 : 22))
}

// Los avisos de daño van en el piso, debajo de todo lo demás.
function drawWorld() {
  const home = inHub(),
    height = playerHeight(),
    foot = footY(),
    hostY = home ? 233 : 211
  if (home) {
    nocturna()
    exits()
  } else {
    field(run.z)
    drawDoors()
  }
  hazardFX()
  chatFX()
  fieldThreats()
  drawGroundItems()
  if (p.lamp) drawLamp()
  drawMobGround()
  drawPuffs()
  // Paredes, rivales, gatos y personajes van de atrás hacia adelante según dónde apoyan.
  const scene = [
    [hostY, () => drawHost(hostY, height)],
    ...(hasDiceTable() ? [[diceTable.y, drawDiceTable]] : []),
    ...walls.map(w => [
      wallBox(w).foot,
      () => (w.fountain ? drawFountain() : w.desk ? drawDesk() : drawWall(w)),
    ]),
    ...ghosts.map(q => [q.y + q.size * 0.4, () => drawGhost(q)]),
    ...(r.mobs || []).map(e => [e.y + 13, () => drawEnemy(e)]),
    ...pets.map(q => [petDepth(q), () => drawPet(q)]),
    [
      foot,
      () => {
        drawPlayerBack(foot, height)
        drawPlayer(foot, height)
      },
    ],
  ]
  scene.sort((a, b) => a[0] - b[0])
  for (const [, draw] of scene) drawSafely(draw)
  // Los carteles van por encima de los bloques.
  if (!home) exits()
  drawCoins()
  drawPlayerFront(foot, height)
  if (hero === HERO.fede) drawCamera(foot, height)
  shots.forEach(friendlyShot)
  for (const q of fx)
    if (q.u !== undefined) {
      line(q.x, q.y, q.u, q.v, ice, 3)
      line(q.x, q.y, q.u, q.v, cream, 1)
    } else rect(q.x, q.y, 2, 2, q.c)
  drawPops()
  bad.forEach(enemyShot)
}

function drawPlayer(foot, height) {
  const draw = ghost => actor(heroSprite(hero), p.x, foot, height, p.face, p, true, ghost)
  g.save()
  // Parpadea mientras dura la inmunidad después de un golpe.
  if (anim.blink > 0 && Math.sin(t * 34) < 0) g.globalAlpha = 0.45
  draw()
  if (anim.hurt > 0.12) {
    g.globalAlpha = Math.min(1, (anim.hurt - 0.12) * 5)
    draw(white)
  }
  g.restore()
}

function hurtVignette() {
  const a = Math.round(120 * (anim.hurt / 0.35))
    .toString(16)
    .padStart(2, '0')
  gradient(0, 0, 90, 360, '#ff2146' + a, '#ff214600')
  gradient(550, 0, 90, 360, '#ff214600', '#ff2146' + a)
}

function drawHost(y, height) {
  const host = hostSprites[speaker()],
    home = inHub(),
    x = home ? 126 : 320
  if (home && hero === HERO.odella && !r.paid) icon(ITEM.burgerVilas, x, y - 25, 50)
  if (speaker() === 'Autoservicio') {
    plate(294, 186, 52, 27, night, gold)
    head('CAJA', 320, 199, 13, gold, 'center')
    return
  }
  if (host == null) return
  const right = p.x > x
  actor(host, x, y, height, right ? 1 : -1)
  if (r.kind !== 'friend' || r.paid) return
  const next = [0, 1, 2].find(id => !p.cats.includes(id))
  if (next !== undefined) kitty(351, y, next, 24, -1)
}

function drawGroundItems() {
  if (r.egg) {
    glow(r.egg.x, r.egg.y, 18, ice + '88')
    dot(r.egg.x, r.egg.y, 7, cream)
    dot(r.egg.x, r.egg.y, 4, gold)
  }
  for (const [o, radius, c] of [
    [p.zone, 48, gold],
    [p.puddle, 62, '#e98653'],
    [p.sword, 62, sun],
  ])
    if (o) {
      dot(o.x, o.y, radius, c + '38')
      ringAt(o.x, o.y, radius, c, 1.5)
    }
  if (p.sword) icon(ITEM.espadaEspiral, p.sword.x, p.sword.y - 10, 33)
  if (p.smoke)
    for (let i = 0; i < 6; i++) dot(p.smoke.x + 9 * Math.cos(i + t), p.smoke.y - 4 * i, 12, '#c4acce66')
}

function drawMobGround() {
  for (const e of r.mobs || []) {
    if (e.tell > 0) chargeFX(e)
    if (e.lag) lagFX(e)
  }
}

function drawPlayerBack(foot, height) {
  if (state === 'dead') return
  const pose = heldPose()
  if (pose && behindActor(pose)) drawThrow(pose, foot, height)
  if (p.inv > 0 && !r.clear) ringAt(p.x, p.y, 13, ice, 1.3)
  if (p.special > 0) {
    glow(p.x, p.y, 30, hero === HERO.hodor ? '#ffba2f96' : '#75eeff88')
    ringAt(p.x, p.y, 18, gold, 2, p.special / 5)
  }
  if (hero !== HERO.facu && p.dash > 0)
    for (let j = 1; j <= 3; j++) {
      g.save()
      g.globalAlpha = 0.6 - j * 0.15
      actor(heroSprite(hero), p.x - p.dx * j * 10, foot - p.dy * j * 10, height, p.face, p, true, ice)
      g.restore()
    }
  if (p.pulse > 0) {
    g.save()
    g.globalAlpha = Math.min(1, p.pulse * 6)
    ringAt(p.x, p.y, 12 + (0.32 - p.pulse) * 135, gold, 1.6)
    head('¡Contra!', p.x, p.y - 36 + p.pulse * 12, 11, gold, 'center')
    g.restore()
  }
  if (p.riposte > 0) ringAt(p.x, p.y, 15, gold, 1.6, p.riposte / (has(ITEM.unaMas) ? 1.7 : 0.85))
}

function muzzle(a, k, x = p.x + Math.cos(a) * 14, y = p.y + Math.sin(a) * 14) {
  glow(x, y, 16 * k, ice + 'b0')
  g.save()
  g.translate(x, y)
  g.rotate(a)
  for (const [size, c] of [
    [1, ice],
    [0.55, white],
  ]) {
    const d = size * k
    poly(
      [
        [-5 * d, 0],
        [0, -3 * d],
        [2 * d, -8 * d],
        [5 * d, -3 * d],
        [17 * d, 0],
        [5 * d, 3 * d],
        [2 * d, 8 * d],
        [0, 3 * d],
      ],
      c,
    )
  }
  g.restore()
}

function drawPlayerFront(foot, height) {
  if (state === 'dead') return
  if (p.sight != null && !p.round) {
    const a = p.sight + (hero === HERO.facu ? 0 : p.drift || 0),
      // Desplazar la mira con la mano en el eje perpendicular al disparo.
      aimed = [HERO.mautone, HERO.sheppard, HERO.belen, HERO.colo, HERO.odella].includes(hero),
      tip = aimed ? releasePoint(hero, a) : p,
      side = (tip.y - p.y) * Math.cos(a) - (tip.x - p.x) * Math.sin(a),
      x = p.x + Math.cos(a) * 45 - Math.sin(a) * side,
      y = p.y + Math.sin(a) * 45 + Math.cos(a) * side
    ringAt(x, y, 6, '#150e21', 3)
    ringAt(x, y, 6, p.focused === 2 ? gold : ice, 1.4)
    dot(x, y, 1.5, cream)
  }
  const pose = heldPose()
  if (pose && !behindActor(pose)) drawThrow(pose, foot, height)
  if (p.rollResult) drawRoll(foot, height)
  if (p.cast > 0) drawSixSeven(foot, height)
  else if (p.hand) drawFinger(foot, height, p.hand)
  if (hero === HERO.fede && p.snapshot && Math.sin(p.snapshot.a) < -0.7)
    glow(p.x, foot - height, (14 * p.snapshot.life) / exposureTime, '#c2fbffdd')
  if (p.yarn > 0) {
    ringAt(p.x, p.y, 31, '#7beddd55', 1)
    ringAt(p.x, p.y, 33, ice, 1, p.yarn / 6)
    for (let j = 0; j < 3; j++) {
      const { x, y } = yarnBall(j)
      glow(x, y, 14, '#55ffe488')
      dot(x, y, 8, ink)
      dot(x, y, 7, '#188886')
      for (let v = -3; v <= 3; v += 3) line(x - 4, y + v + 2, x + 4, y + v - 2, ice, 1)
      line(x - 3, y - 5, x + 2, y + 5, cream, 1)
    }
  }
  if (hero === HERO.facu && p.kickAim != null) {
    const color = p.charge >= 1 ? gold : ice,
      step = 6 + 6 * p.charge
    stat(p.x - 17, p.y - height - 7, 34, p.charge, color)
    for (let i = 1; i <= 5; i++)
      dot(p.x + Math.cos(p.kickAim) * i * step, p.y + Math.sin(p.kickAim) * i * step, 1.3, color)
  }
  if (hero === HERO.andy) drawJoysticks(foot, height)
  if (hero === HERO.enzo) drawChordCharge(foot, height)
  drawShield(foot, height)
  if (!r.clear) dot(p.x, p.y, 2, cream)
  for (let i = 0; i < has(ITEM.escudoHyliano); i++) {
    const o = orbit(i)
    icon(ITEM.escudoHyliano, o.x, o.y, 32)
  }
}

function friendlyShot(b) {
  if (b.weapon) return drawWeaponShot(b)
  if (b.ball) return drawBall(b)
  if (b.donut) return drawDonut(b)
  if (b.wave) ringAt(b.x, b.y, 10, ice, 1.5)
  const { x, y, vx, vy, size, c } = b
  line(x, y, x - vx * 0.034, y - vy * 0.034, ink, 3)
  line(x, y, x - vx * 0.034, y - vy * 0.034, c, 1.6)
  dot(x, y, size + 1, ink)
  dot(x, y, size, c)
  dot(x - 0.5, y - 0.5, size * 0.54, white)
}

function drawBall(b) {
  if (b.loose) {
    shadow(b.x, b.y + 6, 7)
    ringAt(b.x, b.y, 10 + Math.sin(t * 6), gold, 1.6)
    return football(b.x, b.y, b.size, b.roll)
  }
  const h = b.high ? 25 : b.altitude
  if (b.recall) {
    // Estela de la llamada, que también hace daño.
    const speed = Math.hypot(b.vx, b.vy) || 1,
      [dx, dy] = [b.vx / speed, b.vy / speed],
      wake = g.createLinearGradient(b.x - dx * 42, b.y - h - dy * 42, b.x, b.y - h)
    wake.addColorStop(0, '#ffcb7700')
    wake.addColorStop(1, '#ffe9b0dd')
    poly(
      [
        [b.x - dx * 42, b.y - h - dy * 42],
        [b.x - dy * b.size, b.y - h + dx * b.size],
        [b.x + dy * b.size, b.y - h - dx * b.size],
      ],
      wake,
    )
  }
  shadow(b.x, b.y + b.size, b.size * (1 - h / 52))
  if (b.charge === 1 || b.back)
    glow(b.x, b.y - h, b.size * 2, b.recall ? '#ffd36bcc' : b.back ? '#55f5ea77' : '#ffca5788')
  football(b.x, b.y - h, b.size, b.roll)
}

function drawDonut(b) {
  ringAt(b.x, b.y, 4, '#301626', 6)
  ringAt(b.x, b.y, 4, '#e89c51', 4.6)
  ringAt(b.x, b.y - 0.7, 4, b.c, 3.5)
  for (let i = 0; i < 5; i++) {
    const a = t * 6 + (i * T) / 5
    dot(b.x + 4 * Math.cos(a), b.y - 0.7 + 4 * Math.sin(a), 0.8, i % 2 ? gold : white)
  }
}

function waveBanner() {
  const isBoss = isBossFight(),
    text = isBoss ? bossName() : 'Preparate · Oleada ' + (r.wave + 1)
  g.save()
  g.translate(320, 62)
  g.scale(outBack(anim.banner / 0.36), 1)
  frameHUD(-102, -13, 204, 27, isBoss ? red : gold)
  head(text, 0, 1, 15, isBoss ? red : cream, 'center', 188)
  g.restore()
}

function drawDiceTable() {
  const { x, y } = diceTable
  glow(x, y - 18, 48, '#ffc35748')
  if (hero !== HERO.colo) actor(heroSprite(HERO.colo), x - 29, y, actorHeight(), -1)
  plate(x - 14, y - 19, 46, 21, '#402238', gold, 4)
  icon(ITEM.dados, x + 9, y - 25 + Math.sin(t * 3) * 2, 32)
}

function drawDiceButton() {
  const { x, y } = diceTable
  const key = !touch && (r.paid || dist(p, diceTable) < 65) ? 'E  /  ' : ''
  btn(key + 'D20  ·  ' + dicePrice + ' monedas', x - 69, y + 6, 134, 26, openDice, true, gold)
}

// Mangas del buzo. Hombro y codo acompañan la mano, sin separar el torso del paso.
function hoodieArm(sx, sy, ex, ey, hx, hy) {
  g.save()
  g.lineCap = 'round'
  for (const [w, c, shift] of [
    [4.9, '#120f1c', 0],
    [4.1, '#26233a', 0],
    [3.3, '#32314b', -0.24],
    [1.8, '#41425e', -0.65],
  ]) {
    line(sx, sy + shift, ex, ey + shift, c, w)
    line(ex, ey + shift, hx, hy + shift, c, w)
  }
  line(sx, sy - 1.3, ex, ey - 1.5, '#686880', 0.4)
  line(ex, ey - 1.5, hx, hy - 1.5, '#626782', 0.45)
  const a = Math.atan2(hy - ey, hx - ex)
  g.translate(hx, hy)
  g.rotate(a)
  for (let j = 0; j < 3; j++)
    line(-j * 0.54, -1.7, 0.54 - j * 0.54, 1.7, j === 1 ? '#494767' : '#1a182a', 0.64)
  g.restore()
}

// Las manos usan la misma paleta y escala de píxel que la cara del sprite.
const fingerPixels = [
  '  ##           ',
  ' #aa#          ',
  ' #ba#          ',
  ' #ba########## ',
  ' #cbaaaaaaaaab#',
  ' #bbbbbccccccc#',
  ' #babc######## ',
  ' #cbbcb#       ',
  ' #ccacc#       ',
  '  #cbc#        ',
  '   ###         ',
]
const palmPixels = [
  '    ##     ## ',
  '   #ab#  ##ab#',
  '   #bab##abbc#',
  '  ##baaaaacc# ',
  ' #bbbabbccc#  ',
  ' #cbbbbcc##   ',
  '  #cbcc##     ',
  '   ####       ',
]
function handPixels(pixels) {
  const palette = { '#': '#231320', a: '#ffd29c', b: '#e59a6a', c: '#9a4d3d' }
  g.scale(0.44, 0.44)
  for (let y = 0; y < pixels.length; y++)
    for (let x = 0; x < pixels[y].length; x++) {
      const c = palette[pixels[y][x]]
      if (c) rect(x - 3, y - 5, 1.08, 1.08, c)
    }
}

function maskPocket(x, y) {
  dot(x, y, 1.94, '#29283e')
  line(x - 0.9, y + 1.65, x + 0.88, y - 1.5, '#161629', 0.65)
}

function drawSixSeven(foot, h) {
  const age = 1 - p.cast,
    beat = Math.sin(age * T * 2),
    lift = easePose(age / 0.12) * easePose(p.cast / 0.13)
  g.save()
  g.translate(p.x, foot)
  g.scale(h / 43, h / 43)
  for (const side of [-1, 1]) {
    maskPocket(4.35 * side, -24)
    const x = side * (5 + 7 * lift),
      y = -24 - lift * (7 + side * beat * 5)
    hoodieArm(side * 4.5, -30, side * (6.4 + 1.8 * lift), -23 - lift * side * beat * 2, x, y)
    g.save()
    g.translate(x, y)
    g.scale(side, 1)
    handPixels(palmPixels)
    g.restore()
    head(side === -1 ? '6' : '7', x, y - 9, 10, side * beat > 0 ? gold : cream, 'center')
  }
  g.restore()
  stat(p.x - 18, foot + 4, 36, age, gold)
}

function drawFinger(foot, h, hand) {
  const { a, side, life } = hand,
    dx = Math.cos(a),
    dy = Math.sin(a),
    extension = easePose(life / 0.09),
    recoil = Math.sin(pi * clamp((0.19 - life) / 0.105, 0, 1)),
    scale = h / 43,
    shoulder = Math.abs(dx) > 0.5 ? (side * dx > 0 ? -3 : 4) : -side * Math.sign(dy) * 5,
    x = (hand.x / scale - dx * (6 + 2 * recoil)) * extension + shoulder * (1 - extension),
    y = ((hand.y - 14) / scale - dy * 6 - recoil) * extension - 23 * (1 - extension)
  g.save()
  g.translate(p.x, foot)
  g.scale(scale, scale)
  if (dy > 0.7) maskPocket(Math.sign(shoulder) * 4.35, -24)
  if (Math.abs(dx) > 0.7) maskPocket(dx * 1.2, -24)
  hoodieArm(shoulder, -30, shoulder * 0.68 + x * 0.36, y * 0.45 - 12.5, x, y)
  g.translate(x, y)
  g.rotate(a - recoil * Math.sign(dx) * 0.18)
  if (dx < 0) g.scale(1, -1)
  handPixels(fingerPixels)
  g.restore()
  if (life > 0.12) muzzle(a, (life - 0.12) / 0.07, p.x + hand.x, p.y + hand.y)
}
