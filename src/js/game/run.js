function inHub() {
  return run?.z === 0 && r?.kind === 'home'
}

function unlock(i) {
  const { goal } = heroes[i]
  return goal == null || !!db.ach[goal]
}
function start() {
  beginRun(0)
}

function beginRun(z, forcedAlt, direct = false, variant = null, gear = []) {
  let hp = heroes[hero].lives
  p = {
    hero,
    hp,
    max: hp,
    money: 0,
    armorPen: 0,
    bag: {},
    cool: {},
    links: {},
    gameKills: 0,
    enterCount: 0,
    whey: 0,
    cats: startingCats(hero),
    kills: 0,
    power: 100,
    steps: 0,
    deal: 0,
    shots: 0,
    crits: 0,
    revives: 0,
  }
  run = { lootVersion: 2, p, z, hard, time: 0, score: 0, floorHit: false }
  // Equipar antes de entrar para aplicar también los efectos de inicio de sala.
  for (const id of gear) if (id !== ITEM.espermatrago) equip(id)
  let gambleResult
  if (gear.includes(ITEM.espermatrago)) {
    db.seen[ITEM.espermatrago] = 1
    gamble()
    gambleResult = notice
  }
  if (gear.length) refreshLinks()
  floor(forcedAlt, direct, variant)
  mode('play')
  if (gambleResult) toast(gambleResult)
  if (!direct && !gear.length) draft('starter')
}

function floor(forcedAlt, direct = false, variant = null) {
  let rooms = [],
    add = (x, y, kind) => rooms.push({ x, y, kind, clear: false, paid: false, seen: false })
  add(0, 0, 'home')
  add(1, 0, 'fight')
  add(2, 0, 'fight')
  add(3, 0, 'boss')
  let s = pick([-1, 1])
  add(1, s, 'shop')
  add(2, -s, 'trial')
  add(1, -s, 'fight')
  add(2, s, 'friend')
  if (Math.random() < 0.5) [rooms[4].kind, rooms[7].kind] = [rooms[7].kind, rooms[4].kind]
  if (Math.random() < 0.5) [rooms[5].kind, rooms[6].kind] = [rooms[6].kind, rooms[5].kind]
  if (Math.random() < 0.5) rooms.forEach(a => (a.x = -a.x))
  if (Math.random() < 0.5) rooms.forEach(a => ([a.x, a.y] = [a.y, a.x]))
  rooms.forEach(
    a => (a.links = dirs.map(([x, y]) => rooms.findIndex(q => q.x === a.x + x && q.y === a.y + y))),
  )
  const available = layouts.map((_, i) => i)
  for (const room of rooms)
    if (['fight', 'trial'].includes(room.kind)) {
      room.layout = available.splice(Math.floor(Math.random() * available.length), 1)[0]
      room.mirror = Math.random() < 0.5
    } else if (room.kind === 'boss') room.layout = 1
  const friend = rooms.find(q => q.kind === 'friend')
  friend.guest = run.z % 2 === 0 ? 'Fede C' : 'Mautone'
  friend.d20 = Math.random() < 0.2
  run.alt = !!zones[run.z].alt && (forcedAlt ?? Math.random() < 0.5)
  run.variant = !!variants[run.z] && (variant ?? Math.random() < 0.5)
  run.rooms = rooms
  run.floorHit = false
  enter(direct ? rooms.findIndex(q => q.kind === 'boss') : 0)
}

function checkpoint() {
  db.save = JSON.parse(JSON.stringify(run))
  save()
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
  p = run.p
  p.armorPen ??= 0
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

// Estado del personaje que no pasa de una sala a otra.
// prettier-ignore
const roomState = {
  zero: [
    'cast', 'cd', 'dc', 'yarn', 'shutter', 'vx', 'vy', 'kick', 'buffered',
    'riposte', 'focused', 'stride', 'pulse', 'dash', 'cycle', 'blend', 'charge', 'wallCount',
    'quest', 'remote', 'dice', 'solo', 'streak', 'aimTime', 'fan', 'fanRest',
    'walkCharge', 'safeDash', 'seeds', 'hitCount', 'echo', 'special', 'burst', 'move',
  ],
  none: ['waitingAt', 'lamp', 'round', 'throwPose', 'rollResult', 'hand', 'snapshot', 'aimed', 'lastArrow', 'sight', 'bearing', 'kickAim', 'sword', 'zone', 'smoke', 'puddle'],
  off: ['meal', 'boots', 'dm', 'powered', 'decoy', 'oguri', 'guard', 'rolled'],
}

function resetPlayer(x, y, face) {
  for (const k of roomState.zero) p[k] = 0
  for (const k of roomState.none) p[k] = null
  for (const k of roomState.off) p[k] = false
  p.recall ||= 0
  p.inv = 1
  p.shield = r.kind === 'boss' ? has(ITEM.entradaCine) : 0
  Object.assign(p, { x, y, face })
  updateLamp()
}

function resetRoom() {
  const isBoss = r.kind === 'boss'
  Object.assign(r, {
    mobs: [],
    traps: [],
    hazard: null,
    strikes: 0,
    wave: 0,
    hit: false,
    pending: true,
    timer: isBoss ? 2.75 : 3.15,
    delay: isBoss ? 1.55 : 0.8,
  })
  toast(
    isBoss
      ? bossName()
      : r.kind === 'trial'
        ? 'DESAFÍO  ·  Tres oleadas'
        : 'Eliminá a todos para abrir las puertas',
  )
}

const isCalm = () => ['home', 'friend', 'shop'].includes(r.kind)

function enter(i, dir = -1, loading = false) {
  if (dir >= 0) captureRoom(dir)
  updateColo(0, false)
  memoOpen = false
  ttl = 0
  run.idx = i
  r = run.rooms[i]
  layoutRoom()
  r.seen = true
  const who = speaker()
  if (who && !r.paid && !lines[who][r.line]) {
    r.line = rollLine(who)
    if (loading) checkpoint()
  }
  shots = []
  bad = []
  fx = []
  // Una sala en combate se reinicia al reanudar. Las demás conservan su oro.
  if (!r.clear || !r.coins) r.coins = []
  shake = 0
  const visiting = !!who && !inHub()
  let [x, y] = dir < 0 ? [320, 227] : gates[(dir + 2) % 4].map((v, j) => v + dirs[dir][j] * 39)
  if (inHub()) [x, y] = [310, 265]
  else if (visiting && dir < 0) [x, y] = [393, 197]
  const right = visiting && x > 320
  resetPlayer(x, y, right ? -1 : 1)
  pets = p.cats.map((id, k) => ({
    x: visiting ? x + (right ? 1 : -1) * (30 + 24 * k) : x - 22 + k * 22,
    y: y + 12,
    id,
    cd: 0.4,
  }))
  if (isCalm()) r.clear = true
  if (!r.clear) resetRoom()
  // La base inicial se guarda recién después de elegir el primer objeto.
  const untouched = i === 0 && !run.z && !Object.keys(p.bag).length
  if (loading) toast('Partida retomada · inicio de sala')
  else if (!untouched) checkpoint()
}

// Continuación del eje de la sala del jefe, incluso con el mapa girado.
// Solo se añade al derrotarlo. No hay encuentro, premio ni portal propio.
function openFaces() {
  if (run.z !== 1 || run.rooms.some(room => room.kind === 'faces')) return
  const idx = run.rooms.findIndex(room => room.kind === 'boss')
  const boss = run.rooms[idx]
  if (!boss?.clear) return
  const out = (boss.links.findIndex(j => j >= 0) + 2) % 4
  const [dx, dy] = dirs[out]
  const links = [-1, -1, -1, -1]
  links[(out + 2) % 4] = idx
  boss.links[out] = run.rooms.length
  run.rooms.push({
    x: boss.x + dx,
    y: boss.y + dy,
    links,
    kind: 'faces',
    clear: true,
    paid: true,
    seen: false,
    mobs: [],
    traps: [],
  })
}

function clearRoom() {
  finishItems()
  p.yarn = 0
  r.clear = true
  r.exitDelay = 1
  r.traps = []
  bad = []
  // La ronda de Jäger termina de caer aunque ya no queden blancos.
  shots = shots.filter(b => b.landing)
  run.score += 100
  p.money += has(ITEM.emulador) * 2
  award(GOAL.bienvenido)
  tone(440, 0.35, 'triangle', 0.08, 880)
  if (r.kind === 'boss') {
    openFaces()
    if (run.z === 3) award(GOAL.teEscucho)
    db.bosses = (db.bosses || 0) | (1 << (run.z + (run.alt ? 5 : 0)))
    if ((db.bosses & 511) === 511) award(GOAL.dobleTurno)
    if (!r.hit) award(GOAL.sinTocar)
    if (!run.floorHit) award(GOAL.noHit)
    db.memories |= 1 << run.z
    r.paid = true
    toast('¡Jefe derrotado! · Cruzá el portal')
  } else if (r.kind === 'trial') {
    r.paid = true
    run.trials = (run.trials || 0) + 1
    if (run.trials === 3) award(GOAL.guia)
  } else if (Math.random() < (hard ? 0.1 : 0.2)) heal(1)
  if (state === 'play') checkpoint()
}

const exitsOpen = () => r.clear && !(r.exitDelay > 0)

function nextFloor() {
  if (!exitsOpen()) return
  if (run.z === 4) return finish(true)
  run.z++
  p.ball = false
  heal(1)
  floor()
  toast(zoneName() + ' · +1 vida')
}

function finish(win) {
  mode(win ? 'win' : 'dead')
  db.save = null
  db.best = Math.max(db.best, run.score)
  if (win) {
    db.wins++
    award(GOAL.sinAntecedentes)
    if (heroes[hero].winGoal != null) award(heroes[hero].winGoal)
    if (p.cats.length === 3) award(GOAL.emperador)
    if (hard) award(GOAL.perma)
  } else db.deaths++
  save()
  tone(win ? 220 : 170, 1, 'triangle', 0.11, win ? 880 : 35)
}

function clock() {
  return Math.floor(run.time / 60) + ':' + String(Math.floor(run.time) % 60).padStart(2, '0')
}
