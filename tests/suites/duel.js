// Duelo de Las Caras: charla, pelea opcional, mecánicas, premio y guardado.
db.sound = false
hero = HERO.odella
beginRun(1, false, true, false)
wave()
r.mobs = []
clearRoom()
for (let i = 0; i < 101; i++) update(0.01)
walkTo(8)
check(canDuel() && r.clear && !isBossFight(), 'espera sentado')
Object.assign(p, { x: 400, y: 260 })
act()
check(state === 'play', 'lejos no habla')
Object.assign(p, { x: 190, y: 140 })
act()
draw()
check(state === 'duel' && buttons.length === 2, 'opción de desafiarlo')
check(
  duelLine().join(' ') ===
    'Odella, pedazo de subnormal, ¿qué haces jugando a este clon del Isaac? Te mereces una buena hostia, chaval.',
  'texto',
)
goBack()
check(state === 'play' && canDuel(), 'se puede rechazar')

act()
draw()
buttons[0].fn()
check(isDuel() && !r.clear && !exitsOpen() && r.pending, 'puertas cerradas')
check(!db.save.rooms[8].duel, 'el guardado queda antes de la pelea')
p.inv = 999
for (let i = 0; i < 160; i++) update(0.01)
const rival = r.mobs[0]
check(rival.k === FOE.jefe && bossName() === duelist.name && bossArt() === duelArt, 'el rival es él')
check(rival.armor === duelist.armor && near(rival.max / 304, 1.15, 0.01), 'más duro que un jefe del piso')

function near(a, b, gap = 1e-6) {
  return Math.abs(a - b) < gap
}

// El chat ocupa toda la altura menos el hueco, y la fuente no lo frena.
bad = []
Object.assign(r, { timer: 0, chat: null })
rival.stun = 99
chatWave(0.01)
const { gap, side } = r.chat
check(!bad.length, 'avisa antes de cruzar')
chatWave(chatWarning)
const rows = bad.map(b => b.y)
check(rows.length > 8 && rows.every(y => Math.abs(y - gap) > chatGap), 'hueco libre')
for (let y = 81; y <= 310; y++)
  if (Math.abs(y - gap) > chatGap + 8)
    check(
      rows.some(v => Math.abs(v - y) < 10),
      'sin otros huecos ' + y,
    )
p.y = clamp(gap, 81, 310)
p.inv = 0
const life = p.hp
for (let i = 0; i < 600 && bad.length; i++) projectiles(0.01)
check(!bad.length && p.hp === life && side, 'el hueco es seguro')

// Vuelve a la marca aunque la embestida lo haya llevado lejos.
Object.assign(rival, { x: 200, y: 250, stun: 0, fire: 0, phase: 4, tell: 0, dash: 0 })
Object.assign(p, { x: 480, y: 250, inv: 999 })
Object.assign(r, { timer: 999 })
brain(rival, 0.01)
check(rival.lag && rival.tell > 0, 'marca y prepara la embestida')
let reach = 0
for (let i = 0; i < 200 && rival.lag; i++) {
  brain(rival, 0.01)
  reach = Math.max(reach, rival.x)
}
check(reach > 300 && near(rival.x, 200, 2) && near(rival.y, 250, 2) && bad.length >= 10, 'lag')

// En la primera fase solo dispara en los ejes.
bad = []
duelAttack({ e: rival, a: 0.3, j: 1, low: false })
check(
  bad.every(b => Math.min(Math.abs(b.vx), Math.abs(b.vy)) < 1e-6),
  'cuatro ejes',
)
bad = []
duelAttack({ e: rival, a: 0.3, j: 1, low: true })
check(
  bad.some(b => near(Math.abs(b.vx), Math.abs(b.vy))),
  'suma diagonales',
)

hit(rival, 9999)
check(rival.awake && notice === duelist.rage, 'segunda fase')
rival.gate = 0
hit(rival, 9999)
update(0.01)
check(r.duel === 'won' && r.clear && !canDuel(), 'ganado una sola vez')
for (let i = 0; i < 101 && state === 'play'; i++) update(0.01)
check(state === 'choice' && choices.length === 2 && choices[0] !== choices[1], 'premio entre dos')
check(
  choices.every(i => loot[i].tier !== 'Común'),
  'nunca comunes',
)
const prize = choices.join()
draw()
resume()
check(state === 'choice' && choices.join() === prize && r.duel === 'won', 'premio guardado')
choose(0)
if (swapId != null) choose(0)
draw()
check(state === 'play' && exitsOpen() && !run.offer, 'vuelve a la calma')
resume()
check(state === 'play' && !canDuel() && r.clear, 'no se repite')
walkTo(r.links.findIndex(j => j >= 0) >= 0 ? r.links.find(j => j >= 0) : 0)
check(r.kind === 'boss' && r.clear && bossName() !== duelist.name, 'vuelve a la sala del jefe')

// Perder termina la partida como con cualquier jefe.
beginRun(1, false, true, false)
wave()
r.mobs = []
clearRoom()
enter(8, 0)
mode('duel')
startDuel()
Object.assign(p, { hp: 1, inv: 0, shield: 0 })
hurt()
draw()
check(state === 'dead' && bossArt() === duelArt, 'derrota')
