const viewRow = [2, 1, 0, 1, 2, 3, 4, 3]
function drawFigure(a, u, v, w, l, anchor, h, head) {
  const target = 0.207
  const scale = h / l
  if (!head || Math.abs(head - target) < 0.008) {
    drawPart(a, u, v, w, l, -anchor * scale, -h, w * scale, h)
    return
  }
  // Anclar los pies y ajustar la escala de forma uniforme hasta el cuello.
  // La transición termina en los hombros.
  const neck = head * l,
    shoulder = neck + l * 0.08
  const ratio = target / head,
    body = (1 - target) / (1 - head)
  function band(start, end, width) {
    const y = start === 0 ? 0 : h * target + (start - neck) * scale * body
    const bottom = end === l ? h : h * target + (end - neck) * scale * body
    drawPart(a, u, v + start, w, end - start, -anchor * scale * width, y - h, w * scale * width, bottom - y)
  }
  band(0, neck, ratio)
  for (let n = 0; n < 4; n++)
    band(neck + l * 0.02 * n, neck + l * 0.02 * (n + 1), ratio + ((1 - ratio) * (n + 0.5)) / 4)
  band(shoulder, l, 1)
}

function layer(a, bounds, h, x, y, face, id) {
  let [u, v, w, l] = bounds
  g.save()
  g.translate(x, y)
  g.scale(face, 1)
  drawFigure(a, u, v, w, l, w / 2, h, idleHead[id])
  g.restore()
}

// Cuadro más parado de cada vista, para apuntar sin caminar.
const standFrame = [0, 0, 1, 1, 0]
const tallest = stepBounds.map(rows => rows.map(row => Math.max(...row.map(q => q[3]))))

function stepSprite(id, row, j) {
  const bounds = stepBounds[id][row][j]
  return {
    art: walkArt[id],
    bounds,
    head: walkingHead[id],
    // De frente y de espalda, la segunda mitad del ciclo es la primera reflejada. La guitarra no se da vuelta.
    mirror: id < HERO.enzo && (row === 0 || row === 4) && j >= 3,
    // Conserva parte de la altura real del cuadro. Si no, la figura crece y se achica al caminar.
    height: 0.4 + (0.6 * bounds[3]) / tallest[id][row],
  }
}

const tallestRifle = rifleBounds.map(row => Math.max(...row.map(q => q[3])))
const rifleSprite = (row, j) => ({
  art: rifleArt,
  bounds: rifleBounds[row][j],
  height: 0.4 + (0.6 * rifleBounds[row][j][3]) / tallestRifle[row],
})

const stepIndex = cycle => Math.floor(cycle * 6) % 6

function kickSprite(swing) {
  const j = swing > 0.67 ? 2 : swing > 0.08 ? 1 : 0
  const [u, v, w, l] = soccerFrames[j]
  return { art: kickArt, bounds: [u, v, w, l, w / 2 - [0, 0.05, 0.09][j] * l] }
}

function puff({ s, lift, ember }, paint) {
  // Articular el brazo del sprite alrededor del hombro y del codo.
  const arm = [
    [-24, 27],
    [-12, 23],
    [-10, 22],
    [-6, 24],
    [-5, 28],
    [-9, 34],
    [-11, 39],
    [-12, 47],
    [-11.7, 59],
    [-16, 67],
    [-25, 67],
  ]
  g.save()
  g.beginPath()
  g.rect(-50, 0, 100, 100)
  contour(arm)
  g.clip('evenodd')
  paint()
  g.restore()
  const sx = -10,
    sy = 27,
    hx = -16 + 22 * lift + 5 * Math.sin(pi * lift),
    hy = 56 - 38 * lift
  const dx = hx - sx,
    dy = hy - sy,
    d = Math.hypot(dx, dy)
  const bend = Math.sqrt(Math.max(0, 14.85 ** 2 - d * d * 0.25)) / d
  const ex = sx + dx / 2 - dy * bend,
    ey = sy + dy / 2 + dx * bend
  const upper = Math.atan2(ey - sy, ex - sx) - Math.atan2(13, -6)
  const lower = Math.atan2(hy - ey, hx - ex) - Math.atan2(16, 0)
  function part(x, y, angle, ox, oy, path) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.translate(-ox, -oy)
    g.beginPath()
    contour(path)
    g.clip()
    paint()
    g.restore()
  }
  part(sx, sy, upper, sx, sy, [
    [-22, 36],
    [-13, 22],
    [-9, 20],
    [-5, 22],
    [-4, 29],
    [-10, 38],
    [-11, 42],
    [-21, 42],
  ])
  dot(ex, ey, 3.3, '#d88555')
  part(ex, ey, lower, -16, 40, [
    [-22, 38],
    [-11, 38],
    [-11.9, 61],
    [-16, 59.8],
    [-22, 58],
  ])
  const a = 2.17 * (1 - lift) - 0.07 * lift
  const tx = hx + 6.9 * Math.cos(a),
    ty = hy + 6.9 * Math.sin(a)
  line(hx, hy, tx, ty, ink, 1.95)
  line(hx, hy, tx, ty, '#ffebd5', 1.12)
  if (ember > 0) glow(tx, ty, 5 * ember, '#ff8e2caa')
  dot(tx, ty, 0.85 + ember * 0.45, ember > 0.5 ? '#ffcf6a' : '#dc5933')
  for (let j = 0; j < 13; j++) {
    const u = (s - 2.05 - j * 0.071) / 1.73
    if (u <= 0 || u >= 1) continue
    g.save()
    g.globalAlpha *= 0.32 * (1 - u)
    dot(
      8 + 19 * Math.sin(u * 1.55) + u * 4 * Math.sin(j * 0.76 + u * 4),
      16 - 23 * u * u + u * Math.cos(j) * 3,
      1 + u * 5,
      '#dfebfa',
    )
    g.restore()
  }
}

// Silueta de un solo color, para la estela del dash y el destello al recibir daño.
const tints = new Map()
function tinted({ art, bounds, ...rest }, color) {
  const [u, v, w, l, anchor = w / 2] = bounds,
    key = art.src + bounds + color
  if (!tints.has(key)) {
    // A media resolución alcanza y el navegador ya la tiene lista.
    const half = 1 / 2,
      size = { width: Math.ceil(w * half), height: Math.ceil(l * half) },
      canvas = Object.assign(document.createElement('canvas'), size, { scale: half }),
      c = canvas.getContext('2d'),
      k = art.scale ?? 1
    c.drawImage(art, u * k, v * k, w * k, l * k, 0, 0, w * half, l * half)
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = color
    c.fillRect(0, 0, size.width, size.height)
    tints.set(key, canvas)
  }
  return { ...rest, art: tints.get(key), bounds: [0, 0, w, l, anchor] }
}

const restingBody = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 }

// Todo se apoya en los pies: estirar, inclinar o girar no despega la figura del piso.
function drawSprite(
  { art, bounds, head, mirror, height = 1 },
  x,
  y,
  h,
  f,
  body = restingBody,
  gesture = null,
) {
  const [u, v, w, l, anchor = w / 2] = bounds
  g.save()
  g.translate(x + body.x, y + body.y)
  g.rotate(body.rot)
  g.scale(((mirror ? -f : f) * h * body.sx) / 100, (h * body.sy) / 100)
  g.translate(0, -100)
  const paint = () => {
    g.save()
    g.translate(0, 100)
    drawFigure(art, u, v, w, l, anchor, 100 * height, head)
    g.restore()
  }
  if (gesture?.camera) liftLens(gesture, paint)
  else if (gesture) puff(gesture, paint)
  else paint()
  g.restore()
}

// Respiración, inclinación al caminar y reacciones del personaje controlado.
function bodyPose(id, q, h, moving, controlled) {
  const b = { ...restingBody },
    unit = h / 43
  if (moving) b.rot = 0.055 * Math.cos(q.bearing) * (q.blend ?? 1)
  else {
    const breath = Math.sin(2.3 * t + id * 1.7)
    b.sy += 0.013 * breath
    b.sx -= 0.006 * breath
  }
  if (controlled && state === 'dead') {
    const k = clamp(anim.screen / 0.65, 0, 1) ** 2
    b.rot = -1.5 * k * p.face
    b.y = 3 * k * unit
  }
  if (!controlled || state !== 'play') return b
  if (p.dash > 0) {
    b.rot = 0.28 * p.dx
    b.sx += 0.1 * Math.abs(p.dx)
    b.sy += 0.1 * Math.abs(p.dy) - 0.06
  }
  if (anim.recoil > 0 && anim.aim != null && hero !== HERO.facu) {
    const k = anim.recoil / 0.12
    b.x -= 2.6 * k * unit * Math.cos(anim.aim)
    b.y -= 1.3 * k * unit * Math.sin(anim.aim)
    b.sy -= 0.035 * k
  }
  if (id === HERO.fahrmut || id === HERO.andy) {
    const swing = shots.find(b => b.swing)
    if (swing) {
      const { u } = swingPose(swing, swing.age)
      const release = Math.sin(pi * easePose((u - 0.08) / 0.92))
      const inhale = 1 - easePose(u / 0.23)
      b.rot += (0.11 * release - 0.05 * inhale) * Math.cos(swing.swing.a)
      b.sy += 0.042 * (inhale - release)
      b.sx += 0.04 * release
    }
  }
  if (anim.land > 0) {
    const k = Math.sin((pi * anim.land) / 0.17)
    b.sx += 0.11 * k
    b.sy -= 0.13 * k
  }
  if (anim.hurt > 0) {
    const k = anim.hurt / 0.35
    b.x += 3 * k * unit * Math.sin(t * 85)
    b.rot -= 0.16 * k * p.face
  }
  if (anim.power > 0) b.y -= 9 * unit * Math.sin((pi * anim.power) / 0.55)
  // Facu se echa hacia atrás mientras carga.
  if (p.kickAim != null) b.rot -= 0.14 * p.charge * p.face
  return b
}

// Vista y cuadro según hacia dónde mira. Apuntar manda sobre caminar.
// `ghost` es el color de la silueta cuando no se dibuja el personaje real.
function receivingFoot() {
  const facing = anim.stance > 0 ? anim.look : null,
    a = facing ?? p.bearing ?? ((p.face < 0 ? 3 : 1) * pi) / 4,
    amount = p.walk ? easePose(p.blend ?? 1) : facing != null ? 1 : 0,
    motion = facuMotion(0, p.cycle, amount, false)
  return ballPosition(motion, p.x, footY(), playerHeight(), p.face, amount, a, 0)
}

function ballPosition(motion, x, y, h, face, amount, a, fall) {
  const reach = motion.reach ?? 0.31,
    bx = x + h * (motion.x * 0.01 * face * (1 - amount) + amount * Math.cos(a) * reach),
    floor = y + h * amount * Math.sin(a) * reach * 0.53,
    altitude = (1 - motion.y * 0.01) * (1 - amount) + amount * (0.11 + (motion.hop || 0)) + fall
  return { x: bx, y: floor - h * altitude, floor, altitude }
}

function stridePose(id, x, y, h, f, q, ghost, controlled) {
  const playing = controlled && state === 'play',
    // El haz conserva el rumbo sin interrumpir las animaciones de descanso.
    aiming = playing && (anim.stance > 0 || !r.clear || q?.walk),
    facing = aiming ? (p.lamp?.a ?? (anim.stance > 0 ? (heldPose()?.a ?? anim.look) : null)) : null,
    moving = !!q?.walk,
    dir = facing != null ? compass(facing) : moving ? compass(q.bearing) : f < 0 ? 3 : 1,
    face = dir === 2 || dir === 6 ? 1 : dir >= 3 && dir <= 5 ? -1 : 1,
    row = viewRow[dir],
    idle = !moving && facing == null && !ghost && (state === 'heroes' || (playing && r.clear))
  // Al retroceder disparando, los pasos van al revés.
  const cycle = q?.cycle || 0,
    backwards = facing != null && moving && Math.cos(q.bearing - facing) < -0.3,
    amount = moving ? easePose(q.blend ?? 1) : facing != null ? 1 : 0
  const smoke = id === HERO.mautone && idle ? smokePose(q?.idleAge ?? 0) : null,
    motion = id === HERO.facu ? facuMotion(q?.idleAge || 0, cycle, amount, playing) : null,
    ball = motion && !ghost && !motion.away
  let sprite
  if (playing && p.cast > 0) sprite = stepSprite(id, 0, 0)
  else if (motion && playing && p.kick > 0) {
    // Hacia arriba y abajo usa el paso con la pierna levantada.
    const upright = { 0: 5, 4: 2 }[row]
    sprite = upright ? stepSprite(id, row, upright) : kickSprite(motion.swing)
  } else if (amount > 0) {
    const j = moving ? stepIndex(backwards ? 1 - cycle : cycle) : standFrame[row]
    sprite = id === HERO.mautone && playing && anim.stance > 0 ? rifleSprite(row, j) : stepSprite(id, row, j)
  } else if (motion) sprite = kickSprite(motion.swing)
  else if (id === HERO.enzo) sprite = { art: walkArt[id], bounds: enzoRest, head: walkingHead[id] }
  else sprite = { art: standingArt, bounds: restBounds[id] }

  function showBall() {
    const a = facing ?? q?.bearing ?? (dir * pi) / 4
    const drop = q?.drop
    const fall = drop ? Math.max(0, drop.height - 8 * drop.age ** 2) : 0
    const pos = ballPosition(motion, x, y, h, face, amount, a, fall)
    shadow(pos.x, pos.floor, h * (0.1 - 0.058 * pos.altitude))
    football(pos.x, pos.y, h * 0.108, face * (moving ? q.roll || 0 : motion.spin))
  }
  if (ghost) sprite = tinted(sprite, ghost)
  else shadow(x, y, h * 0.19)
  if (ball && dir > 4) showBall()
  const camera =
    playing && id === HERO.fede && !ghost && p.snapshot && row < 3
      ? { camera: true, row, phase: p.snapshot.life / exposureTime }
      : null
  drawSprite(sprite, x, y, h, face, bodyPose(id, q, h, moving, controlled), camera || smoke)
  if (ball && dir <= 4) showBall()
}

function actor(i, x, y, h, f = 1, q = null, controlled = false, ghost = null) {
  // Los dos anfitriones tienen arte propio, aunque se pase un estado de pose.
  if (i === guestGuille) {
    shadow(x, y, h * 0.2)
    return layer(party, [443.5, 443.5, 443.5, 443.5], h, x, y, f)
  }
  if (i === vendorFacu) {
    const pose = r?.paid ? 1 : Math.hypot(p.x - x, p.y - y) < 119 ? 2 : Math.floor(t / 2.5) % 2
    shadow(x, y, h * 0.19)
    return layer(banda, poses[0][pose], h, x, y, 1)
  }
  stridePose(heroBySprite[i], x, y, h, f, q, ghost, controlled)
}
const playerHeight = () => actorHeight() * (p.whey > 0 ? 1.3 : 1)
function actorHeight() {
  return inHub() ? 86 : isCalm() ? 56 : 43
}

// Usar el mismo nombre que el diálogo de la sala.
const hostSprites = {
  ...Object.fromEntries(heroes.map(({ name }, id) => [name, heroSprite(id)])),
  Guille: guestGuille,
  Facu: vendorFacu,
}
function kitty(x, y, id, h, f, pose = 0) {
  if (id === 1 || id === 2) {
    shadow(x, y, h * (pose ? 0.48 : 0.31))
    let size =
      h *
      [
        [1, 0.77, 0.9],
        [1, 0.87, 0.79],
      ][id - 1][pose]
    layer(banda, poses[id][pose], size, x, y, pose === 2 && id === 1 ? -f : f)
    return
  }
  shadow(x, y, h * 0.35)
  layer(crew, [id * 724 + 120, 50, 535, 590], h, x, y, f)
}

function catPose(q, h, love) {
  const f = q.facing || q.face || 1,
    pounce = q.view?.pounce > 0 ? Math.sin((pi * q.view.pounce) / 0.22) : 0,
    breath = Math.sin(t * 2.6 + q.id * 2)
  g.save()
  g.translate(q.x, q.y)
  if (pounce) g.translate(9 * pounce * Math.cos(q.view.a), 9 * pounce * Math.sin(q.view.a) - 5 * pounce)
  if (love) g.rotate(0.05 * Math.sin(t * 9))
  g.scale(1 + 0.14 * pounce, 1 - 0.08 * pounce + (q.walk ? 0 : 0.018 * breath))
  if (q.walk) {
    shadow(0, 0, h * 0.48)
    drawSprite(stepSprite(catWalk, q.id, stepIndex(q.cycle)), 0, 0, h * 0.8, f)
  } else kitty(0, 0, q.id, h, f, love ? 2 : 0)
  g.restore()
}

function loveHearts(x, y) {
  for (let j = 0; j < 3; j++) {
    const u = (t * 0.75 + j / 3) % 1
    g.save()
    g.globalAlpha = Math.sin(pi * u)
    g.translate(x + 7 * Math.sin(j * 2.4 + u * 4), y - 17 * u)
    g.scale(0.5 + 0.4 * u, 0.5 + 0.4 * u)
    heart(0, 0, red)
    g.restore()
  }
}

// El cuerpo de la cámara y las manos ya están en la ilustración de Fede.
// Subir el conjunto hacia el visor y soltarlo con el cierre del obturador.
function liftLens({ row, phase }, paint) {
  const x = [3, 10, 14][row],
    lift = 6 * easePose(phase / 0.65)
  paint()
  // El borde de la campera queda debajo del objetivo al levantarlo.
  if (row < 2) rect(x - 6, 42 - lift, 11, lift + 1, '#573428')
  else rect(x - 7, 42 - lift, 8, lift, '#926651')
  g.save()
  g.translate(0, -lift)
  g.beginPath()
  g.ellipse(x - 3, 35, row ? 12 : 13, 9.8, 0, 0, T)
  g.clip()
  paint()
  g.restore()
  g.save()
  g.translate(x, 35 - lift)
  g.globalAlpha = phase
  glow(0, 0, 24, '#c9ffffdd')
  rect(-5, -1, 10, 2, white)
  rect(-1, -5, 2, 10, white)
  g.restore()
}
