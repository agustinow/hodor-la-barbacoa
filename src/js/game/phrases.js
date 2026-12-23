// Lo que toca Enzo. Dos de cada tres frases son improvisadas. La otra es un motivo corto y la misma
// idea corrida de lugar. Usa su propio azar: escuchar nunca cambia la partida.
let luck = Date.now() >>> 0
const chance = n => {
  luck = (Math.imul(luck, 1664525) + 1013904223) >>> 0
  return Math.floor((luck / 4294967296) * n)
}

// Pasos de la escala desde donde arranca la frase.
const motifs = [
  [0, 1, 2, 1],
  [0, 2, 1, 3],
  [0, -1, -2, 0],
  [0, 4, 2, 3],
  [0, 1, 3, 2, 1],
  [0, 2, 4, 6],
  [4, 2, 1, 0],
  [0, 0, 2, 1],
  [0, -2, 1, -1],
  [0, 3, 2, 1, 0, -1],
  [0, 5, 4, 2],
  [0, 2, 0, 3, 0, 4],
  [0, 1, 0, -1, 2],
  [6, 4, 5, 3, 4, 2],
]
// Dos octavas alrededor de la tónica, sin las más agudas, que cansan.
const ladder = ({ degrees }) =>
  [-12, 0, 12].flatMap(o => degrees.map(n => n + o)).filter(n => n >= -9 && n <= 14)
// El registro que cubren las notas grabadas.
const playable = midi => (midi < 40 ? midi + 12 : midi > 83 ? midi - 12 : midi)

// Pasos y saltos al azar. Cerca de los bordes vuelve hacia el centro.
function improvise(steps, start) {
  const notes = [steps[start]]
  let i = start
  for (let left = 3 + chance(7); left; left--) {
    const wide = chance(4) === 0,
      size = wide ? 3 + chance(4) : 1 + chance(2),
      up = i < 3 ? true : i > steps.length - 4 ? false : chance(2) === 0
    i = clamp(i + (up ? size : -size), 0, steps.length - 1)
    notes.push(steps[i])
  }
  return notes
}

let riff = null
let lastMotif = -1
let lastNote = 0
function newPhrase(scale) {
  const steps = ladder(scale)
  let m = chance(motifs.length)
  if (m === lastMotif) m = (m + 1) % motifs.length
  lastMotif = m
  const motif = motifs[m],
    // Arranca en una nota de descanso cerca de donde quedó la mano.
    starts = steps
      .map((n, i) => i)
      .filter(i => scale.rest.includes(((steps[i] % 12) + 12) % 12))
      .sort((i, j) => Math.abs(steps[i] - lastNote) - Math.abs(steps[j] - lastNote)),
    start = starts[chance(3)],
    shift = [-2, -1, 1, 2, 3][chance(5)],
    at = i => steps[clamp(i, 0, steps.length - 1)],
    end = scale.rest.map(n => [n - 12, n, n + 12]).flat(),
    notes = chance(3)
      ? improvise(steps, start)
      : [...motif.map(k => at(start + k)), ...motif.map(k => at(start + shift + k))]
  // Termina en la nota de descanso más cercana.
  notes.push(end.sort((u, v) => Math.abs(u - notes.at(-1)) - Math.abs(v - notes.at(-1)))[0])
  return { scale, notes: notes.filter((n, i) => n !== notes[i - 1] || chance(3) === 0), i: 0, time: t }
}

function nextNote(scale) {
  // Después de una pausa larga empieza otra idea.
  if (!riff || riff.scale !== scale || riff.i >= riff.notes.length || t - riff.time > 1.6)
    riff = newPhrase(scale)
  riff.time = t
  return (lastNote = riff.notes[riff.i++])
}

// El primero de cada escala es siempre el mismo, para que la cadencia ii V i se reconozca.
let voicing = 0
function nextChord({ chords }) {
  const notes = [...chords[voicing]]
  voicing = voicing === 0 ? 1 + chance(chords.length - 1) : chance(2) ? 0 : 1 + chance(chords.length - 1)
  return notes
}

function guitarSound(precision, chord) {
  muteStrings()
  if (chord) {
    const all = nextChord(scales[chord.scale]).slice(0, chord.notes),
      pace = 0.014 + 0.004 * chance(6),
      // Rasguido hacia abajo o hacia arriba.
      strummed = chance(3) ? all : [...all].reverse()
    strummed.forEach((n, i) =>
      pluck(playable(tonic() + n), p, { delay: i * pace, loud: 0.75 + 0.02 * chance(6), length: 1 }),
    )
    if (chord.seventh) pluck(playable(tonic() + all[0] - 12), p, { loud: 0.7, length: 1.1 })
    lastNote = all.at(-1)
    return
  }
  const scale = scales[p.scale || 0],
    n = nextNote(scale),
    loud = 0.88 + 0.04 * chance(6)
  // De vez en cuando, un adorno: llega desde la nota de abajo.
  const steps = ladder(scale),
    below = steps[steps.indexOf(n) - 1],
    grace = below != null && n - below < 4 && chance(6) === 0
  if (grace) pluck(playable(tonic() + below), p, { loud: loud * 0.6, length: 0.03 })
  pluck(playable(tonic() + n), p, { delay: grace ? 0.05 : 0, loud, length: 0.25 + 0.06 * chance(5) })
  // El tiro de precisión suena a dos cuerdas.
  if (!precision) return
  const above = steps.find(k => k - n >= 3 && scale.rest.includes(((k % 12) + 12) % 12))
  if (above != null) pluck(playable(tonic() + above), p, { delay: 0.012, loud: loud * 0.8, length: 0.6 })
}
