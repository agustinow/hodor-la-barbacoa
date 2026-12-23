// Arma la casa con las piezas de art/originales/generadas/casa-*.jpg y exporta por dónde no se camina.
// Antes: npm install --no-save @napi-rs/canvas. Después: node tools/images.cjs casa.png
const fs = require('fs')
const { join } = require('path')
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const root = join(__dirname, '..')
const S = 3,
  W = 800,
  H = 1120
const c = createCanvas(W * S, H * S),
  g = c.getContext('2d')
g.scale(S, S)
g.imageSmoothingQuality = 'high'
const blocks = []
const night = '#0d0a18'

const piece = name => loadImage(join(root, `art/originales/generadas/casa-${name}.jpg`))

// Quita el fondo plano desde los bordes y desde los huecos cerrados.
function cutOut(img) {
  const w = img.width,
    h = img.height,
    k = createCanvas(w, h),
    q = k.getContext('2d')
  q.drawImage(img, 0, 0)
  const data = q.getImageData(0, 0, w, h),
    p = data.data,
    bg = [0, 1, 2].map(n => p[(6 * w + 6) * 4 + n]),
    green = bg[1] > bg[0] && bg[1] > bg[2],
    blue = bg[2] > 200,
    apart = i => Math.hypot(p[i * 4] - bg[0], p[i * 4 + 1] - bg[1], p[i * 4 + 2] - bg[2]),
    // En la hoja rosa hay flores rosadas y en la azul, lana azul: ahí cuenta la distancia al fondo.
    key = i =>
      green
        ? p[i * 4 + 1] - Math.max(p[i * 4], p[i * 4 + 2])
        : blue
          ? p[i * 4 + 2] - Math.max(p[i * 4], p[i * 4 + 1])
          : 130 - apart(i),
    [seed, spread] = green ? [74, 26] : blue ? [0, 62] : [70, 34],
    out = new Uint8Array(w * h),
    list = []
  for (let i = 0; i < w * h; i++) if (blue ? apart(i) < 34 : key(i) > seed) out[(list.push(i), i)] = 1
  while (list.length) {
    const i = list.pop()
    for (const n of [i - 1, i + 1, i - w, i + w])
      if (n >= 0 && n < w * h && !out[n] && key(n) > spread) out[(list.push(n), n)] = 1
  }
  for (let i = 0; i < w * h; i++) {
    if (out[i]) p[i * 4 + 3] = 0
    else if (green) p[i * 4 + 1] = Math.min(p[i * 4 + 1], Math.max(p[i * 4], p[i * 4 + 2]) + 26)
  }
  q.putImageData(data, 0, 0)
  return k
}

// Separa los objetos de una hoja por manchas, no por celdas: algunos ocupan más que la suya.
function slice(sheet, rows) {
  const { width: w, height: h } = sheet,
    p = sheet.getContext('2d').getImageData(0, 0, w, h).data,
    seen = new Uint8Array(w * h)
  let found = []
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || p[i * 4 + 3] < 120) continue
    const spot = { a: w, b: h, u: 0, v: 0, n: 0 },
      list = [i]
    seen[i] = 1
    while (list.length) {
      const j = list.pop(),
        x = j % w,
        y = (j - x) / w
      spot.n++
      spot.a = Math.min(spot.a, x)
      spot.u = Math.max(spot.u, x)
      spot.b = Math.min(spot.b, y)
      spot.v = Math.max(spot.v, y)
      for (const n of [j - 1, j + 1, j - w, j + w])
        if (n >= 0 && n < w * h && !seen[n] && p[n * 4 + 3] >= 120) seen[(list.push(n), n)] = 1
    }
    if (spot.n > 60) found.push(spot)
  }
  // Une las partes sueltas de un mismo objeto.
  found.sort((x, y) => y.n - x.n)
  const whole = []
  for (const q of found) {
    const near = whole.find(o => q.a < o.u + 14 && q.u > o.a - 14 && q.b < o.v + 14 && q.v > o.b - 14)
    if (near)
      Object.assign(near, {
        a: Math.min(near.a, q.a),
        b: Math.min(near.b, q.b),
        u: Math.max(near.u, q.u),
        v: Math.max(near.v, q.v),
      })
    else if (q.n > 3000) whole.push(q)
  }
  const row = q => Math.floor((((q.b + q.v) / 2) * rows) / h)
  return whole
    .sort((x, y) => row(x) - row(y) || x.a - y.a)
    .map(q => ({ sheet, x: q.a, y: q.b, w: q.u - q.a + 1, h: q.v - q.b + 1 }))
}

function rect(x, y, w, h, color) {
  g.fillStyle = color
  g.fillRect(x, y, w, h)
}
function trace(points) {
  g.beginPath()
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
}
function area(points, paint) {
  g.save()
  trace(points)
  g.closePath()
  g.clip()
  paint()
  g.restore()
}
const box = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]
// Repite una textura. `size` es cuánto mide una baldosa de la imagen en unidades de la casa.
function tile(img, x, y, w, h, size, shade) {
  for (let i = x; i < x + w; i += size)
    for (let j = y; j < y + h; j += size) g.drawImage(img, i, j, size + 0.4, size + 0.4)
  if (shade) rect(x, y, w, h, shade)
}
function fade(x0, y0, x1, y1, color, x, y, w, h) {
  const f = g.createLinearGradient(x0, y0, x1, y1)
  f.addColorStop(0, color)
  f.addColorStop(1, color.slice(0, 7) + '00')
  rect(x, y, w, h, f)
}
const inside = [
  [70, 276],
  [148, 232],
  [400, 153],
  [520, 130],
  [603, 130],
  [603, 355],
  [725, 355],
  [725, 1035],
  [70, 1035],
]
function light(x, y, r, color, strength = 1) {
  g.save()
  trace(inside)
  g.closePath()
  g.clip()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = strength
  const f = g.createRadialGradient(x, y, 0, x, y, r)
  f.addColorStop(0, color)
  f.addColorStop(1, color.slice(0, 7) + '00')
  rect(x - r, y - r, r * 2, r * 2, f)
  g.restore()
}

// `solid` es la parte que ocupa piso, medida desde la base. Lo que sobra es altura contra la pared.
function put(item, x, base, w, solid = 0, flip = false) {
  const h = (w * item.h) / item.w
  g.save()
  // Sombra de contacto.
  g.filter = 'blur(6px)'
  g.fillStyle = '#05030cb0'
  g.beginPath()
  g.ellipse(x + w / 2 + 2, base - 2, w * 0.52, Math.min(9, h * 0.16), 0, 0, 7)
  g.fill()
  g.filter = 'none'
  g.translate(x + (flip ? w : 0), base - h)
  g.scale(flip ? -1 : 1, 1)
  g.drawImage(item.sheet, item.x, item.y, item.w, item.h, 0, 0, w, h)
  g.restore()
  if (solid) blocks.push([x, base - solid, w, solid].map(Math.round))
}
function flat(item, x, y, w, h) {
  g.save()
  g.shadowColor = '#05030c99'
  g.shadowBlur = 9
  g.drawImage(item.sheet, item.x, item.y, item.w, item.h, x, y, w, h)
  g.restore()
}

async function main() {
  const [wood, slate, paver, lawn, ceramic, walls] = await Promise.all(
    ['madera', 'pizarra', 'baldosa', 'pasto', 'azulejo', 'muros'].map(piece),
  )
  const sheets = []
  for (const [name, count] of Object.entries({ m1: 6, m2: 6, m3: 6, m4: 6, m5: 8, m6: 4, m7: 10 })) {
    const list = slice(cutOut(await piece(name)), 2)
    if (list.length !== count) throw Error(name + ': ' + list.length + ' objetos en lugar de ' + count)
    sheets.push(list)
  }
  const [
    [grill, fridge, bar, bench, screens, sofa],
    [counter, stove, dining, piano, books, vinyl],
    [corner, , coffee, tub, sink, toilet],
    [bed, wideBed, wardrobe, desk, lamp, drawers],
    [monstera, snake, fern, hydrangea, daisies, mateTable, amp, arcade],
    [persian, slateRug, plum, runner],
    [bike, catTree, catBed, pacifica, tripod, yarn, mic, crate, soccer, gameTable],
  ] = sheets
  // Franjas del frente de las paredes, en píxeles de la imagen.
  const k = walls.width / 1024,
    faces = { brick: [2, 172], plaster: [188, 274], tiled: [386, 568] }

  // Afuera: jardín a oscuras que se pierde hacia los bordes.
  tile(lawn, 0, 0, W, H, 210, '#0a0820d4')
  for (const [x0, y0, x1, y1, x, y, w, h] of [
    [0, 0, 0, 130, 0, 0, W, 130],
    [0, H, 0, H - 80, 0, H - 80, W, 80],
    [0, 0, 64, 0, 0, 0, 64, H],
    [W, 0, W - 70, 0, W - 70, 0, 70, H],
  ])
    fade(x0, y0, x1, y1, '#0d0a18ff', x, y, w, h)

  const party = [
    [70, 380],
    [70, 276],
    [148, 232],
    [400, 153],
    [520, 130],
    [603, 130],
    [603, 355],
    [515, 380],
  ]
  // Pisos.
  area(party, () => tile(slate, 70, 120, 560, 280, 150, '#4a3a6a26'))
  area(
    [
      [285, 380],
      [515, 380],
      [603, 355],
      [725, 355],
      [725, 1035],
      [285, 1035],
    ],
    () => tile(wood, 285, 350, 445, 690, 158, '#6b3c3a30'),
  )
  area(box(285, 733, 185, 142), () => tile(ceramic, 285, 733, 190, 150, 128, '#0a1a3020'))
  area(box(70, 380, 215, 655), () => {
    tile(lawn, 70, 380, 215, 660, 190, '#1a2a2018')
    tile(paver, 178, 380, 108, 660, 134, '#3a1f3038')
    // Borde irregular del camino.
    for (let y = 382; y < 1035; y += 9) {
      const n = Math.sin(y * 1.7) * 3
      g.drawImage(lawn, 100, (y * 3) % 900, 40, 40, 172 + n, y, 9, 10)
    }
  })

  // Frente de una pared entre dos puntos. Se inclina con la pared.
  function face(kind, x0, y0, x1, y1, high = 17) {
    const [top, bottom] = faces[kind],
      long = x1 - x0,
      slope = (y1 - y0) / long,
      sh = (bottom - top) * k,
      step = (high * walls.width) / sh
    g.save()
    g.transform(1, slope, 0, 1, x0, y0)
    g.beginPath()
    g.rect(0, 0, long, high)
    g.clip()
    for (let x = 0; x < long; x += step)
      g.drawImage(walls, 0, top * k, walls.width, sh, x, 0, step + 0.3, high)
    fade(0, 0, 0, high, '#0d061866', 0, 0, long, high * 0.7)
    rect(0, high - 1.2, long, 1.2, '#0c0614aa')
    // Sombra que la pared deja sobre el piso.
    g.restore()
    g.save()
    g.transform(1, slope, 0, 1, x0, y0 + high)
    fade(0, 0, 0, 13, '#07040fa8', 0, 0, long, 13)
    g.restore()
  }
  // Parte de arriba de las paredes.
  function cap(points) {
    for (const [width, color] of [
      [12.5, '#0b0713'],
      [10, '#3f2836'],
      [6.6, '#6b4349'],
      [2.2, '#a06f5f'],
    ]) {
      trace(points)
      g.lineJoin = 'miter'
      g.lineCap = 'butt'
      g.lineWidth = width
      g.strokeStyle = color
      g.stroke()
    }
  }
  const fall = (x, y, w, h, side) =>
    side > 0 ? fade(x, 0, x + w, 0, '#07040f8c', x, y, w, h) : fade(x + w, 0, x, 0, '#07040f8c', x, y, w, h)

  // Alfombras, debajo de todo.
  flat(persian, 536, 540, 168, 146)
  flat(slateRug, 303, 936, 142, 82)
  flat(plum, 598, 868, 114, 152)
  flat(runner, 494, 752, 46, 132)
  flat(slateRug, 374, 818, 62, 34)

  // Frentes: quincho, living, baño, cuartos y exterior.
  for (let i = 1; i < 5; i++) face('brick', ...party[i], ...party[i + 1])
  face('plaster', 285, 380, 515, 380)
  face('plaster', 515, 380, 603, 355)
  face('plaster', 603, 355, 725, 355)
  face('tiled', 285, 733, 470, 733, 19)
  face('plaster', 565, 733, 725, 733)
  face('plaster', 285, 875, 470, 875)
  face('brick', 70, 380, 168, 380, 15)
  face('brick', 240, 380, 285, 380, 15)
  face('brick', 285, 1035, 725, 1035, 19)
  for (const [x, y, w, h, side] of [
    [74, 270, 14, 110, 1],
    [588, 134, 14, 225, -1],
    [290, 384, 15, 345, 1],
    [709, 360, 15, 372, -1],
    [290, 736, 12, 138, 1],
    [456, 736, 13, 138, -1],
    [290, 878, 12, 156, 1],
    [570, 736, 13, 298, 1],
    [711, 736, 13, 298, -1],
    [475, 738, 12, 136, 1],
    [552, 738, 12, 296, -1],
  ])
    fall(x, y, w, h, side)

  // Ventanas con luz de la calle, y la vidriera del quincho.
  function pane(x, y0, y1, color, side) {
    rect(x - 4, y0 - 3, 8, y1 - y0 + 6, '#1b1220')
    rect(x - 2.6, y0, 5.2, y1 - y0, color)
    for (let y = y0; y < y1; y += 23) rect(x - 3.4, y, 6.8, 1.6, '#f3ddb4')
    rect(x - 1.8, y0, 1.2, y1 - y0, '#ffffff90')
    if (!side) return
    g.save()
    trace(inside)
    g.closePath()
    g.clip()
    g.globalCompositeOperation = 'lighter'
    for (let y = y0 + 3; y < y1 - 18; y += 46) {
      const f = g.createLinearGradient(x, 0, x + side * 122, 0)
      f.addColorStop(0, color + '38')
      f.addColorStop(1, color + '00')
      trace([
        [x, y],
        [x, y + 36],
        [x + side * 122, y + 84],
        [x + side * 122, y + 48],
      ])
      g.fillStyle = f
      g.fill()
    }
    g.restore()
  }

  cap([[168, 380], ...party.slice(0, -1), [515, 380], [240, 380]])
  cap([
    [603, 355],
    [725, 355],
    [725, 1035],
    [285, 1035],
    [285, 668],
  ])
  cap([
    [285, 376],
    [285, 580],
  ])
  cap([
    [470, 380],
    [470, 436],
  ])
  cap([
    [280, 733],
    [470, 733],
    [470, 768],
  ])
  cap([
    [730, 733],
    [565, 733],
    [565, 768],
  ])
  cap([
    [565, 827],
    [565, 1040],
  ])
  cap([
    [470, 827],
    [470, 875],
    [280, 875],
  ])
  pane(603, 167, 321, '#5fe0c4', -1)
  pane(725, 400, 676, '#8fb8ff', -1)
  pane(285, 450, 555, '#8fb8ff')
  pane(725, 788, 944, '#8fb8ff', -1)
  pane(285, 926, 1012, '#8fb8ff', 1)

  // Umbrales de madera con felpudo.
  for (const [x, y, w, h] of [
    [168, 375, 72, 10],
    [280, 580, 10, 88],
    [465, 768, 10, 59],
    [560, 768, 10, 59],
    [470, 871, 95, 8],
  ]) {
    rect(x, y, w, h, '#2a1620')
    rect(x + 1, y + 1, w - 2, h - 2, '#8a5a3c')
    if (w > h) for (let i = x + 9; i < x + w; i += 12) rect(i, y + 1, 1, h - 2, '#5b3628')
    else for (let i = y + 9; i < y + h; i += 12) rect(x + 1, i, w - 2, 1, '#5b3628')
  }
  // Puerta de calle.
  rect(650, 344, 58, 27, '#1b1020')
  rect(653, 346, 52, 25, '#5a3426')
  for (const x of [656, 681]) {
    rect(x, 349, 21, 19, '#7b4a32')
    rect(x + 2, 351, 17, 15, '#93593a')
  }
  rect(676, 358, 3, 3, '#ffd27a')
  rect(654, 373, 50, 13, '#3d2b3f')
  rect(656, 375, 46, 9, '#6b4a5b')

  // Cerco del jardín.
  function fence(points, along) {
    for (const [x, y] of points) {
      rect(x - 3.4, y - 11, 6.8, along ? 15 : 14, '#1a0f16')
      rect(x - 2.4, y - 10, 4.8, along ? 13 : 12, '#8d6142')
      rect(x - 2.4, y - 10, 1.4, along ? 13 : 12, '#c08c5d')
    }
  }
  rect(66, 396, 3, 640, '#4a3026')
  fence(
    Array.from({ length: 50 }, (_, i) => [69, 408 + i * 12.8]),
    true,
  )
  rect(70, 1030, 215, 3, '#4a3026')
  fence(
    Array.from({ length: 24 }, (_, i) => [75 + i * 9, 1040]),
    false,
  )

  // Quincho.
  put(screens, 464, 200, 126, 50)
  put(arcade, 414, 219, 32, 40)
  put(sofa, 236, 263, 106, 48)
  put(snake, 98, 292, 19, 14)
  put(mateTable, 166, 324, 58, 48)
  put(grill, 76, 369, 86, 48)
  put(fridge, 249, 373, 42, 70)
  put(bar, 298, 373, 124, 44)
  put(bench, 428, 368, 96, 32)
  put(monstera, 543, 350, 32, 16)

  // Cocina y living.
  put(counter, 291, 440, 88, 52)
  put(stove, 383, 440, 46, 52)
  put(fern, 434, 432, 32, 22)
  put(piano, 477, 452, 66, 58)
  put(pacifica, 545, 434, 21, 12)
  put(amp, 565, 416, 23, 18)
  put(books, 590, 420, 60, 34)
  put(snake, 694, 428, 20, 14)
  put(dining, 290, 575, 100, 62)
  put(corner, 556, 640, 134, 0)
  blocks.push([556, 538, 134, 46], [556, 584, 46, 56])
  put(coffee, 621, 634, 56, 30)
  put(vinyl, 296, 730, 80, 44)
  put(monstera, 384, 726, 32, 18)
  put(catTree, 684, 500, 34, 22)
  put(catBed, 428, 692, 44, 14)
  put(yarn, 418, 506, 24, 12)
  put(gameTable, 600, 474, 42, 20)
  put(crate, 352, 640, 28, 16)
  put(fern, 424, 728, 32, 18)

  // Quincho: el micrófono de Fahrmut.
  put(mic, 346, 300, 32, 14)

  // Baño.
  put(tub, 294, 862, 52, 96)
  put(toilet, 354, 803, 27, 46)
  put(sink, 396, 788, 42, 36)

  // Pasillo y cuartos.
  put(drawers, 487, 1027, 60, 42)
  put(wardrobe, 298, 935, 66, 44)
  put(wideBed, 316, 1031, 108, 90)
  put(lamp, 432, 1029, 23, 28)
  put(desk, 610, 806, 88, 54)
  put(fern, 690, 858, 30, 18)
  put(tripod, 666, 862, 21, 12)
  put(snake, 574, 872, 20, 14)
  put(bed, 616, 1029, 82, 86)
  put(lamp, 590, 984, 22, 28)
  put(lamp, 702, 984, 20, 28)

  // Jardín.
  for (const [i, y] of [424, 470, 652, 696, 740, 912, 958, 1004].entries())
    put(i % 3 === 1 ? daisies : hydrangea, 74 + (i % 2) * 5, y + 18, 50, 0, i % 2 > 0)

  put(bike, 212, 530, 62, 24)
  put(soccer, 98, 606, 36, 14)

  // Guirnalda de luces sobre el camino.
  g.strokeStyle = '#1a1020cc'
  g.lineWidth = 1.2
  for (let i = 0; i < 6; i++) {
    const y = 412 + i * 104
    g.beginPath()
    g.moveTo(70, y)
    g.quadraticCurveTo(178, y + 38, 284, y + 6)
    g.stroke()
    for (let j = 1; j < 8; j++) {
      const u = j / 8,
        x = (1 - u) ** 2 * 70 + 2 * u * (1 - u) * 178 + u * u * 284,
        v = (1 - u) ** 2 * y + 2 * u * (1 - u) * (y + 38) + u * u * (y + 6) + 2.4,
        color = ['#ffcf6b', '#ff9d5c', '#ffe6a8'][j % 3]
      light(x, v, 15, color + '70')
      rect(x - 1.4, v - 1.6, 2.8, 3.4, color)
      rect(x - 0.7, v - 1, 1.2, 1.2, '#fff8e0')
    }
  }

  // Luz cálida de lámparas y brasas, y la fría de las pantallas.
  for (const [x, y, r, color] of [
    [115, 325, 78, '#ff7a2a5c'],
    [527, 178, 92, '#4aa8ff4a'],
    [430, 196, 44, '#3affd052'],
    [360, 330, 90, '#ffb35a30'],
    [345, 470, 130, '#ffb35a34'],
    [596, 392, 74, '#ffc56a50'],
    [622, 560, 150, '#ffae5a40'],
    [420, 610, 170, '#ffae5a30'],
    [230, 700, 150, '#ffb86a22'],
    [230, 520, 150, '#ffb86a22'],
    [230, 900, 150, '#ffb86a22'],
    [510, 420, 70, '#ffb35a38'],
    [372, 800, 90, '#9fd8ff2e'],
    [443, 1000, 62, '#ffc56a62'],
    [601, 962, 54, '#ffc56a62'],
    [712, 962, 50, '#ffc56a62'],
    [654, 772, 66, '#b06aff4e'],
    [518, 800, 100, '#ffae5a38'],
    [300, 270, 150, '#ffa25a24'],
  ])
    light(x, y, r, color)

  fs.writeFileSync(join(root, 'art/originales/casa.png'), c.toBuffer('image/png'))
  fs.writeFileSync(
    join(root, 'src/js/data/house-plan.js'),
    `// Generado por tools/house.cjs. Muebles como [x, y, ancho, alto].
// prettier-ignore
const furnishings = ${JSON.stringify(blocks)}
`,
  )
  console.log(blocks.length, 'muebles')
}
main()
