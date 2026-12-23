// Un poder por personaje. Facu usa el suyo para llamar la pelota.
const powers = {
  [HERO.hodor]() {
    p.cast = 1
    p.buffered = 0
    p.sight = p.hand = null
    tone(215, 0.23, 'triangle', 0.05, 350)
    toast('Six seven · ¡Que no te peguen!')
  },
  [HERO.odella]() {
    startBarrage()
    toast('RONDA DE LA CASA · Seis botellas, una para cada rival')
  },
  [HERO.mautone]() {
    p.special = 5
    toast('MUNICIÓN REAL · Perforación y +50% de daño por 5 s')
  },
  [HERO.fahrmut]() {
    p.special = 5
    toast('A TODO PULMÓN · Doble alcance del grito por 5 s')
  },
  [HERO.sheppard]() {
    const hp = p.hp
    heal(3)
    toast('CURACIÓN · +' + (p.hp - hp) + ' de vida')
  },
  [HERO.colo]() {
    p.special = 5
    toast('20 NATURAL · Todos los dados dan 20 por 5 s')
  },
  [HERO.fede]() {
    p.special = 5
    p.cd = Math.min(0, p.cd)
    toast('RÁFAGA · Fotos y carga al doble por 5 s')
  },
  [HERO.andy]() {
    p.special = 5
    p.cd *= 0.5
    toast('TURBO · Doble cadencia de los joysticks por 5 s')
  },
  // Belén habla siempre en inglés. Es un chiste, no traducir.
  [HERO.belen]() {
    p.yarn = 6
    toast('Crochet · Three yarn balls block shots for 6 seconds')
  },
}

function special() {
  if (hero === HERO.enzo) return nextScale()
  if (state !== 'play' || memoOpen || p.power < 100) return
  if (p.cast > 0 || p.round || p.special > 0 || (hero === HERO.hodor && p.dash > 0)) return
  if (hero === HERO.sheppard && p.hp >= p.max) return toast('Vida completa')
  const power = powers[hero]
  if (power ? r.clear || r.pending : !recallBall()) return
  p.power = 0
  // Llamar la pelota en una sala despejada no gasta el fernet guardado.
  if (r.clear) return
  p.powered = true
  if (linked('Fahrmut')) pushAway(85, true)
  fernetPuddle()
  if (!power) return
  power()
  if (!p.cast) powerPulse()
}

function fernetPuddle() {
  if (!has(ITEM.fernet) || !p.fernet) return
  p.fernet = false
  p.puddle = { x: p.x, y: p.y, life: 4 }
}

function powerPulse() {
  bad = []
  sparks(p.x, p.y, teal, 30)
  shake = 4
  tone(110, 0.5, 'sawtooth', 0.035, 660)
}
