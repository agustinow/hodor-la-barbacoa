// Perfil v1, rutas, jefes, enemigos, poderes, efecto de cada objeto y combos.
{
  check(
    activeIds.length === 76 && goals.length === 20 && heroes.length === 11 && layouts.length === 16,
    'catálogos',
  )
  check(Object.values(lines).flat().length === 77, 'diálogos')
  db = JSON.parse(readText('tests/fixtures/perfil-v1.json'))
  resume()
  check(!db.save && state === 'title' && db.memories === 3 && db.wins === 1, 'perfil sin partida obsoleta')
  db.ach = {}
  db.seen = {}
  db.bosses = 0
  db.sound = false
  hero = 0
  hard = false
  for (let z = 0; z < 5; z++)
    for (let alt of zones[z].alt ? [false, true] : [false]) {
      start()
      choose(0)
      run.z = z
      floor()
      run.alt = alt
      check(
        new Set(run.rooms.filter(q => ['trial', 'fight'].includes(q.kind)).map(q => q.layout)).size === 4,
        'repetición',
      )
      run.rooms.forEach((q, i) =>
        q.links.forEach((j, d) => {
          if (j >= 0) check(run.rooms[j].links[(d + 2) % 4] === i, 'ruta')
        }),
      )
      enter(3)
      let name = bossName()
      resume()
      check(bossName() === name && run.alt === alt, 'jefe guardado')
      wave()
      draw()
      const e = r.mobs[0]
      for (let phase of [0, 1]) {
        p.inv = 999
        bad = []
        e.gate = 0
        for (let j = 0; j < 5; j++) {
          e.x = 320
          e.y = 121
          e.tell = e.dash = e.fire = 0
          brain(e, 0.01)
          drawEnemy(e)
        }
        check(bad.length && e.phase >= 5, 'patrón ' + name)
        hit(e, 9999)
        if (!phase) check(e.awake && e.hp > 0 && e.gate > 0, 'segunda fase')
      }
      r.mobs.forEach(q => hit(q, 999))
      update(0.01)
      if (z === 2 && !alt) {
        check(!r.clear && r.mobs.length > 0 && r.mobs.every(q => q.pup), 'crías tras el jefe')
        r.mobs.forEach(q => hit(q, 999))
        update(0.01)
      }
      check(r.clear && db.save.rooms[3].clear, 'fin ' + name)
    }
  check(db.ach[18] && unlock(3) && db.bosses === 511, 'registro de jefes')
  start()
  choose(0)
  run.z = 4
  for (let i = 0; i < 20; i++) {
    floor()
    check(!run.alt, 'jefe final único')
  }
  Object.assign(run.p.bag, { 14: 2 })
  run.offer = { type: 'gift', ids: [14, 3] }
  Object.assign(run.rooms[1], { stock: [5, 14], prize: 14 })
  checkpoint()
  resume()
  const renewed = [run.offer.ids[0], run.rooms[1].stock[1], run.rooms[1].prize]
  check(renewed.every(id => id === 83) && !has(14) && has(83) === 2, 'partida con Carta Misteriosa')
  delete run.offer
  checkpoint()
  db.save.alt = true
  resume()
  check(!run.alt && bossName() === 'Soporte de Riot', 'partida vieja con el jefe quitado')
  db.save = null
  start()
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  p.inv = 999
  for (let k = 0; k <= 12; k++)
    if (k !== 6) {
      r.mobs = []
      spawn(k, 320, 140)
      let e = r.mobs[0]
      e.fire = 0
      brain(e, 0.01)
      drawEnemy(e)
      check(e.hp > 0 && Number.isFinite(e.x + e.y) && e.phase === 1, 'enemigo ' + k)
    }
  for (let h = 0; h < heroes.length; h++) {
    hero = h
    start()
    choices = [3]
    choose(0)
    enter(1)
    wave()
    if (h === HERO.facu) fire(0)
    if (h === HERO.sheppard) p.hp--
    special()
    draw()
    check(
      p.max === heroes[h].lives && JSON.stringify(p.cats) === (h === 0 ? '[0]' : '[]') && p.power < 100,
      'poder ' + h,
    )
    finish(true)
  }
  hero = 0
  start()
  choose(0)
  for (let z = 0; z < 3; z++) {
    run.z = z
    floor()
    p.money = 10
    enter(run.rooms.findIndex(q => q.kind === 'shop'))
    act()
    choose(0)
    if (swapId != null) choose(0)
    enter(run.rooms.findIndex(q => q.kind === 'trial'))
    clearRoom()
    for (let j = 0; j < 100; j++) update(0.01)
    choose(0)
    if (swapId != null) choose(0)
  }
  check(unlock(4) && unlock(5), 'compras y desafíos')
  const setup = i => {
    hero = 0
    start()
    choices = [3]
    choose(0)
    enter(1)
    p.links = {}
    p.tasted = false
    p.burger = false
    p.bag = i === 17 ? { 3: 1 } : {}
    p.hp = 3
    p.x = 200
    p.y = 190
    p.inv = 0
    r.pending = false
    r.mobs = []
    walls = []
    spawn(2, 250, 190)
    r.mobs[0].hp = 200
    if (i === ITEM.espermatrago) {
      icon(i, 50, 50, 40)
      return
    }
    give(i)
    icon(i, 50, 50, 40)
    check(db.seen[i] && has(i), 'objeto ' + i)
  }
  const shoot = (x = 250) => {
    const e = r.mobs[0]
    e.x = x
    fire(0)
    const b = shots[0]
    b.crit = true
    b.x = x
    projectiles(0)
    return 200 - e.hp
  }
  const tests = [
    () => Math.abs(dashCD() - 1.08) < 1e-9,
    () => {
      useItem(true)
      return p.max === 6 && p.hp === 6
    },
    () => {
      keys = { arrowright: true }
      player(0.01)
      keys = {}
      return p.cd <= 0.181
    },
    () => shoot() > 4,
    () => {
      useItem()
      fire(0)
      return shots.length === 2
    },
    () => {
      spawn(0, 280, 190)
      shoot()
      return fx.some(f => f.u === 280)
    },
    () => {
      fire(pi)
      shots[0].x = 28
      projectiles(0.01)
      return shots[0].vx > 0
    },
    () => {
      fire(0)
      return shots[0].through === 1
    },
    () => {
      p.shots = 4
      return shoot() > 10
    },
    () => {
      useItem()
      hurt()
      return p.hp === 3 && !p.shield
    },
    () => {
      keys = { arrowright: true, arrowdown: true }
      player(0.01)
      keys = {}
      projectiles(0.01)
      return slot('Activable') == null && shots[0].vx > shots[0].vy
    },
    () => {
      if (has(38)) useItem()
      fire(0)
      return shots[0].crit
    },
    () => {
      dash()
      return r.mobs[0].hp === 195
    },
    () => {
      enter(3)
      wave()
      hit(r.mobs[0], 999)
      r.mobs[0].gate = 0
      hit(r.mobs[0], 999)
      clearRoom()
      return p.money === 2 && r.coins.length === 3
    },
    null, // ID 14 retirado
    null, // ID 15 retirado
    () => {
      p.hp = 1
      hurt()
      return p.hp === 3 && p.revives === 1
    },
    () => {
      useItem(true)
      return has(3) === 2
    },
    () => {
      pets[0].cd = 0
      friends(0.01)
      return pets[0].cd === 0.78 / 1.75
    },
    null, // ID 19 retirado
    () => {
      shoot()
      return shots.length === 2
    },
    () => {
      keys = { arrowright: true }
      player(0.01)
      keys = {}
      return p.burst > 0
    },
    () => {
      p.crits = 11
      shoot()
      return p.hp === 4
    },
    () => shoot() > 5,
    () => {
      p.power = 0
      useItem(true)
      return p.power === 40
    },
    () => {
      hurt()
      return Math.abs(p.inv - 1.46) < 0.001
    },
    () => p.max === 8 && p.hp === 5,
    null, // ID 27 retirado
    null, // ID 28 retirado
    () => {
      r.kind = 'trial'
      r.clear = true
      useItem(true)
      return p.hp === 5
    },
    () => {
      shoot()
      return shots[0].d > 5
    },
    () => {
      useItem()
      return p.remote === 1.5
    },
    () => {
      dash()
      return p.dash > 0.16
    },
    () => {
      hurt()
      return shots.length === 10
    },
    () => {
      enter(3)
      return p.shield === 1
    },
    () => {
      p.focused = 2
      fire(0)
      return shots.length === 3
    },
    null, // ID 36 retirado
    () => {
      return shoot(420) > 5
    },
    () => {
      if (has(38)) useItem()
      fire(0)
      return shots[0].crit
    },
    () => {
      p.hp = 2
      return shoot() > 5
    },
    () => {
      pets[0].cd = 0
      friends(0.01)
      return pets[0].cd === 0.52
    },
    null, // ID 41 retirado
    null, // ID 42 retirado
    () => {
      dodged()
      if (p.shield) return false
      p.dodged = false
      dodged()
      return p.shield === 1
    },
    () => {
      dodged()
      return p.riposte === 1.7
    },
    null, // ID 45 retirado
    null, // ID 46 retirado
    null, // ID 47 retirado
    () => {
      p.dc = 1
      dodged()
      return p.dc === 0.45
    },
    () => {
      useItem(true)
      return p.max === 7 && p.hp === 4
    },
    () => {
      const shot = () => {
        bullet(bad, p, 0, 10, 1, red)
        projectiles(0)
      }
      shot()
      if (!r.soaked || p.hp !== 3) return false
      p.inv = 0
      shot()
      return p.hp === 2
    },
    () => {
      p.shots = 4
      fire(0)
      if (shots.length !== 1) return false
      fire(0)
      return shots.filter(b => b.seek).length === 2
    },
    () => {
      dodged()
      dodged()
      if (shots.some(b => !b.donut)) return false
      shots = shots.filter(b => b.donut)
      if (shots.length !== 8) return false
      projectiles(0.21)
      return r.mobs[0].hp === 196
    },
    () => {
      const oldKeys = keys,
        oldStick = sticks.left
      function speed(bag, stick = null) {
        p.x = 200
        p.y = 190
        p.bag = bag
        keys = { d: true }
        sticks.left = stick
        player(0.02)
        return Math.hypot(p.x - 200, p.y - 190) / 0.02
      }
      try {
        const near = (a, b) => Math.abs(a - b) < 0.001
        const cd = dashCD()
        return (
          !pool().includes(53) &&
          near(speed({}), 140) &&
          dashCD() === cd &&
          near(speed({ 53: 1 }), 161) &&
          near(speed({ 0: 1 }), 151.2) &&
          near(speed({ 0: 1, 53: 1 }), 172.2) &&
          near(speed({ 53: 1 }, { a: 0, b: 0, x: 25, y: 25 }), 161) &&
          near(speed({ 53: 1 }, { a: 0, b: 0, x: 12.5, y: 0 }), 80.5)
        )
      } finally {
        keys = oldKeys
        sticks.left = oldStick
      }
    },
    () => {
      check(pool().includes(ITEM.espermatrago), 'apuesta sin equipo')
      p.bag = { 3: 2 }
      check(pool().includes(ITEM.espermatrago), 'apuesta disponible')
      give(ITEM.espermatrago)
      check(
        has(3) === 1 && !has(ITEM.espermatrago) && db.seen[ITEM.espermatrago],
        'pérdida de una copia al 50%',
      )
      p.bag = { 26: 1 }
      p.hp = p.max = 8
      give(ITEM.espermatrago)
      check(p.hp === 6 && p.max === 6 && !Object.keys(p.bag).length, 'vida máxima')
      p.bag = { 50: 1, 52: 1 }
      give(ITEM.espermatrago)
      check(!combo('abrigo'), 'sinergia desactivada')
      Math.random = () => 0.499999
      give(ITEM.espermatrago)
      return Object.keys(p.bag).length === 3 && !has(ITEM.espermatrago) && notice.startsWith('Ganaste')
    },
  ]
  tests.push(
    () => {
      useItem(true)
      return has(55) === 1 && slot('Consumible') == null && shoot() > 4
    },
    () => {
      useItem()
      itemTick(0.1)
      return p.hp === 4 && p.cool[56] === 4
    },
    () => {
      draft('gift')
      const old = choices
      reroll()
      return (
        p.reroll === run.z &&
        choices.some((i, j) => i !== old[j]) &&
        choices.every((i, j) => loot[i].tier === loot[old[j]].tier)
      )
    },
    () => {
      useItem()
      itemTick(0.1)
      return r.mobs[0].hp === 192
    },
    () => {
      p.seeds = 4
      shoot()
      return shots.length === 2
    },
    () => {
      useItem(true)
      return p.whey === 15 && shoot() > 5
    },
    () => {
      finishItems()
      special()
      return p.puddle?.life === 4
    },
    () => {
      itemTick(0.1)
      return p.solo === 6
    },
    () => {
      shoot()
      return p.streak === 1
    },
    () => {
      give(38)
      fire(0)
      return shots[0].crit
    },
    () => {
      give(3, true)
      return has(3) === 2
    },
    () => {
      hurt()
      return p.smoke?.life === 3
    },
    () => {
      p.fan = 3
      fire(0)
      return r.mobs[0].x > 250
    },
    () => {
      p.sight = 0
      useItem()
      return r.mobs[0].frozen === 3 && p.cool[ITEM.camara] === 3
    },
    () => shoot() > 4.4,
    () => {
      spawn(0, 270, 190)
      const e = r.mobs[1],
        hp = e.hp
      r.mobs[0].hp = 1
      shoot()
      return e.hp < hp
    },
  )
  tests.push(
    () => {
      hit(r.mobs[0], 999)
      return p.meal
    },
    () => {
      dash()
      return p.boots
    },
    () => airsoftRate() === 1.25,
    () => {
      p.sight = 0
      updateLamp()
      return litByLamp(r.mobs[0])
    },
    () => coffeeRate() === 1.15,
    () => {
      shoot()
      return r.mobs[0].glue > 0
    },
    () => oneOfEach().map(price).join() === '2,3,4,5',
    () => {
      useItem()
      return p.tool === 1 && p.toolWait === 1
    },
    () => {
      const [e] = r.mobs,
        hp = e.hp
      hit(e, 1)
      return Math.abs(hp - e.hp - (100 + e.armor) / (100 + e.armor / 4)) < 1e-9
    },
    () => {
      const [e] = r.mobs,
        boost = () => mainBoost({ origin: e }, e, false)
      e.hp = e.max / 2
      if (boost() !== 1) return false
      e.hp--
      return boost() === 1.25
    },
    () => {
      finish(true)
      draw()
      const secret = state === 'secret'
      buttons[0].fn()
      return secret && state === 'win'
    },
    () => p.max === heroes[hero].lives + 1 && Math.abs(shotDamage() / heroes[hero].damage - 1.1) < 1e-9,
    () => {
      const at = orbit(0)
      for (const gap of [17, 19]) bullet(bad, { x: at.x, y: at.y + gap }, 0, 1, 1, red)
      projectiles(0)
      return bad.length === 1
    },
    () => Math.abs(shotDelay() - 0.216 / 1.1) < 1e-9,
    () => {
      for (let j = 0; j < 4; j++) fire(0)
      return shots.length === 5 && !shots.at(-1).main
    },
    () => {
      p.dc = 1
      hit(r.mobs[0], 9999)
      return p.dc === 0
    },
  )
  const random = Math.random
  for (const i of activeIds) {
    setup(i)
    Math.random = () => ([11, 38].includes(i) ? 0.15 : 0.5)
    try {
      check(tests[i](), items[i][0])
    } finally {
      Math.random = random
    }
  }
  check(db.ach[9] && db.ach[19], 'colección')
  for (const [j, { ids, name }] of Object.values(combos).entries()) {
    setup(ids[0])
    ids.slice(1).forEach(give)
    check(ids.every(has), name)
    if (j === 0) {
      p.shots = 2
      fire(0)
      const b = shots.find(q => q.wave)
      b.x = 612
      projectiles(0.01)
      check(b.vx < 0 && b.bounce === 3, name)
    }

    if (j === 1) {
      pets[0].cd = 0
      bullet(bad, pets[0], 0, 100, 1, red)
      friends(0.01)
      check(!bad.length, name)
    }
    if (j === 3) {
      const incoming = () => {
        bullet(bad, p, 0, 10, 1, red)
        projectiles(0)
      }
      p.dc = 0.7
      incoming()
      check(p.hp === 3 && p.dc === 0.7 && shots.filter(b => b.donut).length === 8, name)
      p.inv = 0
      incoming()
      check(p.hp === 2 && shots.length === 8, 'una absorción por sala')
    }
    if (j === 2) {
      p.focused = 2
      fire(0)
      check(shots.length === 11, name)
    }
  }
  for (let j = 0; j < 10; j++) {
    p.dodged = false
    dodged()
  }
  check(db.ach[17] && db.ach[13] && !pool().includes(46) && !pool().includes(47), 'desbloqueos')
}
