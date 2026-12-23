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
  for (const q of floorCoins) {
    const u = Math.min(1, q.age / 0.32),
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

// Siluetas en la misma cuadrícula de 32 unidades que los servicios de tienda.
const gearArt = {
  [ITEM.linterna](box, orb, stroke) {
    poly(
      [
        [18, 8],
        [23, 6],
        [30, 1],
        [31, 2],
        [30, 13],
        [23, 16],
      ],
      '#ffe47588',
    )
    stroke(6, 26, 18, 14, '#444862', 9)
    line(4, 24, 16, 12, '#9bb4cc', 2)
    for (let n = 0; n < 4; n++) line(4 + n * 2, 23 - n * 2, 9 + n * 2, 28 - n * 2, '#23243b', 1.5)
    stroke(11, 16, 16, 21, '#ffc353', 2)
    poly(
      [
        [11, 12],
        [14, 6],
        [17, 4],
        [28, 15],
        [26, 18],
        [20, 21],
      ],
      '#4c5678',
      ink,
      1.5,
    )
    stroke(16, 5, 27, 16, '#90a4b7', 3)
    stroke(18, 4, 28, 14, '#fbb73d', 3)
    line(20, 4, 28, 12, '#fffbd6', 2)
    line(13, 12, 15, 8, '#d9ecff', 1.3)
    line(23, 4, 25, 2, cream, 1.6)
    line(28, 8, 31, 6, cream, 1.3)
  },
  [ITEM.cafe](box, orb, stroke) {
    for (const x of [9, 14, 19]) {
      line(x, 7, x - 1, 5, '#ffe5cc', 1.6)
      line(x - 1, 5, x, 2, '#fff7e1', 1.3)
    }
    orb(24, 17, 6, '#ed5942')
    dot(24, 17, 3, ink)
    box(3, 26, 24, 4, '#a7b7ce')
    box(4, 11, 19, 16, '#ed443d')
    rect(6, 15, 2, 9, '#ff9b6a')
    g.save()
    g.translate(13.5, 11)
    g.scale(1, 0.32)
    dot(0, 0, 11, ink)
    dot(0, 0, 10, cream)
    dot(0, 1, 8.5, '#7d3f2b')
    g.restore()
    poly(
      [
        [15, 15],
        [11, 21],
        [14, 21],
        [13, 25],
        [18, 19],
        [15, 19],
      ],
      gold,
    )
  },
  [ITEM.gotita](box, orb, stroke) {
    box(8, 13, 14, 17, '#1e76ca')
    box(11, 9, 8, 5, '#fd4e45')
    poly(
      [
        [12, 10],
        [14, 2],
        [16, 2],
        [18, 10],
      ],
      '#fff3db',
      ink,
      1.5,
    )
    line(15, 3, 15, 8, '#b5d4ed', 1)
    rect(9, 17, 12, 9, cream)
    rect(9, 17, 12, 2, '#f43947')
    poly(
      [
        [15, 19],
        [18, 23],
        [17, 25],
        [13, 25],
        [12, 23],
      ],
      '#168cdf',
    )
    stroke(24, 14, 24, 14, '#bbf5ff', 4)
    poly(
      [
        [24, 8],
        [27, 13],
        [25, 14],
        [22, 13],
      ],
      '#8ae4fb',
    )
    dot(23.5, 13, 1, white)
  },
  [ITEM.partner]() {
    poly(
      [
        [2, 7],
        [6, 2],
        [30, 2],
        [30, 20],
        [23, 26],
        [16, 26],
        [10, 31],
        [7, 31],
        [7, 26],
        [2, 26],
      ],
      '#8645df',
      ink,
      1.6,
    )
    poly(
      [
        [7, 5],
        [27, 5],
        [27, 18],
        [22, 23],
        [15, 23],
        [11, 26],
        [11, 23],
        [7, 23],
      ],
      '#faf1ff',
    )
    poly(
      [
        [9, 7],
        [25, 7],
        [25, 17],
        [21, 21],
        [9, 21],
      ],
      '#763bbe',
    )
    rect(13, 10, 3, 7, white)
    rect(19, 10, 3, 7, white)
    dot(24, 24, 7, ink)
    dot(24, 24, 6, '#ffb92f')
    line(21, 24, 23, 26, '#462070', 2)
    line(23, 26, 27, 22, '#462070', 2)
  },
  [ITEM.herramienta](box, orb, stroke) {
    const mode = p?.bag?.[ITEM.herramienta] ? p.tool : 0
    const steel = '#a7bfd3'
    for (const side of [-1, 1]) {
      g.save()
      g.translate(16, 0)
      g.scale(side, 1)
      stroke(2, 15, 7, 28, steel, 5)
      line(3, 16, 7, 27, '#314263', 2.5)
      line(4, 15, 9, 27, white, 1)
      for (let i = 0; i < 3; i++) dot(4 + i, 20 + i * 2, 0.7, '#8ea5be')
      orb(7, 28, 1.6, steel)
      if (mode === 0) {
        poly(
          [
            [3, 16],
            [-8, 5],
            [-10, 1],
            [-6, 2],
            [5, 13],
          ],
          steel,
          ink,
          1.3,
        )
        line(-7, 4, 2, 13, white, 1)
      } else if (mode === 2) {
        poly(
          [
            [5, 16],
            [8, 11],
            [5, 5],
            [2, 1],
            [1, 5],
            [3, 9],
            [0, 12],
          ],
          steel,
          ink,
          1.4,
        )
        line(5, 13, 6, 11, white, 1)
        line(5, 10, 3, 5, '#536582', 1.4)
      }
      g.restore()
    }
    if (mode === 1) {
      box(13, 8, 6, 8, '#eb9129')
      stroke(16, 4, 16, 10, steel, 2.7)
      poly(
        [
          [13, 5],
          [14, 1],
          [18, 1],
          [19, 5],
        ],
        steel,
        ink,
        1,
      )
      rect(15, 2, 2, 3, white)
    }
    orb(16, 14, 3.6, steel)
    dot(16, 14, 2, ink)
    dot(16, 14, 1.2, gold)
  },
}
function gearIcon(id, x, y, s) {
  miniature(x, y, s, 1, gearArt[id])
}
