function drawLamp() {
  const beam = p.lamp
  g.save()
  g.beginPath()
  g.moveTo(beam.x, beam.y)
  for (let i = -32; i <= 32; i++) {
    const a = beam.a + (lampHalf * i) / 32
    const d = frameReach(beam, a)
    g.lineTo(beam.x + Math.cos(a) * d, beam.y + Math.sin(a) * d)
  }
  g.closePath()
  const light = g.createRadialGradient(beam.x, beam.y, 0, beam.x, beam.y, beam.range)
  light.addColorStop(0, '#fff7b16b')
  light.addColorStop(0.7, '#ffde7040')
  light.addColorStop(1, '#ffe88f19')
  g.fillStyle = light
  g.fill()
  g.strokeStyle = '#ffe7995a'
  g.lineWidth = 0.8
  g.stroke()
  g.restore()
}

function drawCoins() {
  for (const q of r.coins) {
    const u = Math.min(1, q.age / coinHop),
      y = q.y - 72 * u * (1 - u) - 3,
      w = 1 + 4 * Math.abs(Math.cos(q.age * 12))
    shadow(q.x, q.y + 3, 5)
    glow(q.x, y, 13, '#ffb32370')
    g.save()
    g.translate(q.x, y)
    g.scale(w / 5, 1)
    dot(0, 0, 6, ink)
    dot(0, 0, 5, '#df7321')
    dot(0, -0.7, 4.4, gold)
    dot(0, 0, 3, '#c46624')
    rect(-1, -2, 2, 4, '#ffed8b')
    rect(-3, -4, 3, 1, white)
    g.restore()
  }
}
