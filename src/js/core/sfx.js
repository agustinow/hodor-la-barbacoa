// Efectos de la banda nueva, sintetizados la primera vez que suenan. La clásica usa solo `tone`.
// Capa: `w` onda, `f` frecuencia o [desde, hasta], `d` duración, `at` retraso, `v` volumen, `a` ataque,
// `lp`/`hp`/`bp` filtro fijo o que se desliza, `fm` [razón, índice], `vib` [hz, semitonos],
// `trem` [hz, profundidad], `hold` muestras repetidas, `drive` saturación, `flat` sin caída, `n` [veces, separación].
const noise = (bp, d, v = 1, more) => ({ w: 'noise', bp, d, v, ...more })
const sine = (f, d, v = 1, more) => ({ w: 'sin', f, d, v, ...more })
const saw = (f, d, v = 1, more) => ({ w: 'saw', f, d, v, ...more })
const square = (f, d, v = 1, more) => ({ w: 'sqr', f, d, v, ...more })

// prettier-ignore
const sounds = {
  // Rivales: ataque de cada tipo
  diablito: [0.062, noise([420, 1900], 0.3, 1, { a: 0.05 }), saw([150, 88], 0.26, 0.5, { lp: 700, trem: [31, 0.6] })],
  monitor: [0.042, square([980, 420], 0.09, 1, { lp: 3200 }), sine([1960, 900], 0.05, 0.5)],
  blindado: [0.063, noise([900, 2600], 0.34, 0.6, { trem: [38, 0.8] }), saw([72, 118], 0.4, 0.8, { lp: 420, a: 0.12 })],
  murcielago: [0.024, sine([2900, 1650], 0.17, 1, { vib: [36, 1.6] }), noise(4200, 0.12, 0.35, { trem: [44, 0.9] })],
  interferencia: [0.043, noise([2400, 900], 0.2, 0.9, { hold: 9 }), square([310, 520], 0.18, 0.5, { fm: [2.7, 4] })],
  vigia: [0.078, square(1320, 0.055, 0.7, { lp: 4000, n: [2, 0.1] }), sine([210, 120], 0.12, 0.9)],
  avispa: [0.068, saw([190, 330], 0.36, 1, { bp: 1300, trem: [47, 0.7], a: 0.06 }), saw([194, 338], 0.36, 0.7, { bp: 1900 })],
  gemelo: [0.033, noise([700, 3100], 0.15, 1, { a: 0.03, n: [2, 0.085] }), sine([880, 1320], 0.12, 0.25)],
  ariete: [0.092, noise([260, 620], 0.3, 1, { a: 0.03 }), saw([96, 62], 0.34, 0.9, { lp: 520, vib: [17, 1.2] })],
  pendulo: [0.043, sine(1480, 0.045, 1), sine(1110, 0.05, 1, { at: 0.13 }), noise([500, 1500], 0.24, 0.45, { a: 0.09 })],
  francotirador: [0.024, sine([1250, 2100], 0.6, 0.8, { trem: [13, 0.95], flat: true }), sine(620, 0.5, 0.3, { trem: [13, 0.95] })],
  helice: [0.076, noise([600, 1500], 0.75, 1, { trem: [21, 0.95], a: 0.1 }), saw([82, 128], 0.75, 0.5, { lp: 600, trem: [21, 0.7], a: 0.1 })],
  // Lo que sigue a cada ataque
  sniper: [0.067, noise([5200, 700], 0.16, 1, { drive: 3 }), sine([420, 70], 0.2, 0.9)],
  cannon: [0.092, noise([1400, 300], 0.09, 1), sine([260, 90], 0.1, 0.8)],
  rush: [0.063, noise([420, 1700], 0.3, 1, { a: 0.07 }), sine([140, 82], 0.3, 0.25)],
  crash: [0.095, noise([1900, 240], 0.22, 0.9, { drive: 2 }), sine([150, 46], 0.28, 1), sine(912, 0.2, 0.18, { fm: [1.41, 2] })],
  ignite: [0.111, noise([360, 1900], 0.42, 1, { a: 0.03 }), sine([160, 62], 0.32, 0.6), noise(3800, 0.4, 0.2, { trem: [27, 1] })],
  mine: [0.037, square(1760, 0.035, 1, { lp: 5000 }), square(1760, 0.035, 0.6, { lp: 5000, at: 0.07 })],
  boom: [0.073, noise([1500, 130], 0.42, 1, { drive: 3 }), sine([130, 34], 0.46, 1.1)],
  link: [0.026, sine([540, 810], 0.32, 1, { vib: [9, 0.7], a: 0.08 }), sine([1080, 1620], 0.3, 0.3, { a: 0.1 })],
  split: [0.031, sine([1300, 2700], 0.14, 1, { vib: [40, 2] }), noise([800, 2600], 0.12, 0.6)],
  appear: [0.047, sine([180, 640], 0.26, 1, { a: 0.09 }), noise([500, 2800], 0.26, 0.4, { a: 0.14 })],
  // Golpes y bajas, por material
  flesh: [0.076, noise([1300, 420], 0.07, 1), sine([230, 105], 0.08, 0.9)],
  metal: [0.029, sine(1240, 0.11, 0.8, { fm: [1.73, 1.8] }), noise([3400, 1500], 0.05, 0.7)],
  screen: [0.04, square([720, 340], 0.055, 0.8, { hold: 5 }), noise(2600, 0.05, 0.7, { hold: 7 })],
  fleshDown: [0.076, noise([1700, 210], 0.26, 1), saw([330, 62], 0.3, 0.7, { lp: 1400, vib: [19, 1.4] })],
  metalDown: [0.073, sine(610, 0.42, 0.7, { fm: [1.41, 3.2] }), noise([3600, 380], 0.3, 1), sine([130, 48], 0.26, 0.9)],
  screenDown: [0.05, square([940, 70], 0.36, 0.9, { hold: 8 }), noise([4200, 500], 0.32, 0.8, { hold: 11 })],
  // Jefes: tiro y movimiento propio
  flames: [0.129, noise([420, 1900], 0.5, 1, { a: 0.06, trem: [23, 0.45] }), saw([104, 156], 0.42, 0.35, { lp: 700 })],
  poker: [0.037, sine(523, 0.5, 0.7, { fm: [2.76, 2.4] }), noise([420, 1900], 0.36, 0.9, { a: 0.05 })],
  backfire: [0.134, noise([900, 170], 0.17, 1, { drive: 4, n: [2, 0.13] }), sine([112, 48], 0.24, 1)],
  horn: [0.089, saw([311, 305], 0.62, 1, { lp: 1700, a: 0.02, flat: true }), saw([392, 385], 0.62, 0.9, { lp: 1700, a: 0.02, flat: true }), saw([58, 86], 0.7, 0.8, { lp: 300, trem: [27, 0.6] })],
  paper: [0.128, noise([3400, 1500], 0.07, 1, { n: [5, 0.052] }), noise(5200, 0.25, 0.3, { trem: [30, 0.9] })],
  stamp: [0.24, noise([1100, 260], 0.09, 1, { n: [2, 0.17] }), sine([165, 58], 0.17, 1.1, { n: [2, 0.17] })],
  echo: [0.067, sine([1180, 1240], 0.5, 0.8, { vib: [6, 0.35], a: 0.05 }), saw([116, 74], 0.24, 1, { lp: 900, n: [3, 0.15] })],
  feedback: [0.037, sine([690, 2480], 0.62, 1, { vib: [7, 0.4], a: 0.2 }), square([345, 1240], 0.62, 0.25, { lp: 2600, a: 0.25 })],
  gavel: [0.198, noise([1700, 420], 0.07, 1), sine([215, 96], 0.2, 1.2), sine([215, 96], 0.2, 0.7, { at: 0.18 })],
  verdict: [0.146, saw([73, 147], 0.62, 1, { lp: 1000, a: 0.2, drive: 2 }), saw([110, 220], 0.62, 0.7, { lp: 1200, a: 0.2 })],
  sizzle: [0.112, noise([5600, 3300], 0.42, 1, { trem: [37, 0.6] }), sine([360, 240], 0.2, 0.7, { vib: [11, 2] })],
  boing: [0.118, sine([210, 620], 0.46, 1, { vib: [15, 2.6] }), noise([500, 1800], 0.3, 0.35, { a: 0.1 })],
  hiss: [0.082, noise([2700, 5400], 0.36, 1, { a: 0.06 }), noise(900, 0.045, 0.9, { n: [5, 0.06] })],
  slither: [0.147, noise([420, 1300], 0.52, 1, { a: 0.12, trem: [14, 0.8] }), saw([110, 74], 0.5, 0.4, { lp: 700 })],
  stapler: [0.24, noise([2600, 900], 0.04, 1), sine([340, 150], 0.06, 0.9), noise([3900, 1800], 0.035, 0.9, { at: 0.075 }), sine(1900, 0.05, 0.3, { at: 0.075 })],
  phone: [0.06, sine(1040, 0.52, 1, { trem: [23, 1], flat: true }), sine(1310, 0.52, 0.8, { trem: [23, 1], flat: true })],
  zap: [0.074, square([1500, 150], 0.24, 0.8, { hold: 3, vib: [58, 5] }), noise([5200, 1200], 0.2, 0.9, { trem: [51, 0.9] })],
  punch: [0.201, noise([420, 1700], 0.2, 0.7, { a: 0.12 }), sine([170, 44], 0.3, 1.2, { at: 0.16 }), noise([1600, 260], 0.12, 1, { at: 0.16 })],
  glitch: [0.086, square([210, 1240], 0.07, 0.9, { hold: 12, n: [4, 0.075] }), noise([900, 4600], 0.3, 0.7, { hold: 15, trem: [19, 1] })],
  wings: [0.142, noise([260, 900], 0.17, 1, { a: 0.07, n: [3, 0.18] }), saw([130, 82], 0.52, 0.4, { lp: 800 })],
  keyboard: [0.185, noise([3300, 1500], 0.022, 1, { n: [7, 0.043] }), sine([300, 190], 0.03, 0.6, { n: [7, 0.043] })],
  swing: [0.125, noise([360, 2300], 0.32, 1, { a: 0.13 }), saw([88, 176], 0.36, 0.5, { lp: 900, a: 0.1 })],
  lag: [0.09, square([660, 640], 0.042, 1, { lp: 2800, hold: 6, n: [7, 0.066] }), noise(1800, 0.42, 0.25, { hold: 20 })],
  snap: [0.102, sine([2200, 170], 0.17, 1), noise([4800, 600], 0.22, 0.9), sine([110, 42], 0.24, 1)],
  chat: [0.054, sine(988, 0.09, 1), sine(1319, 0.16, 1, { at: 0.075 }), noise([900, 2300], 0.5, 0.35, { a: 0.22 })],
  bossIn: [0.207, sine([82, 62], 1.1, 0.8, { a: 0.1 }), saw([110, 82], 1.1, 1, { lp: 1300, a: 0.1, trem: [9, 0.4] }), saw([165, 123], 1.1, 0.7, { lp: 1500, a: 0.1 }), noise([200, 1100], 0.9, 0.4, { a: 0.3 })],
  rage: [0.24, saw([82, 176], 0.85, 1, { lp: 1500, vib: [21, 1.7], drive: 3, a: 0.08 }), saw([55, 118], 0.85, 0.8, { lp: 900, vib: [17, 1.4], a: 0.08 }), noise([500, 2400], 0.8, 0.4, { a: 0.2 })],
  volley: [0.032, sine([440, 1320], 0.56, 1, { trem: [24, 0.6], a: 0.3, flat: true }), sine([660, 1980], 0.56, 0.5, { a: 0.35, flat: true })],
  burst: [0.153, noise([2700, 340], 0.26, 1), sine([330, 74], 0.24, 0.9), square([880, 220], 0.14, 0.25)],
  bossDown: [0.159, noise([2600, 90], 1.25, 1, { drive: 2 }), sine([120, 27], 1.3, 1.2), noise([1800, 200], 0.3, 0.8, { at: 0.24, n: [3, 0.21] }), saw([220, 33], 1.1, 0.5, { lp: 900 })],
  // Sala
  warn: [0.039, square(740, 0.07, 1, { lp: 2400, n: [3, 0.16] }), sine([200, 420], 0.6, 0.4, { a: 0.35 })],
  bolt: [0.088, noise([7000, 420], 0.3, 1, { drive: 3 }), noise([900, 140], 0.42, 0.7, { at: 0.03 }), sine([98, 38], 0.36, 0.9)],
  doorShut: [0.067, noise([900, 260], 0.14, 1, { at: 0.08 }), sine([170, 74], 0.2, 0.8, { at: 0.08 }), noise([1500, 800], 0.09, 0.5)],
  doorOpen: [0.045, noise([420, 1300], 0.3, 1, { a: 0.1, trem: [18, 0.6] }), sine([196, 294], 0.32, 0.6, { a: 0.08 }), sine(587, 0.35, 0.4, { at: 0.2 })],
  portal: [0.058, sine([220, 880], 0.75, 1, { vib: [6, 0.6], a: 0.25 }), sine([330, 1320], 0.75, 0.5, { vib: [7, 0.6], a: 0.3 }), noise([600, 3200], 0.7, 0.3, { a: 0.35 })],
  coin: [0.026, sine(1568, 0.07, 1), sine(2093, 0.16, 0.8, { at: 0.045 })],
  step: [0.013, noise([720, 340], 0.045, 1)],
  // Personaje
  wall: [0.022, noise([2300, 900], 0.045, 1)],
  crit: [0.052, sine([1175, 1760], 0.15, 1, { fm: [2, 0.8] }), noise([4300, 1600], 0.08, 0.6)],
  clang: [0.038, sine(1480, 0.4, 0.8, { fm: [1.37, 1.7] }), sine(2217, 0.3, 0.45), noise([5200, 2100], 0.06, 0.8)],
  block: [0.059, sine([520, 780], 0.24, 0.9, { fm: [1.5, 1.2] }), noise([2600, 900], 0.12, 0.7)],
  shield: [0.048, sine([392, 784], 0.3, 1, { a: 0.05 }), sine([588, 1176], 0.3, 0.5, { a: 0.08 })],
  heal: [0.034, sine(659, 0.13, 1), sine(880, 0.13, 1, { at: 0.08 }), sine(1319, 0.28, 0.9, { at: 0.16 })],
  ready: [0.031, sine(880, 0.1, 1), sine(1175, 0.1, 1, { at: 0.07 }), sine(1760, 0.32, 0.8, { at: 0.14 })],
  heartbeat: [0.099, sine([150, 78], 0.13, 1), sine([134, 70], 0.15, 0.8, { at: 0.19 })],
  blast: [0.084, noise([2100, 190], 0.28, 1, { drive: 2 }), sine([190, 52], 0.26, 1)],
  spark: [0.049, square([1900, 700], 0.1, 0.7, { hold: 3, vib: [70, 6] }), noise([6200, 2800], 0.1, 0.7)],
  missile: [0.047, noise([500, 2600], 0.36, 1, { a: 0.05 }), saw([180, 420], 0.3, 0.4, { lp: 1600 })],
  gust: [0.049, noise([260, 1500], 0.34, 1, { a: 0.06 })],
  meow: [0.025, saw([620, 880], 0.13, 1, { bp: 1500, a: 0.04 }), saw([880, 560], 0.16, 0.9, { bp: 1300, at: 0.11 })],
  claw: [0.037, noise([4200, 1600], 0.06, 1, { n: [3, 0.035] })],
  // Objetos
  slurp: [0.057, noise([500, 2300], 0.36, 1, { trem: [29, 0.7], a: 0.12 }), sine([240, 520], 0.3, 0.4)],
  crunch: [0.081, noise([2400, 900], 0.05, 1, { n: [4, 0.095], hold: 4 })],
  rewind: [0.053, saw([880, 110], 0.5, 0.8, { lp: 2400, vib: [12, 2] }), noise([3600, 500], 0.5, 0.5)],
  visor: [0.032, sine([330, 1320], 0.42, 1, { fm: [3, 1.2], a: 0.1 }), sine(1760, 0.24, 0.5, { at: 0.3 })],
  mute: [0.036, sine([660, 220], 0.16, 1), noise([1200, 300], 0.07, 0.8, { at: 0.13 })],
  dice: [0.102, noise([2600, 1500], 0.028, 1, { n: [6, 0.075] }), sine([700, 420], 0.03, 0.6, { n: [6, 0.075] })],
  egg: [0.052, sine([420, 760], 0.09, 1), sine([540, 940], 0.11, 0.8, { at: 0.1 })],
  blade: [0.059, sine(784, 0.7, 0.6, { fm: [1.41, 2.2] }), noise([5200, 1700], 0.24, 0.8), noise([300, 1300], 0.6, 0.7, { at: 0.1, a: 0.1 })],
  shutter: [0.116, noise([4600, 2200], 0.028, 1, { n: [2, 0.07] }), sine([2600, 5200], 0.45, 0.25, { a: 0.1 })],
  ratchet: [0.044, noise([3400, 2100], 0.02, 1, { n: [5, 0.036] }), sine(1320, 0.12, 0.5, { at: 0.18 })],
  copy: [0.042, square([440, 880], 0.07, 0.8, { lp: 3000, n: [2, 0.12] }), noise(3000, 0.28, 0.3, { trem: [26, 1] })],
  shake: [0.048, noise([900, 1900], 0.09, 1, { n: [4, 0.11], a: 0.03 })],
  // Menús y charlas
  hover: [0.011, sine(1180, 0.032, 1)],
  open: [0.032, sine([392, 588], 0.13, 1), noise([1200, 3000], 0.12, 0.3, { a: 0.04 })],
  close: [0.032, sine([588, 370], 0.13, 1), noise([2600, 1000], 0.1, 0.3)],
  cards: [0.035, noise([2100, 4300], 0.08, 1, { n: [3, 0.075], a: 0.02 })],
  buy: [0.036, sine(1568, 0.08, 1, { n: [2, 0.07] }), sine(2093, 0.3, 0.7, { at: 0.15 }), noise(5200, 0.12, 0.3, { at: 0.02 })],
  deny: [0.047, square(196, 0.09, 1, { lp: 1100, n: [2, 0.11] })],
  fanfare: [0.034, square(659, 0.12, 0.5, { lp: 2800 }), square(880, 0.12, 0.5, { lp: 2800, at: 0.11 }), square(1319, 0.5, 0.5, { lp: 3200, at: 0.22 }), sine(1319, 0.6, 0.8, { at: 0.22 })],
  jackpot: [0.036, sine(784, 0.1, 1), sine(988, 0.1, 1, { at: 0.08 }), sine(1175, 0.1, 1, { at: 0.16 }), sine(1568, 0.45, 1, { at: 0.24, vib: [7, 0.3] })],
  fumble: [0.065, saw([330, 311], 0.2, 0.8, { lp: 1200 }), saw([294, 277], 0.2, 0.8, { lp: 1200, at: 0.2 }), saw([247, 147], 0.55, 0.9, { lp: 1000, at: 0.4, vib: [6, 0.6] })],
  voice: [0.063, saw([132, 118], 0.075, 1, { bp: 820, n: [5, 0.105], a: 0.015 }), saw([134, 117], 0.075, 0.6, { bp: 1700, n: [5, 0.105], a: 0.015 })],
}

function renderSound(layers, rate) {
  const total = Math.max(...layers.map(l => (l.at || 0) + l.d + (l.n ? (l.n[0] - 1) * l.n[1] : 0))) + 0.012
  const out = new Float32Array(Math.ceil(total * rate))
  let seed = 7919
  for (const l of layers) {
    const [times, gap] = l.n || [1, 0]
    for (let i = 0; i < times; i++) {
      seed = layerSound(out, l, Math.round(((l.at || 0) + i * gap) * rate), rate, seed)
    }
  }
  let peak = 0
  for (const v of out) peak = Math.max(peak, Math.abs(v))
  for (let i = 0; i < out.length; i++) out[i] /= peak || 1
  return out
}

function layerSound(out, l, start, rate, seed) {
  const count = Math.floor(l.d * rate),
    [from, to] = [].concat(l.f ?? 0, l.f ?? 0).filter((_, i, all) => i === 0 || i === all.length - 1),
    cut = l.lp ?? l.hp ?? l.bp,
    [open, shut] = Array.isArray(cut) ? cut : [cut, cut],
    attack = l.a ?? 0.003
  let phase = 0,
    held = 0,
    low = 0,
    band = 0
  for (let i = 0; i < count; i++) {
    const s = i / rate,
      k = i / count
    let f = from * (to / from || 1) ** k
    if (l.vib) f *= 2 ** ((l.vib[1] * Math.sin(T * l.vib[0] * s)) / 12)
    phase += f / rate
    if (!l.hold || i % l.hold === 0) {
      const bend = l.fm ? (l.fm[1] * (1 - k) * Math.sin(T * phase * l.fm[0])) / T : 0,
        u = phase + bend - Math.floor(phase + bend)
      if (l.w === 'noise') {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        held = seed / 2147483648 - 1
      } else held = l.w === 'sin' ? Math.sin(T * u) : l.w === 'saw' ? 2 * u - 1 : u < 0.5 ? 0.8 : -0.8
    }
    let v = held
    if (cut) {
      // Filtro de estado variable, estable hasta un sexto de la frecuencia de muestreo.
      const c = 2 * Math.sin((pi * Math.min(open * (shut / open) ** k, rate / 6.5)) / rate),
        high = v - low - (l.bp ? 0.55 : 1.1) * band
      band += c * high
      low += c * band
      v = l.lp ? low : l.hp ? high : band
    }
    if (l.drive) v = Math.tanh(v * l.drive)
    if (l.trem) v *= 1 - l.trem[1] * (0.5 + 0.5 * Math.sin(T * l.trem[0] * s))
    const fall = l.flat ? 1 : Math.exp(-4.2 * k)
    out[start + i] += v * l.v * fall * Math.min(1, s / attack) * Math.min(1, (1 - k) * 12)
  }
  return seed
}

const modernAudio = () => !db.classicAudio

// Los ataques son grabaciones reales, todas en un archivo. Los cortes están en data/takes.js.
let recording
// Las cuerdas de Enzo, una nota real cada tercera menor.
let strings
async function loadTakes() {
  if (recording !== undefined) return
  recording = strings = null
  const load = async file => audio.decodeAudioData(await (await fetch(file)).arrayBuffer())
  try {
    recording = await load('assets/sfx/ataques.wav')
    strings = await load('assets/sfx/guitarra.wav')
  } catch (err) {
    console.warn('Sonidos de ataque', err)
  }
}

let ringing = []
// Toca la nota real más cercana, apenas corrida de velocidad para llegar a la altura pedida.
function pluck(midi, at, { delay = 0, loud = 1, length = 0.5, notes = guitarNotes } = {}) {
  if (!audio || !modernAudio() || !strings || audio.state === 'suspended')
    return tone(440 * 2 ** ((midi - 69) / 12), Math.min(0.3, length), 'triangle', 0.015 * loud)
  if (!db.sound || sfxVoices >= 18) return
  const [base, start, long] = notes.reduce((u, v) => (Math.abs(v[0] - midi) < Math.abs(u[0] - midi) ? v : u)),
    source = audio.createBufferSource(),
    from = audio.currentTime + delay
  source.buffer = strings
  source.playbackRate.value = 2 ** ((midi - base) / 12)
  // Cada púa pega distinto: a veces más opaca, a veces más brillante.
  const tint = audio.createBiquadFilter()
  tint.type = 'lowpass'
  tint.frequency.value = 1500 + 450 * chance(6)
  const gain = route(source.connect(tint), at, guitarVolume * loud, audio.destination, source)
  gain.gain.setTargetAtTime(0, from + length, 0.1)
  source.start(from, start, long)
  // Nunca suenan más que estas a la vez.
  if (ringing.push(gain) > 18) ringing.shift()
}

// La mano apaga lo que venía sonando antes de la nota siguiente.
function muteStrings() {
  for (const { gain } of ringing) {
    gain.cancelScheduledValues(audio.currentTime)
    gain.setTargetAtTime(0, audio.currentTime, 0.035)
  }
  ringing = []
}

// Una toma distinta de la anterior, sin pasar por el compresor para no aplastar el golpe.
function playTake(name, at, rate, loud) {
  const { volume, cuts } = takes[name]
  let i = Math.floor((sfxSeed / 4294967296) * cuts.length)
  if (cuts.length > 1 && i === lastTake[name]) i = (i + 1) % cuts.length
  lastTake[name] = i
  const source = audio.createBufferSource()
  source.buffer = recording
  source.playbackRate.value = rate * (0.98 + (0.04 * sfxSeed) / 4294967296)
  route(source, at, volume * loud, audio.destination)
  source.start(0, ...cuts[i])
}
const lastTake = {}

function route(sound, at, volume, out, source = sound) {
  const gain = audio.createGain()
  gain.gain.value = volume
  let tail = sound.connect(gain)
  if (at && audio.createStereoPanner) {
    const pan = audio.createStereoPanner()
    pan.pan.value = clamp((at.x - 320) / 400, -0.75, 0.75)
    tail = tail.connect(pan)
  }
  tail.connect(out)
  sfxVoices++
  source.onended = () => sfxVoices--
  return gain
}
const cooked = {}
const lastPlayed = {}
let sfxBus
let sfxVoices = 0
let sfxSeed = 1

// `at` ubica el sonido en la sala y `rate` cambia su altura. Nunca toca el azar de la partida.
function sfx(name, at = null, rate = 1, loud = 1) {
  if (!audio || !db.sound || !modernAudio() || audio.state === 'suspended') return false
  if (takes[name] && !recording) return false
  const now = audio.currentTime
  if (now - (lastPlayed[name] ?? -1) < 0.055 || sfxVoices >= 18) return false
  lastPlayed[name] = now
  sfxSeed = (Math.imul(sfxSeed, 1664525) + 1013904223) >>> 0
  if (takes[name]) {
    playTake(name, at, rate, loud)
    return true
  }
  if (!sfxBus) {
    sfxBus = audio.createDynamicsCompressor()
    sfxBus.threshold.value = -16
    sfxBus.ratio.value = 5
    const level = audio.createGain()
    level.gain.value = 1.9
    sfxBus.connect(level).connect(audio.destination)
  }
  const [volume, ...layers] = sounds[name]
  if (!cooked[name]) {
    const data = renderSound(layers, 44100)
    cooked[name] = audio.createBuffer(1, data.length, 44100)
    cooked[name].getChannelData(0).set(data)
  }
  const source = audio.createBufferSource()
  source.buffer = cooked[name]
  source.playbackRate.value = rate * (0.95 + (0.1 * sfxSeed) / 4294967296)
  route(source, at, volume * loud, sfxBus)
  source.start()
  return true
}
