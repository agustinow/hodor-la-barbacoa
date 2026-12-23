// Carga el juego en un contexto aislado, con canvas y navegador simulados.
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const root = path.join(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const scripts = [...read('src/index.html').matchAll(/<script src="([^"]+)"/g)].map(m => 'src/' + m[1])

function fakeContext() {
  const chain = new Proxy({}, { get: (o, k) => o[k] ?? (() => chain) })
  return chain
}

// Congruencial simple para repetir partidas.
function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

function loadGame({ seed } = {}) {
  const g = fakeContext()
  // Sin contextificar, las variables globales se leen a velocidad normal.
  const context = vm.createContext(vm.constants.DONT_CONTEXTIFY)
  Object.assign(context, {
    console,
    setTimeout,
    clearTimeout,
    document: {
      createElement: () => ({ getContext: () => g }),
      querySelector: () => ({ getContext: () => g }),
      fonts: { load() {}, ready: Promise.resolve() },
    },
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame() {},
    Image: class {
      naturalWidth = 1
      complete = true
    },
    readText: read,
    fileExists: file => fs.existsSync(path.join(root, file)),
    fileSize: file => fs.statSync(path.join(root, file)).size,
    scripts,
    check(ok, message) {
      if (!ok) throw Error(message)
    },
    window: context,
  })
  const run = (code, filename = 'prueba') => vm.runInContext(code, context, { filename })
  if (seed != null) run('Math').random = seeded(seed)
  for (const file of scripts) run(read(file), file)
  return { run, runFile: file => run(read(file), file) }
}

module.exports = { loadGame, root, read, fakeContext }
