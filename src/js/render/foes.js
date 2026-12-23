// Cada rival es un único dibujo. El movimiento sale de deformarlo según lo que hace.
// `w` avanza con la distancia recorrida y `s` desfasa a los del mismo tipo.
const gaits = {
  [FOE.diablito]: w => ({ y: -4.5 * Math.abs(Math.sin(w * pi)), rot: 0.1 * Math.sin(w * pi) }),
  [FOE.monitor]: (w, s) => ({ y: 2.6 * Math.sin(t * 2.6 + s), rot: 0.07 * Math.sin(t * 1.9 + s) }),
  [FOE.blindado]: w => ({ y: -1.4 * Math.abs(Math.sin(w * T)), rot: 0.045 * Math.sin(w * T) }),
  [FOE.murcielago](w, s) {
    const flap = Math.sin(t * 17 + s)
    return { y: -3 * flap, sx: 1 + 0.13 * flap, sy: 1 - 0.12 * flap }
  },
  [FOE.interferencia]: (w, s) => ({ y: 3 * Math.sin(t * 2.2 + s), sx: 1 + 0.045 * Math.sin(t * 5 + s) }),
  [FOE.vigia]: w => ({ y: -2.4 * Math.abs(Math.sin(w * 4)), rot: 0.07 * Math.sin(w * 4) }),
  [FOE.avispa]: (w, s) => ({
    y: Math.sin(t * 44) + 2.5 * Math.sin(t * 3 + s),
    rot: 0.1 * Math.sin(t * 5 + s),
  }),
  [FOE.gemelo]: (w, s) => ({ y: 1.5 * Math.sin(t * 3.4 + s), rot: 0.15 * Math.sin(t * 2.7 + s) }),
  [FOE.ariete]: w => ({ y: -3.4 * Math.abs(Math.sin(w * 4)), rot: 0.1 * Math.sin(w * 4 + 0.7) }),
  // Cuelga de un punto por encima del cuerpo.
  [FOE.pendulo](w, s) {
    const rot = 0.36 * Math.sin(t * 2.7 + s)
    return { x: -13 * Math.sin(rot), y: 13 * (1 - Math.cos(rot)), rot }
  },
  [FOE.francotirador]: (w, s) => ({ y: 1.2 * Math.sin(t * 1.6 + s), sy: 1 + 0.03 * Math.sin(t * 1.6 + s) }),
  [FOE.helice]: (w, s) => ({ y: 2 * Math.sin(t * 2.4 + s), rot: 0.16 * Math.sin(t * 7 + s) }),
}

const breathe = (speed, amount) => {
  const k = amount * Math.sin(t * speed)
  return { sx: 1 - k / 2, sy: 1 + k }
}
// Un andar por jefe, en el orden de `bossFrames`.
const bossGaits = [
  // Parrillero: pasos pesados de ladrillo
  w => ({ y: -2.6 * Math.abs(Math.sin(w * 2)), rot: 0.05 * Math.sin(w * 2), ...breathe(2.2, 0.02) }),
  // Bondi: motor en marcha y suspensión vencida
  w => ({ y: 0.5 * Math.sin(t * 47) - Math.abs(Math.sin(w * 3)), rot: 0.018 * Math.sin(w * 3 + t) }),
  // Currículum: una hoja al viento
  () => ({ y: 1.6 * Math.sin(t * 2.3), rot: 0.055 * Math.sin(t * 1.7), sx: 1 + 0.03 * Math.sin(t * 3.1) }),
  // Eco: los parlantes marcan el ritmo
  () => {
    const beat = Math.exp(-5 * ((t * 2) % 1))
    return { sx: 1 + 0.035 * beat, sy: 1 - 0.035 * beat }
  },
  // Soporte de Riot
  w => ({ y: -1.4 * Math.abs(Math.sin(w * 1.6)), rot: 0.025 * Math.sin(t * 0.9), ...breathe(1.5, 0.018) }),
  // Chori: flota en órbita
  () => ({ y: 3.4 * Math.sin(t * 1.9), rot: 0.1 * Math.sin(t * 1.1), ...breathe(2.6, 0.02) }),
  // Gusano: se encoge y se estira para avanzar
  w => {
    const crawl = Math.sin(w * 3 + t * 1.4)
    return { sx: 1 + 0.07 * crawl, sy: 1 - 0.06 * crawl }
  },
  // Recursos Humanos: camina a los pisotones
  w => ({ y: -3.2 * Math.abs(Math.sin(w * 2.4)), rot: 0.04 * Math.sin(w * 2.4), ...breathe(3.4, 0.016) }),
  // Alan Sineiro: canchero
  w => ({ y: -4 * Math.abs(Math.sin(w * 2.8)), rot: 0.07 * Math.sin(w * 2.8), ...breathe(2, 0.03) }),
  // La cuenta asociada: aletea
  () => ({ y: 3.6 * Math.sin(t * 4), sx: 1 + 0.045 * Math.sin(t * 4 + 0.8), rot: 0.03 * Math.sin(t * 1.3) }),
  // El del duelo: pesado, con la panza rebotando
  w => ({ y: -2.4 * Math.abs(Math.sin(w * 2.2)), rot: 0.045 * Math.sin(w * 2.2), ...breathe(2.4, 0.024) }),
]
// Lo que suelta cada uno mientras está quieto.
const bossEmbers = [
  '#ff9a45',
  '#9b95a8',
  '#f6e9c8',
  '#63e6ff',
  '#ff5148',
  '#ff9a45',
  '#c9d873',
  '#d59bff',
  '#63c8ff',
  '#ff5148',
  '#a970ff',
]
const bossPoses = { rest: 0, idle: 1, windUp: 2, attack: 3, dazed: 4 }

function bossPose(e) {
  if (e.stun > 0) return bossPoses.dazed
  if (e.view?.act > 0 || e.dash > 0) return bossPoses.attack
  if (e.tell > 0 || e.volley > 0 || e.gate > 0 || e.fire < 0.18) return bossPoses.windUp
  return Math.floor(e.age / 0.7) % 2 ? bossPoses.idle : bossPoses.rest
}

// Los que están dibujados de perfil miran a quien persiguen.
const bossFace = e => bossFrames[bossArt(e.awake)].looks * (e.view?.side ?? 1) || 1

function embers(e, s, color) {
  g.save()
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.55 + i / 7) % 1
    g.globalAlpha = 0.75 * (1 - u)
    dot(
      e.x + s * (0.42 * Math.sin(i * 2.4) + 0.05 * Math.sin(t * 3 + i)),
      e.y + s * (0.3 - 0.95 * u),
      0.7 + 1.1 * (1 - u),
      color,
    )
  }
  g.restore()
}

function foePose(e) {
  const v = e.view
  const gait = e.k === FOE.jefe ? bossGaits[bossArt(e.awake)] : gaits[e.k]
  const q = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, ...gait(v?.walk ?? 0, e.seed) }
  if (!v) return q
  if (e.k !== FOE.jefe) q.rot += clamp(v.vx / 420, -0.17, 0.17)
  if (e.stun > 0 && !(e.tell > 0)) {
    q.rot = 0.13 * Math.sin(t * 15)
    q.y = 1
  }
  if (e.tell > 0) {
    // Toma impulso hacia atrás antes de cargar.
    const k = easePose(1 - e.tell / e.warning)
    q.x -= 6 * k * Math.cos(e.a) + k * Math.sin(t * 74)
    q.y -= 4 * k * Math.sin(e.a)
    q.sx *= 1 + 0.14 * k
    q.sy *= 1 - 0.15 * k
  }
  if (v.shot > 0) {
    const k = Math.sin((pi * v.shot) / 0.24)
    q.sx *= 1 + 0.15 * k
    q.sy *= 1 + 0.15 * k
  }
  if (v.hit > 0) {
    const k = v.hit / 0.15,
      push = e.k === FOE.jefe ? 2 : 4.5
    q.x += push * k * Math.cos(v.from)
    q.y += push * k * Math.sin(v.from)
    q.sx *= 1 - 0.1 * k
    q.sy *= 1 + 0.08 * k
  }
  if (e.gate > 0) {
    q.x += 2.6 * Math.sin(t * 77)
    q.sx *= 1.06 + 0.05 * Math.sin(t * 31)
    q.sy *= 1.06 + 0.05 * Math.sin(t * 31)
  } else if (e.awake) q.x += 0.5 * Math.sin(t * 52)
  const size = outBack(v.born / (e.k === FOE.jefe ? 0.6 : 0.34))
  q.sx *= size
  q.sy *= size
  return q
}

function drawEnemy(e) {
  const isBoss = e.k === FOE.jefe,
    s = isBoss ? 77 : e.pup ? 20 : e.k === FOE.blindado ? 39 : 32,
    id = isBoss ? bossArt(e.awake) : e.k,
    face = isBoss ? bossFace(e) : e.x <= p.x ? 1 : -1,
    pose = isBoss ? bossPose(e) : 0,
    q = e.frozen > 0 ? { x: 0, y: 0, rot: 0, sx: 1, sy: 1 } : foePose(e),
    x = e.x + q.x,
    y = e.y + q.y
  // La sombra queda en el piso y se achica cuando el cuerpo sube.
  shadow(e.x, e.y + s * 0.4, s * 0.39 * clamp(q.sx, 0, 1.2) * (1 + Math.min(0, q.y) * 0.03))
  if (e.glue > 0) {
    ringAt(e.x, e.y + s * 0.36, s * 0.3, '#86e9ff', 1.5, e.glue / 1.5)
    for (const n of [-1, 0, 1])
      dot(e.x + n * s * 0.18, e.y + s * 0.33 + Math.sin(t * 6 + n) * 2, 1.6, '#cdfaff')
  }
  if (isBoss || e.flash > 0) {
    const pulse = e.awake ? 0.95 + 0.12 * Math.sin(t * 7) : 0.85
    glow(e.x, y, s * pulse, e.flash > 0 ? '#ffd75399' : zones[run.z].glow + '77')
  }
  if (isBoss) embers(e, s, bossEmbers[id])
  const body = () => creature(isBoss, id, 0, 0, s, face, pose)
  const rushing = e.dash > 0
  if (rushing)
    for (const j of [2, 1]) {
      g.save()
      g.globalAlpha = 0.34 / j
      g.translate(x - 11 * j * Math.cos(e.a), y - 11 * j * Math.sin(e.a))
      body()
      g.restore()
    }
  g.save()
  g.translate(x, y)
  if (rushing) {
    g.rotate(e.a)
    g.scale(1.2, 0.86)
    g.rotate(-e.a)
  }
  // Se deforma desde los pies para que no flote al estirarse.
  g.translate(0, s * 0.4)
  g.rotate(q.rot)
  g.scale(q.sx, q.sy)
  g.translate(0, -s * 0.4)
  body()
  if (e.flash > 0) {
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha = isBoss ? 0.32 : 0.6
    body()
  }
  g.restore()
  enemyTell(e)
  if (e.stun > 0 && !isBoss) dizzy(e.x, e.y - s * 0.5)
  if (e.frozen > 0) frostFrame(e, y, s)
  if (e.volley > 0) volleyCrown(e)
  if (e.marked > 0) drawMark(e, s)
  if (e.gate > 0 || e.stun > 0) ringAt(e.x, e.y, s * 0.55, ice, 2)
  if (!isBoss && e.hp < e.max) stat(e.x - 10, e.y - s * 0.62, 20, e.hp / e.max, red)
}

function dizzy(x, y) {
  for (let j = 0; j < 3; j++) {
    const a = t * 6 + (j * T) / 3
    dot(x + 9 * Math.cos(a), y + 3 * Math.sin(a), 1.7, night)
    dot(x + 9 * Math.cos(a), y + 3 * Math.sin(a), 1.1, gold)
  }
}

function frostFrame(e, y, s) {
  const top = y - s * 0.51
  dot(e.x, top, 6, night)
  for (let i = 0; i < 3; i++) {
    const a = (i * pi) / 3,
      dx = 4.5 * Math.cos(a),
      dy = 4.5 * Math.sin(a)
    line(e.x - dx, top - dy, e.x + dx, top + dy, ice, 1.5)
  }
  const d = s * 0.51
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const x = e.x + a * d,
        v = y + b * d
      poly(
        [
          [x - a * 6, v],
          [x, v],
          [x, v - b * 6],
        ],
        null,
        ice,
        1.6,
      )
    }
  stat(e.x - 12, y + d + 3, 24, e.frozen / (e.frozenFor || freezeTime(e)), ice)
}

function volleyCrown(e) {
  const count = volleySize(),
    radius = 31 + (9 * e.volley) / 0.58
  ringAt(e.x, e.y, radius, '#ff4679ad', 1.3)
  for (let i = 0; i < count; i++) {
    const a = e.volleyAngle + (T * i) / count,
      x = e.x + radius * Math.cos(a),
      y = e.y + radius * Math.sin(a)
    line(x, y, x + 6 * Math.cos(a), y + 6 * Math.sin(a), gold, 1.6)
    dot(x, y, 2.4, danger)
    dot(x, y, 1.25, cream)
  }
}
