// Trazado de cada piso. Las ocho salas son siempre las mismas, cambia dónde queda cada una.
// Las salas vecinas se comunican. El índice es fijo: 0 base, 1 primer combate y 3 jefe.
const floorKinds = ['home', 'fight', 'fight', 'boss', 'shop', 'trial', 'fight', 'friend']
const classicFloor = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [1, 1],
  [2, -1],
  [1, -1],
  [2, 1],
]

// `pull` pesa cada celda libre según sus vecinas ocupadas y su posición.
// `fits` es el carácter del piso.
const floorStyles = [
  // Compacto, para aprender.
  { pull: near => near, fits: s => s.wide <= 4 && s.tall <= 3 && s.loops <= 1 },
  // Largo, como la rambla.
  { pull: (near, x) => 1 + 2 * Math.abs(x), fits: s => s.wide >= 5 && s.tall <= 3 && s.loops <= 1 },
  // Oficina con vueltas.
  { pull: near => near ** 3, fits: s => s.loops >= 2 },
  // Una sala central con ramas.
  { pull: near => (near > 1 ? 0.05 : 1), fits: s => !s.loops && s.hub },
  // Marcha casi recta al jefe final.
  { pull: (near, x) => (near > 1 ? 0.1 : 1 + 4 * Math.abs(x)), fits: s => s.march >= 5 && s.loops <= 1 },
]

function growFloor(pull) {
  const cells = [[0, 0]],
    taken = (x, y) => cells.some(c => c[0] === x && c[1] === y)
  while (cells.length < floorKinds.length) {
    const open = []
    for (const [x, y] of cells)
      for (const [dx, dy] of dirs) {
        const u = x + dx,
          v = y + dy
        if (taken(u, v) || open.some(q => q.u === u && q.v === v)) continue
        const near = dirs.filter(([a, b]) => taken(u + a, v + b)).length,
          crowdsHome = cells.length > 1 && Math.abs(u) + Math.abs(v) === 1
        open.push({ u, v, weight: pull(near, u, v) * (crowdsHome ? 0.2 : 1) })
      }
    let roll = Math.random() * open.reduce((sum, q) => sum + q.weight, 0)
    const next = open.find(q => (roll -= q.weight) < 0) || open.at(-1)
    cells.push([next.u, next.v])
  }
  return cells
}

const linkCells = cells =>
  cells.map(([x, y]) => dirs.map(([dx, dy]) => cells.findIndex(c => c[0] === x + dx && c[1] === y + dy)))

// Costo mínimo desde la base. `price` dice cuánto suma entrar a cada celda.
function floorCosts(links, price) {
  const cost = links.map((_, i) => (i ? Infinity : 0))
  for (let n = 0; n < links.length; n++)
    links.forEach((near, i) => {
      for (const j of near) if (j >= 0) cost[j] = Math.min(cost[j], cost[i] + price(j))
    })
  return cost
}

// Devuelve las celdas en el orden de `floorKinds`, o nada si el dibujo no sirve.
function arrangeFloor(cells, z) {
  const links = linkCells(cells),
    degree = links.map(near => near.filter(j => j >= 0).length),
    steps = floorCosts(links, () => 1),
    X = cells.map(c => c[0]),
    Y = cells.map(c => c[1]),
    wide = Math.max(...X) - Math.min(...X) + 1,
    tall = Math.max(...Y) - Math.min(...Y) + 1
  // La casa tiene un único portón.
  if (wide > 6 || tall > 4 || degree[0] > (z ? 2 : 1)) return
  const shuffled = cells.map((_, i) => ({ i, luck: Math.random() })).sort((a, b) => a.luck - b.luck)
  const order = shuffled.map(q => q.i).filter(Boolean)
  // El jefe va al final del camino más largo. En el piso 2 queda lugar detrás para Las Caras.
  const roomBehind = i => {
    const [dx, dy] = dirs[(links[i].findIndex(j => j >= 0) + 2) % 4]
    return !cells.some(c => c[0] === cells[i][0] + dx && c[1] === cells[i][1] + dy)
  }
  const boss = order
    .filter(i => degree[i] === 1 && steps[i] >= 3 && (z !== 1 || roomBehind(i)))
    .sort((a, b) => steps[b] - steps[a])[0]
  if (boss == null) return
  const loops = degree.reduce((sum, n) => sum + n, 0) / 2 - (cells.length - 1),
    hub = order.some(i => degree[i] === 4)
  if (!floorStyles[z].fits({ wide, tall, loops, hub, march: steps[boss] })) return
  const first = order.find(i => links[0].includes(i)),
    rest = order.filter(i => i !== boss && i !== first).sort((a, b) => degree[a] - degree[b])
  // Tienda, desafío y amigo prefieren las puntas. Los combates quedan de paso.
  const [a, b, c, d, e] = rest,
    fights = [first, d, e]
  if (floorCosts(links, i => +fights.includes(i))[boss] < 2) return
  return [0, first, d, boss, a, b, e, c].map(i => cells[i])
}

function planFloor(z) {
  let cells
  for (let n = 0; n < 400 && !cells; n++) cells = arrangeFloor(growFloor(floorStyles[z].pull), z)
  cells ||= classicFloor
  const links = linkCells(cells)
  return cells.map(([x, y], i) => ({
    x,
    y,
    kind: floorKinds[i],
    clear: false,
    paid: false,
    seen: false,
    links: links[i],
  }))
}

// En el mapa aparecen las salas visitadas y sus vecinas. Ubicación en vivo muestra todo.
const onMap = q => has(ITEM.ubicacion) > 0 || q.seen || q.links.some(j => j >= 0 && run.rooms[j].seen)
const pathOnMap = (a, b) => has(ITEM.ubicacion) > 0 || a.seen || b.seen
