// Mautone fuma cuando se queda quieto.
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
