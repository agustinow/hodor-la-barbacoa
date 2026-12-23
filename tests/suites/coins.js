// El número de enemigos originales se fija por sala y dificultad.
// Verificar los umbrales, la recogida y los puntos de reanudación.
for (const nightmare of [false, true]) {
  hard = nightmare
  hero = HERO.fedeC
  start()
  choices = [ITEM.cafe]
  choose(0)
  for (let z = 0; z < 5; z++) {
    run.z = z
    floor()
    for (const kind of ['fight', 'trial', 'boss']) {
      const idx = run.rooms.findIndex(room => room.kind === kind)
      enter(idx)
      const balance = p.money
      const random = Math.random
      const count = 3 + Math.floor(z * 0.75) + (z === 1) + (kind === 'trial') + nightmare
      const limit = 3 / (count * wavesIn[kind])
      for (let i = 0; i < wavesIn[kind]; i++) {
        wave()
        check(
          r.mobs.length === (kind === 'boss' ? 1 : count) && r.mobs.every(q => q.original),
          'oleada original',
        )
        if (kind === 'boss') {
          const boss = r.mobs[0]
          hit(boss, 99999)
          check(boss.awake && !r.coins.length, 'no paga al cambiar de fase')
          boss.gate = 0
          hit(boss, 99999)
          hit(boss, 99999)
          check(r.coins.length === 3, 'tres monedas por jefe')
        } else {
          const total = r.coins.length
          try {
            Math.random = () => limit
            hit(r.mobs[0], 99999)
            check(r.coins.length === total, 'umbral superior')
            Math.random = () => limit - 1e-7
            hit(r.mobs[1], 99999)
            check(r.coins.length === total + 1, 'umbral inferior')
            Math.random = () => 0
            spawn(FOE.murcielago, 134, 201)
            hit(r.mobs.at(-1), 100)
            for (const e of r.mobs) if (e.pup) hit(e, 100)
            check(r.coins.length === total + 1, 'sin oro por invocaciones ni crías')
          } finally {
            Math.random = random
          }
        }
        r.mobs = []
      }
      const pending = r.coins.length
      clearRoom()
      check(p.money === balance && db.save.p.money === balance, 'limpiar no cobra')
      resume()
      check(r.coins.length === pending && r.clear && p.money === balance, 'oro pendiente al reanudar')
      for (const coin of r.coins) {
        p.x = coin.x
        p.y = coin.y
        collectCoins(0.4)
      }
      resume()
      check(!r.coins.length && p.money === balance + pending, 'guardado sin doble cobro')
    }
  }
}

hard = false
start()
choices = [ITEM.emulador]
choose(0)
enter(1)
wave()
const initial = p.money
p.links.Gaming = 3
p.gameKills = 9
const originalRandom = Math.random
try {
  Math.random = () => 0
  hit(r.mobs[0], 9999)
} finally {
  Math.random = originalRandom
}
check(p.money === initial + 1 && r.coins.length === 1, 'Gaming independiente')
const { x, y } = r.coins[0]
collectCoins(2)
check(r.coins[0]?.x === x && r.coins[0]?.y === y && p.money === initial + 1, 'el oro no te persigue')
p.x = x + 30
p.y = y
walls = [{ x: x + 10, y: y - 20, w: 8, h: 40 }]
collectCoins(0.01)
check(r.coins.length === 1, 'no se cobra a través de una pared')
walls = []
collectCoins(0.01)
check(p.money === initial + 2, 'se recoge durante el combate')
resume()
check(p.money === initial && !r.coins.length && !r.clear, 'rehace la sala sin duplicar oro')
clearRoom()
check(p.money === initial + 2, 'solo el bono de Emulador al limpiar')
