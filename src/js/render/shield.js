// Burbuja de escudo, de Mute all o de cualquier objeto que bloquee un golpe. Un borde por escudo.
function shieldRing(x, y, wide, tall, turn) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * T) / 8 + turn
    return [x + wide * Math.cos(a), y + tall * Math.sin(a)]
  })
}

function drawShield(foot, height) {
  const count = Math.min(3, p.shield || 0),
    x = p.x,
    y = foot - height * 0.47
  if (count) {
    const born = 1 - anim.shieldUp / 0.4,
      size = (anim.shieldUp > 0 ? outBack(born) : 1) * (1 + 0.025 * Math.sin(t * 3.4)),
      wide = height * 0.56 * size,
      tall = height * 0.68 * size
    g.save()
    g.globalCompositeOperation = 'lighter'
    const skin = g.createRadialGradient(x, y, tall * 0.35, x, y, tall)
    skin.addColorStop(0, '#4af2d600')
    skin.addColorStop(1, '#4af2d64d')
    poly(shieldRing(x, y, wide, tall, pi / 8), skin)
    g.restore()
    for (let i = 0; i < count; i++) {
      const ring = shieldRing(x, y, wide + i * 3.2, tall + i * 3.2, pi / 8)
      poly(ring, null, '#0b2a3aaa', 2.8)
      poly(ring, null, i ? '#a8fff0' : ice, 1.3)
    }
    // Un brillo recorre el borde.
    const lap = (t * 0.55) % 1,
      ring = shieldRing(x, y, wide, tall, pi / 8),
      from = Math.floor(lap * 8),
      k = (lap * 8) % 1,
      [u, v] = ring[from],
      [w, z] = ring[(from + 1) % 8]
    glow(u + (w - u) * k, v + (z - v) * k, 9, '#e8fffbcc')
    line(x - wide * 0.55, y - tall * 0.5, x - wide * 0.2, y - tall * 0.74, '#eafffcaa', 1.4)
  }
  if (!(anim.shieldDown > 0)) return
  // Se rompe en pedazos.
  const k = 1 - anim.shieldDown / 0.45
  g.save()
  g.globalAlpha = 1 - k
  for (let i = 0; i < 10; i++) {
    const a = (i * T) / 10 + 0.3,
      out = height * (0.55 + 0.75 * outCubic(k)),
      u = x + out * Math.cos(a),
      v = y + out * Math.sin(a) + 10 * k * k,
      turn = a + k * 6
    poly(
      [0, 2.1, 4.2].map(q => [u + 4 * Math.cos(turn + q), v + 4 * Math.sin(turn + q)]),
      i % 2 ? ice : '#d8fff8',
    )
  }
  head('¡Bloqueado!', x, y - height * 0.8 - 10 * k, 11, ice, 'center')
  g.restore()
}
