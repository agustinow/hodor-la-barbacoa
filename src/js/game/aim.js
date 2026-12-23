// El ángulo del ataque es independiente de la marcha y de la vista del sprite.
function aimAngle() {
  const v = sticks.right
  if (v && Math.hypot(v.x - v.a, v.y - v.b) > 4) return Math.atan2(v.y - v.b, v.x - v.a)
  const x = +!!keys.arrowright - !!keys.arrowleft,
    y = +!!keys.arrowdown - !!keys.arrowup
  if (x || y) return Math.atan2(y, x)
  return held && aim ? angle(p, aim) : null
}

// Margen para que alinearse no exija puntería exacta. Llega al borde del dibujo del rival.
const aimAssist = b => (b.main && hero !== HERO.facu ? 6 : 0)

// Para lo que se usa sin apuntar: el rival más cercano o hacia donde mirás.
function frontAngle() {
  const e = nearest(p)
  return e ? angle(p, e) : p.face < 0 ? pi : 0
}
