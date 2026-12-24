// Estado visual. Observa la partida y reacciona. No se guarda y las reglas no dependen de él.
const anim = {
  // Segundos desde que ocurrió algo.
  screen: 9,
  notice: 9,
  banner: 9,
  cleared: 9,
  cards: 9,
  // Segundos que faltan para que termine un efecto.
  hurt: 0,
  blink: 0,
  heal: 0,
  land: 0,
  recoil: 0,
  power: 0,
  shieldUp: 0,
  shieldDown: 0,
  coin: 0,
  stance: 0,
  slide: 0,
  freeze: 0,
  aim: null,
  look: null,
  hearts: [],
}
const ages = ['screen', 'notice', 'banner', 'cleared', 'cards']
const timers = [
  'hurt',
  'blink',
  'heal',
  'land',
  'recoil',
  'power',
  'shieldUp',
  'shieldDown',
  'coin',
  'stance',
  'slide',
]
const slideTime = 0.36
const before = {}
let ghosts = []
let puffs = []
let pops = []
let critTexts = []

const outCubic = x => 1 - (1 - clamp(x, 0, 1)) ** 3
const outBack = x => {
  x = clamp(x, 0, 1) - 1
  return 1 + 2.7 * x ** 3 + 1.7 * x ** 2
}

function animate(dt) {
  for (const k of ages) anim[k] += dt
  for (const k of timers) anim[k] = Math.max(0, anim[k] - dt)
  if (state !== before.state) anim.screen = 0
  if (ttl > before.ttl) anim.notice = 0
  if (choices !== before.choices || anim.screen === 0) anim.cards = 0
  before.choices = choices
  before.state = state
  before.ttl = ttl
  const alive = q => (q.age += dt) < q.life
  ghosts = ghosts.filter(alive)
  puffs = puffs.filter(alive)
  pops = pops.filter(alive)
  critTexts = critTexts.filter(alive)
  anim.hearts = anim.hearts.filter(alive)
  if (state !== 'play') return
  if (before.p !== p || before.r !== r) newRoom()
  else watchPlayer(dt)
  for (const e of r.mobs || []) watchFoe(e, dt)
  for (const q of pets) watchPet(q, dt)
  remember()
}

function newRoom() {
  ghosts = []
  puffs = []
  pops = []
  critTexts = []
  anim.hearts = []
  anim.look = anim.aim = null
  anim.stance = anim.hurt = anim.blink = anim.shieldUp = anim.shieldDown = 0
  anim.banner = 0
  anim.cleared = exitsOpen() ? 9 : 0
}

function remember() {
  Object.assign(before, {
    p,
    r,
    hp: p.hp,
    shield: p.shield || 0,
    money: p.money,
    shots: p.shots,
    dash: p.dash,
    power: p.power,
  })
  Object.assign(before, { open: exitsOpen(), pending: r.pending, step: footstep() })
}

const footstep = () => (p.walk ? Math.floor((p.cycle || 0) * 2) : -1)
const footY = () => p.y + (inHub() ? 9 : 14)

function watchPlayer(dt) {
  if (p.hp < before.hp) {
    anim.hurt = 0.35
    anim.blink = p.inv
    hitStop(0.07)
    for (let i = Math.max(0, p.hp); i < before.hp; i++) anim.hearts.push({ i, age: 0, life: 0.5 })
  } else if (p.hp > before.hp) anim.heal = 0.45
  if (p.money > before.money) anim.coin = 0.3
  if (p.shield > before.shield) anim.shieldUp = 0.4
  if (p.shield < before.shield) anim.shieldDown = 0.45
  if (p.shots > before.shots) anim.recoil = 0.12
  if (before.power >= 100 && p.power < 50 && hero !== HERO.facu && !p.cast) {
    anim.power = 0.55
    pop(p.x, p.y, 70, ice, 0.5)
  }
  if (p.dash > 0 && !(before.dash > 0)) dust(5, -p.dx * 40, -p.dy * 26)
  if (!(p.dash > 0) && before.dash > 0) {
    anim.land = 0.17
    dust(4, 0, 0)
  }
  const step = footstep()
  if (step >= 0 && step !== before.step) dust(1, 0, 0)
  if (exitsOpen() && !before.open) anim.cleared = 0
  if (r.pending && !before.pending) anim.banner = 0
  // Después de tirar sostiene la postura un momento antes de relajarse.
  const aimAngleNow = p.throwPose?.a ?? p.sight
  if (aimAngleNow != null) {
    anim.aim = aimAngleNow
    anim.stance = 0.7
  }
  const front = p.bearing ?? (p.face < 0 ? (3 * pi) / 4 : pi / 4)
  anim.look = orientSprite(anim.look, anim.stance > 0 ? anim.aim : front, dt)
}

function watchFoe(e, dt) {
  const v = (e.view ??= {
    x: e.x,
    y: e.y,
    hp: e.hp,
    phase: e.phase,
    vx: 0,
    walk: 0,
    hit: 0,
    shot: 0,
    act: 0,
    side: 1,
    born: 0,
  })
  const dx = e.x - v.x,
    dy = e.y - v.y
  v.born += dt
  v.hit = Math.max(0, v.hit - dt)
  v.shot = Math.max(0, v.shot - dt)
  v.act = Math.max(0, v.act - dt)
  if (dt > 0) v.vx += (dx / dt - v.vx) * Math.min(1, dt * 9)
  v.walk += Math.hypot(dx, dy) / 17
  if (e.hp < v.hp) {
    v.hit = 0.15
    v.from = angle(p, e)
    pop(e.x - Math.cos(v.from) * e.size, e.y - Math.sin(v.from) * e.size, 11, gold, 0.18)
  }
  if (e.phase > v.phase) v.shot = 0.24
  if (e.phase > v.phase || (v.volley && !(e.volley > 0))) v.act = 0.3
  const ahead = e.tell > 0 || e.dash > 0 ? 40 * Math.cos(e.a) : p.x - e.x
  if (Math.abs(ahead) > 12) v.side = Math.sign(ahead)
  if (e.gate > 0 && !v.gate) pop(e.x, e.y, 80, red, 0.6)
  Object.assign(v, { x: e.x, y: e.y, hp: e.hp, phase: e.phase, gate: e.gate > 0, volley: e.volley > 0 })
}

function watchPet(q, dt) {
  const v = (q.view ??= { cd: q.cd, pounce: 0 })
  v.pounce = Math.max(0, v.pounce - dt)
  if (q.cd > v.cd) {
    const e = nearest(q)
    v.pounce = 0.22
    v.a = e ? angle(q, e) : 0
  }
  v.cd = q.cd
}

// Pausa brevísima del mundo para que el golpe se sienta. Se apaga junto con las sacudidas.
function hitStop(s) {
  if (db.shake !== false) anim.freeze = Math.max(anim.freeze, s)
}

function pop(x, y, size, color, life = 0.25) {
  pops.push({ x, y, size, color, life, age: 0 })
}

function dust(n, vx, vy) {
  const y = footY()
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + t * 7,
      out = n > 1 ? 16 : 4
    puffs.push({
      x: p.x + 4 * Math.cos(a),
      y: y + 1.5 * Math.sin(a),
      vx: vx + out * Math.cos(a),
      vy: vy + out * 0.4 * Math.sin(a) - 5,
      size: n > 1 ? 3.4 : 2,
      life: n > 1 ? 0.38 : 0.3,
      age: 0,
    })
  }
}

// Un rival derrotado deja una silueta que sale despedida. Los jefes estallan por partes.
function farewell(e) {
  deathSound(e)
  const isBoss = e.k === FOE.jefe
  ghosts.push({
    boss: isBoss,
    art: isBoss ? bossArt(e.awake) : e.k,
    pose: isBoss ? bossPoses.dazed : 0,
    x: e.x,
    y: e.y,
    size: isBoss ? 77 : e.pup ? 20 : e.k === FOE.blindado ? 39 : 32,
    face: isBoss ? bossFace(e) : e.x <= p.x ? 1 : -1,
    a: angle(p, e),
    age: 0,
    life: isBoss ? 1.3 : 0.42,
  })
  if (isBoss) hitStop(0.16)
}

function drawGhost(q) {
  const k = q.age / q.life
  g.save()
  if (q.boss) {
    const shudder = 3 * (1 - k)
    g.translate(q.x + shudder * Math.sin(t * 83), q.y + shudder * Math.cos(t * 71) + 10 * k * k)
    g.scale(1 + 0.1 * k, 1 - 0.55 * k * k)
    g.globalAlpha = 1 - k ** 3
    creature(true, q.art, 0, 0, q.size, q.face, q.pose)
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha = 0.75 * Math.abs(Math.sin(q.age * 16)) * (1 - k)
    creature(true, q.art, 0, 0, q.size, q.face, q.pose)
    g.restore()
    // Estallidos escalonados alrededor del cuerpo.
    for (let i = 0; i < 8; i++) {
      const u = (q.age - i * 0.13) / 0.32
      if (u <= 0 || u >= 1) continue
      const a = i * 2.4,
        d = 9 + 3 * i
      burst(q.x + d * Math.cos(a), q.y + d * Math.sin(a), 24, i % 2 ? gold : '#ff7a4d', u)
    }
    if (k > 0.72) burst(q.x, q.y, 110, cream, (k - 0.72) / 0.28)
    return
  }
  const away = 16 * outCubic(k)
  g.translate(q.x + away * Math.cos(q.a), q.y + away * Math.sin(q.a) - 7 * Math.sin(pi * k))
  g.rotate(q.face * -0.9 * k)
  const s = k < 0.2 ? 1 + 0.9 * k : 1.18 * (1 - outCubic((k - 0.2) / 0.8) * 0.85)
  g.scale(s, s)
  g.globalAlpha = 1 - k * k
  creature(false, q.art, 0, 0, q.size, q.face)
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = Math.max(0, 0.9 - 3 * k)
  creature(false, q.art, 0, 0, q.size, q.face)
  g.restore()
  burst(q.x, q.y, q.size * 0.9, red, k)
}

// Anillo que se abre con rayos cortos. `u` va de 0 a 1.
function burst(x, y, size, color, u) {
  const d = size * outCubic(u)
  g.save()
  g.globalAlpha *= 1 - u
  ringAt(x, y, d, color, 2.4 * (1 - u) + 0.4)
  for (let j = 0; j < 6; j++) {
    const a = (j * pi) / 3 + size,
      c = Math.cos(a),
      s = Math.sin(a)
    line(x + c * d * 0.75, y + s * d * 0.75, x + c * d * 1.2, y + s * d * 1.2, cream, 1.4 * (1 - u) + 0.3)
  }
  g.restore()
}

function drawPuffs() {
  for (const q of puffs) {
    const u = q.age / q.life
    g.save()
    g.globalAlpha = 0.34 * (1 - u)
    dot(q.x + q.vx * q.age, q.y + q.vy * q.age, q.size * (0.6 + u), '#cfc3d8')
    g.restore()
  }
}

// Un aviso por rival: si le entran varios críticos seguidos, el mismo vuelve a saltar.
function showCrit(e) {
  const boss = e.k === FOE.jefe
  critTexts = critTexts.filter(q => q.e !== e)
  critTexts.push({
    e,
    x: e.x,
    y: Math.max(80, e.y - (boss ? 48 : 34)),
    size: boss ? 13 : 10,
    age: 0,
    life: 0.7,
  })
  pop(e.x, e.y, boss ? 40 : 24, gold, 0.28)
}

function drawCrits() {
  for (const { x, y, size, age, life } of critTexts) {
    const u = age / life,
      k = 1 + 0.5 * (1 - outCubic(age / 0.16))
    g.save()
    g.globalAlpha = Math.min(1, (1 - u) / 0.35)
    g.translate(clamp(x, 60, 580), y - 11 * outCubic(u))
    g.scale(k, k)
    for (const [dx, dy] of [
      [-0.8, 0],
      [0.8, 0],
      [0, -0.8],
      [0, 1.2],
    ])
      head('¡Crítico!', dx, dy, size, night, 'center')
    head('¡Crítico!', 0, 0, size, gold, 'center')
    g.restore()
  }
}

const drawPops = () => pops.forEach(q => burst(q.x, q.y, q.size, q.color, q.age / q.life))

// ---- cambio de sala, con la anterior saliendo de cuadro
let roomShot = null
function captureRoom(dir) {
  if (state !== 'play' || !document.createElement) return
  roomShot ??= document.createElement('canvas')
  roomShot.width = cv.width
  roomShot.height = cv.height
  drawWorld()
  roomShot.getContext('2d').drawImage(cv, 0, 0)
  anim.slide = slideTime
  anim.from = dirs[dir]
}

function drawSlide() {
  const k = outCubic(1 - anim.slide / slideTime),
    [dx, dy] = anim.from
  g.save()
  g.translate(-dx * 640 * k, -dy * 360 * k)
  g.drawImage(roomShot, 0, 0, 640, 360)
  g.translate(dx * 640, dy * 360)
  drawWorld()
  g.restore()
}
