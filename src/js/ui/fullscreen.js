const wide = document.getElementById?.('wide')
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone
function screenLabel() {
  return isFull() ? 'Salir de pantalla completa' : 'Pantalla completa'
}

function syncScreen() {
  if (!wide) return
  const view = state === 'title' || state === 'play' ? state : 'other'
  if (wide.parentNode.dataset.screen !== view) wide.parentNode.dataset.screen = view
}

function screenChanged() {
  if (!wide) return
  const label = screenLabel()
  wide.querySelector('span').textContent = label
  wide.setAttribute('aria-label', label)
  wide.setAttribute('aria-pressed', String(isFull()))
  wide
    .querySelector('path')
    .setAttribute(
      'd',
      isFull()
        ? 'M9 3V9H3 M21 9H15V3 M15 21V15H21 M3 15H9V21'
        : 'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
    )
  if (!isFull()) {
    try {
      screen.orientation?.unlock?.()
    } catch {}
  }
}

let hintTimer
function screenHint(message) {
  const hint = document.getElementById('hint')
  hint.textContent = message
  clearTimeout(hintTimer)
  hintTimer = setTimeout(() => (hint.textContent = ''), 6500)
}

async function fullscreen() {
  const root = document.documentElement
  const enter = root.requestFullscreen || root.webkitRequestFullscreen
  const exit = document.exitFullscreen || document.webkitExitFullscreen
  try {
    if (isFull()) {
      await exit.call(document)
      return
    }
    if (!enter) throw Error()
    await enter.call(root, { navigationUI: 'hide' })
  } catch {
    const apple =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    screenHint(
      standalone()
        ? 'Ya estás en modo aplicación. Girá el dispositivo para jugar.'
        : apple
          ? 'En Safari, tocá Compartir → Agregar a inicio. Abrí el juego desde ese ícono.'
          : touch
            ? 'Abrí el enlace en el navegador y elegí Agregar a pantalla principal en el menú.'
            : 'El navegador bloqueó la pantalla completa. Usá la opción Pantalla completa de su menú.',
    )
    return
  }
  if (touch && isFull()) {
    try {
      await screen.orientation?.lock?.('landscape')
    } catch {}
  }
}

if (wide) {
  wide.onclick = () => {
    wake()
    wide.blur()
    fullscreen()
  }
  document.addEventListener('fullscreenchange', screenChanged)
  document.addEventListener('webkitfullscreenchange', screenChanged)
  screenChanged()
}
