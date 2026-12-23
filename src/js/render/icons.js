// Miniaturas sobre una cuadrícula de 32 unidades. Contorno oscuro y luz arriba a la izquierda.
function miniature(x, y, s, f, paint) {
  g.save()
  g.translate(x, y)
  g.scale((f * s) / 32, s / 32)
  g.translate(-16, -16)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  function enamel(c, x, y, w, h) {
    const fill = g.createLinearGradient(x, y, x + w * 0.3, y + h)
    for (const [offset, value] of [
      [0, cream],
      [0.12, c],
      [0.52, c],
      [0.94, wine],
      [1, c],
    ])
      fill.addColorStop(offset, value)
    return fill
  }
  const box = (x, y, w, h, c) => {
    plate(x, y, w, h, enamel(c, x, y, w, h), '#0a0516', Math.min(2, h / 3))
    rect(x + 1, y + 1, w - 2, 1, '#fff5bdab')
    rect(x + 1, y + h - 3, w - 2, 2, '#21072c66')
  }
  const orb = (x, y, r, c) => {
    dot(x, y, r + 1, ink)
    dot(x, y, r, enamel(c, x - r, y - r, r * 2, r * 2))
    dot(x - r * 0.33, y - r * 0.45, r * 0.24, '#fff9dcad')
    g.beginPath()
    g.arc(x, y, r * 0.82, 0.28, 2.3)
    g.strokeStyle = '#26072366'
    g.lineWidth = r * 0.32
    g.stroke()
  }
  const stroke = (x, y, u, v, c, w = 2) => {
    line(x, y, u, v, ink, w + 2)
    line(x, y, u, v, c, w)
  }
  paint(box, orb, stroke)
  g.restore()
}

function icon(i, x, y, s) {
  if (gearArt[i]) return gearIcon(i, x, y, s)
  const special = specialIcons.indexOf(i)
  if (special >= 0)
    return drawFit(specials, (special % 5) * 320, Math.floor(special / 5) * 320, 320, 320, x, y, s)
  if (kitTiles[i]) return drawFit(kitSheet, ...kitTiles[i], x, y, s)
  if (i === ITEM.chancletas) return drawFit(sandals, 0, 0, 1254, 1254, x, y, s)
  if (i === ITEM.bataSimpson) return drawFit(donutRobe, 0, 0, 1254, 1254, x, y, s)
  if (mafiaBounds[i - 48]) return drawFit(mafiaItems, ...mafiaBounds[i - 48], x, y, s)
  const [u, end, b, v] = iconRanges[i]
  drawFit(objects, u, v, end - u, b - v, x, y, s)
}

function medkitIcon(x, y) {
  miniature(x, y, 24, 1, box => {
    box(10, 3, 12, 9, '#655979')
    rect(13, 6, 6, 4, ink)
    box(2, 9, 28, 20, '#eb3854')
    rect(14, 12, 4, 13, cream)
    rect(10, 16, 12, 5, cream)
  })
}

function rerollIcon(x, y, color) {
  g.save()
  g.translate(x, y)
  g.strokeStyle = color
  g.lineWidth = 2.5
  for (let i = 0; i < 2; i++) {
    g.beginPath()
    g.arc(0, 0, 8, pi + 0.09, T - 0.65)
    g.stroke()
    poly(
      [
        [2, -4],
        [9, -1],
        [9, -9],
      ],
      color,
    )
    g.rotate(pi)
  }
  g.restore()
}
