// Una prueba por mecánica enemiga.
{
  hero = 0
  hard = false
  start()
  choices = [0]
  choose(0)
  run.z = 4
  floor()
  enter(1)
  const setup = k => {
    walls = []
    bad = []
    shots = []
    r.traps = []
    r.mobs = []
    r.pending = false
    Object.assign(p, { x: 352, y: 190, inv: 0, hp: 6, shield: 0, dash: 0, dodged: false })
    spawn(k, 200, 190)
    const e = r.mobs[0]
    e.fire = 0
    brain(e, 0.01)
    return e
  }
  const tick = (e, n) => {
    for (let j = 0; j < n; j++) brain(e, 0.01)
  }
  for (let z = 0; z < 5; z++) {
    run.z = z
    for (const difficulty of [true, false]) {
      hard = difficulty
      r.kind = 'trial'
      r.mobs = []
      wave()
      check(r.mobs.length === new Set(r.mobs.map(e => e.k)).size, 'oleada repetida')
      check(
        r.mobs.every(e => roster().includes(e.k) && e.hp > 0),
        'tipos por piso',
      )
    }
  }
  let e = setup(0)
  updateTraps(0.8)
  check(p.hp === 6, 'aviso de fuego')
  updateTraps(0.12)
  check(p.hp === 5, 'impacto de fuego')
  e = setup(1)
  p.y = 260
  tick(e, 34)
  check(bad.length === 3 && bad.every(b => Math.abs(b.vy) < 0.001), 'ráfaga fija')
  e = setup(2)
  const front = { vx: -140, vy: 0, d: 10 }
  check(rangedDamage(e, front) === 3 && rangedDamage(e, { ...front, vx: 140 }) === 10, 'escudo direccional')
  e.stun = 0.2
  check(rangedDamage(e, front) === 17.5, 'punto débil')
  e = setup(3)
  hit(e, 999)
  check(r.mobs.filter(q => q.pup).length === 2, 'división')
  hit(r.mobs[1], 999)
  check(r.mobs.length === 3, 'sin recursión')
  // La esquiva pasa por el rival sin pegarle, sin que le peguen y sin protección extra.
  e = setup(3)
  {
    const { hp } = e,
      power = p.power
    Object.assign(p, { x: e.x, y: e.y, dash: 0.1, inv: 0 })
    brain(e, 0.01)
    check(e.hp === hp && p.hp === 6 && !p.dodged && p.inv <= 0 && p.power === power, 'atravesar un rival')
    p.dash = 0
    brain(e, 0.01)
    check(p.hp === 5, 'quedarse encima sí duele')
  }
  e = setup(4)
  spawn(0, 278, 190)
  check(shieldLink(e) === r.mobs[1] && rangedDamage(r.mobs[1], front) < 5, 'enlace')
  walls = [{ x: 240, y: 155, w: 18, h: 80 }]
  check(!shieldLink(e) && rangedDamage(r.mobs[1], front) === 10, 'corte del enlace')
  setup(5)
  updateTraps(1.66)
  check(bad.length === 6, 'explosión de mina')
  setup(5)
  p.dash = 0.1
  updateTraps(0.02)
  check(p.dodged && !r.traps.length && !bad.length, 'desactivación')
  e = setup(7)
  const x = e.x
  p.inv = 10
  tick(e, 80)
  check(e.x > x + 100, 'salida de avispa')
  tick(e, 35)
  check(Math.abs(e.x - x) < 1 && e.stun > 0, 'regreso de avispa')
  setup(8)
  check(bad.length === 2, 'gemelos')
  const speed = bad[0].vx
  moveHostile(bad[0], 0.85)
  check(bad[0].vx === -speed, 'regreso')
  e = setup(9)
  tick(e, 85)
  check(bad.length === 2 && bad[0].vy * bad[1].vy < 0, 'andanada lateral')
  setup(10)
  const startAngle = Math.atan2(bad[0].vy, bad[0].vx)
  moveHostile(bad[0], 0.2)
  check(Math.atan2(bad[0].vy, bad[0].vx) > startAngle, 'curva')
  e = setup(11)
  tick(e, 50)
  check(!bad.length && e.lock > 0, 'mira láser')
  p.y = 244
  tick(e, 25)
  check(bad.length === 1 && bad[0].vx > 300 && Math.abs(bad[0].vy) < 0.01, 'tiro fijo')
  e = setup(12)
  tick(e, 90)
  check(bad.length === 14 && bad[0].vx !== bad[2].vx, 'espiral')
  mode('bestiary')
  for (let id of roster()) {
    beast = id
    draw()
    check(buttons.length === 15, 'fichas')
  }
}
