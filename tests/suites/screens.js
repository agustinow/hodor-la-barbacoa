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
  Object.assign(quick, { id: HERO.colo, z: 2, alt: false, variant: null, fair: false, gear: [ITEM.casco] })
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

// Al vencer a un jefe queda solo el portal. Los mensajes se leen en el Archivo.
{
  hero = 0
  beginRun(1, false, true)
  mode('play')
  r.mobs = []
  r.pending = false
  clearRoom()
  delete r.exitDelay
  const drawButton = btn,
    shown = []
  btn = (text, ...rest) => (shown.push(text), drawButton(text, ...rest))
  draw()
  btn = drawButton
  check(!shown.length, 'botón de más junto al portal: ' + shown)
  check(db.memories & 2, 'mensajes del piso en el Archivo')
}

// Un premio que aparece de golpe no se elige sin querer durante un segundo. La tienda abre al toque.
{
  hero = 0
  beginRun(0)
  check(state === 'choice' && eventType === 'starter' && wait > 1, 'espera del objeto inicial')
  draw()
  for (const key of ['1', 'Enter', ' ', 'r']) window.onkeydown({ key, preventDefault() {}, target: null })
  click(0)
  check(state === 'choice' && !equipment().length, 'elegido sin querer')
  wait = 0
  draw()
  click(0)
  check(state === 'play' && equipment().length, 'elegir después de la espera')
  releaseInput()
  p.money = 20
  enter(run.rooms.findIndex(q => q.kind === 'shop'))
  act()
  check(state === 'choice' && eventType === 'shop' && wait < 0.2, 'tienda sin espera')
}
