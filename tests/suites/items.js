// Ofertas, precios, sinergias, tienda, recargas y migración de guardados.
{
  const ok = check
  const random = Math.random
  function fresh(...ids) {
    hero = 0
    start()
    choices = [ids.shift()]
    choose(0)
    for (const id of ids) give(id)
  }
  function room() {
    enter(1)
    wave()
    walls = []
    r.mobs = []
    p.x = 200
    p.y = 200
    p.inv = 0
    spawn(0, 260, 200)
    r.mobs[0].hp = r.mobs[0].max = 500
    return r.mobs[0]
  }
  function impact() {
    fire(0)
    for (const b of shots) if (b.main) b.x = 260
    projectiles(0)
  }
  try {
    db.ach = {}
    db.seen = {}
    fresh(0)
    const locked = Object.keys(locks).map(Number)
    ok(allItems && locked.every(i => pool().includes(i)), 'todo disponible para probar')
    allItems = false
    ok(!locked.some(i => pool().includes(i)), 'desbloqueos por logro')
    for (let i = 0; i < 300; i++) {
      const ids = offer()
      ok(
        ids.length === 3 && new Set(ids).size === 3 && ids.every(j => loot[j] && !locks.hasOwnProperty(j)),
        'oferta única y habilitada',
      )
    }
    allItems = true
    ok(activeIds.length === new Set(activeIds).size && activeIds.every(i => tiers[loot[i].tier]), 'catálogo')
    ok(oneOfEach().map(price).join() === '3,5,7,10', 'precios')
    give(13)
    ok(oneOfEach().map(price).join() === '1,3,5,8', 'descuento')
    fresh(0, 0, 25, 1)
    ok(!linked('Mautone') && !pool().includes(0) && !p.links.Comida, 'copias y consumibles')
    const sets = {
      Facu: [56, 71, 72],
      Hodor: [16, 33, 37],
      Odella: [22, 23, 48],
      Enzo: [5, 84, 85],
      Sheppard: [54, 57, 61],
      Fahrmut: [59, 62, 63],
      Mautone: [0, 25, 32],
      Colo: [20, 38, 64],
      Andy: [65, 66, 67],
      Belén: [21, 39, 44],
      Fede: [68, 69, 70],
      Musical: [5, 12, 22],
      Comida: [59, 69, 70],
      Tecnología: [2, 4, 11],
      Gaming: [13, 20, 39],
      Transporte: [6, 25, 32],
      Chat: [7, 9, 21],
      Indumentaria: [0, 8, 50],
    }
    for (const [key, ids] of Object.entries(sets)) {
      fresh(...ids)
      ok(linked(key), key)
      checkpoint()
      resume()
      ok(linked(key), 'reanudar ' + key)
    }
    fresh(54) // se fuerza el resultado a continuación con inventario conocido
    p.bag = {}
    p.links = {}
    p.tasted = false
    Math.random = () => 0.5
    give(54)
    give(54)
    ok(p.tasted && !has(54) && p.links['Sheppard'] === 1, 'marca única con inventario vacío')
    give(57)
    give(61)
    give(48)
    ok(linked('Sheppard') && linked('Bebida'), 'dos sinergias de la marca')
    checkpoint()
    resume()
    give(54)
    ok(!linked('Sheppard') && p.tasted && !has(57) && linked('Bebida'), 'pérdida recalculada')
    Math.random = random
    fresh(57)
    draft('gift')
    reroll()
    const saved = choices.join()
    resume()
    reroll()
    ok(state === 'choice' && choices.join() === saved && p.reroll === run.z, 'Munchkin persiste')
    leaveOffer()
    resume()
    ok(state === 'play' && !run.offer, 'oferta resuelta')
    fresh(4)
    enter(run.rooms.findIndex(q => q.kind === 'shop'))
    p.money = 10
    r.stock = [38, 49, 5]
    act()
    choose(0)
    ok(has(4) && p.money === 10 && !r.paid && swapId === 38, 'confirmación antes del cobro')
    choose(0)
    resume()
    ok(
      !has(4) && has(38) && p.money === 10 - price(38) && r.paid && run.buys === 1,
      'reemplazo cobrado una vez',
    )
    fresh(23, 22, 55, 1)
    ok(linked('Odella') && slot('Consumible') === 1 && !pool().includes(55), 'creatina pasiva de Odella')
    room()
    Math.random = () => 0.9
    fire(0)
    ok(Math.abs(shots[0].d - 3.6 * 1.18) < 1e-6, 'daño de creatina')
    finishItems()
    finishItems()
    finishItems()
    checkpoint()
    resume()
    ok(has(55) && linked('Odella'), 'creatina sin vencimiento')
    give(54)
    ok(!has(55) && !linked('Odella'), 'pérdida de creatina')
    fire(0)
    ok(shots[0].d === 3.6, 'se retira el bono')
    Math.random = random
    for (const timer of [0, 1, 2]) {
      fresh(22, 23)
      checkpoint()
      db.save.p.creatine = timer
      db.save.p.bag[timer ? 1 : 55] = 1
      resume()
      resume()
      ok(
        has(55) === 1 && linked('Odella') && has(1) === (timer ? 1 : 0) && !('creatine' in p),
        'migración v19',
      )
    }
    Math.random = random
    fresh(1)
    useItem(true)
    ok(has(1), 'no gastar a vida llena')
    p.hp = 1
    useItem(true)
    resume()
    ok(p.hp === 4 && !has(1), 'curación persistente')
    fresh(9)
    room()
    useItem()
    ok(p.cool[9] === 2, 'recarga')
    wave()
    ok(p.cool[9] === 2, 'oleada sin recarga')
    clearRoom()
    enter(0)
    enter(1)
    ok(p.cool[9] === 1, 'visitas sin recarga')
    fresh(16, 33, 37)
    let target = room()
    target.y += 40
    fire(0)
    let b = shots[0]
    ok(b.breaking && b.d >= 3.6 * 1.15, 'daño Breaking Run')
    projectiles(0.01)
    ok(!b.vy, 'primer tramo recto')
    b.x += 50
    projectiles(0.01)
    ok(b.vy > 0, 'homing de Breaking Run')
    fresh(68, 69, 70)
    room()
    p.aimTime = 1
    fire(0)
    ok(shots[0].size > 3, 'enfoque')
    fresh(65, 66, 67)
    room()
    for (let i = 0; i < 4; i++) impact()
    ok(p.zone?.life === 1.5, 'adhesivo')
    fresh(20, 38, 64)
    room()
    impact()
    ok(p.guard, 'escudo del Colo')
    fresh(59, 62, 63)
    target = room()
    special()
    ok(target.stun > 0, 'empuje')
    fresh(0, 25, 32)
    room()
    dash()
    keys = { arrowright: true }
    player(0.17)
    keys = {}
    ok(
      shots.some(b => b.through > 0),
      'esquiva',
    )
    fresh(48, 22, 23)
    room()
    p.walkCharge = 200
    impact()
    ok(!p.walkCharge, 'onda')
    fresh(21, 39, 44)
    target = room()
    target.hp = 0
    update(0.01)
    ok(p.ball, 'ovillo')
    fresh(57, 61)
    p.tasted = true
    refreshLinks()
    room()
    p.power = 0
    for (let i = 0; i < 3; i++) impact()
    ok(p.finishBonus && p.power >= 8, 'foto finish')
  } finally {
    Math.random = random
  }
}

// Cada rareza tiene de dónde sortear, y la mesa del D20 siempre encuentra un pasivo.
for (const tier of Object.keys(tiers)) {
  const ids = activeIds.filter(i => loot[i].tier === tier)
  check(ids.length >= 4, 'pocos objetos de rareza ' + tier)
  check(ids.filter(i => loot[i].kind === 'Pasivo').length >= 3, 'pocos pasivos de rareza ' + tier)
}
