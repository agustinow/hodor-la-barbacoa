// Brasas, pantallas y lámparas que titilan sobre el fondo: posición, tamaño, color y velocidad.
const homeLights = [
  [112, 332, 26, '#ff7a2a70', 7],
  [97, 336, 13, '#ffc04a80', 11],
  [434, 197, 20, '#3affd060', 5],
  [527, 166, 34, '#4aa8ff48', 3],
  [654, 765, 30, '#b06aff58', 2],
  [609, 386, 20, '#ffd27a66', 1.3],
  [443, 990, 18, '#ffd27a66', 1.1],
  [601, 945, 18, '#ffd27a66', 1.2],
  [712, 945, 18, '#ffd27a66', 1.4],
]
// Solo las partes a la vista. Cada una trae una unidad de más para que no se note la unión.
function drawHouseFloor(cx, cy) {
  const w = 400,
    h = 1120 / 3
  houseArt.forEach((art, i) => {
    const x = (i % 2) * w,
      y = Math.floor(i / 2) * h
    if (x > cx + 270 || x + w < cx - 270 || y > cy + 160 || y + h < cy - 160) return
    g.drawImage(art, x, y, w + 1, h + 1)
  })
}

function drawHome() {
  const h = casa,
    a = h.body
  rect(0, 0, 640, 360, '#110d20')
  g.save()
  g.translate(320, 187)
  g.scale(1.2, 1.2)
  g.translate(-h.cx, -h.cy)
  drawHouseFloor(h.cx, h.cy)
  homeLights.forEach(([x, y, size, color, speed], i) =>
    glow(x, y, size * (1 + 0.1 * Math.sin(t * speed + i * 2) + 0.05 * Math.sin(t * speed * 2.7)), color),
  )
  for (let j = 0; j < h.route.length; j += 3) rect(h.route[j].x - 1, h.route[j].y - 1, 3, 3, ice)
  const near = nearby()
  for (const q of [...h.people, ...h.kittens].sort((u, v) => u.y - v.y)) {
    const { x, y, id } = q,
      me = q === a
    if (q.cat) {
      catPose(q, 24, q.love > 0)
      if (q.love > 0) loveHearts(x, y - 26)
    } else {
      if (me) glow(x, y - 18, 39, '#ffbe4840')
      actor(heroSprite(id), x, y, 53, me ? h.face : x < a.x ? 1 : -1, me ? q : { idleAge: q.idleAge }, me)
      const bob = 2 * Math.abs(Math.sin(t * 3.5))
      if (me)
        poly(
          [
            [x - 5, y - 65 - bob],
            [x + 5, y - 65 - bob],
            [x, y - 59 - bob],
          ],
          gold,
        )
    }
    if (!me && !h.talk) {
      let yy = y - (q.cat ? 31 : 65)
      if (q === near || dist(a, q) < 130) {
        plate(x - 32, yy - 7, 64, 14, '#100d21eb', q === near ? gold : edge)
        head(q.name, x, yy, 10.5, q.cat ? ice : unlock(id) ? cream : dim, 'center', 60)
      }
      if (!h.talk && !h.list && 187 + (yy - h.cy) * 1.2 > 46 && 187 + (yy - h.cy) * 1.2 < 299)
        hot(
          320 + (x - h.cx) * 1.2 - 35,
          187 + (yy - h.cy) * 1.2 - 10,
          70,
          Math.min(q.cat ? 54 : 87, 125 - (yy - h.cy) * 1.2),
          () => greet(q),
        )
    }
  }
  g.restore()
  if (h.list) {
    rect(0, 0, 640, 360, '#0d0919ea')
    head('¿A quién buscás?', 320, 42, 25, gold, 'center')
    residents().forEach((q, i) =>
      btn(
        (q.cat ? 'Acariciar a ' : 'Hablar con ') + q.name,
        31 + (i % 4) * 147,
        76 + Math.floor(i / 4) * 54,
        137,
        42,
        () => walkHome(q.x, q.y, q),
      ),
    )

    btn('Volver', 257, 294, 126, 35, () => (h.list = false))
    return
  }
  if (h.talk) {
    let q = h.talk,
      i = q.id,
      ok = unlock(i)
    rect(0, 0, 640, 360, '#0c081568')
    plate(42, 202, 556, 144, '#120d21fa', gold)
    actor(heroSprite(i), 91, 327, 102)
    head(q.name, 144, 228, 21, gold)
    label(q.line, 144, 253, 13, cream, 'left', 434)
    label(
      heroes[i].blurb + (ok ? '   ·   ' + powerNote(heroes[i]) : '   ·   ' + heroes[i].requires),
      144,
      277,
      12,
      ice,
      'left',
      430,
    )
    if (ok) btn('Jugar con ' + q.name, 144, 297, 188, 34, swapHome, true)
    btn(ok ? 'Ahora no' : 'Volver', 347, 297, 104, 34, () => (h.talk = null))
    if (Array.isArray(greetings[i])) btn('Otra frase', 463, 297, 114, 34, () => nextGreeting(q))
    return
  }
  const colo = h.people[HERO.colo],
    cx = 320 + (colo.x - h.cx) * 1.2,
    cy = 187 + (colo.y - h.cy) * 1.2
  if (cx > 20 && cx < 620 && cy > 80 && cy < 298) coloBubble(cx, cy - 90, 320 + (a.x - h.cx) * 1.2)
  const s = sticks.left
  if (s) {
    glow(s.a, s.b, 34, '#53ebdb90')
    rect(s.x - 5, s.y - 5, 10, 10, cream)
  }
  btn('Menú', 9, 9, 65, 27, enterTitle)
  btn('Buscar', 82, 9, 76, 27, () => {
    h.list = true
    cursor = -1
    sticks = {}
  })
  btn(hard ? 'Pesadilla' : 'Normal', 540, 9, 90, 27, () => homeKey('n'))
  gradient(0, 296, 640, 64, '#0e071900', '#0e0719f9', true)
  head(heroes[hero].name, 15, 317, 18, gold)
  label(
    heroes[hero].lives +
      ' vidas · ' +
      heroes[hero].power +
      startingCats(hero)
        .map(id => ' · ' + cats[id])
        .join(''),
    15,
    340,
    11,
    cream,
    'left',
    210,
  )
  if (near) btn((near.cat ? 'Acariciar' : 'Hablar') + ' · ' + near.name, 234, 311, 168, 36, () => greet(near))
  else
    label(
      touch ? 'Tocá el piso para caminar' : 'WASD · E para hablar · Tab para buscar',
      322,
      330,
      11,
      cream,
      'center',
      201,
    )
  btn('Empezar con ' + heroes[hero].name, 433, 308, 197, 40, goRun, true)
}
