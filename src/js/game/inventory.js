const has = id => p.bag[id] || 0
const copies = () => stackable.filter(id => has(id) === 1)
const shopPrice = cost => (has(ITEM.partner) ? Math.ceil(cost / 2) : cost)
const price = id => shopPrice(Math.max(1, tiers[loot[id].tier].cost - 2 * has(ITEM.emulador)))
const equipment = () =>
  Object.keys(p.bag)
    .map(Number)
    .concat(p.tasted ? [ITEM.espermatrago] : [])
const slotIds = Object.fromEntries(
  ['Activable', 'Consumible'].map(k => [k, activeIds.filter(i => loot[i].kind === k)]),
)
const slot = kind => slotIds[kind].find(has)
const linked = key => (p.links?.[key] || 0) >= 3
const combo = key => combos[key].ids.every(has)

let swapId = null
function refreshLinks() {
  const old = p.links || {}
  p.links = {}
  for (const id of equipment()) {
    if (loot[id].kind === 'Consumible') continue
    for (const key of [loot[id].owner, loot[id].type]) {
      if (key in bonuses) p.links[key] = (p.links[key] || 0) + 1
    }
  }
  for (const key in bonuses) {
    if (linked(key) && !(old[key] >= 3)) {
      award(GOAL.deRebote)
      toast(bonuses[key][0] + ' · ' + bonusText(key))
    }
    if (linked(key) && p.lastLost === key) delete p.lastLost
    if (!linked(key) && old[key] >= 3) {
      p.lastLost = key
      toast('Sinergia perdida · ' + bonuses[key][0])
    }
  }
}

function collection() {
  // Los objetos originales llegan hasta el 23.
  if (activeIds.every(i => i >= 24 || db.seen[i])) award(GOAL.coleccionista)
  if (activeIds.every(i => db.seen[i])) award(GOAL.inventarioLleno)
}

function equip(i) {
  const kind = loot[i].kind
  if (kind === 'Activable' || kind === 'Consumible') {
    const prev = slot(kind)
    if (prev != null) delete p.bag[prev]
  }
  if (i === ITEM.herramienta) {
    p.tool = 0
    p.toolWait = 0
  }
  db.seen[i] = 1
  p.bag[i] = has(i) + 1
  if (i === ITEM.burgerVilas) {
    p.burger = true
    p.max += 2
    heal(2)
  }
  if (i === ITEM.barraOdella) {
    p.max++
    heal(1)
  }
  for (const [key, { ids, name, text }] of Object.entries(combos))
    if (ids.includes(i) && combo(key)) {
      award(GOAL.deRebote)
      toast(name + ' · ' + text)
    }
}

function give(i, reward = false) {
  if (!loot[i]) return
  db.seen[i] = 1
  if (i === ITEM.espermatrago) gamble()
  else {
    toast(items[i].join(' · '))
    equip(i)
    if (reward && has(ITEM.nexus) && p.premium !== run.z && copies().includes(i)) {
      p.premium = run.z
      equip(i)
      toast('NexusMods · ' + items[i][0] + ' ×2')
    }
  }
  refreshLinks()
  updateLamp()
  collection()
  tone(523, 0.26, 'triangle', 0.06, 1046)
}

function gamble() {
  p.tasted = true
  const stakes = Object.keys(p.bag).flatMap(id => Array(has(id)).fill(+id))
  if (Math.random() < 0.5) {
    const ids = pool().filter(i => loot[i].kind === 'Pasivo'),
      won = []
    while (ids.length && won.length < 2) {
      const i = drawLoot(ids)
      ids.splice(ids.indexOf(i), 1)
      won.push(items[i][0])
      equip(i)
    }
    toast('Ganaste · ' + (won.join(' + ') || 'Sin pasivos disponibles'))
  } else if (stakes.length) {
    const i = pick(stakes)
    if (!--p.bag[i]) delete p.bag[i]
    if (i === ITEM.burgerVilas || i === ITEM.barraOdella) {
      p.max -= i === ITEM.burgerVilas ? 2 : 1
      p.hp = Math.min(p.hp, p.max)
    }
    if (i === ITEM.teclaEnter) p.enterCount = 0
    if (i === ITEM.fernet) p.fernet = false
    if (i === ITEM.joystickTryhard) p.streak = 0
    toast('Perdiste · ' + items[i][0])
  } else toast('No tenías nada que perder')
  ttl = 4
}

function slotWait(id) {
  if (id === ITEM.herramienta) return Math.ceil(p.toolWait * 10) / 10 || 0
  return id === ITEM.munchkin && p.reroll === run.z ? 'PISO' : p.cool[id] || 0
}
