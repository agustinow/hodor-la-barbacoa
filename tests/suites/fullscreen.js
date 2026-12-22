// APIs nativas y la alternativa para Safari en iPhone.
;(async () => {
  let locked = false
  const hintBox = {}
  window.screen = { orientation: { lock: async v => (locked = v === 'landscape') } }
  document.documentElement = {
    async requestFullscreen(options) {
      check(options.navigationUI === 'hide', 'barras del navegador')
      document.fullscreenElement = this
    },
  }
  document.exitFullscreen = async () => (document.fullscreenElement = null)
  touch = true
  await fullscreen()
  check(isFull() && locked && screenLabel().startsWith('Salir'), 'pantalla completa')
  await fullscreen()
  check(!isFull(), 'salir')
  document.documentElement = {
    webkitRequestFullscreen() {
      document.webkitFullscreenElement = this
    },
  }
  delete document.exitFullscreen
  document.webkitExitFullscreen = () => (document.webkitFullscreenElement = null)
  await fullscreen()
  check(isFull(), 'WebKit')
  await fullscreen()
  check(!isFull(), 'salir WebKit')
  document.documentElement = {}
  document.getElementById = () => hintBox
  window.navigator = { userAgent: 'iPhone' }
  await fullscreen()
  clearTimeout(hintTimer)
  check(hintBox.textContent.includes('Safari'), 'acceso en iPhone')
})()
