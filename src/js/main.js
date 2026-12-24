let last = 0

// Si el equipo no llega a dibujar a tiempo, baja la resolución. Si eso no ayuda
// (por ejemplo, un celular limitado a 30 cuadros), vuelve a la anterior y no insiste.
const pace = { sum: 0, n: 0, before: 0, settled: false }
function watchPace(ms) {
  if (pace.settled || state !== 'play' || ms > 200) return
  pace.sum += ms
  if (++pace.n < 90) return
  const average = pace.sum / pace.n
  pace.sum = pace.n = 0
  if (pace.before && average > pace.before * 0.92) {
    quality /= 0.8
    pace.settled = true
  } else if (average > 21 && quality > 0.5) {
    pace.before = average
    quality *= 0.8
  } else {
    pace.before = 0
    return
  }
  fitCanvas()
}

function frame(now) {
  // Se pide antes de dibujar: un error pierde un cuadro, no la partida.
  requestAnimationFrame(frame)
  watchPace(now - last)
  let dt = Math.min(0.06, (now - last) / 1000)
  last = now
  t += dt
  ttl -= dt
  wait -= dt
  if (!artReady) prepareArt(state !== 'title')
  if (!artReady && state !== 'title') return loadingScreen()
  holdRestart(dt)
  music()
  animate(dt)
  try {
    listen()
  } catch (error) {
    reportOnce(error)
  }
  if (anim.freeze > 0) {
    anim.freeze -= dt
    dt = 0
  }
  while (dt > 0.00001) {
    let d = Math.min(0.012, dt)
    if (state === 'heroes') updateHome(d)
    else update(d)
    dt -= d
  }
  try {
    draw()
  } catch (error) {
    // Conserva lo que se llegó a dibujar en lugar de dejar la pantalla negra.
    reportOnce(error)
    resetCanvas()
  }
}

const arrived = a => a.complete && a.naturalWidth > 0
const broken = a => a.src && a.complete && !a.naturalWidth

// Dibuja cada imagen una vez, a un tamaño parecido al del juego y antes que el cuadro, que la tapa.
// Si no, el navegador la decodifica recién al aparecer y se nota un tirón. En la portada va de a
// una. Si ya hay que mostrar otra pantalla, todas juntas.
let warmed = 0
let artReady = false
function prepareArt(hurry) {
  while (warmed < textures.length && arrived(textures[warmed])) {
    const a = textures[warmed++]
    g.drawImage(a, 0, 0, a.naturalWidth * 0.16, a.naturalHeight * 0.16)
    if (!hurry) break
  }
  if (warmed < textures.length) return
  artReady = true
  late.forEach(load => load())
}

const loadingHint = document.getElementById?.('hint')
function loadingScreen() {
  rect(0, 0, 640, 360, night)
  head('HODOR', 320, 160, 36, gold, 'center')
  tag('Prendiendo la parrilla', 320, 203, cream, 'center')
  stat(222, 227, 196, textures.filter(arrived).length / textures.length, ice)
  if (loadingHint) loadingHint.textContent = ''
  if (textures.some(broken))
    label('No se cargó el arte. Volvé a abrir el juego.', 320, 260, 12, red, 'center')
}

// Las fuentes se aplican al llegar, sin frenar el menú.
function load() {
  loadingScreen()
  if (!arrived(cover)) return requestAnimationFrame(load)
  queued.forEach(start => start())
  requestAnimationFrame(frame)
}

if (window.ResizeObserver) {
  const watcher = new ResizeObserver(fitCanvas)
  try {
    watcher.observe(cv, { box: 'device-pixel-content-box' })
  } catch {
    watcher.observe(cv)
  }
}
touch = matchMedia('(pointer:coarse)').matches
for (const font of ['Cover', 'Body', 'Head']) document.fonts?.load?.('12px ' + font)?.catch(() => {})
load()
