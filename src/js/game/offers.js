function pool() {
  return activeIds.filter(
    i =>
      (allItems || !(i in locks) || db.ach[locks[i]]) &&
      (!has(i) || (stackable.includes(i) && has(i) < 2)) &&
      (i !== ITEM.pirateria || copies().length) &&
      (i !== ITEM.barrita || !p.bar) &&
      (i !== ITEM.burgerVilas || !p.burger) &&
      (![ITEM.garra, ITEM.atun].includes(i) || p.cats.length),
  )
}

function drawLoot(ids) {
  const available = Object.keys(tiers).filter(k => ids.some(i => loot[i].tier === k))
  let n = Math.random() * available.reduce((s, k) => s + tiers[k].weight, 0)
  const tier = available.find(k => (n -= tiers[k].weight) < 0)
  return pick(ids.filter(i => loot[i].tier === tier))
}

function offer(count = 3, ids = pool()) {
  const result = []
  while (ids.length && result.length < count) {
    const id = drawLoot(ids)
    result.push(id)
    ids.splice(ids.indexOf(id), 1)
  }
  return result
}

function draft(type, count = 3, ids = pool()) {
  choices = offer(count, ids)
  eventType = type
  mode('choice')
  if (type !== 'shop') {
    run.offer = { type, ids: choices }
    checkpoint()
  }
}

function reroll() {
  if (state !== 'choice' || !has(ITEM.munchkin) || p.reroll === run.z) return
  const ids = pool().filter(id => !choices.includes(id))
  const next = choices.map(i => {
    const alt = pick(ids.filter(k => loot[k].tier === loot[i].tier))
    if (alt == null) return i
    ids.splice(ids.indexOf(alt), 1)
    return alt
  })
  if (next.every((v, i) => choices[i] === v)) return toast('No hay alternativas de la misma rareza')
  p.reroll = run.z
  swapId = null
  choices = next
  if (eventType === 'shop') r.stock = choices
  run.offer = { type: eventType, ids: choices }
  checkpoint()
  toast('Munchkin · Oferta renovada')
}

function choose(i) {
  const id = choices[i]
  if (state !== 'choice' || id == null) return
  const cost = price(id),
    kind = loot[id].kind
  if (eventType === 'shop' && p.money < cost) return toast('Te faltan monedas')
  if (['Activable', 'Consumible'].includes(kind) && slot(kind) != null && swapId !== id) {
    swapId = id
    return toast('Reemplazar ' + items[slot(kind)][0] + ' · Volvé a elegir para confirmar')
  }
  if (eventType === 'shop') {
    p.money -= cost
    run.buys = (run.buys || 0) + 1
    if (run.buys === 3) award(GOAL.admin)
  }
  give(id, true)
  delete run.offer
  if (eventType !== 'starter') r.paid = true
  mode('play')
  checkpoint()
}

function leaveOffer() {
  if (eventType !== 'shop') r.paid = true
  delete run.offer
  mode('play')
  checkpoint()
}

// El servicio se paga aparte y no consume la compra del objeto.
const serviceCost = () => shopPrice(5)
function shopService(kind) {
  if (state !== 'choice' || eventType !== 'shop' || r.paid || r.service) return
  if (p.money < serviceCost()) return toast('Te faltan monedas')
  if (kind === 'heal') {
    if (p.hp >= p.max) return toast('Ya tenés toda la vida')
    heal(2)
  } else if (kind === 'roll') {
    const ids = pool().filter(id => !choices.includes(id))
    if (ids.length < choices.length || !choices.length) return toast('No hay suficientes objetos nuevos')
    choices = offer(choices.length, ids)
    r.stock = choices
    anim.cards = 0
  } else return
  swapId = null
  cursor = 0
  wait = 0.18
  p.money -= serviceCost()
  r.service = kind
  run.offer = { type: 'shop', ids: choices }
  checkpoint()
  tone(660)
}
