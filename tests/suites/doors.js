// Cada ambiente tiene su puerta y se dibuja solo donde hay salida.
hero = HERO.odella
const painted = []
const original = drawPart
drawPart = (art, ...rest) => {
  if (art === doorArt || art === sideDoorArt) painted.push([art, ...rest])
  return original(art, ...rest)
}
const used = new Set()
for (let z = 0; z < 5; z++)
  for (const variant of z < 4 ? [false, true] : [false]) {
    beginRun(z, false, false, variant, [ITEM.casco])
    enter(run.rooms.findIndex(q => q.kind === 'fight'))
    const tile = doorTile()
    used.add(tile)
    const paint = () => {
      painted.length = 0
      drawDoors()
      const front = painted.filter(
        ([art, u, v, w]) =>
          art === doorArt && u === tile.frame[0] && v === tile.frame[1] && w === tile.frame[2],
      )
      const side = sideTiles[doorIndex()].frame
      const lateral = painted.filter(
        ([art, u, v, w]) => art === sideDoorArt && u === side[0] && v === side[1] && w === side[2],
      )
      return front.length + lateral.length
    }
    const visible = r.links.filter((j, side) => j >= 0 && side !== 1).length
    check(paint() === visible, 'una puerta por salida visible')
    const shut = JSON.stringify(painted.map(q => q.slice(1)))
    clearRoom()
    anim.cleared = 0
    check(
      paint() === visible && JSON.stringify(painted.map(q => q.slice(1))) === shut,
      'cerradas hasta que pasa la espera',
    )
    r.exitDelay = 0
    anim.cleared = 9
    paint()
    check(
      !visible || JSON.stringify(painted.map(q => q.slice(1))) !== shut,
      'abiertas al habilitar las salidas',
    )
    r.links = [-1, 0, -1, -1]
    check(paint() === 0, 'la puerta de abajo no se ve')
  }
r.kind = 'faces'
used.add(doorTile())
check(used.size === doorTiles.length, 'todas las puertas en uso')
drawPart = original
for (const { frame, leaf } of doorTiles)
  check(leaf[0] + leaf[2] <= frame[2] && leaf[1] + leaf[3] <= frame[3], 'hoja dentro del marco')

// Las laterales van acostadas en el muro y sin deformar: mismo factor a lo largo y a lo ancho.
check(sideTiles.length === doorTiles.length, 'una lateral por ambiente')
for (const { frame, leaf } of sideTiles) {
  check(leaf[0] + leaf[2] <= frame[2] && leaf[1] + leaf[3] <= frame[3], 'hoja lateral dentro del marco')
  check(frame[2] > frame[3] * 1.3 && (frame[2] * sideDoor.depth) / frame[3] < 60, 'ancha y baja')
}
