// Guardar y retomar una partida, con los arreglos para las de versiones anteriores.
function checkpoint() {
  db.save = JSON.parse(JSON.stringify(run))
  save()
}

// El Escudo Hyliano reemplazó a la Carta Misteriosa, que era el 14.
function renewShield() {
  const old = 14,
    renew = id => (id === old ? ITEM.escudoHyliano : id)
  if (run.offer) run.offer.ids = run.offer.ids.map(renew)
  for (const room of run.rooms) {
    if (room.stock) room.stock = room.stock.map(renew)
    if (room.prize === old) room.prize = ITEM.escudoHyliano
  }
  const { bag } = run.p
  if (!bag[old]) return false
  bag[ITEM.escudoHyliano] = bag[old]
  delete bag[old]
  db.seen[ITEM.escudoHyliano] = 1
  return true
}

// Fede S pasó a llamarse Sheppard y Fede C quedó como Fede.
function renameFedes() {
  const renamed = { 'Fede S': 'Sheppard', 'Fede C': 'Fede' }
  for (const room of run.rooms) if (room.guest in renamed) room.guest = renamed[room.guest]
  const { links, lastLost } = run.p
  if (lastLost in renamed) run.p.lastLost = renamed[lastLost]
  for (const old in renamed)
    if (links && old in links) {
      links[renamed[old]] = links[old]
      delete links[old]
    }
}

function resume() {
  if (db.save?.lootVersion !== 2) {
    db.save = null
    return mode('title')
  }
  run = JSON.parse(JSON.stringify(db.save))
  // El último piso tuvo un segundo jefe hasta la v28.
  run.alt &&= !!zones[run.z].alt

  // Las partidas anteriores conservan el escenario que ya tenían.
  run.variant = !!(run.variant && variants[run.z])
  openFaces()
  // Antes de la v40 solo el desafío guardaba la espera previa al premio.
  const room = run.rooms[run.idx]
  if (room.rewardDelay > 0) {
    room.exitDelay = room.rewardDelay
    delete room.rewardDelay
  }
  renameFedes()
  p = run.p
  p.armorPen ??= 0
  if (renewShield()) refreshLinks()
  hard = run.hard
  hero = p.hero
  mode('play')
  enter(run.idx, -1, true)
  // En v19 la creatina podía estar en la mochila o en uso.
  if ('creatine' in p) {
    if (p.creatine > 0) p.bag[ITEM.creatina] = 1
    delete p.creatine
    refreshLinks()
    checkpoint()
  }
  if (run.offer) {
    choices = run.offer.ids
    eventType = run.offer.type
    mode('choice')
  }
}
