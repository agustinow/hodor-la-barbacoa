// Fede C recibe en la sala de amigos y Fede S en la base del segundo piso.
hero = 0
start()
choose(0)
const friend = () => enter(run.rooms.findIndex(room => room.kind === 'friend'))
friend()
const phrase = dialogue()[0]
resume()
check(speaker() === 'Fede C' && dialogue()[0] === phrase, 'encuentro de Fede C')
delete r.guest
r.line = 1
checkpoint()
resume()
check(speaker() === 'Mautone' && dialogue()[0] === lines.Mautone[1][0], 'amigo anterior')

hero = HERO.fedeC
start()
choose(0)
friend()
check(speaker() === 'Mautone', 'duplicado')
enter(1)
resume()
check(hero === 6 && heroSprite(hero) === 8 && unlock(6), 'continuar como Fede C')
wave()
const target = r.mobs[0],
  hp = target.hp
special()
check(target.stun > 0 && target.exposed === 3.5, 'marca')
hit(target, 2)
check(target.hp === hp - 3, 'daño de Flash')
p.inv = 999
for (let i = 0; i < 351; i++) brain(target, 0.01)
hit(target, 2)
check(target.hp === hp - 5, 'fin de marca')
delete db.ach[GOAL.elVar]
finish(true)
check(!db.ach[GOAL.elVar], 'sin logro falso por victoria')

hero = HERO.fedeS
start()
choose(0)
run.z = 1
floor()
check(speaker() === 'Guille', 'reemplazo de Fede S')
hero = HERO.hodor
check(heroes[4].name === 'Fede S' && speaker() === 'Fede S', 'nombre de Fede S')
db.dialogues.Fede = { size: lines[speaker()].length, left: [2], last: 1 }
check(rollLine(speaker()) === 2, 'historial anterior de Fede')
