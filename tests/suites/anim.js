// Hacia dónde mira cada personaje y las reacciones visuales. Nada de esto cambia las reglas.
const realSprite = drawSprite
let drawn = []
drawSprite = (sprite, x, y, h, f, body) => drawn.push({ ...sprite, f, body })
const step = (n = 1) => {
  for (let i = 0; i < n; i++) {
    t += 0.01
    update(0.01)
    animate(0.01)
  }
}
function setup(id) {
  hero = id
  start()
  choices = [ITEM.corteVikingo]
  choose(0)
  enter(1)
  walls = []
  r.pending = false
  r.mobs = []
  releaseInput()
  Object.assign(p, { x: 320, y: 190, inv: 99, cats: [] })
  pets = []
  spawn(FOE.blindado, 90, 100)
  Object.assign(r.mobs[0], { stun: 999, hp: 1e6, max: 1e6 })
  step()
}
// Vista dibujada del personaje: fila de la hoja y reflejo.
function view() {
  drawn = []
  draw()
  const q = drawn.at(-1),
    sheet = q.art === rifleArt ? rifleBounds : stepBounds[hero],
    row = sheet.findIndex(frames => frames.includes(q.bounds))
  return { row, f: q.f, j: row < 0 ? -1 : sheet[row].indexOf(q.bounds) }
}
const expected = { arrowdown: [0], arrowup: [4], arrowright: [2, 1], arrowleft: [2, -1] }
for (const id of heroes.keys())
  for (const [key, [row, f]] of Object.entries(expected))
    for (const walkKey of [null, 'd', 'a', 'w', 's']) {
      setup(id)
      keys = { [key]: true, ...(walkKey && { [walkKey]: true }) }
      step(30)
      const seen = view(),
        where = [heroes[id].name, key, walkKey].join(' ')
      check(seen.row === row && (f == null || seen.f === f), 'no mira hacia donde tira: ' + where)
    }

// Al retroceder disparando el ciclo va al revés.
for (const [walkKey, dir] of [
  ['d', 1],
  ['a', -1],
]) {
  setup(HERO.hodor)
  keys = { arrowright: true, [walkKey]: true }
  step(30)
  let turns = 0,
    prev = view().j
  for (let i = 0; i < 80; i++) {
    step()
    const { j } = view()
    if (j !== prev) turns += (j - prev + 6) % 6 === 1 ? 1 : -1
    prev = j
  }
  check(turns * dir > 2, 'sentido de la marcha ' + walkKey)
}

// Sostiene la postura un momento y después descansa.
setup(HERO.odella)
keys = { arrowup: true }
step(20)
keys = {}
step(40)
check(view().row === 4, 'mantiene la postura')
step(60)
check(view().row === -1, 'vuelve al reposo')

// Un golpe rompe un corazón y congela apenas el mundo.
setup(HERO.hodor)
p.inv = 0
hurt()
animate(0.01)
check(anim.hearts.length === 1 && anim.hearts[0].i === p.hp && anim.hurt > 0 && anim.freeze > 0, 'golpe')
db.shake = false
anim.freeze = 0
p.inv = 0
hurt()
animate(0.01)
check(!anim.freeze, 'sin pausa con las sacudidas apagadas')
delete db.shake

// La silueta del derrotado y la sala anterior desaparecen solas.
setup(HERO.hodor)
hit(r.mobs[0], 1e7)
spawn(FOE.avispa, 100, 100)
r.mobs[1].stun = 9
step()
check(ghosts.length === 1 && r.mobs.length === 1, 'silueta')
step(50)
check(!ghosts.length && !pops.length, 'fin de la silueta')
r.clear = true
r.mobs = []
const exit = r.links.findIndex(j => j >= 0)
enter(r.links[exit], exit)
check(anim.slide > 0, 'desplazamiento')
draw()
step(40)
check(!anim.slide, 'fin del desplazamiento')

// La caída se ve antes del resumen y no acepta botones.
finish(false)
anim.screen = 0
draw()
check(!buttons.length, 'caída')
anim.screen = fallTime
draw()
check(buttons.length === 2, 'resumen')
drawSprite = realSprite

// Todos los rivales y jefes se dibujan en cada estado.
setup(HERO.hodor)
for (let k = 0; k < rivals.length; k++)
  for (const extra of [
    {},
    { tell: 0.2, warning: 0.5, a: 1, range: 90 },
    { dash: 0.2, a: 2 },
    { stun: 1 },
    { gate: 0.5 },
  ]) {
    r.mobs = []
    spawn(k, 200, 150)
    Object.assign(r.mobs[0], extra)
    watchFoe(r.mobs[0], 0.01)
    r.mobs[0].hp -= 1
    watchFoe(r.mobs[0], 0.01)
    const q = foePose(r.mobs[0])
    check(Object.values(q).every(Number.isFinite), 'pose de ' + rivals[k].key)
    draw()
  }

// La pose de cada jefe acompaña lo que hace, y los de perfil miran a quien persiguen.
check(bossFrames.length === chiefs.length && bossGaits.length === chiefs.length, 'tablas de jefes')
for (let z = 0; z < 5; z++)
  for (const alt of zones[z].alt ? [false, true] : [false])
    for (const awake of [false, true]) {
      run.z = z
      run.alt = alt
      run.variant = false
      r.mobs = []
      spawn(FOE.jefe, 200, 150)
      const e = r.mobs[0]
      Object.assign(e, { awake, fire: 1 })
      watchFoe(e, 0.01)
      check(bossPose(e) < bossPoses.windUp, 'reposo')
      e.fire = 0.1
      check(bossPose(e) === bossPoses.windUp, 'preparación')
      e.phase++
      watchFoe(e, 0.01)
      check(bossPose(e) === bossPoses.attack, 'ataque')
      e.stun = 1
      check(bossPose(e) === bossPoses.dazed, 'aturdido')
      const { looks } = bossFrames[bossArt(awake)]
      for (const side of [-1, 1]) {
        p.x = e.x + 90 * side
        watchFoe(e, 0.01)
        check(bossFace(e) === (looks ? looks * side : 1), 'orientación')
      }
      check(Object.values(foePose(e)).every(Number.isFinite), 'andar')
      draw()
    }

// Cada crítico avisa sobre el rival, sin repetir el cartel, y se va solo.
{
  hero = 0
  beginRun(0, false, false, false)
  if (state === 'choice') choose(0)
  mode('play')
  enter(run.rooms.findIndex(q => q.kind === 'fight'))
  walls = []
  r.pending = false
  r.mobs = []
  spawn(FOE.diablito, 300, 200)
  spawn(FOE.monitor, 400, 200)
  for (const e of r.mobs) e.hp = e.max = 1e6
  const [one, two] = r.mobs
  const shot = crit => ({
    main: true,
    crit,
    d: 1,
    base: 1,
    vx: 1,
    vy: 0,
    origin: p,
    volley: { hit: false, a: 0, crits: new Set(), remaining: 1 },
    touched: new Set(),
  })
  animate(0.01)
  resolveImpact(shot(false), one)
  check(!critTexts.length, 'aviso sin crítico')
  resolveImpact(shot(true), one)
  resolveImpact(shot(true), one)
  resolveImpact(shot(true), two)
  check(critTexts.length === 2, 'un aviso por rival')
  one.gate = 1
  critTexts = []
  resolveImpact(shot(true), one)
  check(!critTexts.length, 'aviso sin daño durante el cambio de fase')
  one.gate = 0
  resolveImpact(shot(true), one)
  drawWorld()
  for (let i = 0; i < 80; i++) animate(0.01)
  check(!critTexts.length, 'el aviso se va')
}
