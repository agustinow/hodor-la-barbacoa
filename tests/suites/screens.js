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

// Sostener R reinicia. Un toque solo usa el objeto.
{
  const press = (key, repeat = false) => window.onkeydown({ key, repeat, preventDefault() {} }),
    hold = seconds => {
      for (let i = 0; i < Math.round(seconds * 100); i++) holdRestart(0.01)
    }
  const fresh = id => {
    hero = id
    hard = true
    start()
    choose(0)
    enter(1)
    run.score = 77
  }
  fresh(HERO.belen)
  press('r')
  hold(0.3)
  window.onkeyup({ key: 'r' })
  hold(2)
  check(run.score === 77 && state === 'play' && !restartHold, 'un toque no reinicia')
  press('r')
  hold(0.9)
  draw()
  check(run.score === 77, 'antes de tiempo')
  hold(0.3)
  check(!run.score && state === 'choice' && p.hero === HERO.belen && run.hard, 'partida nueva')
  press('r', true)
  hold(3)
  check(state === 'choice' && !restartHold, 'no se encadena sin soltar')
  choose(0)
  finish(false)
  press('r')
  hold(1.2)
  check(state === 'choice' && !run.score && hero === HERO.belen, 'reintento al morir')

  // Una partida anterior sin las opciones guardadas empieza desde el primer piso.
  choose(0)
  run.z = 3
  delete run.setup
  press('r')
  hold(1.2)
  check(run.z === 0 && state === 'choice', 'partida anterior')

  enterTitle()
  press('r')
  hold(2)
  check(state === 'title', 'solo durante la partida')
  const kept = JSON.stringify(db)
  openQuick()
  Object.assign(quick, { id: HERO.colo, z: 2, alt: false, variant: null, gear: [ITEM.casco] })
  launchQuick(true)
  run.score = 5
  press('r')
  hold(1.2)
  check(run.z === 2 && r.kind === 'boss' && has(ITEM.casco) && hero === HERO.colo, 'mismas opciones')
  check(!run.score && beforePractice, 'sigue siendo práctica')
  enterTitle()
  check(JSON.stringify(db) === kept, 'sin tocar la partida guardada')
  hard = false
}
