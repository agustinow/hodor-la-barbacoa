// Los doce pentágonos se proyectan sobre una esfera. La luz queda fija
// mientras los paneles pasan por delante y desaparecen en el borde.
const panels = [
  [0, 0, 1],
  [0, 0, -1],
]
for (let j = 0; j < 10; j++) {
  const a = (j * pi) / 5 + 0.24
  panels.push([
    (Math.cos(a) * 2) / Math.sqrt(5),
    (Math.sin(a) * 2) / Math.sqrt(5),
    (j % 2 ? 1 : -1) / Math.sqrt(5),
  ])
}
const ballFrames = []
function ballPixels(frame) {
  const pixels = [],
    a = (frame * T) / 48,
    c = Math.cos(a),
    s = Math.sin(a)
  for (let y = -12; y < 12; y++)
    for (let x = -12; x < 12; x++) {
      const u = (x + 0.5) / 11.25,
        v = (y + 0.5) / 11.25,
        r = u * u + v * v
      if (r > 1.12) continue
      const z = Math.sqrt(Math.max(0, 1 - r))
      const scores = panels
        .map(([i, j, k]) => (u * c + z * s) * i + v * j + (z * c - u * s) * k)
        .sort((a, b) => b - a)
      const shade = clamp(Math.floor(4 * (0.23 + 0.6 * z - 0.38 * v - 0.22 * u)), 0, 3)
      const leather = ['#89859d', '#b5b3c4', '#e3dde1', '#fff9eb']
      const patch = ['#100e22', '#211c34', '#34304a', '#48465e']
      const seam = scores[0] - scores[1] < 0.045 && scores[1] - scores[2] < 0.24
      const color =
        r > 0.95
          ? '#100c1c'
          : scores[0] > 0.946
            ? patch[shade]
            : seam
              ? leather[Math.max(0, shade - 2)]
              : leather[shade]
      pixels.push([x, y, color])
    }
  return pixels
}

function football(x, y, r, spin) {
  const frame = ((Math.round((spin * 48) / T) % 48) + 48) % 48
  let tile = ballFrames[frame]
  if (!tile) {
    tile = ballFrames[frame] = document.createElement('canvas')
    tile.width = tile.height = 24
    const ctx = tile.getContext('2d')
    for (const [i, j, c] of ballPixels(frame)) {
      ctx.fillStyle = c
      ctx.fillRect(i + 12, j + 12, 1, 1)
    }
  }
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(tile, x - r, y - r, r * 2, r * 2)
  g.restore()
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
