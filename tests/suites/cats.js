// Solo Hodor empieza con gato. El resto se suma en la sala de amigos.
hero = 0
start()
choose(0)
mode('play')
r.clear = true
pets = [0, 1, 2].map(id => ({ id, x: 100 + id * 40, y: 150, cd: 1 }))
for (const id of [0, 1, 2, 0]) {
  pet()
  check(pets.filter(q => q.love > 0).length === 1 && pets[id].love === 2, 'rotación')
}
pet(pets[2])
check(pets[2].love, 'caricia directa')
for (const id of [1, 2]) for (const pose of [0, 1, 2]) kitty(100, 100, id, 42, 1, pose)

for (let id = 0; id < heroes.length; id++) {
  hero = id
  start()
  choices = [ITEM.corteVikingo]
  choose(0)
  const expected = id === 0 ? [0] : []
  const checkCats = () =>
    check(
      JSON.stringify(p.cats) === JSON.stringify(expected) &&
        JSON.stringify(pets.map(q => q.id)) === JSON.stringify(expected),
      'compañeros de ' + heroes[id].name,
    )
  checkCats()
  pet()
  draw()
  for (let z = 0; expected.length < 3; z++) {
    if (z) {
      run.z = z
      floor()
    }
    enter(run.rooms.findIndex(room => room.kind === 'friend'))
    act()
    expected.push(expected.length)
    checkCats()
    resume()
    checkCats()
  }
}
hero = 1
start()
choices = [ITEM.corteVikingo]
choose(0)
p.cats = [1]
checkpoint()
resume()
check(p.cats.length === 1 && pets[0].id === 1, 'compañero de guardado anterior')
