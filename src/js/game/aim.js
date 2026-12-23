// El disparo básico sale por uno de cuatro ejes y se inclina hacia donde caminás.
// Facu tiene puntería libre de base. El Mouse RGB la habilita para el resto.
const freeAim = () => hero === HERO.facu || has(ITEM.mouseRgb)
const axes = { arrowright: 0, arrowdown: pi / 2, arrowleft: pi, arrowup: -pi / 2 }
const maxDrift = 0.16

// Ángulo exacto que pide el jugador, o null si no está apuntando.
function aimAngle() {
  let ax = +!!keys.arrowright - !!keys.arrowleft,
    ay = +!!keys.arrowdown - !!keys.arrowup
  const v = sticks.right,
    onStick = v && Math.hypot(v.x - v.a, v.y - v.b) > 4
  if (onStick) {
    ax = v.x - v.a
    ay = v.y - v.b
  }
  // Con dos flechas perpendiculares manda la última que se apretó.
  if (!onStick && ax && ay && !freeAim() && keys[p.lastArrow]) return axes[p.lastArrow]
  if (ax || ay) return Math.atan2(ay, ax)
  return held && aim ? angle(p, aim) : null
}

// Eje más cercano. Cerca de una diagonal conserva el actual para no parpadear.
const nearestAxis = a => Math.round(a / (pi / 2)) * (pi / 2)
function toAxis(a) {
  const previous = nearestAxis(p.sight)
  if (p.sight != null && Math.cos(a - previous) > Math.cos(pi / 4 + 0.12)) return previous
  return nearestAxis(a)
}

// Inclinación según la velocidad lateral. Quieto o en paralelo al eje es cero.
function drift(axis) {
  const [x, y] = p.dash > 0 ? [p.dx, p.dy] : [p.vx / walkSpeed, p.vy / walkSpeed]
  return maxDrift * clamp(y * Math.cos(axis) - x * Math.sin(axis), -1, 1)
}

// Margen para que alinearse no exija puntería exacta. Llega al borde del dibujo del rival.
const aimAssist = b => (b.main && hero !== HERO.facu ? 6 : 0)

const shotPath = () => (freeAim() ? p.sight : p.sight + drift(p.sight))

// Para lo que se usa sin apuntar: el rival más cercano o hacia donde mirás.
function frontAngle() {
  const e = nearest(p)
  return e ? angle(p, e) : p.face < 0 ? pi : 0
}
