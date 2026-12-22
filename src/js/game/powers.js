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
    for (const e of r.mobs) {
      hit(e, 12)
      e.stun = 2
    }
    toast('¡AFUERA! · Ministerio del Lag eliminado')
  },
  [HERO.mautone]() {
    p.inv = 4
    toast('DUELO · Intocable durante 4 segundos')
  },
  [HERO.fahrmut]() {
    for (const e of r.mobs) if (dist(p, e) < 150) hit(e, 45)
    spray(16, 7)
    toast('¡CARAJO! · Grito a corta distancia')
  },
  [HERO.fedeS]() {
    p.shield += 2
    for (const q of pets) q.cd = 0
    toast('DISCORD · Dos escudos y ataque felino')
  },
  [HERO.colo]() {
    for (let j = 0; j < 12; j++) {
      const b = bullet(shots, p, (T * j) / 12, 345, 9, gold, 5, 3)
      b.bounce = 4
      b.through = 3
    }
    toast('COMBO · Doce tiros que rebotan')
  },
  [HERO.fedeC]() {
    p.special = 5
    p.cd = Math.min(0, p.cd)
    toast('RÁFAGA · Doble cadencia de fotos durante 5 s')
  },
  [HERO.andy]() {
    p.glue = 5
    toast('Pegamento industrial · Enemigos más lentos durante 5 s')
  },
  // Belén habla siempre en inglés. Es un chiste, no traducir.
  [HERO.belen]() {
    p.yarn = 6
    toast('Crochet · Three yarn balls block shots for 6 seconds')
  },
}

function special() {
  if (state !== 'play' || memoOpen || p.power < 100) return
  if (p.cast > 0 || (hero === HERO.hodor && (p.dash > 0 || p.special > 0))) return
  const power = powers[hero]
  if (power ? r.clear || r.pending : !recallBall()) return
  p.power = 0
  // Llamar la pelota en una sala despejada no gasta el fernet guardado.
  if (r.clear) return
  p.powered = true
  if (linked('Fahrmut')) pushAway(85, true)
  if (has(ITEM.fernet) && p.fernet) {
    p.fernet = false
    p.puddle = { x: p.x, y: p.y, life: 4 }
  }
  if (!power) return
  power()
  if (!p.cast) powerPulse()
}

function powerPulse() {
  bad = []
  sparks(p.x, p.y, teal, 30)
  shake = 4
  tone(110, 0.5, 'sawtooth', 0.035, 660)
}
