// La cámara de Fede: encuadre al apuntar, brillo de la carga y el destello de cada foto.
function lensPoint(a, foot, height) {
  return { x: p.x + 11 * Math.cos(a), y: foot - height * 0.6 + 7 * Math.sin(a) }
}

function drawCamera(foot, height) {
  const shot = p.snapshot,
    a = shot?.a ?? p.sight ?? (p.face < 0 ? pi : 0),
    tip = lensPoint(a, foot, height)
  if (p.sight != null) frameCorners(photoFrame(p.sight, linked('Fede') && p.aimTime >= 1))
  if (p.lens > 0.04) chargeGlow(tip, height, foot)
  if (shot) photoFlash(shot, tip)
}

// Esquinas de visor en el alcance real, sin marcar el piso.
function frameCorners(frame) {
  for (const side of [-1, 1]) {
    const a = frame.a + side * frame.half * 0.92,
      far = frameReach(frame, a),
      x = frame.x + far * Math.cos(a),
      y = frame.y + far * Math.sin(a),
      along = Math.min(9, far * 0.2),
      inward = a - side * (pi / 2)
    g.save()
    g.globalAlpha = 0.62
    line(x, y, x - along * Math.cos(a), y - along * Math.sin(a), cream, 1.3)
    line(x, y, x + along * Math.cos(inward), y + along * Math.sin(inward), cream, 1.3)
    g.restore()
  }
}

function chargeGlow(tip, height, foot) {
  const full = p.lens >= 1,
    color = full ? gold : ice,
    beat = full ? 1 + 0.18 * Math.sin(t * 11) : 1
  g.save()
  g.globalCompositeOperation = 'lighter'
  glow(tip.x, tip.y, (5 + 15 * p.lens) * beat, color + 'aa')
  if (full) starFlare(tip.x, tip.y, 13 * beat, 0.8)
  g.restore()
  stat(p.x - 17, foot - height - 7, 34, p.lens, color)
}

function starFlare(x, y, size, alpha) {
  g.save()
  g.globalAlpha *= alpha
  for (const [dx, dy, thick] of [
    [1, 0, 0.13],
    [0, 0.62, 0.11],
    [0.32, 0.32, 0.07],
    [0.32, -0.32, 0.07],
  ]) {
    const wide = Math.hypot(dx, dy),
      u = (-dy / wide) * thick * size,
      v = (dx / wide) * thick * size
    poly(
      [
        [x - dx * size, y - dy * size],
        [x + u, y + v],
        [x + dx * size, y + dy * size],
        [x - u, y - v],
      ],
      white,
    )
  }
  g.restore()
}

// La luz sale de la lente y se apaga rápido. Solo la foto a tope ilumina toda la sala, porque
// un destello de pantalla completa varias veces por segundo puede hacer mal.
function photoFlash(shot, tip) {
  const k = shot.life / exposureTime,
    power = 0.55 + 0.45 * shot.charge,
    grown = 1 - k * k * 0.35
  g.save()
  g.globalCompositeOperation = 'lighter'
  const light = g.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, shot.range * grown * 0.94)
  light.addColorStop(0, '#ffffff')
  light.addColorStop(0.18, '#fff6dccc')
  light.addColorStop(0.55, '#bfe4ff66')
  light.addColorStop(1, '#8fd0ff00')
  // Haces cada vez más angostos, para que los costados se difuminen.
  for (const share of [1, 0.88, 0.74, 0.58]) {
    const beam = [[tip.x, tip.y]]
    for (let i = 0; i <= 24; i++) {
      const a = shot.a + (i / 12 - 1) * shot.half * share,
        far = frameReach(shot, a) * grown
      beam.push([shot.x + Math.cos(a) * far, shot.y + Math.sin(a) * far])
    }
    g.globalAlpha = k * power * 0.36
    poly(beam, light)
  }
  g.globalAlpha = k * power
  // Rayos finos, para que se lea como luz y no como una mancha.
  for (let i = 0; i < 7; i++) {
    const a = shot.a + ((i - 3) / 3.4) * shot.half + 0.03 * Math.sin(i * 5 + shot.x),
      far = frameReach(shot, a) * grown * (0.62 + 0.3 * ((i * 7) % 4) * 0.33)
    const ray = g.createLinearGradient(tip.x, tip.y, tip.x + far * Math.cos(a), tip.y + far * Math.sin(a))
    ray.addColorStop(0, '#ffffffcc')
    ray.addColorStop(1, '#ffffff00')
    line(tip.x, tip.y, tip.x + far * Math.cos(a), tip.y + far * Math.sin(a), ray, 1.4 + shot.charge)
  }
  glow(tip.x, tip.y, (26 + 40 * shot.charge) * (0.6 + 0.4 * k), '#ffffff')
  starFlare(tip.x, tip.y, (30 + 52 * shot.charge) * (0.5 + 0.5 * k), 1)
  // Reflejos de lente sobre el eje.
  for (const [along, size, color] of [
    [34, 3.4, '#7fe9ff66'],
    [58, 6, '#ffd08a44'],
    [92, 4, '#c79bff55'],
  ])
    if (along < frameReach(shot, shot.a))
      dot(tip.x + along * Math.cos(shot.a), tip.y + along * Math.sin(shot.a), size * power, color)
  g.restore()
  if (shot.charge < 1) return
  g.save()
  g.globalAlpha = 0.3 * k * k
  rect(0, 0, 640, 360, '#fffaf0')
  g.restore()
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
