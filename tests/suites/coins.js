// El número de enemigos originales se fija por sala y dificultad.
// Verificar los umbrales, el pago final y los puntos de reanudación.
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
          check(boss.awake && !floorCoins.length, 'no paga al cambiar de fase')
          boss.gate = 0
          hit(boss, 99999)
          hit(boss, 99999)
          check(floorCoins.length === 3, 'tres monedas por jefe')
        } else {
          const total = floorCoins.length
          try {
            Math.random = () => limit
            hit(r.mobs[0], 99999)
            check(floorCoins.length === total, 'umbral superior')
            Math.random = () => limit - 1e-7
            hit(r.mobs[1], 99999)
            check(floorCoins.length === total + 1, 'umbral inferior')
            Math.random = () => 0
            spawn(FOE.murcielago, 134, 201)
            hit(r.mobs.at(-1), 100)
            for (const e of r.mobs) if (e.pup) hit(e, 100)
            check(floorCoins.length === total + 1, 'sin oro por invocaciones ni crías')
          } finally {
            Math.random = random
          }
        }
        r.mobs = []
      }
      const pending = floorCoins.length
      clearRoom()
      check(p.money === balance + pending && db.save.p.money === p.money, 'cobro antes de salir')
      for (let i = 0; i < 120; i++) collectCoins(1 / 60)
      check(!floorCoins.length && p.money === balance + pending, 'sin doble cobro')
      resume()
      check(!floorCoins.length && r.clear && p.money === balance + pending, 'guardado de sala completa')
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
check(p.money === initial + 1 && floorCoins.length === 1, 'Gaming independiente')
for (let i = 0; i < 120; i++) collectCoins(1 / 60)
check(p.money === initial + 2, 'se recoge durante el combate')
resume()
check(p.money === initial && !floorCoins.length && !r.clear, 'rehace la sala sin duplicar oro')
clearRoom()
check(p.money === initial + 2, 'solo el bono de Emulador al limpiar')
