function speaker() {
  return r.kind === 'home'
    ? pals[run.z]
    : r.kind === 'friend'
      ? r.guest || 'Mautone'
      : r.kind === 'shop'
        ? 'Facu'
        : null
}

function rollLine(name) {
  const history = (db.dialogues ??= {})
  const pool = lines[name]
  const record = (history[name === 'Fede S' ? 'Fede' : name] ??= { left: [], last: -1 })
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
  if (hero === HERO.facu && r.kind === 'shop')
    return ['Dejá la plata en la caja, fui a jugar.', 'La caja está abierta. Te tengo fe.']
  const pool = lines[speaker()] || lines.Odella
  return pool[r.line] || pool[0]
}

function act() {
  if (state !== 'play' || !r.clear) return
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
