const cv = document.querySelector('canvas')
const g = cv.getContext('2d')

// El mundo mide 640 × 360. El lienzo usa los píxeles exactos de la pantalla: con uno solo de
// diferencia el navegador lo reescala y todo se ve blando.
const maxWidth = 3840
let quality = 1,
  fitted = 0,
  screenWidth = 0
function fitCanvas(sizes) {
  const exact = sizes?.[0]?.devicePixelContentBoxSize?.[0]?.inlineSize,
    measured = (cv.getBoundingClientRect?.().width || 640) * (window.devicePixelRatio || 1)
  if (sizes || !screenWidth) screenWidth = exact || measured
  const w = Math.round(clamp(screenWidth, 1280, maxWidth) * quality)
  if (fitted === w) return
  fitted = cv.width = w
  cv.height = Math.round((w * 9) / 16)
  // Cambiar el tamaño devuelve estos dos a su valor inicial.
  g.setTransform(w / 640, 0, 0, w / 640, 0, 0)
  g.imageSmoothingQuality = 'high'
}
fitCanvas()

const reported = new Set()
function reportOnce(error) {
  if (reported.has(error.message)) return
  reported.add(error.message)
  console.error(error)
}

// Descarta los estados que un error dejó abiertos, sin borrar la imagen.
function resetCanvas() {
  for (let i = 0; i < 50; i++) g.restore()
  g.setTransform(fitted / 640, 0, 0, fitted / 640, 0, 0)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
}

// Si una pieza falla, el resto de la escena se dibuja igual.
function drawSafely(draw) {
  const place = g.getTransform?.()
  try {
    draw()
  } catch (error) {
    reportOnce(error)
    resetCanvas()
    if (place) g.setTransform(place)
  }
}

const textures = []
const queued = []
// La primera es la portada, que abre el menú. Las demás esperan a que llegue para no frenarla.
// `scale` permite achicar un archivo sin tocar las tablas de recortes, que usan el original.
function texture(src, scale = 1) {
  const image = new Image()
  const start = () => {
    image.src = src
    // Adelantá la decodificación sin bloquear el menú si la promesa no se resuelve.
    image.decode?.().catch(() => {})
  }
  if (textures.length) queued.push(start)
  else start()
  image.scale = scale
  textures.push(image)
  return image
}
const late = []
function lateTexture(src) {
  const image = new Image()
  image.scale = 1
  late.push(() => (image.src = src))
  return image
}

const rect = (x, y, w, h, c) => {
  g.fillStyle = c
  g.fillRect(Math.round(x), Math.round(y), w, h)
}
const dot = (x, y, r, c) => {
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, T)
  g.fill()
}
const line = (x, y, u, v, c, w = 1) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
}
const glow = (x, y, s, c) => {
  let f = g.createRadialGradient(x, y, 0, x, y, s)
  f.addColorStop(0, c)
  f.addColorStop(1, 'transparent')
  rect(x - s, y - s, s * 2, s * 2, f)
}
function shadow(x, y, w) {
  g.fillStyle = '#08071488'
  g.beginPath()
  g.ellipse(x, y, w, w * 0.33, 0, 0, T)
  g.fill()
}

function label(s, x, y, n = 11, c = cream, al = 'left', max = 610, font = 'Body', tracking = 0) {
  g.save()
  g.fillStyle = c
  g.font = n + 'px ' + font + ',sans-serif'
  g.textAlign = al
  g.textBaseline = 'middle'
  g.letterSpacing = tracking + 'px'
  g.fillText(String(s), x, y, max)
  g.restore()
}

function head(s, x, y, n = 16, c = cream, al = 'left', max = 590) {
  label(s.toUpperCase(), x, y, n, c, al, max, 'Head')
}

function tag(s, x, y, c = sun, al = 'left', max = 580) {
  label(s.toUpperCase(), x, y, 9, c, al, max, 'Head', 1.2)
}

function poly(points, c, b, w = 1) {
  g.beginPath()
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
  if (c) {
    g.fillStyle = c
    g.fill()
  }
  if (b) {
    g.strokeStyle = b
    g.lineWidth = w
    g.stroke()
  }
}

function contour(points) {
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
}

function plate(x, y, w, h, c = '#181329f7', b = edge, d = 5) {
  poly(
    [
      [x + d, y],
      [x + w, y],
      [x + w, y + h - d],
      [x + w - d, y + h],
      [x, y + h],
      [x, y + d],
    ],
    c,
    b,
    0.8,
  )
}

function gradient(x, y, w, h, a, b, vert = false) {
  let f = g.createLinearGradient(x, y, vert ? x : x + w, vert ? y + h : y)
  f.addColorStop(0, a)
  f.addColorStop(1, b)
  rect(x, y, w, h, f)
}

function slash(x, y, n = 3, c = sun) {
  for (let i = 0; i < n; i++, x += 5)
    poly(
      [
        [x, y],
        [x + 3, y],
        [x + 7, y - 8],
        [x + 4, y - 8],
      ],
      c,
    )
}

function ringAt(x, y, s, c, w = 1, portion = 1) {
  g.beginPath()
  if (portion >= 1) g.arc(x, y, s, 0, T)
  else g.arc(x, y, s, -pi / 2, T * portion - pi / 2)
  g.strokeStyle = c
  g.lineWidth = w
  g.stroke()
}

// Recorte en coordenadas del original.
function drawPart(a, u, v, w, h, ...dest) {
  const k = a.scale ?? 1
  g.drawImage(a, u * k, v * k, w * k, h * k, ...dest)
}

function drawFit(a, u, v, w, h, x, y, s, flip = 1) {
  let m = s / Math.max(w, h)
  g.save()
  g.translate(x, y)
  g.scale(flip, 1)
  drawPart(a, u, v, w, h, (-w * m) / 2, (-h * m) / 2, w * m, h * m)
  g.restore()
}
