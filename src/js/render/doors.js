// Una puerta de frente por ambiente. Las laterales tienen su propia hoja, en el mismo orden.
// Marco en la hoja, hoja móvil dentro del marco y cómo se abre.
// prettier-ignore
const doorTiles = [
  { frame: [2, 2, 233, 336], leaf: [34, 62, 167, 254], opens: 'double' },
  { frame: [302, 2, 232, 336], leaf: [51, 144, 123, 165], opens: 'right' },
  { frame: [602, 2, 169, 336], leaf: [17, 17, 137, 299], opens: 'right' },
  { frame: [902, 2, 188, 336], leaf: [26, 29, 137, 299], opens: 'left' },
  { frame: [1202, 2, 274, 336], leaf: [62, 72, 152, 256], opens: 'double' },
  { frame: [2, 342, 184, 336], leaf: [34, 34, 126, 282], opens: 'right' },
  { frame: [302, 342, 240, 336], leaf: [45, 40, 147, 280], opens: 'right' },
  { frame: [602, 342, 295, 336], leaf: [36, 41, 228, 290], opens: 'up' },
  { frame: [902, 342, 252, 336], leaf: [28, 46, 199, 282], opens: 'double' },
  { frame: [1202, 342, 279, 336], leaf: [52, 57, 171, 271], opens: 'double' },
]
const doorIndex = () => (r.kind === 'faces' ? 9 : run.z + (run.variant ? 5 : 0))
const doorTile = () => doorTiles[doorIndex()]
const exitColor = q =>
  q.kind === 'faces' ? ice : q.kind === 'boss' ? red : q.clear ? dim : q.kind === 'fight' ? cream : gold

const doorOpening = () => (exitsOpen() ? outCubic(anim.cleared / 0.5) : 0)

function drawDoors() {
  const open = doorOpening(),
    tile = doorTile(),
    [, , w, h] = tile.frame
  r.links.forEach((j, side) => {
    if (j < 0) return
    const c = exitColor(run.rooms[j])
    if (side === 1) return doorLight(c, open)
    g.save()
    if (side === 3) {
      const k = 58 / h
      g.transform(k, 0, 0, k, 320 - (w * k) / 2, 28)
    } else {
      // La hoja está dibujada para la izquierda.
      if (side === 0) g.transform(-1, 0, 0, 1, 640, 0)
      paintSideDoor(c, open)
      g.restore()
      return
    }
    paintDoor(tile, c, open)
    g.restore()
  })
}

// El muro lateral se ve acostado: el piso queda hacia la sala y el dintel, hacia el borde.
// prettier-ignore
const sideTiles = [
  { frame: [2, 2, 319, 214], leaf: [51, 26, 220, 172], opens: 'double' },
  { frame: [342, 2, 326, 221], leaf: [45, 32, 236, 186], opens: 'double' },
  { frame: [682, 2, 325, 225], leaf: [55, 26, 219, 183], opens: 'double' },
  { frame: [1022, 2, 332, 215], leaf: [49, 38, 235, 164], opens: 'double' },
  { frame: [1362, 2, 334, 216], leaf: [62, 40, 209, 166], opens: 'double' },
  { frame: [2, 234, 321, 217], leaf: [54, 27, 214, 174], opens: 'double' },
  { frame: [342, 234, 328, 220], leaf: [56, 26, 215, 176], opens: 'double' },
  { frame: [682, 234, 318, 217], leaf: [30, 27, 259, 185], opens: 'up' },
  { frame: [1022, 234, 322, 219], leaf: [32, 29, 254, 179], opens: 'double' },
  { frame: [1362, 234, 333, 215], leaf: [55, 26, 224, 174], opens: 'double' },
]
const sideDoor = { depth: 33, floor: 35, middle: 204 }
function paintSideDoor(c, open) {
  const tile = sideTiles[doorIndex()],
    [, , w, h] = tile.frame,
    [x, , lw] = tile.leaf,
    { depth, floor, middle } = sideDoor,
    k = depth / h
  if (open) {
    const from = middle + (w / 2 - x - lw) * k,
      to = from + lw * k,
      light = g.createLinearGradient(floor, 0, floor + 50, 0)
    light.addColorStop(0, c + '77')
    light.addColorStop(1, c + '00')
    g.save()
    g.globalAlpha = open
    poly(
      [
        [floor, from],
        [floor, to],
        [floor + 50, to + 14],
        [floor + 50, from - 14],
      ],
      light,
    )
    g.restore()
  }
  g.save()
  g.transform(0, -k, k, 0, floor - depth, middle + (w * k) / 2)
  paintDoor(tile, c, open, sideDoorArt)
  g.restore()
}

function paintDoor({ frame, leaf, opens }, c, open, art = doorArt) {
  const [u, v, w, h] = frame,
    [x, y, lw, lh] = leaf
  drawPart(art, u, v, w, h, 0, 0, w, h)
  if (!open) return
  rect(x, y, lw, lh, '#05040c')
  gradient(x, y + lh * 0.45, lw, lh * 0.55, c + '00', c + '70', true)
  const rest = 1 - 0.84 * open
  const part = (from, width, at) => drawPart(art, u + x + from, v + y, width, lh, x + at, y, width * rest, lh)
  if (opens === 'up') drawPart(art, u + x, v + y + lh * (1 - rest), lw, lh * rest, x, y, lw, lh * rest)
  else if (opens === 'left') part(0, lw, 0)
  else if (opens === 'right') part(0, lw, lw * (1 - rest))
  else {
    part(0, lw / 2, 0)
    part(lw / 2, lw / 2, lw - (lw / 2) * rest)
  }
}

// La puerta de abajo queda detrás de la cámara. Solo entra su luz.
function doorLight(c, open) {
  if (!open) return
  g.save()
  g.globalAlpha = open
  const light = g.createLinearGradient(0, 360, 0, 316)
  light.addColorStop(0, c + '99')
  light.addColorStop(1, c + '00')
  poly(
    [
      [282, 360],
      [358, 360],
      [344, 316],
      [296, 316],
    ],
    light,
  )
  g.restore()
}
