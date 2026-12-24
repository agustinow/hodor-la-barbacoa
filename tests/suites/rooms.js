// Las 16 salas son transitables en ambas orientaciones, sus bloques se pueden rodear por los cuatro
// lados, y el dash y las paredes responden.
start()
choose(0)
enter(1)
for (let i = 0; i < layouts.length; i++)
  for (const mirror of [true, false]) {
    r.layout = i
    r.mirror = mirror
    layoutRoom()
    check(nodes.length === 4 * walls.length, 'bloque sin rodeo ' + i)
    const todo = [[320, 192]],
      seen = new Set()
    while (todo.length) {
      const [x, y] = todo.pop(),
        key = x + 640 * y
      if (x < 42 || x > 598 || y < 81 || y > 310 || seen.has(key) || solid(x, y, 8)) continue
      seen.add(key)
      todo.push([x + 4, y], [x - 4, y], [x, y + 4], [x, y - 4])
    }
    for (const [x, y] of [
      [68, 192],
      [568, 192],
      [320, 96],
      [320, 280],
      [320, 228],
    ])
      check(seen.has(x + 640 * y), 'paso ' + i)
    for (let j = 0; j < 5; j++) {
      r.mobs = []
      wave()
      check(
        r.mobs.every(e => !solid(e.x, e.y, e.size)),
        'aparición',
      )
    }
    draw()
  }
r.layout = 2
r.mirror = false
layoutRoom()
const corner = { x: 170, y: 164 }
slide(corner, 177, 172, 8)
check(corner.x === 177 && corner.y === 170, 'deslizamiento')
bad = []
shots = []
r.mobs = []
bullet(bad, { x: 200, y: 174 }, pi / 2, 300, 1, red)
projectiles(0.01)
check(!bad.length, 'cobertura')
Object.assign(p, { x: 320, y: 192, dc: 0, bag: {}, inv: 0 })
keys = { d: true }
dash()
keys = { s: true }
for (let i = 0; i < 6; i++) player(0.01)
check(p.y > 198 && p.x > 338, 'giro')
spawn(FOE.diablito, 320, 120)
bullet(bad, p, 0, 80, 1, red)
projectiles(0.01)
check(p.pulse > 0 && p.inv === 0.6 && !shots.length && !(p.riposte > 0), 'esquivar solo protege')
Object.assign(p, { focused: 0 })
shots = []
hero = 0
for (let i = 0; i < 3; i++) fire(0)
check(shots[2].through === 2, 'precisión')
sticks.left = { a: 10, b: 10, x: 11, y: 11 }
check(walk().x === 0, 'zona muerta')
sticks.left.x = 22
check(walk().x > 0 && walk().x < 1, 'analógico')

// Un rival detrás de una esquina llega a verte en lugar de ir y venir entre dos puntos.
hero = 0
start()
choose(0)
enter(1)
Object.assign(r, { layout: 15, mirror: true, pending: false, mobs: [] })
layoutRoom()
Object.assign(p, { x: 196, y: 196, inv: 999 })
spawn(FOE.gemelo, 434, 182)
const twin = r.mobs[0]
let open = false
for (let i = 0; i < 800 && !open; i++) {
  brain(twin, 0.01)
  open = !blocked(twin, p, twin.size - 0.1)
}
check(open, 'rival trabado en una esquina')
