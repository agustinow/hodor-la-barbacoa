// Los joysticks de Andy, como las espadas del caos de Kratos: los revolea del cable, con estela de fuego.
const joystickFrames = [
  [2, 2, 252, 206],
  [258, 2, 252, 206],
]
function andyHand(side, foot, height) {
  return { x: p.x + side * height * 0.13, y: foot - height * 0.43 }
}

// El cable entra por arriba del dibujo. Las puntas miran hacia afuera.
function joystick(side, x, y, angle, size) {
  const [u, v, w, h] = joystickFrames[side > 0 ? 1 : 0],
    k = size / w
  g.save()
  g.translate(x, y)
  g.rotate(angle - pi / 2)
  drawPart(joystickArt, u, v, w, h, (-w * k) / 2, -h * k * 0.1, w * k, h * k)
  g.restore()
}

// Un color por mando: azul el negro y rojo el bordó.
const cableColors = { '-1': ['#1f6fe0', '#a5dcff'], 1: ['#d92b46', '#ffb9a6'] }
function cable(side, from, bend, to) {
  const [body, shine] = cableColors[side]
  for (const [width, color, dash] of [
    [3.6, ink],
    [2.3, body],
    [1, shine, [1.6, 2.2]],
  ]) {
    g.save()
    if (dash) g.setLineDash?.(dash)
    g.beginPath()
    g.moveTo(from.x, from.y)
    g.quadraticCurveTo(bend.x, bend.y, to.x, to.y)
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
    g.restore()
  }
}

// Vueltas de cable en el antebrazo.
function wristWrap(side, hand) {
  for (let i = 0; i < 3; i++)
    line(
      hand.x - 2.2,
      hand.y - 5 + i * 1.8,
      hand.x + 2.2,
      hand.y - 4.2 + i * 1.8,
      i % 2 ? cableColors[side][0] : ink,
      1.1,
    )
  dot(hand.x, hand.y, 2, ink)
  dot(hand.x, hand.y, 1.4, '#f0b184')
}

// Mientras no ataca, cuelgan de las manos y se balancean con la marcha.
function hangingJoystick(side, foot, height) {
  const hand = andyHand(side, foot, height),
    sway = clamp(-(p.vx || 0) / 260, -0.6, 0.6) + 0.13 * Math.sin(t * 2.7 + side) + side * -0.12,
    long = 7.5,
    end = { x: hand.x + long * Math.sin(sway), y: hand.y + long * Math.cos(sway) }
  cable(side, hand, { x: hand.x + side, y: hand.y + long * 0.6 }, end)
  joystick(side, end.x, end.y, pi / 2 - sway * 0.8, 9.5)
  wristWrap(side, hand)
}

function drawJoysticks(foot, height) {
  if (state === 'dead' || inHub()) return
  const swing = shots.find(b => b.swing && b.weapon === 'andy'),
    busy = swing ? swingPose(swing, swing.age).blades.map(q => q.side) : []
  for (const side of [-1, 1]) if (!busy.includes(side)) hangingJoystick(side, foot, height)
}

// Con Turbo, el fuego se vuelve azul.
const chainFire = () =>
  p.special > 0 ? ['#3f7bff', '#8fd8ff', '#ffffff'] : ['#ff5a1c', '#ffae3a', '#fff3c4']

function drawChainSwing(b) {
  if (b.swing.lane) return drawChainThrust(b)
  const { a, range, duration } = b.swing,
    pose = swingPose(b, b.age),
    before = swingPose(b, Math.max(0, b.age - duration * 0.3)),
    foot = footY(),
    height = playerHeight(),
    [outer, middle, core] = chainFire()
  pose.blades.forEach(({ side, angle: now }, i) => {
    const past = before.blades[i].angle,
      reach = at => frameReach({ x: b.x, y: b.y, range: pose.radius }, a + at),
      at = (angle, share) => {
        const d = reach(angle) * share
        return [b.x + d * Math.cos(a + angle), b.y + d * Math.sin(a + angle)]
      }
    if (Math.abs(now - past) > 0.04 && pose.radius > range * 0.4) {
      // Tres medialunas, de la más ancha y roja a la más fina y clara. La cola se afina.
      const steps = 26
      g.save()
      g.globalCompositeOperation = 'lighter'
      for (const [depth, rim, color, alpha] of [
        [0.4, 0.07, outer, 0.55],
        [0.24, 0.035, middle, 0.6],
        [0.09, 0.012, core, 0.9],
      ])
        for (let j = 0; j < steps; j++) {
          const ends = [j, j + 1].map(q => {
            const k = q / steps,
              turn = past + (now - past) * k,
              lick = 1 + 0.1 * Math.sin(turn * 27 + t * 30)
            return [at(turn, 1 - depth * k * lick), at(turn, 1 + rim * k * lick)]
          })
          g.globalAlpha = alpha * ((j + 1) / steps) ** 1.6
          poly([ends[0][0], ends[0][1], ends[1][1], ends[1][0]], color)
        }
      // Brasas que quedan en el camino.
      for (let j = 0; j < 9; j++) {
        const k = ((j * 0.37 + b.age * 5) % 1) * 0.9,
          [x, y] = at(now - (now - past) * k * 1.25, 0.8 + 0.3 * ((j * 0.61) % 1))
        g.globalAlpha = 1 - k
        dot(x, y - 5 * k, 1.5 - k, j % 2 ? middle : core)
      }
      g.restore()
    }
    const hand = andyHand(side, foot, height),
      [x, y] = at(now, 0.93),
      // El centro del cable llega tarde: eso marca el latigazo.
      lag = clamp((past - now) * 0.55, -0.5, 0.5),
      belly = reach(now) * 0.52,
      bend = { x: b.x + belly * Math.cos(a + now + lag), y: b.y + belly * Math.sin(a + now + lag) - 3 }
    glow(x, y, 15, middle + '88')
    cable(side, hand, bend, { x, y })
    wristWrap(side, hand)
    joystick(side, x, y, a + now - lag * 0.9, 20)
  })
}

// Remate: los dos salen derecho, en paralelo, y estallan al llegar.
function drawChainThrust(b) {
  const { a, range, lane } = b.swing,
    { u, radius } = swingPose(b, b.age),
    foot = footY(),
    height = playerHeight(),
    [outer, middle, core] = chainFire(),
    dx = Math.cos(a),
    dy = Math.sin(a),
    gap = lane * 0.56,
    heat = clamp((1 - u) / 0.45, 0, 1),
    tips = [1, -1].map(side => {
      const x = b.x - side * gap * dy,
        y = b.y + side * gap * dx,
        far = frameReach({ x, y, range: radius }, a)
      return { side, x, y, far, end: { x: x + far * dx, y: y + far * dy } }
    })
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const { x, y, far, side } of tips)
    for (const [wide, color, alpha] of [
      [lane * 0.62, outer, 0.5],
      [lane * 0.36, middle, 0.7],
      [lane * 0.14, core, 0.95],
    ]) {
      const flame = g.createLinearGradient(x, y, x + far * dx, y + far * dy)
      flame.addColorStop(0, color + '00')
      flame.addColorStop(0.35, color + '66')
      flame.addColorStop(1, color)
      const edge = (share, k) => {
        const lick = 1 + 0.22 * Math.sin(share * 17 + t * 46 + side)
        return [
          x + far * share * dx - k * wide * share * lick * dy,
          y + far * share * dy + k * wide * share * lick * dx,
        ]
      }
      const shares = [0.08, 0.25, 0.42, 0.6, 0.78, 0.94]
      g.globalAlpha = alpha * heat
      poly([...shares.map(q => edge(q, 1)), ...[...shares].reverse().map(q => edge(q, -1))], flame)
    }
  const hit = clamp((u - 0.28) / 0.3, 0, 1)
  if (hit > 0 && hit < 1) {
    const x = b.x + tips[0].far * dx,
      y = b.y + tips[0].far * dy
    g.globalAlpha = 1 - hit
    glow(x, y, 34, middle + 'cc')
    ringAt(x, y, 8 + 22 * hit, core, 2.4 * (1 - hit) + 0.4)
    for (let i = 0; i < 9; i++) {
      const q = a + (i - 4) * 0.34,
        out = 9 + 30 * hit
      line(
        x + out * 0.5 * Math.cos(q),
        y + out * 0.5 * Math.sin(q),
        x + out * Math.cos(q),
        y + out * Math.sin(q),
        i % 2 ? middle : core,
        1.6,
      )
    }
  }
  g.restore()
  for (const { side, x, y, far, end } of tips) {
    const hand = andyHand(side, foot, height),
      slack = (1 - radius / range) * 14,
      bend = { x: x + far * 0.5 * dx, y: y + far * 0.5 * dy + slack }
    cable(side, hand, bend, end)
    wristWrap(side, hand)
    joystick(side, end.x, end.y, a, 21)
  }
}
