// Marcha en ocho direcciones, reposo, pitada de Mautone y anfitriones.
{
  const orig = drawSprite
  const seen = new Set()
  drawSprite = ({ art, bounds }, x, y, h, f) => {
    const id = walkArt.indexOf(art),
      row = stepBounds[id].findIndex(frames => frames.includes(bounds))
    check(stepBounds[id][row].length === 6, 'Recortes')
    seen.add([id, row, f, stepBounds[id][row].indexOf(bounds)].join('/'))
  }
  hero = 0
  start()
  choices = [26]
  choose(0)
  for (let id = 0; id < 10; id++)
    for (let d = 0; d < 8; d++) {
      let q = {},
        a = (d * pi) / 4
      for (let i = 0; i < 60; i++) {
        travel(q, Math.cos(a), Math.sin(a), 53, 1 / 60)
        check(compass(q.bearing) === d, 'Orientación')
        actor(heroSprite(id), 300, 200, 53, 1, q, true)
      }
    }
  check(seen.size === 480, 'Vistas y cuadros ' + seen.size)
  for (let id = 0; id < 3; id++) {
    const q = { id, x: 100, y: 100 }
    for (let i = 0; i < 60; i++) {
      travel(q, 1, 0, 38, 1 / 60, true)
      catPose(q, 38, false)
    }
    travel(q, 0, 0, 38, 0.2, true)
    catPose(q, 38, true)
  }
  check(seen.size === 498, 'Gatos')
  drawSprite = orig
  for (const hz of [30, 60, 120]) {
    let q = {}
    for (let i = 0; i < hz; i++) travel(q, 90 / hz, 0, 53, 1 / hz)
    check(Math.abs(q.cycle - ((90 / (53 * strideLength)) % 1)) < 1e-6, 'Frecuencia')
  }
  hero = HERO.facu
  start()
  choices = [26]
  choose(0)
  enter(1)
  r.pending = false
  r.clear = false
  walls = []
  p.x = 200
  p.y = 150
  function testKick(input, target, a) {
    shots = []
    p.cd = 0
    keys = input
    held = !!target
    aim = target
    player(0.01)
    keys = {}
    held = false
    player(0.01)
    const b = shots.find(b => b.ball)
    check(b && Math.cos(Math.atan2(b.vy, b.vx) - a) > 0.999999, 'Patada ' + a)
  }
  for (let d = 0; d < 8; d++) {
    let a = (d * pi) / 4,
      x = Math.round(Math.cos(a)),
      y = Math.round(Math.sin(a))
    testKick({ arrowup: y < 0, arrowdown: y > 0, arrowleft: x < 0, arrowright: x > 0 }, null, a)
  }
  testKick({}, { x: 300, y: 187 }, Math.atan2(37, 100))
}
{
  // Comprobar los recortes reales. Una prueba de fase sola no detecta
  // cuando se recortan piernas y torso por separado.
  const original = g.drawImage
  const spans = []
  g.drawImage = (art, u, v, w, l, ...dest) => spans.push([art, u, v, w, l, ...dest])
  try {
    const kinds = [
      ...stepBounds.flatMap((rows, id) =>
        rows.flatMap((frames, row) => frames.map((_, j) => stepSprite(id, row, j))),
      ),
      ...rifleBounds.flatMap((frames, row) => frames.map((_, j) => rifleSprite(row, j))),
      ...restBounds.map(bounds => ({ art: standingArt, bounds })),
      ...[0, 0.5, 1].map(kickSprite),
    ]
    for (const sprite of kinds) {
      spans.length = 0
      drawSprite(sprite, 0, 0, 53, 1)
      const [u, v, w, l] = sprite.bounds.map(q => q * sprite.art.scale)
      check(
        spans.some(
          ([a, x, y, width, height]) =>
            a === sprite.art && x === u && width === w && y <= v + l * 0.42 && y + height >= v + l - 0.01,
        ),
        'Corte de cuerpo ' + sprite.bounds,
      )
    }
  } finally {
    g.drawImage = original
  }
  const q = {}
  for (let j = 0; j < 40; j++) travel(q, 2, 0, 53, 1 / 60)
  for (let j = 0; j < 10; j++) travel(q, 0, 0, 53, 1 / 60)
  if (q.blend || q.walk || q.cycle) throw Error('No frenó')
}
{
  hero = 2
  mode('heroes')
  for (let i = 0; i < 340; i++) updateHome(0.01)
  const age = casa.body.idleAge
  if (smokePose(age)?.ember !== 1 || smokePose(0) !== null) throw Error('Pitada')
  draw()
  keys = { w: true }
  updateHome(0.01)
  keys = {}
  if (casa.body.idleAge !== 0) throw Error('Corte al caminar')
  for (const n of [0, 1, 2, 3]) {
    const touch = facuMotion(0.55 + n * 0.82, 0, 0, false)
    const peak = facuMotion(0.96 + n * 0.82, 0, 0, false)
    if (touch.swing < 0.999 || peak.swing !== 0 || peak.y >= touch.y) throw Error('Contacto y vuelo')
  }
}
{
  hero = 0
  start()
  choices = [26]
  choose(0)
  const verify = (kind, name, art, x0) => {
    enter(run.rooms.findIndex(room => room.kind === kind))
    if (speaker() !== name || !dialogue()[0]) throw Error('Diálogo de ' + name)
    const original = g.drawImage
    let match = false
    try {
      g.drawImage = (img, x, ...args) => {
        if (img === art && (x0 == null || x === x0 * art.scale)) match = true
        original(img, x, ...args)
      }
      arena()
    } finally {
      g.drawImage = original
    }
    if (!match) throw Error('Anfitrión incorrecto en ' + kind + ' de ' + name)
  }
  verify('shop', 'Facu', banda)
  run.z = 4
  floor()
  verify('home', 'Guille', party, 443.5)
  verify('friend', 'Fede', standingArt, restBounds[HERO.fede][0])
  if (heroBySprite[guestGuille] != null || heroBySprite[vendorFacu] != null) throw Error('IDs de invitados')
  for (let i = 0; i < heroes.length; i++)
    if (heroBySprite[heroSprite(i)] !== i) throw Error('ID de personaje ' + i)
}

// Retroceder disparando recorre los pasos al revés, sin salirse en ningún punto del ciclo.
{
  hero = 0
  start()
  choices = [26]
  choose(0)
  enter(1)
  const orig = drawSprite,
    seen = new Set()
  drawSprite = ({ bounds }) => seen.add(bounds)
  anim.stance = 1
  anim.look = pi
  for (let i = 0; i < 10000; i++)
    actor(heroSprite(0), 300, 200, 53, 1, { walk: true, blend: 1, bearing: 0, cycle: i / 10000 }, true)
  check(seen.size === 6 && !seen.has(undefined), 'marcha hacia atrás')
  drawSprite = orig
}
