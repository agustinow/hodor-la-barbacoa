// Partidas completas de los diez personajes.
for (let i = 0; i < 3; i++) playBot(false)
playBot(true)
hero = 0
start()
takeOffer()
enter(1)
Object.assign(p, { hp: 1, inv: 0, bag: {}, shield: 1 })
hurt()
check(p.hp === 1 && p.shield === 0, 'escudo')
p.inv = 0
hurt()
check(state === 'dead' && !db.save, 'derrota')
