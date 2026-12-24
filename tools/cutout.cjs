// Recorta los objetos de una hoja generada sobre un fondo liso.
const { createCanvas } = require('@napi-rs/canvas')

// Quita el fondo plano desde los bordes y desde los huecos cerrados. `keep` son círculos [x, y, radio]
// que no se tocan, para lo que tiene justo el color del fondo.
function cutOut(img, keep = []) {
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
          ? // El fondo azul no tiene rojo. La lana sí.
            p[i * 4] < 16 && p[i * 4 + 2] - Math.max(p[i * 4], p[i * 4 + 1])
          : 130 - apart(i),
    [seed, spread] = green ? [74, 26] : blue ? [0, 62] : [76, 40],
    out = new Uint8Array(w * h),
    list = [],
    safe = i => keep.some(([x, y, r]) => Math.hypot((i % w) - x, Math.floor(i / w) - y) < r)
  for (let i = 0; i < w * h; i++)
    if (!safe(i) && (blue ? apart(i) < 12 : key(i) > seed && apart(i) < 88)) out[(list.push(i), i)] = 1
  while (list.length) {
    const i = list.pop()
    for (const n of [i - 1, i + 1, i - w, i + w])
      if (n >= 0 && n < w * h && !out[n] && key(n) > spread && !safe(n)) out[(list.push(n), n)] = 1
  }
  for (let i = 0; i < w * h; i++) {
    if (out[i]) p[i * 4 + 3] = 0
    else if (green) p[i * 4 + 1] = Math.min(p[i * 4 + 1], Math.max(p[i * 4], p[i * 4 + 2]) + 26)
  }
  // En los bordes de la hoja rosa quedaba un reflejo del fondo.
  if (!green && !blue)
    for (let i = 0; i < w * h; i++) {
      if (out[i] || ![1, 2, 3, 4].flatMap(d => [-d, d, -d * w, d * w]).some(d => out[i + d])) continue
      const over = Math.min(p[i * 4], p[i * 4 + 2]) - p[i * 4 + 1]
      if (over > 0) for (const n of [0, 2]) p[i * 4 + n] -= over
    }
  q.putImageData(data, 0, 0)
  return k
}

// Separa los objetos de una hoja por manchas, no por celdas: algunos ocupan más que la suya.
// Las hojas están al doble de su tamaño original.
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
    if (spot.n > 240) found.push(spot)
  }
  // Une las partes sueltas de un mismo objeto.
  found.sort((x, y) => y.n - x.n)
  const whole = []
  for (const q of found) {
    const near = whole.find(o => q.a < o.u + 28 && q.u > o.a - 28 && q.b < o.v + 28 && q.v > o.b - 28)
    if (near)
      Object.assign(near, {
        a: Math.min(near.a, q.a),
        b: Math.min(near.b, q.b),
        u: Math.max(near.u, q.u),
        v: Math.max(near.v, q.v),
      })
    else if (q.n > 12000) whole.push(q)
  }
  const row = q => Math.floor((((q.b + q.v) / 2) * rows) / h)
  return whole
    .sort((x, y) => row(x) - row(y) || x.a - y.a)
    .map(q => ({ sheet, x: q.a, y: q.b, w: q.u - q.a + 1, h: q.v - q.b + 1 }))
}

module.exports = { cutOut, slice }
