// Enzo: un toque tira una nota. Al sostener arma un acorde de la escala elegida, que sale al soltar.
const triadTime = 0.8
const seventhTime = 1.6
// Todo se mide en semitonos desde la tónica del tema que suena, así queda afinado con el piso.
// `degrees` es la escala para las frases, `rest` dónde descansan y `chords` los acordes que se turnan.
const scales = [
  {
    name: 'Mayor',
    text: 'Empuja y borra balas',
    color: '#ffd35a',
    degrees: [0, 2, 3, 5, 7, 10],
    rest: [3, 7, 10],
    chords: [
      [3, 7, 10, 14],
      [-4, 0, 3, 7],
      [-2, 2, 5, 12],
      [-2, 3, 7, 14],
    ],
    effect(e, { seventh, boost }, b) {
      if (e.hp > 0 && e.k !== FOE.jefe) {
        const a = Math.atan2(b.vy, b.vx),
          d = (seventh ? 60 : 26) * boost
        e.push = { x: d * Math.cos(a), y: d * Math.sin(a), left: 0.1 }
      }
      const [o, radius] = seventh ? [p, 130 * boost] : [e, 60 * boost]
      for (const q of bad) if (dist(q, o) < radius) q.muted = true
    },
  },
  {
    name: 'Menor',
    text: 'Frena y congela',
    color: '#9be4ff',
    degrees: [0, 2, 3, 5, 7, 8, 10],
    rest: [0, 3, 7],
    chords: [
      [0, 3, 7, 10],
      [-7, -4, 0, 3],
      [-5, -2, 2, 5],
      [-2, 0, 3, 7],
    ],
    effect(e, { seventh, boost }) {
      e.glue = Math.max(e.glue || 0, 1.5 * boost)
      if (seventh && e.k !== FOE.jefe) e.frozen = e.frozenFor = Math.max(e.frozen || 0, boost)
    },
  },
  {
    name: 'Blues',
    text: 'Salta y explota',
    color: '#ff7a3c',
    degrees: [0, 3, 5, 6, 7, 10],
    rest: [0, 7, 10],
    chords: [
      [-5, -1, 2, 5],
      [-7, -3, 0, 3],
      [-5, -1, 5, 10],
      [-1, 2, 5, 7],
    ],
    effect(e, { seventh, boost }, b) {
      if (seventh) return itemArea(e, 58, b.d * 0.8 * boost, this.color)
      const q = nearest(e, e)
      if (!q || dist(e, q) > 170) return
      hit(q, b.d * 0.8 * boost)
      sfx('spark', q)
      fx.push({ x: e.x, y: e.y, u: q.x, v: q.y, life: 0.16, c: this.color })
    },
  },
  {
    name: 'Disminuida',
    text: 'Marca, +20 % de daño',
    color: '#c98bff',
    degrees: [0, 2, 3, 5, 8, 11],
    rest: [2, 5, 8],
    chords: [
      [2, 5, 8, 12],
      [-1, 2, 5, 8],
      [-4, 0, 2, 5],
      [-4, -1, 2, 5],
    ],
    effect(e, { seventh, boost }) {
      curse(e, 4 * boost, seventh)
    },
  },
]
const markBoost = 1.2
function curse(e, time, spreads) {
  if (e.hp <= 0) return
  e.marked = Math.max(e.marked || 0, time)
  e.contagious ||= spreads
}

// Un rival que cae con la marca de una séptima se la pasa a los dos más cercanos.
function spreadCurse(e) {
  if (!(e.marked > 0) || !e.contagious) return
  r.mobs
    .filter(q => q !== e && q.hp > 0 && dist(q, e) < 130)
    .sort((u, v) => dist(u, e) - dist(v, e))
    .slice(0, 2)
    .forEach(q => {
      curse(q, 4, true)
      fx.push({ x: e.x, y: e.y, u: q.x, v: q.y, life: 0.2, c: scales[3].color })
    })
}

// Tónica de cada tema, entre el la 3 y el sol sostenido 4.
const songRoots = [62, 64, 58, 61, 57, 62, 57]
const tonic = () => songRoots[songIndex()]

function nextScale() {
  if (state !== 'play' || memoOpen) return
  p.scale = (p.scale + 1) % scales.length
  p.scaleShown = 1.2
  riff = null
  voicing = 0
  muteStrings()
  scales[p.scale].chords[0]
    .slice(0, 3)
    .forEach((n, i) => pluck(tonic() + n, p, { delay: i * 0.05, loud: 0.45, length: 0.12 }))
}

// La energía de los objetos y de las contras hace cargar al doble hasta gastarse.
function chargeChord(dt) {
  const before = p.chord,
    rush = p.power > 0 ? 2 : 1,
    capo = has(ITEM.cejilla) ? 1.3 : 1
  if (before >= seventhTime) return
  p.power = Math.max(0, p.power - 25 * dt)
  p.chord = Math.min(seventhTime, before + dt * rush * capo * airsoftRate() * coffeeRate())
  for (const mark of [triadTime, seventhTime])
    if (before < mark && p.chord >= mark) sparks(p.x, p.y - actorHeight(), scales[p.scale].color, 7)
}

function strum(a, dt) {
  if (a != null) {
    if (!p.holding) p.picked = false
    p.holding = true
    p.strumAim = a + p.drift
    if (p.picked) chargeChord(dt)
    else if (p.cd <= 1e-9) {
      p.picked = true
      p.tapped = null
      release(p.strumAim, dt)
    }
    return
  }
  if (p.holding) {
    // Un toque más corto que la espera no se pierde.
    if (!p.picked) p.tapped = p.strumAim
    else if (p.chord >= triadTime) release(p.strumAim, dt, 0, buildChord(p.chord >= seventhTime))
    p.holding = false
    p.chord = 0
  }
  if (p.tapped == null || p.cd > 1e-9) return
  release(p.tapped, dt)
  p.tapped = null
}

// La cadencia ii V i, Disminuida, Blues y Menor, duplica el efecto del último acorde.
function buildChord(seventh) {
  const played = [...(p.cadence || []), p.scale].slice(-3),
    perfect = played.join() === '3,2,1'
  p.cadence = perfect ? [] : played
  if (perfect) toast('CADENCIA PERFECTA · Efecto doble')
  return { scale: p.scale, seventh, notes: seventh ? 4 : 3, boost: perfect ? 2 : 1, done: new Set() }
}

const chordPower = chord => (chord.seventh ? 2.1 : 1.2)
function strumChord(main, a, chord, speed, damage, size, extras) {
  const { color } = scales[chord.scale],
    d = damage * chordPower(chord)
  main.volley.remaining = chord.notes
  for (let i = 0; i < chord.notes; i++) {
    const aim = a + (i - (chord.notes - 1) / 2) * 0.15,
      b = playerShot(p, aim, speed, d, color, size * 1.25, 1.55)
    // Rasgueo: la primera sale adelante y las demás la siguen.
    Object.assign(b, main, extras, { d, chord, weapon: 'enzo', scale: chord.scale, age: 0, lead: i === 0 })
    releaseAt(b, releasePoint(hero, aim))
    b.x -= Math.cos(aim) * i * 5
    b.y -= Math.sin(aim) * i * 5
  }
  if (chord.seventh && !r.clear) seventhExtras()
}

// Lo que otros objetos hacen al usar el poder sale con las séptimas de Enzo.
function seventhExtras() {
  p.powered = true
  if (linked('Fahrmut') && !(p.shoutWait > 0)) {
    p.shoutWait = 6
    pushAway(85, true)
  }
  fernetPuddle()
}

function chordImpact(b, e) {
  if (b.chord.done.has(e)) return
  b.chord.done.add(e)
  scales[b.chord.scale].effect(e, b.chord, b)
}
