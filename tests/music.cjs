// Prueba de transporte y mezcla sin dispositivo de sonido ni red.
const vm = require('node:vm'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const active = new Set(),
  requests = []
const param = () => ({
  setTargetAtTime(x) {
    this.value = x
  },
  cancelScheduledValues() {},
})
const node = () => ({
  connect(n) {
    return n
  },
  gain: param(),
  frequency: param(),
  Q: {},
})
const context = {
  audio: {
    currentTime: 0,
    createGain: node,
    createBiquadFilter: node,
    createBufferSource() {
      return {
        ...node(),
        start(t, offset) {
          this.offset = offset
          active.add(this)
        },
        stop() {
          active.delete(this)
        },
      }
    },
    async decodeAudioData(bytes) {
      return { duration: 80, id: bytes }
    },
  },
  document: { hidden: false },
  db: { sound: true, classicAudio: true },
  state: 'title',
  run: { z: 0 },
  r: { clear: true },
  back: 'title',
  console,
  save() {},
  clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
  isBossFight: () => context.r.kind === 'boss' || context.r.duel === 'on',
  isDuel: () => context.r.duel === 'on',
  mode(s) {
    context.state = s
  },
  sound() {
    context.db.sound = !context.db.sound
  },
  fetch: async file => {
    assert(fs.statSync('src/' + file).size > 100000)
    requests.push(file)
    return { ok: true, arrayBuffer: async () => file }
  },
}
vm.createContext(context)
const run = s => vm.runInContext(s, context)
run(fs.readFileSync('src/js/core/music.js', 'utf8'))
const frame = async () => {
  run('music()')
  await new Promise(resolve => setImmediate(resolve))
}
;(async () => {
  await frame()
  assert.equal(run('playing.index'), 0)
  for (let z = 0; z < 5; z++) {
    context.run.z = z
    context.state = 'play'
    context.r = { clear: false, kind: 'fight' }
    await frame()
    assert.equal(run('playing.index'), z + 1)
    assert.equal(run('playing.source.buffer.id'), 'assets/music/' + (z + 1) + '.mp3')
    context.r.kind = 'boss'
    await frame()
    assert.equal(run('playing.source.offset'), 60)
    context.state = 'pause'
    await frame()
    assert.equal(run('filterMusic.frequency.value'), 930)
    context.state = 'play'
    await frame()
    context.r.clear = true
    await frame()
    assert.equal(active.size, 1)
    assert.equal(run('playing.source.loopStart'), 0)
  }
  context.state = 'win'
  await frame()
  assert.equal(run('playing.index'), 0)
  run('showAlbum();playSong(1);music();playSong(4);music()')
  await frame()
  await frame()
  assert.equal(run('playing.index'), 4)
  assert.equal(active.size, 1)
  context.document.hidden = true
  await frame()
  assert.equal(run('mixer.gain.value'), 0)
  context.document.hidden = false
  run('setLevel(-6)')
  await frame()
  assert.equal(run('mixer.gain.value'), 0)
  run('playSong(4)')
  await frame()
  assert(run('mixer.gain.value') > 0)
  assert.equal(new Set(requests).size, 6)

  // Cambiar de banda en medio de un tema carga la otra versión, y volver recupera la anterior.
  const heard = () => run('playing.source.buffer.id')
  run('setClassic(false)')
  await frame()
  await frame()
  assert.equal(heard(), 'assets/music/nueva/4.mp3')
  assert.equal(active.size, 1)
  context.state = 'play'
  for (let z = 0; z < 5; z++) {
    context.run.z = z
    context.r = { clear: false, kind: 'fight' }
    await frame()
    assert.equal(heard(), 'assets/music/nueva/' + (z + 1) + '.mp3')
    context.r.kind = 'boss'
    await frame()
    assert(Math.abs(run('playing.source.offset') - 56) < 1e-9 && run('playing.source.loopStart') === 56)
  }
  context.run.z = 1
  context.r = { clear: false, kind: 'faces', duel: 'on' }
  await frame()
  await frame()
  assert.equal(heard(), 'assets/music/nueva/6.mp3')
  run('setClassic(true)')
  await frame()
  await frame()
  assert.equal(heard(), 'assets/music/2.mp3')
  assert.equal(run('playing.source.offset'), 60)
  run("setClassic(false);mode('album');playSong(6);setClassic(true)")
  await frame()
  assert.equal(run('listening'), 5)
  assert.equal(active.size, 1)
  console.log('OK · dos bandas, jefes, duelo, volumen, pausa, cambio rápido y pestaña oculta')
})().catch(e => {
  console.error(e)
  process.exitCode = 1
})
