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

// Un dibujo que falla no se lleva puesta la pantalla ni el resto de la escena.
{
  const [real, report, seen] = [drawEnemy, reportOnce, []]
  reportOnce = e => seen.push(e.message)
  hero = 0
  start()
  choose(0)
  enter(1)
  r.pending = false
  r.mobs = []
  spawn(FOE.avispa, 300, 200)
  drawEnemy = () => {
    throw Error('sprite roto')
  }
  let hudDrawn = false
  const realHud = hud
  hud = () => {
    hudDrawn = true
    realHud()
  }
  draw()
  check(seen.includes('sprite roto') && hudDrawn, 'la escena sigue')
  drawEnemy = real
  reportOnce = report
  hud = realHud
}
