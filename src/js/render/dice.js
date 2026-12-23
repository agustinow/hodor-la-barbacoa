// Dados de Colo, en 3D. El común es un D6 que rueda. El cuarto es un D20 con el número que salió.
const pipSpots = [
  [],
  [[0, 0]],
  [
    [-1, -1],
    [1, 1],
  ],
  [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [0, 0],
    [-1, 1],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ],
]
// Normal, los dos ejes de cada cara y su valor. Las opuestas suman siete.
const cubeFaces = [
  [[0, 0, 1], [1, 0, 0], [0, 1, 0], 1],
  [[0, 0, -1], [1, 0, 0], [0, 1, 0], 6],
  [[1, 0, 0], [0, 1, 0], [0, 0, 1], 2],
  [[-1, 0, 0], [0, 1, 0], [0, 0, 1], 5],
  [[0, 1, 0], [1, 0, 0], [0, 0, 1], 3],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1], 4],
]
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// Giro de `v` alrededor del eje unitario `k`.
function spin3(v, k, angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    side = cross3(k, v),
    along = dot3(k, v) * (1 - c)
  return v.map((x, i) => x * c + side[i] * s + k[i] * along)
}

// Veinte triángulos, girados para que el primero quede de frente.
const icosahedron = (() => {
  const f = (1 + Math.sqrt(5)) / 2,
    points = []
  for (const a of [-1, 1]) for (const b of [-f, f]) points.push([0, a, b], [a, b, 0], [b, 0, a])
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.01,
    faces = []
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        const [a, b, c] = [points[i], points[j], points[k]]
        if (near(a, b) && near(b, c) && near(a, c)) faces.push([a, b, c])
      }
  const size = Math.hypot(1, f),
    middle = q => [0, 1, 2].map(i => (q[0][i] + q[1][i] + q[2][i]) / 3),
    unit = v => v.map(x => x / Math.hypot(...v)),
    normal = unit(middle(faces[0])),
    axis = unit(cross3(normal, [0, 0, 1])),
    tilt = Math.acos(clamp(normal[2], -1, 1)),
    turned = faces.map(q => q.map(v => spin3(v, axis, tilt).map(x => x / size))),
    [x, y] = turned[0][0],
    upright = -pi / 2 - Math.atan2(y, x)
  return turned.map(q => q.map(v => spin3(v, [0, 0, 1], upright)))
})()

function shade(color, light) {
  return (
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(clamp(parseInt(color.slice(i, i + 2), 16) * light, 0, 255))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
const dieLight = [-0.35, -0.62, 0.7]

function drawD6(b, a) {
  const axis = [-Math.sin(a), Math.cos(a), 0],
    turn = b.age * 11,
    half = 4.5
  b.tumble ??= p.shots * 1.7
  const place = v => spin3(spin3(spin3(v, [0, 1, 0], b.tumble), [1, 0, 0], 0.6 + b.tumble), axis, turn)
  for (const [normal, across, down, value] of cubeFaces) {
    const n = place(normal)
    if (n[2] <= 0.02) continue
    const u = place(across),
      v = place(down),
      at = (x, y) => [half * (n[0] + x * u[0] + y * v[0]), half * (n[1] + x * u[1] + y * v[1])]
    poly(
      [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)],
      shade('#fff4dc', 0.62 + 0.4 * Math.max(0, dot3(n, dieLight))),
      ink,
      0.9,
    )
    // Los puntos se achatan con la cara.
    for (const [x, y] of pipSpots[value]) {
      const size = value === 1 ? 0.36 : 0.23,
        ring = []
      for (let i = 0; i < 8; i++)
        ring.push(at(x * 0.52 + size * Math.cos((i * T) / 8), y * 0.52 + size * Math.sin((i * T) / 8)))
      poly(ring, value === 1 ? '#d8324a' : ink)
    }
  }
}

// Un aspecto por resultado, en el orden de `dieTier`.
const dieLooks = [
  { color: '#2fcdbb', size: 7.6, blast: 18 },
  { color: '#9a6bff', size: 7.6, blast: 18 },
  { color: '#ff9330', size: 8.4, blast: 24 },
  { color: '#ff5fa6', size: 9, blast: 30 },
  { color: '#ffc53d', size: 10.4, blast: 54 },
]
const dieColor = roll => dieLooks[dieTier(roll)].color

function drawD20(b, a) {
  const tier = dieTier(b.roll),
    { color, size } = dieLooks[tier],
    axis = [-Math.sin(a), Math.cos(a), 0],
    // Sale rodando y se acomoda con el número de frente.
    turn = 9 * (1 - outCubic(b.age / 0.2)),
    sway = 0.12 * Math.sin(b.age * 14)
  g.save()
  g.rotate(a)
  dieTrail(tier, color, size, b.age)
  g.restore()
  for (const face of icosahedron) {
    const q = face.map(v => spin3(spin3(v, [0, 0, 1], sway), axis, turn)),
      n = cross3(
        q[1].map((x, i) => x - q[0][i]),
        q[2].map((x, i) => x - q[0][i]),
      ),
      out = dot3(n, q[0]) < 0 ? n.map(x => -x) : n,
      length = Math.hypot(...n)
    if (out[2] / length <= 0.02) continue
    const light = 0.42 + 0.62 * Math.max(0, dot3(out, dieLight) / length)
    poly(
      q.map(([x, y]) => [x * size, y * size]),
      shade(color, light),
      shade(color, 0.28),
      0.7,
    )
  }
  const font = size * (b.roll > 9 ? 0.82 : 0.95)
  for (const [x, y] of [
    [-0.7, 0],
    [0.7, 0],
    [0, -0.7],
    [0, 0.7],
  ])
    head(String(b.roll), x, y + 0.4, font, ink, 'center', 20)
  head(String(b.roll), 0, 0.4, font, white, 'center', 20)
}

// La estela cuenta qué hace: pica, atraviesa, quema, va doble o estalla.
function dieTrail(tier, color, size, age) {
  if (tier === 0) {
    for (let i = 1; i <= 7; i++) {
      const x = -size - i * 3.6
      dot(x, 3 - 8 * Math.abs(Math.sin(i * 0.75 - age * 9)), 1.7 - i * 0.18, color)
    }
  } else if (tier === 1) {
    const wake = g.createLinearGradient(-44, 0, 0, 0)
    wake.addColorStop(0, color + '00')
    wake.addColorStop(1, color + 'dd')
    poly(
      [
        [-44, 0],
        [0, -size * 0.6],
        [0, size * 0.6],
      ],
      wake,
    )
    poly(
      [
        [size + 8, 0],
        [size * 0.5, -size * 0.6],
        [size * 0.5, size * 0.6],
      ],
      white,
      color,
      1,
    )
  } else if (tier === 2) {
    for (let i = 0; i < 9; i++) {
      const u = (age * 4 + i / 9) % 1
      dot(
        -size * 0.4 - 22 * u,
        (i % 3) * 3 - 3 + 2 * Math.sin(age * 20 + i),
        3.4 * (1 - u),
        i % 2 ? '#ffd35c' : color,
      )
    }
  } else if (tier === 3) {
    for (const side of [-1, 1]) {
      const wake = g.createLinearGradient(-36, 0, 0, 0)
      wake.addColorStop(0, color + '00')
      wake.addColorStop(1, color)
      poly(
        [
          [-36, side * 5],
          [0, side * 5 - 3],
          [0, side * 5 + 3],
        ],
        wake,
      )
      line(-22, side * 5, 0, side * 5, white, 0.9)
    }
  } else {
    glow(0, 0, 26, color + 'cc')
    for (let i = 0; i < 10; i++) {
      const u = (i * T) / 10 + age * 5,
        far = size + (i % 2 ? 9 : 5)
      line(
        size * 0.8 * Math.cos(u),
        size * 0.8 * Math.sin(u),
        far * Math.cos(u),
        far * Math.sin(u),
        i % 2 ? color : white,
        1.5,
      )
    }
  }
}

function dieImpact(b, e) {
  const { color, blast } = dieLooks[dieTier(b.roll)]
  pop(e.x, e.y, blast, color, 0.32)
}
