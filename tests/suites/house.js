// Se llega caminando a todos, y Andy y Belén se pueden elegir y jugar.
mode('heroes')
draw()
hero = 0
openHouse()
const goTo = q => {
  walkHome(q.x, q.y, q)
  for (let j = 0; j < 3000 && casa.route.length; j++) updateHome(0.01)
}
for (const q of residents()) {
  goTo(q)
  check(!casa.route.length && closeEnough(q) && (q.cat ? q.love > 0 : casa.talk === q), 'ruta a ' + q.name)
  casa.talk = null
}
greet(casa.people[HERO.fede])
for (let j = 0; j < 3000 && casa.route.length; j++) updateHome(0.01)
swapHome()
check(hero === HERO.fede, 'elegir a Fede')

for (const id of [HERO.andy, HERO.belen]) {
  hero = 0
  mode('heroes')
  const q = casa.people[id]
  goTo(q)
  check(casa.talk === q, 'ruta')
  const phrases = new Set()
  for (let j = 0; j < greetings[id].length; j++) {
    phrases.add(q.line)
    homeKey('r')
    draw()
  }
  check(phrases.size === greetings[id].length, 'rotación')
  homeKey('escape')
  homeKey('e')
  check(casa.talk === q, 'interacción por teclado')
  homeKey('enter')
  check(hero === id, 'cambio')
  start()
  choices = [ITEM.corteVikingo]
  choose(0)
  resume()
  check(hero === id && p.cats.length === 0, 'guardado')
  enter(1)
  r.pending = false
  r.mobs = []
  walls = []
  Object.assign(p, { x: 320, y: 195 })
  spawn(FOE.diablito, 135, 150)
  const delayBeforePower = shotDelay()
  special()
  const e = r.mobs[0]
  if (id === HERO.andy) {
    const age = e.age
    brain(e, 0.01)
    check(
      p.special === 5 && shotDelay() === delayBeforePower / 2 && Math.abs(e.age - age - 0.01) < 1e-8,
      'Turbo',
    )
  } else {
    check(p.yarn === 6, 'crochet')
    bullet(bad, yarnBall(0), 0, 0, 1, red)
    bullet(bad, { x: 465, y: 200 }, 0, 0, 1, red)
    projectiles(0)
    check(bad.length === 1 && bad[0].x === 465, 'bloqueo de ovillo')
  }
  fire(0)
  check(shots.length > 0 && Number.isFinite(shots[0].d), 'daño base')
}

// Nadie queda parado sobre un mueble y ningún mueble tapa el paso de los gatos.
openHouse()
for (const q of casa.people) check(freeHome(q.x, q.y), 'mueble sobre ' + q.name)
for (const q of casa.kittens)
  for (let x = Math.min(q.a, q.b); x <= Math.max(q.a, q.b); x += 4)
    check(
      !furnishings.some(([a, b, w, h]) => x > a && x < a + w && q.y > b && q.y < b + h),
      'paso de ' + q.name,
    )
// No se puede pisar el dibujo de ningún mueble ni los ladrillos del fondo.
for (const [a, b, w, h] of furnishings)
  for (const [x, y] of [
    [a + 2, b + 1],
    [a + w - 2, b + 1],
    [a + w / 2, b + h / 2],
    [a + w / 2, b + h],
  ])
    check(!freeHome(x, y), 'parado sobre un mueble en ' + a + ', ' + b)
for (const [x, y] of [
  [258, 212],
  [360, 180],
  [470, 155],
  [586, 362],
  [340, 398],
  [600, 750],
])
  check(!freeHome(x, y), 'parado sobre la pared en ' + x + ', ' + y)

// El globo de Colo se abre hacia abajo cerca del borde y no tapa a quien camina.
{
  const drawPlate = plate
  let box
  plate = (x, y, w, h) => (box ??= { x, w })
  coloIdle.last = 0
  coloIdle.left = 5
  for (const [colo, person] of [
    [330, 320],
    [300, 320],
    [420, 320],
    [320, 320],
  ]) {
    box = null
    coloBubble(colo, 60, person)
    check(person < box.x - 12 || person > box.x + box.w + 12, 'globo sobre el personaje en ' + colo)
  }
  coloIdle.left = 0
  plate = drawPlate
}
