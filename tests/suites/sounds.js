// Efectos de la banda nueva: cobertura, silencio de la clásica y neutralidad para la partida.
const played = []
const realSfx = sfx
sfx = name => {
  check(name in sounds || name in takes, 'sonido inexistente ' + name)
  played.push(name)
  return true
}
const tick = (n = 1) => {
  for (let i = 0; i < n; i++) {
    t += 0.01
    animate(0.01)
    listen()
    update(0.01)
  }
}
const heardAfter = fn => {
  played.length = 0
  fn()
  return played
}

// Cada nombre usado existe, y ninguno sobra.
const code = scripts.map(readText).join('\n')
const table = new Set([...Object.keys(sounds), ...Object.keys(takes)])
const used = new Set([
  ...[...code.matchAll(/'(\w+)'/g)].map(m => m[1]),
  ...rivals.map(q => q.key),
  ...Object.keys(foeMaterial).flatMap(k => [k, k + 'Down']),
])
for (const name of table) check(used.has(name), 'sonido sin uso ' + name)
for (const [, ...layers] of Object.values(sounds)) {
  const wave = renderSound(layers, 8000)
  check(wave.every(Number.isFinite) && wave.some(v => Math.abs(v) > 0.99), 'síntesis')
}

// Todos los rivales avisan su ataque, reciben golpes y caen con sonido propio.
hero = 0
db.sound = false
beginRun(3, false, false, false)
if (state === 'choice') choose(0)
enter(run.rooms.findIndex(q => q.kind === 'fight'))
walls = []
nodes = []
r.pending = false
for (const [k, { key }] of rivals.entries()) {
  if (k === FOE.jefe) continue
  r.mobs = []
  bad = []
  r.wave = 9
  Object.assign(p, { x: 200, y: 200, inv: 999 })
  spawn(k, 320, 200)
  const e = r.mobs[0]
  tick(2)
  heardAfter(() => {
    e.fire = 0
    tick(6)
  })
  check(played.includes(key), 'ataque de ' + key)
  heardAfter(() => {
    hit(e, 0.5)
    tick()
  })
  check(played.includes(materialOf(e)), 'golpe a ' + key)
  spawn(FOE.diablito, 500, 120)
  heardAfter(() => {
    hit(e, 999)
    tick()
  })
  check(played.includes(materialOf(e) + 'Down'), 'caída de ' + key)
}

// Los once cuerpos de jefe usan sus dos sonidos durante la pelea.
check(bossSounds.length === chiefs.length, 'tabla de jefes')
const pairs = new Set()
const fightBoss = (label, awake) => {
  walls = []
  nodes = []
  Object.assign(p, { x: 180, y: 220, inv: 999, max: 9, hp: 9 })
  r.pending = false
  r.mobs = []
  spawn(FOE.jefe, 420, 200)
  const e = r.mobs[0]
  e.awake = awake
  if (awake) e.hp = e.max * 0.4
  heardAfter(() => {
    for (let i = 0; i < 900; i++) {
      if (r.mobs.length > 3) r.mobs.length = 1
      tick()
    }
  })
  const own = bossSounds[bossArt(awake)]
  for (const name of own.slice(0, 2)) check(played.includes(name), label + ' ' + name)
  pairs.add(own.join())
  heardAfter(() => {
    e.gate = 0
    e.hp = e.max
    e.awake = false
    hit(e, e.max * 0.6)
    tick()
    e.gate = 0
    hit(e, 9999)
    tick()
  })
  check(played.includes('rage') && played.includes('bossDown'), label + ' cambia de fase y cae')
}
for (let z = 0; z < 5; z++)
  for (const alt of zones[z].alt ? [false, true] : [false]) {
    beginRun(z, alt, true, false)
    fightBoss(bossName(), false)
  }
beginRun(4, false, true, false)
fightBoss('segunda forma', true)
beginRun(1, false, true, false)
wave()
r.mobs = []
clearRoom()
enter(8, 0)
mode('duel')
startDuel()
fightBoss(duelist.name, false)
check(pairs.size === 11, 'sonidos propios')

// La sala, el personaje y los menús.
beginRun(2, false, false, false)
if (state === 'choice') choose(0)
tick(2)
heardAfter(() => {
  enter(run.rooms.findIndex(q => q.kind === 'fight'))
  tick()
})
check(played.includes('doorShut'), 'puertas al entrar')
heardAfter(() => {
  p.hp = p.max - 1
  p.power = 50
  tick()
  heal(1)
  p.shield = 1
  tick()
  p.shield = 0
  p.power = 100
  tick()
})
for (const name of ['heal', 'shield', 'block', 'ready']) check(played.includes(name), name)
heardAfter(() => {
  r.mobs = []
  r.pending = false
  r.wave = 9
  tick(140)
})
check(played.includes('doorOpen'), 'puertas al limpiar')
heardAfter(() => {
  stopGame()
  tick()
  mode('play')
  tick()
  ttl = 0
  tick()
  toast('Te faltan monedas')
  tick()
})
for (const name of ['open', 'close', 'deny']) check(played.includes(name), name)
for (const id of activeIds.filter(i => loot[i].kind !== 'Pasivo' && itemUses[i]))
  check(itemSounds[id] in sounds, 'objeto ' + items[id][0])

// Las tomas entran en el archivo, no se pisan y cada ataque tiene más de una, salvo el «hey».
const recorded = 'src/assets/sfx/ataques.wav'
check(fileExists(recorded) && fileExists('src/assets/sfx/CREDITOS.txt'), 'grabaciones y créditos')
const cuts = Object.values(takes).flatMap(q => q.cuts)
cuts.forEach(([start, length], i) => {
  const end = cuts[i + 1]?.[0] ?? fileSize(recorded) / 88200
  check(length > 0.1 && start + length <= end, 'corte ' + i)
})
for (const name in takes) check(takes[name].cuts.length > 1 || name === 'hey', 'una sola toma de ' + name)

// Cada personaje ataca con un sonido propio. Con la clásica, o sin las grabaciones, vuelven los tonos.
const realTone = tone
let tones = 0
tone = () => tones++
const attackOf = (id, setup = {}) => {
  hero = id
  beginRun(0, false, false, false)
  if (state === 'choice') choose(0)
  Object.assign(p, setup)
  tones = 0
  return heardAfter(() => fire(0)).filter(name => name !== 'dice')
}
// Enzo a veces adorna la nota con otra.
const oneTone = id => !attackOf(id).length && (id === HERO.enzo ? tones > 0 : tones === 1)
for (const id of heroes.keys()) check(oneTone(id), 'tono hasta que carguen')
recording = {}
// Enzo toca notas de guitarra en lugar de una toma.
const own = [...heroes.keys()]
  .filter(id => id !== HERO.enzo)
  .map(id => {
    const names = attackOf(id)
    check(names.length === 1 && names[0] in takes && !tones, 'una sola grabación: ' + heroes[id].name)
    return names[0]
  })
check(new Set(own).size === heroes.length - 1, 'sonidos distintos')
check(attackOf(HERO.mautone, { special: 5 })[0] === 'rifle', 'munición real')
check(attackOf(HERO.andy, { focused: 2 })[0] === 'lash', 'remate de Andy')
check(attackOf(HERO.fahrmut, { focused: 2 })[0] === 'hey', 'tercer grito')
check(attackOf(HERO.fede, { lens: 1 })[0] === 'photo', 'foto con carga')
db.classicAudio = true
for (const id of heroes.keys()) check(oneTone(id), 'tono de la clásica')
db.classicAudio = false
tone = realTone

// Con la clásica no se crea ningún nodo. Con la nueva sí.
sfx = realSfx
let made = 0
const param = () => ({ value: 0, setTargetAtTime() {} })
const node = () => {
  made++
  const q = { gain: param(), pan: param(), threshold: param(), ratio: param(), playbackRate: param() }
  return Object.assign(q, { connect: other => other, start() {} })
}
db.sound = true
audio = {
  currentTime: 5,
  state: 'running',
  createGain: node,
  createBufferSource: node,
  createStereoPanner: node,
  createDynamicsCompressor: node,
  createBuffer: (_, n) => ({ getChannelData: () => new Float32Array(n) }),
}
db.classicAudio = true
check(!sfx('boom', p) && !made, 'clásica en silencio')
db.classicAudio = false
check(sfx('boom', p) && made > 2, 'nueva con efectos')
check(!sfx('boom', p), 'sin repetir en el mismo instante')
const heardCuts = []
for (let i = 0; i < 12; i++) {
  audio.currentTime++
  check(sfx('kick', p), 'grabación')
  heardCuts.push(lastTake.kick)
}
check(
  new Set(heardCuts).size > 2 && heardCuts.every((n, i) => n !== heardCuts[i - 1]),
  'tomas que no se repiten',
)
recording = null
audio.currentTime++
check(!sfx('kick', p), 'sin grabaciones')
db.sound = false
audio.currentTime = 60
check(!sfx('boom', p), 'silencio general')
audio = undefined

// Escuchar no cambia la partida.
const random = Math.random
const simulate = listening => {
  let seed = 99
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  t = 0
  beginRun(4, false, true, false)
  for (let i = 0; i < 1500 && state === 'play'; i++) {
    t += 0.01
    animate(0.01)
    if (listening) listen()
    keys = { a: i % 200 < 100, d: i % 200 >= 100, arrowup: true }
    update(0.01)
  }
  keys = {}
  return JSON.stringify([
    p.x,
    p.y,
    p.hp,
    p.power,
    r.mobs.map(e => [e.x, e.y, e.hp, e.phase]),
    bad.length,
    seed,
  ])
}
const silent = simulate(false)
check(silent === simulate(true), 'misma partida con y sin sonido')
Math.random = random

// El interruptor del menú.
mode('album')
draw()
check(buttons.length === 12, 'siete temas y dos bandas')
buttons[2].fn()
draw()
check(db.classicAudio && buttons.length === 11 && album() === classicAlbum, 'clásica')
buttons[1].fn()
check(!db.classicAudio && album() === newAlbum, 'nueva')
for (const song of [...classicAlbum, ...newAlbum]) check(fileExists('src/' + song[3]), song[3])
