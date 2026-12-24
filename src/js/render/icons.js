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

// De qué hoja y qué recorte sale cada objeto. Lo de más abajo reemplaza a lo de arriba.
const iconArt = {}
const cell = (sheet, n, columns, size) => [
  sheet,
  (n % columns) * size,
  Math.floor(n / columns) * size,
  size,
  size,
]
iconRanges.forEach(([u, end, b, v], i) => (iconArt[i] = [objects, u, v, end - u, b - v]))
mafiaBounds.forEach((box, n) => (iconArt[48 + n] = [mafiaItems, ...box]))
for (const i in kitTiles) iconArt[i] = [kitSheet, ...kitTiles[i]]
specialIcons.forEach((i, n) => (iconArt[i] = cell(specials, n, 5, 320)))
;[ITEM.chumbera, ITEM.raid, ITEM.cuadro, ITEM.barraOdella, ITEM.escudoHyliano].forEach(
  (i, n) => (iconArt[i] = cell(photoArt, n, 3, 512)),
)
;[ITEM.cejilla, ITEM.piano, ITEM.daga].forEach((i, n) => (iconArt[i] = cell(enzoItems, n, 3, 320)))
Object.assign(iconArt, {
  [ITEM.chancletas]: [sandals, 0, 0, 1254, 1254],
  [ITEM.bataSimpson]: [donutRobe, 0, 0, 1254, 1254],
  [ITEM.linterna]: [newItemsArt, ...gearBounds[0]],
  [ITEM.cafe]: [newItemsArt, ...gearBounds[1]],
  [ITEM.gotita]: [newItemsArt, ...gearBounds[2]],
  [ITEM.partner]: [newItemsArt, ...gearBounds[3]],
  [ITEM.herramienta]: [newItemsArt, ...gearBounds[6]],
})

function icon(i, x, y, s) {
  // La multiherramienta muestra la punta elegida.
  if (i === ITEM.herramienta && p?.bag?.[i]) return detailIcon(6 + p.tool, x, y, s)
  drawFit(...iconArt[i], x, y, s)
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

function detailIcon(tile, x, y, size) {
  drawFit(newItemsArt, ...gearBounds[tile], x, y, size)
}
function medkitIcon(x, y) {
  detailIcon(4, x, y, 24)
}
function rerollIcon(x, y) {
  detailIcon(5, x, y, 24)
}
