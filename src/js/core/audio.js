let audio
function wake() {
  try {
    audio ??= new AudioContext()
    loadTakes()
    if (audio.state === 'suspended' || audio.state === 'interrupted') audio.resume()
  } catch {}
}

function tone(f, d = 0.1, type = 'triangle', v = 0.05, end = f) {
  if (!audio || !db.sound) return
  let a = audio,
    o = a.createOscillator(),
    h = a.createGain(),
    u = a.currentTime
  o.type = type
  o.frequency.setValueAtTime(f, u)
  o.frequency.exponentialRampToValueAtTime(end, u + d)
  h.gain.setValueAtTime(0.0001, u)
  h.gain.exponentialRampToValueAtTime(v, u + 0.006)
  h.gain.exponentialRampToValueAtTime(0.0001, u + d)
  o.connect(h).connect(a.destination)
  o.start()
  o.stop(u + d + 0.02)
}

function sound() {
  db.sound = !db.sound
  save()
}
