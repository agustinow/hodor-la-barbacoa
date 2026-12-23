// El ángulo del ataque es independiente de la marcha y de la vista del sprite.
function aimAngle() {
  const v = sticks.right
  if (v && Math.hypot(v.x - v.a, v.y - v.b) > 4) return Math.atan2(v.y - v.b, v.x - v.a)
  return keyAngle() ?? (held && aim ? angle(p, aim) : null)
}

function keyAngle() {
  const x = +!!keys.arrowright - !!keys.arrowleft,
    y = +!!keys.arrowdown - !!keys.arrowup
  return x || y ? Math.atan2(y, x) : null
}

// Dos flechas nunca se aprietan ni se sueltan en el mismo cuadro. Facu patea al soltar, así que
// la diagonal dura un instante más. Fede dispara al apretar, así que con carga espera la segunda.
const releaseGrace = 0.15
const pressGrace = 0.07
const isDiagonal = a => Math.abs(Math.sin(2 * a)) > 0.5
function steadyKeys(a, dt) {
  p.keyAge = a == null ? 0 : p.keyAge + dt
  if (hero === HERO.facu || hero === HERO.enzo) {
    if (a != null && isDiagonal(a)) p.diagonal = { a, left: releaseGrace }
    else if (a == null || !p.diagonal || Math.cos(a - p.diagonal.a) < 0.7 || (p.diagonal.left -= dt) <= 0)
      p.diagonal = null
    return p.diagonal?.a ?? a
  }
  if (hero !== HERO.fede) return a
  const waiting = p.pendingAim
  p.pendingAim = null
  if (a == null) return waiting
  if (p.lens > 0.15 && !isDiagonal(a) && p.keyAge < pressGrace) p.pendingAim = a
  return a
}

// Con las flechas, el proyectil hereda parte de la marcha, como en The Binding of Isaac.
// El mouse y el táctil van a donde apuntaste. La foto, el grito y los cables no se desvían.
const carriedSpeed = 0.55
const steadyAim = [HERO.fede, HERO.fahrmut, HERO.andy]
function shotDrift(a, keyed) {
  if (!keyed || steadyAim.includes(hero)) return 0
  const across = (p.vy || 0) * Math.cos(a) - (p.vx || 0) * Math.sin(a)
  return Math.atan2(across * carriedSpeed, 385)
}

// Margen para que alinearse no exija puntería exacta. Llega al borde del dibujo del rival.
const aimAssist = b => (b.main && hero !== HERO.facu ? 6 : 0)

// Para lo que se usa sin apuntar: el rival más cercano o hacia donde mirás.
function frontAngle() {
  const e = nearest(p)
  return e ? angle(p, e) : p.face < 0 ? pi : 0
}
