// Visitas a escala, franjas de peligro, cargas y segunda fase del jefe.
hero = 0
hard = false
start()
choose(0)
run.z = 2
floor()
const oldActor = actor
for (const kind of ['home', 'friend', 'shop']) {
  enter(run.rooms.findIndex(q => q.kind === kind))
  const heights = []
  actor = (id, x, y, h) => heights.push(h)
  draw()
  check(heights.length === (r.d20 ? 3 : 2) && heights.every(h => h === heights[0]), 'escala ' + kind)
  check(p.x > 360 && pets.every(q => q.x > p.x), 'posición ' + kind)
}
actor = oldActor

enter(3)
wave()
Object.assign(p, { hp: 5, inv: 0, shield: 0 })
r.timer = 0
hazard(0.01)
check(r.hazard.cross && p.hp === 5, 'aviso previo')
hazardFX()
p.x += 16
p.y += 16
hazard(1.15)
check(p.hp === 5, 'borde seguro')
p.x -= 1
hazard(0.01)
check(p.hp === 4, 'alcance de la cruz')
hazard(0.24)
check(!r.hazard, 'fin del ataque')

enter(1)
r.layout = 2
r.mirror = false
layoutRoom()
const e = { x: 70, y: 190, a: 0, size: 14 }
check(chargeLength(e) === 89, 'carga frenada por cobertura')
e.a = pi
check(chargeLength(e) === 18, 'carga al borde')

enter(3)
wave()
const king = r.mobs[0]
king.hp = king.max * 0.4
king.fire = 0
brain(king, 0.01)
drawEnemy(king)
check(king.volley > 0, 'anuncio de pulso')
const count = bad.length
king.fire = 2
for (let i = 0; i < 60; i++) brain(king, 0.01)
check(bad.length === count + 8, 'pulso de segunda fase')
