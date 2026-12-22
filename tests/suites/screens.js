// Dibuja cada pantalla y cada sala de los cinco pisos.
start()
choose(0)
for (const touching of [false, true]) {
  touch = touching
  for (const s of Object.keys(screens)) {
    mode(s)
    draw()
  }
}
for (let z = 0; z < 5; z++) {
  run.z = z
  floor()
  for (let i = 0; i < run.rooms.length; i++) {
    enter(i)
    mode('play')
    if (!r.clear) wave()
    draw()
  }
}
check(textures.length === new Set(textures.map(q => q.src)).size, 'textura repetida')
