// Una puerta de frente por ambiente. Las laterales usan el mismo dibujo, rebatido con la pared.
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
const doorTile = () => doorTiles[r.kind === 'faces' ? 9 : run.z + (run.variant ? 5 : 0)]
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
      // La pared lateral está rebatida: el pie de la puerta mira hacia la sala.
      if (side === 2) g.transform(-1, 0, 0, 1, 640, 0)
      sideLight(c, open)
      g.transform(0, 62 / w, -30 / h, 0, 636, 173)
    }
    paintDoor(tile, c, open)
    g.restore()
  })
}

function sideLight(c, open) {
  if (!open) return
  g.save()
  g.globalAlpha = open
  const light = g.createLinearGradient(606, 0, 556, 0)
  light.addColorStop(0, c + '77')
  light.addColorStop(1, c + '00')
  poly(
    [
      [606, 183],
      [606, 225],
      [556, 239],
      [556, 169],
    ],
    light,
  )
  g.restore()
}

function paintDoor({ frame, leaf, opens }, c, open) {
  const [u, v, w, h] = frame,
    [x, y, lw, lh] = leaf
  drawPart(doorArt, u, v, w, h, 0, 0, w, h)
  if (!open) return
  rect(x, y, lw, lh, '#05040c')
  gradient(x, y + lh * 0.45, lw, lh * 0.55, c + '00', c + '70', true)
  const rest = 1 - 0.84 * open
  const part = (from, width, at) =>
    drawPart(doorArt, u + x + from, v + y, width, lh, x + at, y, width * rest, lh)
  if (opens === 'up') drawPart(doorArt, u + x, v + y + lh * (1 - rest), lw, lh * rest, x, y, lw, lh * rest)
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
