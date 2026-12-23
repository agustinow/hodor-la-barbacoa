function title() {
  coverScene(false)
  gradient(0, 140, 252, 210, '#0b041ace', '#0b041a00')
  slash(35, 33)
  tag('Ciudad de la Costa     /     04:45', 58, 29, ice)
  g.save()
  g.translate(35, 97)
  g.transform(1, -0.05, -0.1, 1, 0, 0)
  for (let [dy, c] of [
    [6, '#4b1034'],
    [3, '#eb5026'],
    [0, cream],
  ])
    label('HODOR', 0, dy, 100, c, 'left', 249, 'Cover', -0.7)
  poly(
    [
      [1, 32],
      [229, 32],
      [222, 53],
      [0, 53],
    ],
    sun,
  )
  label('LA BARBACOA', 114, 42, 15, night, 'center', 211, 'Head', 4)
  g.restore()
  let y = db.save ? 165 : 178,
    order = 0
  function opt(s, fn) {
    const k = outCubic((anim.screen - 0.06 * order++) / 0.32)
    let on = hot(33, y, 187, 28, fn)
    g.save()
    g.globalAlpha = k
    g.translate(-46 * (1 - k), 0)
    if (on) {
      poly(
        [
          [33, y],
          [219, y],
          [209, y + 26],
          [33, y + 26],
        ],
        sun,
      )
      slash(215, y + 25, 2)
    } else gradient(33, y, 165, 26, '#10051ebf', '#10051e00')
    if (on)
      poly(
        [
          [42, y + 8],
          [48, y + 13],
          [42, y + 18],
        ],
        night,
      )
    head(s, on ? 55 : 42, y + 13, 15, on ? night : cream, 'left', 158)
    g.restore()
    y += db.save ? 28 : 31
  }
  if (db.save) opt('Continuar · Piso ' + (db.save.z + 1), resume)
  opt('Nueva partida', () => {
    hero = 0
    hard = false
    mode('heroes')
  })
  opt('Inicio Rápido', openQuick)
  opt('Archivo', () => {
    page = 0
    filters = {}
    filterField = null
    inspect = sheet = 0
    mode('book')
  })
  opt('Cómo jugar', () => {
    back = 'title'
    mode('help')
  })
  opt('Ajustes', () => {
    back = 'title'
    mode('settings')
  })
  tag('Récord   ' + db.best + '     /     Victorias   ' + db.wins, 35, 339, dim)
  if (!storageOK) tag('Sin guardado local', 603, 339, red, 'right')
}

// Las opciones son temporales. Repetir una prueba conserva la selección,
// pero nunca escribe sobre la partida real ni cambia el sorteo del piso siguiente.
const quick = { id: 0, z: 0, alt: false, variant: null, gear: [] }

function openQuick() {
  mode('quick')
  cursor = quick.id
}

function launchQuick(direct) {
  if (state !== 'quick' || !heroes[quick.id] || !zones[quick.z]) return
  beginPractice()
  hero = quick.id
  hard = false
  beginRun(quick.z, quick.alt, direct, quick.variant, quick.gear)
}

function quickScreen() {
  const { id, z, alt } = quick
  pageHead('Inicio Rápido', normalProfile ? 'Debug    /    Perfil temporal' : 'Práctica    /    Sin guardado')
  tag('01    Personaje', 26, 93)
  tag('02    Piso', 340, 93)
  tag('03    Jefe', 481, 93)
  function card(x, y, w, h, selected, fn) {
    const focus = hot(x, y, w, h, fn)
    plate(
      x,
      y,
      w,
      h,
      selected ? '#493129' : focus ? '#352944' : '#171327ed',
      focus ? cream : selected ? sun : edge,
    )
    if (selected) rect(x + 5, y, w - 5, 2, sun)
    return selected ? sun : cream
  }
  heroes.forEach(({ name }, i) => {
    const x = 26 + (i % 5) * 60,
      y = i < 5 ? 106 : 192,
      c = card(x, y, 55, 80, i === id, () => (quick.id = i))
    actor(heroSprite(i), x + 27, y + 58, 51)
    head(name, x + 27, y + 69, 11, c, 'center', 50)
  })
  zones.forEach(({ name }, i) => {
    const y = 106 + 34 * i,
      c = card(340, y, 126, 30, z === i, () => {
        if (quick.z !== i) Object.assign(quick, { z: i, alt: false, variant: null })
      })
    head(String(i + 1), 353, y + 15, 14, zones[i].glow, 'center')
    head(name, 367, y + 15, 12, c, 'left', 93)
  })
  const zone = zones[z]
  for (const other of zone.alt ? [false, true] : [false]) {
    const y = other ? 192 : 106,
      h = zone.alt ? 80 : 166,
      c = card(481, y, 133, h, other === alt, () => (quick.alt = other))
    creature(true, z + (other ? 5 : 0), 547, y + h / 2 - 8, zone.alt ? 49 : 96)
    head((other ? zone.alt : zone.boss).name, 547, y + h - 11, 12, c, 'center', 121)
  }
  line(26, 286, 614, 286, edge, 0.7)
  head(heroes[id].name, 26, 306, 17)
  label(heroes[id].lives + ' vidas   /   ' + heroes[id].power, 26, 325, 11, dim, 'left', 158)
  if (variants[z]) {
    tag('Ambiente', 194, 295, ice)
    const place = quick.variant == null ? 'Al azar' : quick.variant ? variants[z] : zone.name
    btn(
      place + '   ›',
      194,
      304,
      132,
      30,
      () => {
        quick.variant = quick.variant == null ? false : quick.variant ? null : true
      },
      true,
      ice,
    )
  }
  function routeButton(text, x, color, direct) {
    const focus = hot(x, 301, 130, 33, () => launchQuick(direct))
    if (focus) plate(x - 2, 299, 134, 37, cream, cream)
    plate(x, 301, 130, 33, color, focus ? night : color)
    head(text, x + 65, 317, 12.5, night, 'center', 118)
  }
  routeButton('Desde la base', 340, '#529dff', false)
  routeButton('Ir al jefe', 484, '#ff5c59', true)
  const count = quick.gear.length
  btn(count ? 'Objetos elegidos · ' + count : 'Elegir objetos', 363, 22, 157, 30, openQuickGear, true, ice)
  btn('Volver', 532, 24, 81, 26, enterTitle)
}
