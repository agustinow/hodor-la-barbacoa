// Inicio Rápido. Las opciones son temporales: repetir una prueba conserva la selección, pero nunca
// escribe sobre la partida real ni cambia el sorteo del piso siguiente.
// `variant` en null deja el ambiente al azar. `fair` reparte objetos y oro según el piso.
const quick = { id: 0, z: 0, alt: false, variant: null, fair: true, gear: [] }

function openQuick() {
  mode('quick')
  cursor = quick.id
}

function launchQuick(direct) {
  if (state !== 'quick' || !heroes[quick.id] || !zones[quick.z]) return
  beginPractice()
  hero = quick.id
  hard = false
  const { z, alt, variant, fair, gear } = quick
  beginRun(z, alt, direct, variant, fair ? [] : gear, fair)
}

function pickFloor(z, variant = null) {
  if (quick.z !== z) quick.alt = false
  Object.assign(quick, { z, variant })
}

const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')

function quickCard(x, y, w, h, selected, fn, border = edge) {
  const focus = hot(x, y, w, h, fn)
  plate(
    x,
    y,
    w,
    h,
    selected ? '#493129' : focus ? '#352944' : '#171327ed',
    focus ? cream : selected ? sun : border,
  )
  if (selected) rect(x + 5, y, w - 5, 2, sun)
  return selected ? sun : cream
}

function quickHeroes() {
  const at = i => [26 + (i % 6) * 45, i < 6 ? 106 : 192]
  heroes.forEach(({ name }, i) => {
    const [x, y] = at(i),
      c = quickCard(x, y, 42, 80, i === quick.id, () => (quick.id = i))
    actor(heroSprite(i), x + 21, y + 58, 49)
    head(name, x + 21, y + 69, 10, c, 'center', 39)
  })
  // Quién viene después es un misterio.
  const [x, y] = at(heroes.length)
  plate(x, y, 42, 80, '#0b0915', '#332b45')
  glow(x + 21, y + 35, 19, '#8a5cff30')
  g.save()
  g.globalAlpha = 0.6 + 0.25 * Math.sin(t * 1.8)
  head('?', x + 21, y + 36, 36, '#9a86c4', 'center')
  g.restore()
  head('???', x + 21, y + 69, 10, '#6b5d85', 'center')
}

// Cada piso trae sus dos ambientes. El número lo elige sin fijar ninguno.
function quickFloors() {
  zones.forEach(({ name, glow: light }, i) => {
    const y = 106 + 34 * i,
      here = quick.z === i,
      other = variants[i],
      random = here && other && quick.variant == null,
      w = other ? 85 : 173
    quickCard(302, y, 26, 30, here, () => pickFloor(i))
    head(String(i + 1), 315, y + 15, 14, light, 'center')
    for (const variant of other ? [false, true] : [null]) {
      const x = variant ? 419 : 331,
        chosen = here && quick.variant === variant,
        c = quickCard(x, y, w, 30, chosen, () => pickFloor(i, variant), random ? '#a8763c' : edge)
      head(variant ? other : name, x + w / 2, y + 15, 11.5, random ? sun : c, 'center', w - 8)
    }
  })
  if (variants[quick.z] && quick.variant == null) tag('Al azar', 484, 93, ice, 'right')
}

function quickBosses() {
  const { z, alt } = quick,
    zone = zones[z]
  for (const other of zone.alt ? [false, true] : [false]) {
    const y = other ? 192 : 106,
      h = zone.alt ? 80 : 166,
      c = quickCard(512, y, 102, h, other === alt, () => (quick.alt = other))
    creature(true, z + (other ? 5 : 0), 563, y + h / 2 - 8, zone.alt ? 49 : 90)
    head((other ? zone.alt : zone.boss).name, 563, y + h - 11, 12, c, 'center', 94)
  }
}

function quickRow(y, title, detail, selected, fn) {
  const c = quickCard(172, y, 204, 21, selected, fn)
  ringAt(183, y + 10.5, 3.6, selected ? sun : dim, 1.2)
  if (selected) dot(183, y + 10.5, 1.9, sun)
  head(title, 192, y + 11, 12, c, 'left', 76)
  label(detail, 370, y + 11, 9.5, selected ? cream : dim, 'right', 172 - title.length * 5.2)
}

function quickRoute(text, x, color, direct) {
  const focus = hot(x, 299, 110, 41, () => launchQuick(direct)),
    count = quick.fair ? fairStart(quick.z, direct, quick.id).items : quick.gear.length
  if (focus) plate(x - 2, 297, 114, 45, cream, cream)
  plate(x, 299, 110, 41, color, focus ? night : color)
  head(text, x + 55, 313, 13, night, 'center', 100)
  const detail = count ? plural(count, 'objeto') : direct ? 'Sin objetos' : 'Elegís 1 de 3 objetos'
  label(detail + (count && quick.fair ? ' al azar' : ''), x + 55, 329, 9.5, night, 'center', 102)
}

function quickScreen() {
  const { id, z, fair, gear } = quick,
    { coins, cats: friends } = fairStart(z, false, id)
  pageHead('Inicio Rápido', normalProfile ? 'Debug    /    Perfil temporal' : 'Práctica    /    Sin guardado')
  tag('01    Personaje', 26, 93)
  tag('02    Piso y ambiente', 302, 93)
  tag('03    Jefe', 512, 93)
  quickHeroes()
  quickFloors()
  quickBosses()
  line(26, 280, 614, 280, edge, 0.7)
  head(heroes[id].name, 26, 304, 17)
  label(plural(heroes[id].lives, 'vida') + '   /   ' + heroes[id].power, 26, 323, 11, dim, 'left', 138)
  tag('04    Con qué arrancás', 172, 289)
  quickRow(
    297,
    'Justo',
    z ? coins + ' monedas · ' + plural(friends.length, 'gato') : 'Como una partida nueva',
    fair,
    () => (quick.fair = true),
  )
  quickRow(
    320,
    'Elegir objetos',
    gear.length ? plural(gear.length, 'elegido') + '  ›' : 'A tu gusto  ›',
    !fair,
    () => {
      quick.fair = false
      openQuickGear()
    },
  )
  quickRoute('Desde la base', 386, '#529dff', false)
  quickRoute('Ir al jefe', 504, '#ff5c59', true)
  btn('Volver', 532, 24, 81, 26, enterTitle)
}
