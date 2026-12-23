function casting() {
  hero = HERO.hodor
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  p.inv = 0
  spawn(FOE.monitor, 80, 90)
  bullet(bad, p, 0, 10, 1, red)
  special()
  check(p.cast === 1 && !p.power && bad.length === 1, 'empezar sin limpiar balas')
}
for (const shield of [0, 1]) {
  casting()
  p.shield = shield
  const hp = p.hp
  player(0.999)
  projectiles(0)
  check(!p.cast && p.hp === hp - 1 + shield && p.shield === 0, 'interrupción, escudo ' + shield)
  player(0.01)
  check(!p.special && p.inv < 1 && !p.power, 'no concede premio al cancelar')
}
for (const hz of [30, 60, 120]) {
  casting()
  const { x, y } = p
  keys = { d: true, arrowright: true }
  dash()
  for (let i = 0; i < hz; i++) player(1 / hz)
  check(!p.cast && p.x === x && p.y === y && !p.dash && !shots.length, 'inmóvil durante el gesto')
  check(p.special === 5 && p.inv === 5 && !bad.length, 'protección al completar')
  keys = {}
  player(4.999)
  hurt()
  check(p.hp === p.max, 'invulnerable')
  player(0.002)
  hurt()
  check(p.hp === p.max - 1, 'termina la protección')
}
casting()
hurt()
for (const a of [0, pi / 2, pi, -pi / 2, pi / 4, -pi / 3]) {
  for (const side of [-1, 1]) {
    fire(a)
    const b = shots.at(-1)
    check(p.hand.side === side && b.x === p.x + p.hand.x && b.y === p.y + p.hand.y, 'sale del dedo')
    check(Math.cos(Math.atan2(b.vy, b.vx) - a) > 0.999, 'eje original')
    draw()
  }
}
walls = [{ x: p.x + 9, y: p.y - 20, w: 3, h: 40 }]
fire(0)
check(shots.at(-1).x === p.x, 'evita saltar una pared')
