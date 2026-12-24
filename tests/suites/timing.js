hero = HERO.hodor
start()
choices = [ITEM.corteVikingo]
choose(0)
enter(1)
p.inv = 0
dash()
tickPlayer(0.1)
takeBullet()
const hp = p.hp
check(p.inv === 0.6 && run.dodges === 1, 'protección al atravesar una bala')
tickPlayer(0.05)
for (let i = 0; i < 50; i++) {
  tickPlayer(0.01)
  takeBullet()
  hurt()
}
check(p.hp === hp && run.dodges === 1, 'ráfaga después del dash')
tickPlayer(0.06)
takeBullet()
check(p.hp === hp - 1, 'se termina la protección')
p.inv = 3
p.dc = 0
dash()
takeBullet()
check(p.inv === 3, 'respeta una inmunidad más larga')

// Cada bala atravesada renueva la protección, pero los objetos reaccionan una vez por esquiva.
{
  const dodges = run.dodges,
    power = p.power
  Object.assign(p, { inv: 0, dc: 0, riposte: 0, bag: { [ITEM.jager]: 1, [ITEM.unaMas]: 1 } })
  shots = []
  dash()
  const cooldown = p.dc
  check(Math.abs(cooldown - 1.2) < 1e-9, 'espera de la esquiva')
  tickPlayer(0.05)
  takeBullet()
  tickPlayer(0.05)
  check(p.inv < 0.6, 'la protección corre')
  takeBullet()
  check(p.inv === 0.6 && run.dodges === dodges + 1, 'se renueva sin contar dos veces')
  check(Math.abs(p.dc - ((cooldown - 0.05) * 0.45 - 0.05)) < 1e-9, 'Jäger una sola vez')
  check(p.riposte > 1.6 && !shots.length && p.power === power, 'sin tiros ni energía')
  p.bag = {}
  p.riposte = 0
}

enter(1)
clearRoom()
const side = r.links.indexOf(0)
const gate = { x: gates[side][0], y: gates[side][1] }
;[p.x, p.y] = gates[side]
const outward = ['d', 's', 'a', 'w'][side]
keys[outward] = true
for (let i = 0; i < 99; i++) update(0.01)
draw()
check(run.idx === 1 && !exitsOpen() && over(gate) < 0, 'sin paso ni cartel antes de un segundo')
releaseInput()
update(0.01)
draw()
check(run.idx === 1 && exitsOpen() && over(gate) >= 0, 'no te saca si quedaste quieto en la puerta')
keys[outward] = true
update(0.01)
releaseInput()
check(run.idx === 0, 'salida al avanzar')
walkTo(1)
check(exitsOpen(), 'sin espera al volver')

enter(run.rooms.findIndex(room => room.kind === 'trial'))
clearRoom()
const coins = p.money
const door = r.links.findIndex(i => i >= 0)
;[p.x, p.y] = gates[door]
for (let i = 0; i < 99; i++) update(0.01)
check(state === 'play' && r.kind === 'trial' && !run.offer, 'espera sin salida anticipada')
stopGame()
update(1)
check(state === 'pause' && !run.offer, 'la pausa frena la espera')
mode('play')
update(0.01)
check(state === 'choice' && eventType === 'trial' && choices.length === 3, 'premio al segundo')
const ids = choices.join()
resume()
check(state === 'choice' && choices.join() === ids && p.money === coins, 'premio guardado')
choose(0)
if (swapId != null) choose(0)
update(0.01)
check(state === 'play' && !run.offer && !r.exitDelay, 'un único premio')

for (const source of ['book', 'help']) {
  openBestiary(source)
  draw()
  check(buttons.length === 15, '12 normales')
  buttons[2].fn()
  draw()
  check(bossTab && buttons.length === 13, '10 jefes')
  const ids = new Set()
  for (const button of buttons.slice(3)) {
    button.fn()
    ids.add(beast)
    draw()
  }
  check(ids.size === 10 && ids.has(4) && ids.has(duelArt), 'fichas de todos los jefes')
  goBack()
  check(state === source, 'volver al origen')
}
