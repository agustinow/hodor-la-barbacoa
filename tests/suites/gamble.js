// Espermatrago comprado en la tienda, en sus dos resultados.
const oldRandom = Math.random
for (const roll of [0.49999, 0.5]) {
  hero = 0
  start()
  choices = [ITEM.corteVikingo]
  choose(0)
  enter(run.rooms.findIndex(room => room.kind === 'shop'))
  p.money = 10
  r.stock = [ITEM.espermatrago, 2, 4]
  act()
  try {
    Math.random = () => roll
    choose(0)
  } finally {
    Math.random = oldRandom
  }
  const bag = JSON.stringify(p.bag),
    pieces = Object.values(p.bag).reduce((a, b) => a + b, 0)
  check(pieces === (roll < 0.5 ? 3 : 0) && !has(ITEM.espermatrago) && db.seen[ITEM.espermatrago], 'resultado')
  resume()
  check(bag === JSON.stringify(p.bag) && r.paid && p.money === 5, 'guardado')
}
