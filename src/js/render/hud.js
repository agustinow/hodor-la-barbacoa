function mapView(x, y, w, h, large = false) {
  const a = run.rooms.filter(onMap),
    X = a.map(q => q.x),
    Y = a.map(q => q.y),
    minX = Math.min(...X),
    minY = Math.min(...Y)
  const dx = Math.max(...X) - minX,
    dy = Math.max(...Y) - minY,
    sx = large ? Math.min(85, (w - 60) / dx) : Math.min(15, w / dx),
    sy = large ? Math.min(60, (h - 23) / dy) : Math.min(11, h / dy)
  function pos(q) {
    return [x + w / 2 + (q.x - minX - dx / 2) * sx, y + h / 2 + (q.y - minY - dy / 2) * sy]
  }
  for (const q of a)
    for (const j of q.links) {
      const next = run.rooms[j]
      if (next && onMap(next) && pathOnMap(q, next))
        line(...pos(q), ...pos(next), large ? '#655878' : '#847e93', large ? 2 : 1)
    }
  for (let q of a) {
    let [u, v] = pos(q),
      c = q === r ? ice : q.kind === 'boss' ? red : q.clear ? dim : q.kind === 'fight' ? '#8d86af' : gold
    if (large) {
      let name = q === r ? 'Estás acá' : q.kind === 'fight' && !q.seen ? 'Combate' : kinds[q.kind]
      plate(u - 25, v - 10, 50, 20, c, night, 3)
      head(name, u, v, 10, night, 'center', 46)
    } else {
      let d = q === r ? 3 : 2
      rect(u - d, v - d, d * 2, d * 2, c)
      if (q === r) ringAt(u, v, 5 + 0.9 * Math.sin(t * 4), cream, 0.55)
    }
  }
}

function heart(x, y, c) {
  const rim = [
    [1, 0],
    [3, -2],
    [5, -2],
    [6, 0],
    [6, 2],
    [0, 7],
    [-6, 2],
    [-6, 0],
    [-5, -2],
    [-3, -2],
    [-1, 0],
  ]
  g.save()
  g.translate(x, y - 2)
  poly(
    rim.map(([a, b]) => [a, b + 1.6]),
    '#3b132e',
    '#11091e',
    2,
  )
  poly(rim, c)
  poly(
    [
      [-6, 1],
      [0, 4],
      [6, 1],
      [0, 7],
    ],
    '#2d07254a',
  )
  rect(-4, -1, 3, 1.5, '#ffffff97')
  rect(-5, 0.5, 1.5, 1.5, '#ffffff66')
  g.restore()
}

function frameHUD(x, y, w, h, c = edge) {
  plate(x, y + 2, w, h, '#090619bd', null, 7)
  plate(x, y, w, h, '#100d20f5', c, 7)
  line(x + 7, y + 1, x + w - 1, y + 1, '#ffffff22', 1)
}

function vitalHUD() {
  frameHUD(7, 5, 202, 40, p.hp <= 2 ? red : '#836181')
  const gap = Math.min(15, 117 / Math.max(1, p.max - 1))
  const beat = p.hp <= 2 ? 1 + 0.14 * Math.max(0, Math.sin(t * 7)) : 1,
    drawHeart = (i, size, c) => {
      g.save()
      g.translate(20 + i * gap, 17)
      g.scale(Math.min(1, gap / 14) * size, size)
      heart(0, 0, c)
      g.restore()
    }
  for (let i = 0; i < p.max; i++) {
    const healed = i === p.hp - 1 ? 1 + 0.5 * Math.sin((pi * anim.heal) / 0.45) : 1
    drawHeart(i, i < p.hp ? beat * healed : 1, i < p.hp ? '#ff485e' : '#493852')
  }
  for (const q of anim.hearts) {
    const u = q.age / q.life
    g.save()
    g.globalAlpha = 1 - u
    drawHeart(q.i, 1 + 1.3 * outCubic(u), '#fff0f2')
    g.restore()
  }
  head(p.hp + '/' + p.max, 170, 18, 13, cream, 'right', 24)
  line(175, 11, 175, 25, edge, 1)
  poly(
    [
      [181, 13],
      [187, 11],
      [193, 13],
      [192, 20],
      [187, 24],
      [182, 20],
    ],
    p.shield ? '#20535e' : night,
    p.shield ? ice : edge,
  )
  head(String(p.shield), 187, 18, 11, p.shield ? ice : dim, 'center', 10)
  coinIcon(19, 33, 1)
  head(String(p.money), 29, 34, 12 + 6 * Math.sin((pi * anim.coin) / 0.3), gold, 'left', 20)
  const links = Object.keys(bonuses).filter(linked)
  if (links.length) {
    ringAt(55, 33, 3.6, ice, 1.6)
    ringAt(60, 33, 3.6, ice, 1.6)
    head(String(links.length), 68, 34, 11, ice)
  }
  if (touch) {
    head(heroes[hero].name, 199, 34, 11, cream, 'right', 96)
  } else {
    for (const [x, w, k, v, c] of [
      [94, 49, 'Q', p.power / 100, ice],
      [166, 34, 'ESP', 1 - p.dc / dashCD(), sun],
    ]) {
      head(k, x - 3, 34, 9, c, 'right')
      if (k === 'Q' && hero === HERO.enzo) {
        scaleHUD(x, 31, w)
        continue
      }
      rect(x, 31, w, 5, '#382d4c')
      rect(x, 31, w * clamp(v, 0, 1), 5, c)
      rect(x, 31, w * clamp(v, 0, 1), 1, '#ffffff77')
    }
  }
}

function stageHUD() {
  const z = run.z,
    boss = isBossFight()
  poly(
    [
      [223, 0],
      [417, 0],
      [407, 29],
      [392, 41],
      [248, 41],
      [233, 29],
    ],
    '#0f0b1eec',
    '#75516a',
  )
  line(261, 41, 379, 41, gold, 1.3)
  head(num(z + 1), 249, 16, 20, gold, 'center')
  line(264, 7, 260, 24, edge, 1.5)
  head(zoneName(), 331, 15, 16, cream, 'center', 132)
  const what = r.clear
    ? inHub()
      ? 'Base'
      : boss
        ? 'Piso superado'
        : kinds[r.kind]
    : boss
      ? isDuel()
        ? 'Duelo'
        : 'Jefe de piso'
      : 'Oleada ' + Math.max(1, r.wave + (r.pending ? 1 : 0)) + ' / ' + (r.kind === 'trial' ? 3 : 2)
  tag(what, 320, 31, gold, 'center', 132)
  if (db.showTime) {
    frameHUD(423, 11, 43, 23)
    head(clock(), 445, 23, 12, cream, 'center', 38)
  }
  frameHUD(473, 5, 106, 39)
  mapView(483, 13, 86, 23)
  hot(470, 0, 111, 50, () => {
    stopGame()
    tab = 1
  })
  frameHUD(587, 5, 45, 39)
  for (let x of [603, 612]) rect(x, 17, 5, 15, cream)
  hot(584, 0, 55, 50, stopGame)
}

function hudDanger(x, y) {
  const near = q => Math.abs(q.x - x) < 43 && Math.abs(q.y - y) < 43
  return (
    near(p) ||
    bad.some(near) ||
    r.mobs?.some(near) ||
    r.traps?.some(near) ||
    shots.some(b => b.loose && near(b))
  )
}

function itemHUD() {
  for (const [i, kind] of ['Activable', 'Consumible'].entries()) {
    const id = slot(kind)
    if (id == null) continue
    const cd = slotWait(id),
      c = tiers[loot[id].tier].color
    const x = touch ? 493 - i * 56 : 33 + i * 54,
      y = touch ? 326 : 328
    g.save()
    if (!r.clear && hudDanger(x, y)) g.globalAlpha = 0.32
    frameHUD(x - 22, y - 22, 44, 44, c)
    icon(id, x, y - 3, 32)
    if (id === ITEM.herramienta) {
      rect(x - 19, y + 7, 38, 2, ink)
      rect(x - 19, y + 7, 38 * (1 - p.toolWait), 2, ice)
    } else if (cd) {
      rect(x - 19, y - 19, 38, 32, '#0a0719ca')
      head(String(cd), x, y - 4, 17, cream, 'center')
    }
    plate(x - 20, y + 10, 40, 11, cd ? edge : c, null, 3)
    head(
      id === ITEM.herramienta
        ? (touch ? '' : 'R · ') + toolModes[p.tool].name
        : cd
          ? cd === 'PISO'
            ? 'SIG.'
            : 'SALAS'
          : touch
            ? i
              ? 'USAR'
              : 'ACTIVAR'
            : i
              ? 'X'
              : 'R',
      x,
      y + 16,
      10,
      cd ? cream : night,
      'center',
      36,
    )
    g.restore()
    hot(x - 25, y - 25, 50, 50, () => useItem(i === 1))
  }
}

function actionHUD(x, y, ability) {
  const scale = ability && hero === HERO.enzo ? scales[p.scale] : null,
    v = scale ? 1 : ability ? p.power / 100 : 1 - clamp(p.dc / dashCD(), 0, 1),
    c = scale ? scale.color : ability ? ice : sun
  const caption = scale ? scale.name : ability ? (hero === HERO.facu ? 'Llamar' : 'Poder') : 'Dash'
  const timer = ability
    ? hero === HERO.facu
      ? Math.ceil(p.recall) + 's'
      : Math.floor(v * 100) + '%'
    : p.dc.toFixed(1) + 's'
  g.save()
  if (hudDanger(x, y)) g.globalAlpha = 0.32
  dot(x, y, 27, '#100a21db')
  ringAt(x, y, 24, '#544561', 3)
  ringAt(x, y, 24, c, 3, v)
  if (ability && v >= 1 && !scale) {
    // Un anillo sale del botón cuando el poder está listo.
    const u = (t * 0.9) % 1
    g.save()
    g.globalAlpha *= 0.7 * (1 - u)
    ringAt(x, y, 24 + 9 * u, c, 2)
    g.restore()
  }
  if (scale) noteSprite(p.scale, false, x, y - 9, 21)
  else if (ability)
    poly(
      [
        [x + 2, y - 19],
        [x - 8, y - 6],
        [x - 1, y - 6],
        [x - 4, y + 2],
        [x + 8, y - 11],
        [x + 1, y - 11],
      ],
      v >= 1 ? c : dim,
    )
  else
    for (let a of [-9, 0])
      poly(
        [
          [x + a, y - 15],
          [x + a + 6, y - 9],
          [x + a, y - 3],
        ],
        null,
        v >= 1 ? c : dim,
        3,
      )
  head(v >= 1 ? caption : timer, x, y + 9, 12, v >= 1 ? cream : dim, 'center', 39)
  g.restore()
  hot(x - 27, y - 27, 54, 54, ability ? special : dash)
}

function bossHUD(list) {
  const w = touch ? 252 : 336,
    x = (touch ? 275 : 320) - w / 2
  list.slice(0, 2).forEach((e, i) => {
    const y = 326 - i * 32,
      v = clamp(e.hp / e.max, 0, 1)
    frameHUD(x, y, w, 28, '#b54d67')
    const name = e.name || (run.z === 4 && e.awake ? 'La cuenta asociada' : bossName())
    head(name, x + 11, y + 9, 12, cream, 'left', w - 58)
    head(Math.ceil(v * 100) + '%', x + w - 10, y + 9, 11, '#ffabb1', 'right')
    rect(x + 10, y + 17, w - 20, 6, '#402238')
    rect(x + 10, y + 17, (w - 20) * v, 6, '#df244e')
    rect(x + 10, y + 17, (w - 20) * v, 2, '#ff8181')
    for (let j = 1; j < 4; j++) rect(x + 10 + ((w - 20) * j) / 4, y + 17, 1.5, 6, night)
  })
}

// La pelota puede quedar en juego en una sala despejada.
const showsPower = () => !r.clear || (hero === HERO.facu && ballInPlay())

// La sala de Las Caras recién abierta, hasta que la visitás.
const newFaces = j => run.rooms[j]?.kind === 'faces' && !run.rooms[j].seen

function hint() {
  if (r.exitDelay > 0) return 'Sala despejada'
  if (r.links.some(newFaces)) return 'Se abrió Las Caras       Entrá por la puerta celeste'
  if (r.kind === 'faces' && r.clear)
    return touch ? 'Tocá la salida para volver' : 'Volvé por la puerta del jefe       Tab   Mapa'
  if (hero === HERO.facu && showsPower()) {
    if (shots.some(b => b.loose)) return 'Recogé la pelota o ' + (touch ? 'tocá Llamar' : 'apretá Q')
    return touch ? 'Mantené a la derecha y soltá para patear' : 'Mantené clic o flechas y soltá para patear'
  }
  if (hero === HERO.enzo && !r.clear)
    return touch
      ? 'Tocá para una nota. Mantené y soltá para un acorde'
      : 'Toque   Nota       Mantener y soltar   Acorde       Q   Escala'
  if (touch) return r.clear ? 'Tocá una salida' : 'Izquierda para moverte, derecha para disparar'
  return r.clear
    ? 'E   Interactuar       C   Acariciar       Tab   Mapa'
    : 'WASD   Mover       Flechas o clic   Disparar       Espacio   Esquivar'
}

function effectsHUD() {
  const effects = [
    p.whey > 0 && 'Whey ' + Math.ceil(p.whey) + 's',
    p.fernet && 'Fernet',
    p.ball && 'Ovillo',
    p.guard && 'DM',
  ].filter(Boolean)
  if (!effects.length) return
  plate(78, 49, 134, 16, night, edge)
  head(effects.join(' · '), 85, 57, 11, gold, 'left', 121)
}

// Probabilidad de crítico del próximo ataque. Se enciende cuando algo la sube.
function critHUD() {
  const odds = p.shunpo ? 1 : critChance(),
    c = odds > baseCrit ? gold : dim
  plate(8, 49, 66, 16, night, odds > baseCrit ? gold : edge)
  head('Crítico', 15, 57, 10, c)
  head(Math.round(odds * 100) + '%', 68, 57, 11, odds > baseCrit ? gold : cream, 'right')
}

function stickHUD(s) {
  const a = Math.atan2(s.y - s.b, s.x - s.a),
    l = Math.min(26, Math.hypot(s.x - s.a, s.y - s.b))
  dot(s.a, s.b, 26, '#130d29aa')
  ringAt(s.a, s.b, 26, '#ffffffa0', 1)
  dot(s.a + l * Math.cos(a), s.b + l * Math.sin(a), 9, '#ffffffbc')
}

function hud() {
  vitalHUD()
  stageHUD()
  itemHUD()
  critHUD()
  effectsHUD()
  const bosses = (r.mobs || []).filter(e => e.k === FOE.jefe && e.hp > 0)
  if (bosses.length) bossHUD(bosses)
  else if (p.deal === 1) {
    frameHUD(199, 330, 210, 24)
    head('Cardio', 211, 342, 12, gold)
    stat(257, 341, 101, p.steps / 1600, sun)
    head(Math.floor(p.steps / 16) + '%', 398, 342, 11, cream, 'right')
  } else if (db.tips !== false) label(hint(), touch ? 261 : 320, 345, 11, cream, 'center', touch ? 284 : 333)
  if (!touch && showsPower()) {
    const recalling = hero === HERO.facu && p.recall > 0,
      scale = hero === HERO.enzo && scales[p.scale],
      power = recalling ? 'Llamar ' + Math.ceil(p.recall) + 's' : scale ? scale.name : heroes[hero].power
    head('Q   ' + power, 628, 345, 12, scale ? scale.color : p.power >= 100 ? ice : dim, 'right', 123)
  }
  if (!touch) return
  if (!r.clear) actionHUD(600, 268, false)
  if (showsPower()) actionHUD(554, 323, true)
  Object.values(sticks).forEach(stickHUD)
}
