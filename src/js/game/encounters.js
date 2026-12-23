function speaker() {
  const me = heroes[hero].name
  if (r.kind === 'home') {
    const host = pals[run.z]
    if (host !== me) return host
    return inHub() ? 'Burger Vilas' : 'Guille'
  }
  if (r.kind === 'friend') {
    const host = r.guest || 'Mautone'
    if (host !== me) return host
    return hero === HERO.mautone ? 'Fede' : 'Mautone'
  }
  if (r.kind === 'shop') return hero === HERO.facu ? 'Autoservicio' : 'Facu'
  return null
}

// Con qué nombre quedó guardado el historial de charlas antes de los cambios.
const storedName = { Sheppard: 'Fede', Fede: 'Fede C' }
function rollLine(name) {
  const history = (db.dialogues ??= {})
  const pool = lines[name]
  const record = (history[storedName[name] ?? name] ??= { left: [], last: -1 })
  if (!record.left.length || record.size !== pool.length) {
    record.size = pool.length
    record.left = pool.map((_, i) => i)
  }
  const options = record.left.filter(i => i !== record.last)
  const i = name === 'Guille' && record.last === -1 ? 0 : pick(options.length ? options : record.left)
  record.left.splice(record.left.indexOf(i), 1)
  record.last = i
  return i
}

function dialogue() {
  const pool = lines[speaker()] || lines.Odella
  return pool[r.line] || pool[0]
}

function act(hostOnly = false) {
  if (state !== 'play' || !r.clear) return
  if (!hostOnly && hasDiceTable() && (r.paid || dist(p, diceTable) < 65)) return openDice()
  if (canDuel() && dist(p, duelDesk) < 65) return talkDuelist()
  if (r.kind === 'boss') {
    if (memoOpen) {
      memoOpen = false
      return
    }
    if (dist(p, portal) < 42) nextFloor()
    return
  }
  if (!isCalm() || r.paid) {
    pet()
    return
  }
  if (r.kind === 'shop') {
    if (!r.stock) {
      draft('shop')
      r.stock = choices
      checkpoint()
    } else {
      const valid = pool()
      for (let j = 0; j < r.stock.length; j++) {
        if (!valid.includes(r.stock[j])) r.stock[j] = drawLoot(valid.filter(i => !r.stock.includes(i)))
      }
      checkpoint()
      choices = r.stock
      eventType = 'shop'
      mode('choice')
    }
  }
  if (r.kind === 'friend') {
    let id = [0, 1, 2].find(i => !p.cats.includes(i))
    if (id !== undefined) {
      p.cats.push(id)
      pets.push({ x: p.x, y: p.y, id, cd: 0.2 })
      r.paid = true
      toast(cats[id] + ' se suma a la banda')
      tone(490, 0.22, 'triangle', 0.08, 880)
      if (p.cats.length === 3) award(GOAL.banda)
      checkpoint()
    } else draft('gift')
  }
  if (r.kind === 'home') {
    if (!run.z) mode('deal')
    else draft('gift')
  }
}

const diceTable = { x: 524, y: 246 }
const dicePrice = 5
const hasDiceTable = () => r.kind === 'friend' && r.d20 && !r.roll

function openDice() {
  if (state === 'play' && hasDiceTable()) mode('dice')
}

function rollD20() {
  if (state !== 'dice' || !hasDiceTable() || p.money < dicePrice) return
  p.money -= dicePrice
  r.roll = 1 + Math.floor(Math.random() * 20)
  anim.screen = 0
  buttons = []
  cursor = 0
  tone(360, 0.3, 'triangle', 0.06, 960)
  if (r.roll === 1) {
    const loss = Math.min(2, p.money)
    p.money -= loss
    r.result = loss
      ? 'Pifia crítica · Perdiste ' + loss + ' extra'
      : 'Pifia crítica · Te quedaste sin monedas'
  } else if (r.roll <= 7) r.result = 'Fallaste la tirada'
  else if (r.roll <= 12 && p.hp < p.max) {
    heal(1)
    r.result = 'Descanso corto · +1 vida'
  } else if (r.roll <= 16) {
    const coins = r.roll <= 12 ? dicePrice : 8
    p.money += coins
    r.result = 'Recompensa · +' + coins + ' monedas'
  } else {
    const tier = r.roll === 20 ? 'Legendario' : 'Épico'
    const id = pick(pool().filter(i => loot[i].tier === tier && loot[i].kind === 'Pasivo'))
    if (id == null) {
      const coins = tiers[tier].cost
      p.money += coins
      r.result = 'Colección completa · +' + coins + ' monedas'
    } else {
      give(id, true)
      r.prize = id
      r.result = tier + ' · ' + loot[id].name
    }
  }
  // La animación revela una tirada ya liquidada. Recargar no da otra oportunidad.
  checkpoint()
}
