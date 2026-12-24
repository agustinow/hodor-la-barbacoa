// Arranque de la página que se publica, incluidas las interacciones con el DOM.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const { fakeContext } = require('./harness.cjs')
const { sitePage } = require('../tools/site.cjs')
const page = sitePage()
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length, 1)
assert.doesNotMatch(page, /<script src=/)

const texts = []
const g = fakeContext()
g.fillText = s => texts.push(s)
const hint = { textContent: 'Cargando HODOR…' }
const wide = { parentNode: { dataset: {} }, querySelector: fakeContext, setAttribute() {} }
const pending = new Promise(() => {})
const frames = []
// Al principio solo llega la portada, como en una conexión lenta.
let everything = false
const context = vm.createContext(vm.constants.DONT_CONTEXTIFY)
Object.assign(context, {
  window: context,
  console: {
    error(e) {
      throw e
    },
  },
  document: {
    getElementById: id => ({ wide, hint })[id],
    querySelector: () => ({ getContext: () => g }),
    createElement: () => ({ getContext: () => g }),
    addEventListener() {},
    fonts: { load: () => pending, ready: pending },
  },
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame: fn => frames.push(fn),
  Image: class {
    src = ''
    naturalHeight = 360
    get complete() {
      return everything || !this.src || this.src.endsWith('portada.webp')
    }
    get naturalWidth() {
      return this.src && this.complete ? 640 : 0
    }
    decode() {
      return pending
    }
  },
})
vm.runInContext(scripts[0][1], context)
function advance(now) {
  assert.equal(frames.length, 1, 'el arranque debe programar el siguiente cuadro')
  frames.shift()(now)
}
advance(16)
assert.equal(hint.textContent, '')
assert.ok(texts.includes('NUEVA PARTIDA'))
context.onkeydown({ key: 'Enter', preventDefault() {} })
texts.length = 0
advance(32)
assert.ok(texts.includes('PRENDIENDO LA PARRILLA'), 'espera el arte que falta')
assert.ok(!texts.some(s => s.includes('No se cargó')))
everything = true
advance(48)
assert.ok(texts.some(s => s.includes('EMPEZAR CON HODOR')))
console.log('OK    sitio · portada y hub con fuentes, decode y arte pendientes')
