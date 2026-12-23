// El arreglo tiene 32 compases. El último bloque es el estribillo de combate.
const album = [
  ['Última conexión', 76, '4/4', 'assets/music/0.mp3'],
  ['Ceniza en el patio', 106, '4/4', 'assets/music/1.mp3'],
  ['Salitre en los cables', 92, '6/8', 'assets/music/2.mp3'],
  ['Experiencia excluyente', 119, '7/8', 'assets/music/3.mp3'],
  ['Micrófono abierto', 134, '4/4', 'assets/music/4.mp3'],
  ['Apelación final', 146, '4/4', 'assets/music/5.mp3'],
]
let listening = 0
let playing = null
let wanted = -1
let loadingSong = false
let unavailable = false
let mixer
let filterMusic
let lastMix = ''
let restartSong = false
function songIndex() {
  if (state === 'album') return listening
  if (
    ['play', 'choice', 'pause', 'deal', 'dice', 'duel'].includes(state) ||
    (['settings', 'help', 'bestiary'].includes(state) && back === 'pause')
  )
    return (run?.z ?? 0) + 1
  return 0
}

function showAlbum() {
  listening = songIndex()
  mode('album')
}

function playSong(i) {
  if (listening === i) restartSong = true
  listening = i
  if (!db.sound) sound()
  if (!db.musicLevel) {
    db.musicLevel = 4
    save()
  }
  if (unavailable) wanted = -1
}

function setLevel(change) {
  db.musicLevel = clamp((db.musicLevel ?? 4) + change, 0, 6)
  if (change > 0 && !db.sound) db.sound = true
  save()
}

function fadeSong() {
  if (!playing) return
  const { source, gain } = playing,
    now = audio.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setTargetAtTime(0, now, 0.085)
  source.stop(now + 0.52)
  playing = null
}

function cue(index, buffer, boss) {
  fadeSong()
  const source = audio.createBufferSource(),
    gain = audio.createGain()
  source.buffer = buffer
  source.loop = true
  const offset = boss ? buffer.duration * 0.75 : 0
  if (boss) source.loopStart = buffer.duration * 0.5
  source.connect(gain).connect(filterMusic)
  gain.gain.value = 0
  gain.gain.setTargetAtTime(1, audio.currentTime, 0.08)
  source.start(0, offset)
  playing = { index, source, gain, boss, start: audio.currentTime - offset }
}

async function prepareSong(index) {
  loadingSong = true
  try {
    const response = await fetch(album[index][3])
    if (!response.ok) throw Error('No se pudo leer el tema')
    const bytes = await response.arrayBuffer()
    if (index !== wanted) return
    const buffer = await audio.decodeAudioData(bytes)
    if (index === wanted) cue(index, buffer, false)
  } catch (err) {
    if (index === wanted) {
      unavailable = true
      fadeSong()
      console.warn('Banda sonora', err)
    }
  } finally {
    loadingSong = false
  }
}

function music() {
  if (!audio) return
  if (!mixer) {
    mixer = audio.createGain()
    filterMusic = audio.createBiquadFilter()
    filterMusic.type = 'lowpass'
    filterMusic.Q.value = -3
    filterMusic.connect(mixer).connect(audio.destination)
    mixer.gain.value = 0
  }
  const index = songIndex(),
    level = db.sound && !document.hidden ? (db.musicLevel ?? 4) : 0
  const fight = state === 'play' && !r.clear
  const boss = fight && isBossFight()
  const paused = state === 'pause' || (['settings', 'help', 'bestiary'].includes(state) && back === 'pause')
  const quiet =
    state === 'choice' ||
    state === 'deal' ||
    state === 'dice' ||
    state === 'duel' ||
    (state === 'play' && r.clear)
  const gain = level * 0.084 * (paused ? 0.25 : quiet ? 0.73 : boss ? 1.12 : 1)
  const freq = paused ? 930 : quiet ? 4900 : 18000
  const mix = gain + '-' + freq
  if (lastMix !== mix) {
    mixer.gain.setTargetAtTime(gain, audio.currentTime, level ? 0.11 : 0.008)
    filterMusic.frequency.setTargetAtTime(freq, audio.currentTime, 0.21)
    lastMix = mix
  }
  if (index !== wanted) {
    wanted = index
    unavailable = false
  }
  if (!level) return
  if (playing?.index !== index) {
    if (!loadingSong && !unavailable) prepareSong(index)
  } else if (restartSong || playing.boss !== boss) {
    const buffer = playing.source.buffer
    if (!boss && playing.boss && !restartSong) {
      // Pausar o leer el chat no debe volver a arrancar el estribillo.
      if (!paused) {
        playing.source.loopStart = 0
        playing.boss = false
      }
    } else cue(index, buffer, boss)
  }
  restartSong = false
}
