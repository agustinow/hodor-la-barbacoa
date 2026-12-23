// Los pisos cambian de forma sin perder salas, combates mínimos ni la salida a Las Caras.
hero = HERO.odella
start()
choices = [ITEM.casco]
choose(0)
const shapeOf = rooms => {
  const x = Math.min(...rooms.map(q => q.x)),
    y = Math.min(...rooms.map(q => q.y))
  return rooms.map(q => [q.x - x, q.y - y, q.kind].join()).join(' ')
}
const classicShape = shapeOf(classicFloor.map(([x, y], i) => ({ x, y, kind: floorKinds[i] })))
for (let z = 0; z < 5; z++) {
  const shapes = new Set()
  let classic = 0
  for (let n = 0; n < 300; n++) {
    const rooms = planFloor(z),
      links = rooms.map(q => q.links),
      steps = floorCosts(links, () => 1),
      fights = floorCosts(links, i => +(rooms[i].kind === 'fight'))
    const shape = shapeOf(rooms)
    shapes.add(shape)
    classic += shape === classicShape
    check(rooms.map(q => q.kind).join() === floorKinds.join(), 'las ocho salas')
    check(new Set(rooms.map(q => q.x + ',' + q.y)).size === 8 && steps.every(isFinite), 'salas conectadas')
    check(links[0].includes(1) && links[3].filter(j => j >= 0).length === 1, 'entrada y jefe')
    check(steps[3] >= 3 && fights[3] >= 2, 'dos combates antes del jefe')
    if (!z) check(links[0].filter(j => j >= 0).length === 1, 'un portón en la casa')
    if (z === 1) {
      const [dx, dy] = dirs[(links[3].findIndex(j => j >= 0) + 2) % 4]
      check(!rooms.some(q => q.x === rooms[3].x + dx && q.y === rooms[3].y + dy), 'lugar para Las Caras')
    }
  }
  check(shapes.size > 60, 'variedad del piso ' + (z + 1) + ': ' + shapes.size)
  check(classic < 6, 'el trazado de respaldo es la excepción')
}

const random = Math.random
Math.random = () => 0.5
check(planFloor(0).length === 8, 'siempre termina')
Math.random = random

// El mapa se descubre al avanzar y Ubicación en vivo lo muestra entero.
run.z = 2
floor()
const shown = () => run.rooms.filter(onMap).length
check(shown() === 1 + r.links.filter(j => j >= 0).length, 'base y vecinas')
const before1 = shown()
enter(1)
check(shown() >= before1 && shown() < 8, 'aparecen las vecinas')
draw()
stopGame()
openPauseTab(1)
draw()
mode('play')
give(ITEM.ubicacion)
check(shown() === 8, 'Ubicación en vivo revela todo')
draw()
