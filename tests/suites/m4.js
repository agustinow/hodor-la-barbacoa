// M4 de Airsoft: cadencia por personaje y tiempo de carga a 30, 60 y 120 Hz.
{
  const ok = check
  function init(id, m4) {
    held = false
    keys = {}
    sticks = {}
    hero = id
    start()
    choices = [26]
    choose(0)
    enter(1)
    walls = []
    r.clear = r.pending = false
    r.mobs = []
    p.x = 200
    p.y = 150
    ok(pool().includes(73), 'M4 disponible')
    if (m4) {
      give(73)
      ok(!pool().includes(73), 'M4 única')
    }
  }
  for (let i = 0; i < HERO.facu; i++) {
    const interval = m4 => {
      init(i, m4)
      keys.arrowright = true
      player(0.01)
      ok(i === HERO.fedeC ? p.snapshot : shots.length > 0, 'Disparo')
      return p.cd
    }
    ok(Math.abs(interval(false) / interval(true) - 1.25) < 1e-8, 'Cadencia ' + i)
  }
  give(25)
  give(32)
  ok(linked('Mautone'), 'Afinidad con Mautone')
  checkpoint()
  resume()
  ok(has(73) && linked('Mautone'), 'Guardar y reanudar M4')
  for (let m4 of [false, true]) {
    for (let hz of [30, 60, 120]) {
      init(HERO.facu, m4)
      const dt = 1 / hz,
        secs = m4 ? 1.12 : 1.4
      keys.arrowright = true
      let n = 0
      while (p.charge < 1 && n < 2 * hz) {
        player(dt)
        n++
      }
      ok(n === Math.ceil(secs * hz) && !shots.length, 'Tiempo de carga ' + n)
      player(dt)
      keys = {}
      player(dt)
      const b = shots[0]
      ok(b.speed === 760 && b.d === (b.crit ? 56 : 28) && b.range === 380, 'Fuerza máxima')
      ok(Math.abs(p.cd - 0.216) < 1e-6, 'M4 de Facu únicamente acelera la carga')
    }
    init(HERO.facu, m4)
    prepareKick(0)
    player(0.01)
    const b = shots[0]
    ok(b && b.speed === 260 && b.d === (b.crit ? 10 : 5), 'Toque sin espera')
    for (let j = 0; j < 70; j++) projectiles(0.01)
    ok(b.loose && Math.abs(b.x - 335) < 3, 'Toque corto recuperable')
  }
}
