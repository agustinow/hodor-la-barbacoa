function icon(i, x, y, s) {
  if (gearTiles[i] != null) {
    const mode = i === ITEM.herramienta && p?.bag?.[i] ? p.tool : 0
    return detailIcon(gearTiles[i] + mode, x, y, s)
  }
  const photo = photoItems.indexOf(i)
  if (photo >= 0) return drawFit(photoArt, (photo % 3) * 512, photo > 2 ? 512 : 0, 512, 512, x, y, s)
  const musical = [ITEM.cejilla, ITEM.piano, ITEM.daga].indexOf(i)
  if (musical >= 0) return drawFit(enzoItems, musical * 320, 0, 320, 320, x, y, s)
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

function coinIcon(x, y, size) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  dot(0, 1, 6, '#af5736')
  dot(0, 0, 5.4, gold)
  dot(0, 0, 3.7, '#bc6929')
  poly(
    [
      [-1, -3],
      [1, -3],
      [1, 3],
      [-1, 3],
    ],
    cream,
  )
  g.restore()
}

const photoItems = [ITEM.chumbera, ITEM.raid, ITEM.cuadro, ITEM.barraOdella, ITEM.escudoHyliano]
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
