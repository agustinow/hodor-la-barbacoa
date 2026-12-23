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
  if (gearTiles[i] != null) {
    const mode = i === ITEM.herramienta && p?.bag?.[i] ? p.tool : 0
    return detailIcon(gearTiles[i] + mode, x, y, s)
  }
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

const gearTiles = {
  [ITEM.linterna]: 0,
  [ITEM.cafe]: 1,
  [ITEM.gotita]: 2,
  [ITEM.partner]: 3,
  [ITEM.herramienta]: 6,
}
// Las filas de la hoja no tienen exactamente la misma altura.
// El margen transparente de cada pieza evita recortar los filos.
const gearBounds = [
  [24, 0, 388, 410],
  [434, 0, 380, 410],
  [892, 0, 264, 424],
  [24, 442, 370, 366],
  [428, 438, 398, 362],
  [860, 428, 360, 381],
  [27, 814, 358, 426],
  [514, 811, 238, 434],
  [858, 812, 370, 432],
]
function detailIcon(tile, x, y, size) {
  drawFit(newItemsArt, ...gearBounds[tile], x, y, size)
}
function medkitIcon(x, y) {
  detailIcon(4, x, y, 24)
}
function rerollIcon(x, y) {
  detailIcon(5, x, y, 24)
}
