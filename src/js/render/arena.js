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

function drawPortal() {
  const { x, y } = portal,
    open = !!r.portal
  if (open) glow(x, y, 55, '#35f9d898')
  g.save()
  if (!open) g.globalAlpha = 0.45
  for (let i = 0; i < 25; i++) {
    const a = (open ? t * 2 : 0) + (i * T) / 25
    dot(x + 29 * Math.cos(a), y + 13 * Math.sin(a), 1.5, open ? ice : dim)
  }
  g.restore()
  const w = open ? 112 : 138
  plate(x - w / 2, 134, w, 23, night, open ? ice : edge)
  head(
    !open ? 'Alejate para abrirlo' : run.z === 4 ? 'Ver final' : 'Siguiente piso',
    x,
    146,
    12,
    open ? ice : dim,
    'center',
  )
  // Con mouse se entra caminando: un clic ahí suele ser un disparo.
  if (open && touch) hot(255, 132, 130, 68, nextFloor)
}

function visit() {
  if (!exitsOpen()) return
  if (r.kind === 'boss') return drawPortal()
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
  if (hero === HERO.colo && !p.rollResult && r.clear) coloBubble(p.x, footY() - playerHeight() - 7)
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
  drawCrits()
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
