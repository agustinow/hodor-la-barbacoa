// La cámara de Fede: carga, encuadre y foto.
// Encuadre tanto para el visor como para el impacto instantáneo.
const exposureTime = 0.2

// La cámara de Fede carga sola mientras no saca fotos. Rinde cada vez menos: un segundo de
// espera ya da tres cuartos del daño extra. El tope suma poco más, pero congela.
const lensTime = 2.7
const lensFreeze = 0.5
const lensBoost = charge => 5 * (1 - (1 - charge) ** 3)
function chargeLens(dt) {
  if (p.cd > 0 || r.clear || p.lens >= 1) return
  const pace =
    airsoftRate() *
    coffeeRate() *
    (1 + 0.2 * has(ITEM.rtx3080)) *
    (p.solo > 0 ? 1.25 : 1) *
    (p.special > 0 ? 2 : 1)
  p.lens = Math.min(1, p.lens + (dt * pace) / lensTime)
  if (p.lens < 1 - 1e-9) return
  p.lens = 1
  tone(540, 0.105, 'triangle', 0.038, 1040)
}

function photoFrame(a, wide) {
  return { x: p.x, y: p.y, a, half: (pi / 6) * (wide ? 1.3 : 1), range: 218 }
}

function takePhoto(b, wide) {
  const frame = photoFrame(b.volley.a, wide)
  const charge = p.lens
  p.lens = 0
  p.snapshot = { ...frame, life: exposureTime, charge }
  // Ordenar por distancia para los bonos de primer impacto. Las crías que
  // nacen a raíz de una baja quedan fuera de esta exposición.
  const targets = (r.mobs || [])
    .filter(e => {
      const a = angle(frame, e)
      return (
        e.hp > 0 &&
        Math.cos(a - frame.a) >= Math.cos(frame.half) - 1e-9 &&
        dist(frame, e) <= frameReach(frame, a) + 1e-9
      )
    })
    .sort((e, f) => dist(frame, e) - dist(frame, f))
  for (const e of targets) {
    if (e.hp <= 0) continue
    b.vx = e.x - frame.x
    b.vy = e.y - frame.y
    resolveImpact(b, e)
    if (charge < 1 || e.k === FOE.jefe || e.hp <= 0) continue
    e.frozen = Math.max(e.frozen || 0, lensFreeze)
    e.frozenFor = Math.max(e.frozen, lensFreeze)
  }
  endBullet(b)
}
