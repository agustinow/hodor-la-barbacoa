// Las notas de Enzo: el proyectil, el acorde que se arma sobre la cabeza y la marca de los rivales.
function noteSprite(scale, big, x, y, size) {
  drawFit(noteArt, scale * 128, big ? 128 : 0, 128, 128, x, y, size)
}

function drawNote(b) {
  const big = !!(b.chord?.seventh && b.lead),
    size = big ? 20 : 13,
    { color } = scales[b.scale],
    speed = Math.hypot(b.vx, b.vy) || 1,
    far = Math.min(1, b.age * 8)
  for (let i = 3; i > 0; i--) {
    const d = (4 + i * 5) * far
    g.globalAlpha = 0.5 - i * 0.12
    dot(
      (-b.vx / speed) * d,
      (-b.vy / speed) * d + 1.5 * Math.sin(b.age * 14 - i),
      (big ? 3 : 2.2) - i * 0.4,
      color,
    )
  }
  g.globalAlpha = 1
  if (b.chord) glow(0, 0, size * 0.8, color + '77')
  g.rotate(0.16 * Math.sin(b.age * 11))
  noteSprite(b.scale, big, 0, 0, size)
}

// Tres notas para la tríada y una cuarta para la séptima. Se encienden a medida que carga.
function drawChordCharge(foot, height) {
  if (p.scaleShown > 0) drawScaleName(foot, height)
  if (!p.holding || !(p.chord > 0.12)) return
  const { color } = scales[p.scale],
    y = foot - height - 9,
    full = p.chord >= seventhTime
  if (full) glow(p.x, foot - height * 0.45, 24 + 2 * Math.sin(t * 12), color + '88')
  for (let i = 0; i < 4; i++) {
    const at = i < 3 ? ((i + 1) * triadTime) / 3 : seventhTime,
      from = i < 3 ? (i * triadTime) / 3 : triadTime,
      k = clamp((p.chord - from) / (at - from), 0, 1),
      x = p.x + (i - 1.5) * 10
    dot(x, y, 4.6, '#120d24cc')
    if (!k) continue
    g.save()
    g.globalAlpha = k < 1 ? 0.25 + 0.4 * k : 1
    noteSprite(
      p.scale,
      false,
      x,
      y - (k === 1 ? 1.2 * Math.abs(Math.sin(t * 7 + i)) : 0),
      k === 1 ? 11 : 6 + 3 * k,
    )
    g.restore()
  }
}

function drawScaleName(foot, height) {
  const { name, text, color } = scales[p.scale],
    x = clamp(p.x, 64, 576),
    y = Math.max(76, foot - height - (p.holding ? 27 : 15))
  g.save()
  g.globalAlpha = Math.min(1, p.scaleShown / 0.2)
  plate(x - 53, y - 11, 106, 22, '#120d24f2', color, 3)
  noteSprite(p.scale, false, x - 43, y, 14)
  head(name, x - 33, y - 4, 10.5, color, 'left', 82)
  label(text, x - 33, y + 5, 8.5, cream, 'left', 82)
  g.restore()
}

function drawMark(e, s) {
  const { color } = scales[3],
    y = e.y - s * 0.72 - 1.5 * Math.sin(t * 5)
  g.save()
  g.globalAlpha = Math.min(1, e.marked * 2)
  ringAt(e.x, e.y, s * 0.5, color + 'aa', 1.4, Math.min(1, e.marked / 4))
  noteSprite(3, !!e.contagious, e.x, y, e.contagious ? 14 : 11)
  g.restore()
}

// Una ficha por escala, con la elegida encendida.
function scaleHUD(x, y, w) {
  const each = w / scales.length
  scales.forEach(({ color }, i) => {
    const on = i === p.scale
    rect(x + i * each, y - (on ? 1 : 0), each - 2, on ? 7 : 5, on ? color : '#382d4c')
    if (!on) rect(x + i * each, y + 4, each - 2, 1, color + '88')
  })
  if (p.power > 0) rect(x, y + 8, ((w - 2) * p.power) / 100, 1.4, ice)
}
