function fresh(id = HERO.hodor) {
  hero = id
  start()
  choices = [ITEM.corteVikingo]
  choose(0)
}
const visitKind = kind => enter(run.rooms.findIndex(room => room.kind === kind))

// Ni el presentador de la sala ni la mesa del D20 duplican al personaje jugable.
for (let id = 0; id < heroes.length; id++) {
  fresh(id)
  for (run.z = 0; run.z < zones.length; run.z++) {
    floor()
    for (const kind of ['home', 'shop', 'friend']) {
      visitKind(kind)
      check(speaker() !== heroes[id].name && dialogue()[0], 'sustituto de ' + heroes[id].name)
      if (kind === 'friend') r.d20 = true
      const original = actor
      const cast = []
      actor = i => cast.push(i)
      draw()
      if (kind === 'home' && !run.z) {
        act()
        draw()
        check(dialogue().length === 5, 'contrato disponible')
        mode('play')
      }
      actor = original
      check(cast.filter(i => i === heroSprite(id)).length === 1, 'duplicado ' + id + ' en ' + kind)
    }
  }
}

// El servicio es opcional, independiente de Munchkin y no suma al logro de compras.
for (const service of ['heal', 'roll']) {
  fresh()
  visitKind('shop')
  give(ITEM.munchkin)
  act()
  p.money = 4
  p.hp = p.max - 2
  shopService(service)
  check(p.money === 4 && !r.service, 'sin fondos')
  p.money = 20
  p.hp = p.max
  shopService('heal')
  check(!r.service && p.money === 20, 'botiquín a vida completa')
  p.hp -= 3
  const old = [...choices]
  shopService(service)
  check(p.hp === p.max - (service === 'heal' ? 1 : 3), 'curación')
  if (service === 'roll')
    check(new Set([...old, ...choices]).size === 6, 'tres artículos nuevos')
  check(!run.buys && !r.paid && p.money === 15 && p.reroll == null, 'servicio separado')
  const stock = choices.join()
  resume()
  check(state === 'choice' && eventType === 'shop' && choices.join() === stock, 'oferta guardada')
  leaveOffer()
  enter(1)
  visitKind('shop')
  act()
  shopService('heal')
  shopService('roll')
  check(choices.join() === stock && p.money === 15 && r.service === service, 'exclusión por piso')
  reroll()
  check(p.reroll === run.z && p.money === 15, 'Munchkin independiente')
  const cost = price(choices[0])
  choose(0)
  if (swapId != null) choose(0)
  act()
  check(state === 'play' && run.buys === 1 && p.money === 15 - cost, 'una sola compra')
  run.z++
  floor()
  visitKind('shop')
  check(!r.service, 'nuevo piso')
}

const random = Math.random
for (const value of [0.19999, 0.2]) {
  Math.random = () => value
  fresh()
  Math.random = random
  visitKind('friend')
  check(r.d20 === (value < 0.2), 'umbral del D20')
}
for (let n = 1; n <= 20; n++) {
  fresh()
  visitKind('friend')
  r.d20 = true
  p.hp = p.max - 1
  p.money = 4
  Object.assign(p, diceTable)
  act()
  rollD20()
  check(state === 'dice' && !r.roll && p.money === 4, 'tirada sin fondos')
  p.money = 10
  Math.random = () => (n - 0.5) / 20
  rollD20()
  Math.random = random
  draw()
  anim.screen = 1
  draw()
  check(r.roll === n && !r.paid && !hasDiceTable(), 'mesa independiente ' + n)
  check(p.money === (n === 1 ? 3 : n >= 13 && n <= 16 ? 13 : 5), 'saldo ' + n)
  if (n >= 8 && n <= 12) check(p.hp === p.max, 'descanso')
  if (n >= 17) check(has(r.prize) && loot[r.prize].tier === (n === 20 ? 'Dorado' : 'Épico'), 'premio')
  const balance = p.money
  rollD20()
  resume()
  openDice()
  check(state === 'play' && r.roll === n && p.money === balance, 'una tirada incluso al continuar')
  act()
  check(r.paid && p.cats.length === 2, 'el amigo sigue dando el gato')
}
fresh(HERO.colo)
visitKind('friend')
r.d20 = true
act()
act()
check(state === 'dice', 'dados disponibles después del gato')
goBack()
check(state === 'play' && hasDiceTable(), 'cancelar sin gastar')
