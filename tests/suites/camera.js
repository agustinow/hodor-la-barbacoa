function prepare(id) {
  hero = id
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  Object.assign(p, { x: 160, y: 180, inv: 99 })
}
prepare(HERO.fedeC)
for (const [x, y] of [
  [240, 180],
  [310, 226],
  [275, 252],
  [140, 180],
  [400, 180],
  [320, 116],
])
  spawn(FOE.monitor, x, y)
walls = [{ x: 240, y: 125, w: 22, h: 35 }]
const [center, edgeTarget, outside, behind, distant, hidden] = r.mobs
fire(0)
check(center.hp < center.max && edgeTarget.hp === center.hp && !shots.length, 'una foto en cono')
for (const e of [outside, behind, distant, hidden]) check(e.hp === e.max, 'fuera de encuadre o tras pared')
const hp = center.hp
projectiles(0.1)
check(center.hp === hp, 'un impacto por foto')
p.links['Fede C'] = 3
p.aimTime = 1
fire(0)
check(outside.hp < outside.max, 'profundidad de campo')
check(shotDelay() > 0.216 && !p.cool[ITEM.camara], 'cadencia y activable independientes')
special()
check(shotDelay() === 0.19 && r.mobs.every(e => !e.frozen), 'ráfaga sin congelar')

for (const hz of [30, 60, 120]) {
  prepare(HERO.andy)
  spawn(FOE.jefe, 375, 175)
  spawn(FOE.monitor, 90, 174)
  const [boss, ordinary] = r.mobs
  walls = [{ x: 122, y: 146, w: 18, h: 61 }]
  boss.fire = ordinary.fire = 6
  boss.volley = 0.2
  boss.volleyAngle = 0
  bullet(bad, boss, 0, 50, 1, red)
  useItem()
  check(p.cool[ITEM.camara] === 3 && boss.frozen === 1 && ordinary.frozen === 3, 'sala completa')
  projectiles(0.1)
  check(bad.length === 1 && bad[0].x > boss.x, 'las balas siguen')
  for (let i = 0; i < 3 * hz; i++) {
    if (i < hz) brain(boss, 1 / hz)
    brain(ordinary, 1 / hz)
  }
  check(!ordinary.frozen && !boss.frozen && !boss.age && !ordinary.age && boss.volley === 0.2, 'duración')
  brain(boss, 0.21)
  check(bad.length > 1, 'reanudar ráfaga pendiente')
  const total = bad.length
  brain(boss, 0.01)
  check(bad.length === total, 'no duplicar la ráfaga')
  p.links.Tecnología = 3
  for (let i = 0; i < 4; i++) {
    while (p.cool[ITEM.camara]) finishItems()
    useItem()
    check(p.cool[ITEM.camara] === 2 && boss.frozen === 1, 'Overclock y usos repetidos')
  }
  hit(boss, 9999)
  brain(boss, 1)
  check(boss.gate === 0.85 && !bad.length, 'fase detenida')
  brain(boss, 0.86)
  check(bad.length === 9, 'anillo de segunda fase')
}
