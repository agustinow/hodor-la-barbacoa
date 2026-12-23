// La banda clásica tiene 32 compases por tema. Con un jefe arranca en el último bloque y repite la segunda mitad.
const classicAlbum = [
  ['Última conexión', 76, '4/4', 'assets/music/0.mp3'],
  ['Ceniza en el patio', 106, '4/4', 'assets/music/1.mp3'],
  ['Salitre en los cables', 92, '6/8', 'assets/music/2.mp3'],
  ['Experiencia excluyente', 119, '7/8', 'assets/music/3.mp3'],
  ['Micrófono abierto', 134, '4/4', 'assets/music/4.mp3'],
  ['Apelación final', 146, '4/4', 'assets/music/5.mp3'],
]
// La nueva empieza cada jefe en el estribillo. El duelo tiene tema propio y suena entero.
const newAlbum = [
  ['Última conexión', 76, '4/4', 'assets/music/nueva/0.mp3'],
  ['Ceniza en el patio', 106, '4/4', 'assets/music/nueva/1.mp3'],
  ['Salitre en los cables', 92, '6/8', 'assets/music/nueva/2.mp3'],
  ['Experiencia excluyente', 119, '7/8', 'assets/music/nueva/3.mp3'],
  ['Micrófono abierto', 134, '4/4', 'assets/music/nueva/4.mp3'],
  ['Apelación final', 146, '4/4', 'assets/music/nueva/5.mp3'],
  ['Chat, clipead esto', 152, '4/4', 'assets/music/nueva/6.mp3'],
]
const duelSong = 6
const album = () => (db.classicAudio ? classicAlbum : newAlbum)
// Dónde entra con un jefe y desde dónde repite, como fracción del tema.
const bossCue = song =>
  classicAlbum.includes(song) ? [0.75, 0.5] : song === newAlbum[duelSong] ? [0.1, 0.1] : [0.7, 0.7]
let listening = 0
let playing = null
let wanted = null
let loadingSong = false
let unavailable = false
let mixer
let filterMusic
let lastMix = ''
let restartSong = false
function songIndex() {
  if (state === 'album') return listening
  if (!db.classicAudio && isDuel()) return duelSong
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
  if (unavailable) wanted = null
}

// Cambia juntas la música y los efectos. La clásica deja el juego como sonaba antes.
function setClassic(on) {
  db.classicAudio = on
  listening = Math.min(listening, album().length - 1)
  save()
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

function cue(song, buffer, boss) {
  fadeSong()
  const source = audio.createBufferSource(),
    gain = audio.createGain()
  source.buffer = buffer
  source.loop = true
  const [enter, loop] = bossCue(song),
    offset = boss ? buffer.duration * enter : 0
  if (boss) source.loopStart = buffer.duration * loop
  source.connect(gain).connect(filterMusic)
  gain.gain.value = 0
  gain.gain.setTargetAtTime(1, audio.currentTime, 0.08)
  source.start(0, offset)
  playing = { song, index: album().indexOf(song), source, gain, boss, start: audio.currentTime - offset }
}

async function prepareSong(song) {
  loadingSong = true
  try {
    const response = await fetch(song[3])
    if (!response.ok) throw Error('No se pudo leer el tema')
    const bytes = await response.arrayBuffer()
    if (song !== wanted) return
    const buffer = await audio.decodeAudioData(bytes)
    if (song === wanted) cue(song, buffer, false)
  } catch (err) {
    if (song === wanted) {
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
  const song = album()[songIndex()],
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
  if (song !== wanted) {
    wanted = song
    unavailable = false
  }
  if (!level) return
  if (playing?.song !== song) {
    if (!loadingSong && !unavailable) prepareSong(song)
  } else if (restartSong || playing.boss !== boss) {
    const buffer = playing.source.buffer
    if (!boss && playing.boss && !restartSong) {
      // Pausar o leer el chat no debe volver a arrancar el estribillo.
      if (!paused) {
        playing.source.loopStart = 0
        playing.boss = false
      }
    } else cue(song, buffer, boss)
  }
  restartSong = false
}
