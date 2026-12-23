// Duelo opcional de Las Caras. `r.duel` vale 'on' durante la pelea y 'won' al ganarla.
const duelDesk = { x: 142, y: 124 }
const isDuel = () => r?.duel === 'on'
const isBossFight = () => r.kind === 'boss' || isDuel()
const canDuel = () => r.kind === 'faces' && !r.duel
const duelLine = () => [
  heroes[hero].name + ', pedazo de subnormal,',
  '¿qué haces jugando a este clon del Isaac?',
  'Te mereces una buena hostia, chaval.',
]

function talkDuelist() {
  if (state === 'play' && r.clear && canDuel()) mode('duel')
}

function startDuel() {
  if (state !== 'duel' || !canDuel()) return
  r.duel = 'on'
  r.clear = false
  mode('play')
  resetPlayer(440, 246, -1)
  pets.forEach((q, i) => Object.assign(q, { x: 462 + i * 22, y: 258 }))
  resetRoom()
}

// Dispara solo en los cuatro ejes hasta la segunda fase, que suma las diagonales.
function duelAttack({ e, a, j, low, charge }) {
  if (j % 5 === 0) {
    e.lag = { x: e.x, y: e.y, left: lagTime }
    return charge()
  }
  const axis = Math.round(a / (pi / 2)) * (pi / 2)
  for (const lane of [-19, 0, 19])
    bullet(bad, { x: e.x - lane * Math.sin(axis), y: e.y + lane * Math.cos(axis) }, axis, 148, 1, red, 4, 5)
  ring(e, 4, axis + (low && j % 2 ? pi / 4 : 0), 104)
}

const lagTime = 1.4
function snapBack(e) {
  const { x, y } = e.lag
  sparks(e.x, e.y, ice, 10)
  Object.assign(e, { x, y, lag: null, dash: 0, tell: 0, range: null, stun: 0.35 })
  ring(e, e.hp < e.max / 2 ? 14 : 10, angle(e, p) + 0.2, 108)
  if (!modernAudio()) tone(720, 0.12, 'square', 0.04, 180)
}

// Una columna de mensajes cruza la sala y deja un solo hueco. Pasa por encima de la fuente.
const chatWords = ['KEKW', 'F', 'GG', 'jaja', '???', 'XD', 'noob', 'clip', 'RIP', 'LOL', 'malo']
const chatGap = 34
const chatWarning = 0.95
function chatWave(dt) {
  if (r.pending) return
  const low = r.mobs[0]?.awake
  r.timer -= dt
  if (r.timer <= 0 && !r.chat) {
    r.timer = low ? 3.7 : 5
    r.strikes++
    r.chat = { side: r.strikes % 2 ? 1 : -1, gap: 116 + Math.random() * 160, delay: chatWarning }
  }
  const c = r.chat
  if (!c || (c.delay -= dt) > 0) return
  r.chat = null
  for (let y = 84, i = r.strikes; y <= 308; y += 16)
    if (Math.abs(y - c.gap) > chatGap) {
      const from = { x: c.side > 0 ? 36 : 604, y }
      bullet(bad, from, c.side > 0 ? 0 : pi, 122, 1, red, 4, 6).chat = chatWords[i++ % chatWords.length]
    }
  if (!modernAudio()) tone(520, 0.07, 'square', 0.03, 640)
}

function winDuel() {
  r.duel = 'won'
  toast('GG, chaval')
}

// El premio es entre dos objetos, nunca comunes.
function duelPrize() {
  draft(
    'duel',
    2,
    pool().filter(i => loot[i].tier !== 'Común'),
  )
}
