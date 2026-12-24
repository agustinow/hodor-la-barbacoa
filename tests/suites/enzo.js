// Enzo: notas, acordes, escalas y lo que cada una hace.
function stage(...foes) {
  releaseInput()
  hero = HERO.enzo
  start()
  choices = [ITEM.camara]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  r.mobs = []
  shots = []
  bad = []
  Object.assign(p, { x: 180, y: 180, inv: 99, dice: -1 })
  return foes.map(([k, x, y]) => {
    spawn(k, x, y)
    return Object.assign(r.mobs.at(-1), { hp: 1000, max: 1000, stun: 99 })
  })
}
const heldFor = (seconds, dt = 0.01) => {
  keys.arrowright = true
  for (let i = 0; i < Math.round(seconds / dt); i++) player(dt)
}
const letGo = () => {
  delete keys.arrowright
  player(0.01)
  return shots.filter(b => b.chord)
}
const fly = (seconds = 0.6) => {
  for (let i = 0; i < seconds * 100; i++) {
    moveShots(0.01)
    for (const e of r.mobs) if (e.push) movePush(e, 0.01)
  }
}

// Un toque tira una nota al instante. Sostener no repite y soltar decide el acorde.
for (const dt of [1 / 30, 1 / 60, 1 / 120]) {
  stage()
  heldFor(dt, dt)
  check(shots.length === 1 && !shots[0].chord && shots[0].weapon === 'enzo', 'nota inmediata')
  heldFor(0.6, dt)
  check(shots.length === 1 && letGo().length === 0, 'antes de la tríada solo la nota')
  for (const [time, notes] of [
    [0.95, 3],
    [1.5, 3],
    [2, 4],
    [5, 4],
  ]) {
    stage()
    heldFor(time, dt)
    const chord = letGo()
    check(
      chord.length === notes && chord.every(b => b.chord === chord[0].chord),
      notes + ' notas a los ' + time,
    )
    check(!p.holding && !p.chord && p.cd > 0.2, 'mano libre')
  }
}

// Un toque más rápido que la cadencia espera su turno.
stage()
heldFor(0.01)
letGo()
heldFor(0.01)
letGo()
check(shots.length === 1 && p.tapped != null, 'toque en espera')
for (let i = 0; i < 30; i++) player(0.01)
check(shots.length === 2 && p.tapped == null, 'la nota pendiente sale una vez')

// Una pausa a mitad de carga no suelta el acorde.
stage()
heldFor(1)
stopGame()
goBack()
player(0.01)
check(shots.length === 1 && !p.holding && !p.chord, 'pausa sin acorde')

// Q cambia de escala siempre, también mientras carga, y no gasta ni pide energía.
stage()
check(!p.power, 'sin energía')
const seenScales = []
for (let i = 0; i < 4; i++) {
  seenScales.push(p.scale)
  playKey('q')
}
check(seenScales.join() === '0,1,2,3' && p.scale === 0 && !p.special, 'cuatro escalas en ronda')
heldFor(1)
playKey('q')
heldFor(0.1)
check(letGo()[0].chord.scale === 1, 'cambio durante la carga')

const strike1 = (scale, seconds, foes, before = () => {}) => {
  const mobs = stage(...foes)
  p.scale = scale
  p.focused = 0
  heldFor(seconds)
  shots = []
  before(mobs)
  letGo()
  fly()
  return mobs
}
const triad = 0.9,
  seventh = 1.9
// Mayor empuja y borra balas.
for (const [time, least] of [
  [triad, 20],
  [seventh, 50],
]) {
  const [e] = strike1(0, time, [[FOE.monitor, 260, 180]], () => {
    bullet(bad, { x: 200, y: 230 }, 0, 0, 1, red)
    bullet(bad, { x: 560, y: 300 }, 0, 0, 1, red)
  })
  check(e.x - 260 > least, 'empuje de Mayor ' + (e.x - 260))
  check(!!bad[0].muted === (time === seventh) && !bad[1].muted, 'balas cercanas')
}
// Menor frena, y con séptima congela. Al jefe solo lo frena.
{
  const [slow] = strike1(1, triad, [[FOE.monitor, 260, 180]])
  check(slow.glue === 1.5 && !slow.frozen, 'freno')
  const [ice1] = strike1(1, seventh, [[FOE.monitor, 260, 180]])
  check(ice1.glue === 1.5 && ice1.frozen === 1, 'congela')
  const [boss] = strike1(1, seventh, [[FOE.jefe, 280, 180]])
  check(boss.glue === 1.5 && !boss.frozen && !boss.push, 'jefe')
}
// Blues salta a otro y con séptima explota.
{
  const [, far] = strike1(2, triad, [
    [FOE.monitor, 260, 180],
    [FOE.monitor, 300, 300],
  ])
  check(far.hp < 1000, 'salto')
  const [, close, away] = strike1(2, seventh, [
    [FOE.monitor, 260, 180],
    [FOE.monitor, 260, 232],
    [FOE.monitor, 260, 300],
  ])
  check(close.hp < 1000 && away.hp === 1000, 'explosión')
}
// Disminuida marca. La marca suma 20 % y la de séptima pasa a los vecinos al caer.
{
  const [e] = strike1(3, triad, [[FOE.monitor, 260, 180]])
  check(e.marked > 3 && !e.contagious, 'marca')
  const hp = e.hp
  hit(e, 10)
  check(Math.abs(hp - e.hp - 12) < 1e-9, '+20 %')
  const [host, near1, near2, far] = strike1(3, seventh, [
    [FOE.monitor, 260, 180],
    [FOE.monitor, 270, 260],
    [FOE.monitor, 330, 250],
    [FOE.monitor, 560, 300],
  ])
  check(host.contagious && !near1.marked, 'marca contagiosa')
  hit(host, 9999)
  check(near1.marked && near2.marked && !far.marked, 'contagio')
}
// Un acorde aplica su efecto una vez por rival aunque peguen varias notas.
{
  const [e] = stage([FOE.blindado, 215, 180])
  let times = 0
  const real = scales[0].effect
  scales[0].effect = () => times++
  heldFor(triad)
  shots = []
  letGo()
  fly()
  scales[0].effect = real
  check(times === 1 && e.hp < 1000, 'efecto único ' + times)
}

// ii V i: Disminuida, Blues y Menor duplican el último efecto.
{
  const [e] = stage([FOE.monitor, 260, 180])
  for (const scale of [3, 2, 1]) {
    p.scale = scale
    heldFor(triad + 0.3)
    letGo()
    fly()
  }
  check(e.glue === 3 && !p.cadence.length, 'cadencia perfecta')
  p.scale = 1
  heldFor(triad + 0.3)
  shots = []
  check(letGo()[0].chord.boost === 1, 'vale una vez')
}

// La energía de los objetos acelera la carga y se gasta.
stage()
gainPower(40)
heldFor(0.45)
check(p.chord > triadTime && p.power < 40, 'carga doble')
stage()
give(ITEM.cejilla)
heldFor(0.65)
check(p.chord > triadTime, 'cejilla')

// Afinado con el tema del piso: cada nota pertenece a su escala y usa una grabación cercana.
const heardNotes = []
const realPluck = pluck
pluck = (midi, _, { loud = 1 } = {}) => heardNotes.push([midi, loud])
check(songRoots.length === newAlbum.length, 'una tónica por tema')
for (let z = 0; z < 5; z++) {
  stage()
  run.z = z
  for (const [s, scale] of scales.entries()) {
    p.scale = s
    riff = null
    heardNotes.length = 0
    for (let i = 0; i < 300; i++) guitarSound(i % 3 === 0, null)
    const allowed = new Set(scale.degrees.map(n => (tonic() + n) % 12))
    check(
      heardNotes.every(([n]) => allowed.has(n % 12)),
      'fuera de escala en ' + scale.name,
    )
    // Variedad: muchas alturas distintas y casi ninguna serie de seis repetida.
    const line = heardNotes.map(q => q[0]),
      runs = line.slice(5).map((_, i) => line.slice(i, i + 6).join())
    check(new Set(line).size >= 11, 'pocas notas en ' + scale.name + ': ' + new Set(line).size)
    check(new Set(runs).size > runs.length * 0.9, 'frases repetidas en ' + scale.name)
    // Azar fijo: con mala suerte, cuarenta acordes no alcanzaban para ver los cuatro.
    luck = 2077 + s
    const chords = new Set()
    for (let i = 0; i < 40; i++) {
      const from = heardNotes.length
      guitarSound(false, { scale: s, notes: 4, seventh: true })
      chords.add(
        heardNotes
          .slice(from)
          .map(q => q[0])
          .sort((a, b) => a - b)
          .join(),
      )
    }
    check(chords.size === 4, 'cuatro acordes en ' + scale.name)
    check(
      heardNotes.every(([n, loud]) => guitarNotes.some(([m]) => Math.abs(m - n) <= 3) && loud <= 1.1),
      'notas estiradas o fuertes',
    )
  }
}
// Improvisar no toca el azar de la partida.
{
  const random = Math.random
  let calls = 0
  Math.random = () => calls++ && 0.5
  for (let i = 0; i < 50; i++) guitarSound(true, i % 5 ? null : { scale: 1, notes: 3 })
  Math.random = random
  check(!calls, 'azar propio')
}
pluck = realPluck
// Con las cuerdas cargadas, cada nota usa la más cercana y la siguiente apaga la anterior.
{
  const made = []
  const param = () => ({
    value: 0,
    ends: 0,
    setTargetAtTime() {
      this.ends++
    },
    cancelScheduledValues() {},
  })
  audio = {
    currentTime: 1,
    state: 'running',
    destination: {},
    createGain: () => ({ gain: param(), connect: q => q }),
    createStereoPanner: () => ({ pan: param(), connect: q => q }),
    createBiquadFilter: () => ({ frequency: param(), connect: q => q }),
    createBufferSource() {
      const q = { playbackRate: param(), connect: o => o, start: (...args) => (q.args = args) }
      made.push(q)
      return q
    },
  }
  strings = {}
  sfxVoices = 0
  pluck(66, p)
  check(made[0].args[1] === guitarNotes.find(q => q[0] === 67)[1], 'nota real más cercana')
  check(Math.abs(made[0].playbackRate.value - 2 ** (-1 / 12)) < 1e-9, 'altura pedida')
  const [first] = ringing
  muteStrings()
  check(first.gain.ends === 2 && !ringing.length, 'mano que apaga')
  guitarSound(false, { scale: 1, notes: 4, seventh: true })
  check(made.length === 6 && made.at(-2).args[0] > made[1].args[0], 'acorde rasgueado')
  // Las notas del piano no se acumulan con quien no apaga las cuerdas.
  for (let i = 0; i < 60; i++) {
    sfxVoices = 0
    pluck(70, p, { notes: pianoNotes })
  }
  check(ringing.length === 18, 'notas guardadas de más')
  ringing = []
  strings = null
  audio = undefined
  sfxVoices = 0
}
const allNotes = [...guitarNotes, ...pianoNotes]
allNotes.forEach(([, start, length], i) => {
  const end = allNotes[i + 1]?.[1] ?? fileSize('src/assets/sfx/guitarra.wav') / 88200
  check(start + length <= end, 'corte de cuerda ' + i)
})

// Piano, daga y Shunpo sirven con cualquiera.
for (const id of [HERO.hodor, HERO.enzo]) {
  stage([FOE.monitor, 260, 180])
  hero = p.hero = id
  give(ITEM.piano)
  shots = []
  for (let i = 0; i < 4; i++) fire(0)
  check(shots.length === 5 && !shots.at(-1).main, 'eco del piano')
  give(ITEM.daga)
  p.dc = 1
  hit(r.mobs[0], 9999)
  check(p.dc === 0, 'daga')
  give(ITEM.cejilla)
  check(linked('Enzo'), 'sinergia')
  dash()
  shots = []
  fire(0)
  fire(0)
  check(shots.find(b => b.main).crit && !shots.filter(b => b.main)[1].crit, 'Shunpo')
}

// Cada personaje lee lo que el objeto hace con él. El texto general no nombra a nadie.
for (const id of activeIds)
  check(
    !heroes.some(q => new RegExp('\\b' + q.name + '\\b').test(loot[id].text)),
    'nombre en ' + loot[id].name,
  )
for (const [id, own] of Object.entries(ownTexts))
  for (const key in own) {
    check(key in HERO && own[key] !== loot[id].text, 'texto propio de ' + key)
    hero = HERO[key]
    check(textFor(id) === own[key] && textFor(id, null) === loot[id].text, 'texto según el personaje')
  }
hero = HERO.hodor
check(
  textFor(ITEM.cejilla) === '+10% de cadencia.' && bonusText('Bebida') === bonuses.Bebida[1],
  'texto general',
)
hero = HERO.enzo
check(/acordes/.test(textFor(ITEM.cejilla)) && /acorde/.test(bonusText('Bebida')), 'textos de Enzo')

// Se dibuja en todas las vistas, cargando y con rivales marcados.
{
  const [e] = stage([FOE.gemelo, 260, 180])
  Object.assign(e, { marked: 2, contagious: true })
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    keys = {
      arrowright: Math.cos(a) > 0.3,
      arrowleft: Math.cos(a) < -0.3,
      arrowdown: Math.sin(a) > 0.3,
      arrowup: Math.sin(a) < -0.3,
    }
    for (let j = 0; j < 40; j++) {
      update(0.01)
      animate(0.01)
    }
    playKey('q')
    draw()
  }
  touch = true
  draw()
  touch = false
}
releaseInput()
