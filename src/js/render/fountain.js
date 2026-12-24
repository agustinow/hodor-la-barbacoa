// Las Caras. La piedra es estática, el reflejo y los chorros se dibujan en cada cuadro.
let stoneFloor
function courtyard() {
  if (!stoneFloor) {
    stoneFloor = document.createElement('canvas')
    stoneFloor.width = 3840
    stoneFloor.height = 2160
    const c = stoneFloor.getContext('2d')
    c.scale(6, 6)
    let seed = 428
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    function block(x, y, w, h, color) {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    block(0, 0, 640, 360, '#111028')
    for (let row = 0; row < 16; row++) {
      for (let x = (row % 2) * 20 - 40; x < 640; x += 40) {
        const y = row * 24
        block(x + 1, y + 1, 39, 23, ['#1b1937', '#1b1a39', '#171a35', '#1a1936'][Math.floor(noise() * 4)])
        block(x + 1, y + 1, 39, 1, '#323557')
        block(x + 1, y + 2, 1, 21, '#282443')
        for (let i = 0; i < 150; i++)
          block(
            x + 1 + Math.floor(noise() * 74) / 2,
            y + 1 + Math.floor(noise() * 42) / 2,
            0.5 + Math.floor(noise() * 5) / 2,
            0.5,
            noise() < 0.68 ? '#7270cf12' : '#07082133',
          )
      }
    }
    c.translate(320, 193)
    c.scale(1, 0.65)
    for (const [radius, w, color] of [
      [135, 16, '#0e1228'],
      [143, 1, '#527281'],
      [139, 2, '#327384'],
      [127, 2, '#43728a'],
      [121, 1, '#314864'],
      [65, 3, '#283b52'],
    ]) {
      c.strokeStyle = color
      c.lineWidth = w
      c.beginPath()
      c.arc(0, 0, radius, 0, T)
      c.stroke()
    }
    for (let i = 0; i < 72; i++) {
      c.rotate(T / 72)
      block(-2, 131, 4, 5, i % 3 === 0 ? '#6fa3ac' : '#2e415b')
    }
    const dark = c.createRadialGradient(0, 0, 18, 0, 0, 328)
    dark.addColorStop(0, '#027b8b44')
    dark.addColorStop(0.42, '#0f1b3522')
    dark.addColorStop(1, '#06061ae6')
    block(-320, -300, 640, 580, dark)
    c.setTransform(6, 0, 0, 6, 0, 0)
    courtyardWalls(c, block, noise)
  }
  g.drawImage(stoneFloor, 0, 0, 640, 360)
  glow(320, 185, 128 + 7 * Math.sin(t * 2), '#42d5ff2d')
}
// Muro del fondo y laterales del mismo ancho que en los demás mapas.
function courtyardWalls(c, block, noise) {
  const stones = ['#2b2f55', '#272a4e', '#303560', '#292d52']
  function stone(x, y, w, h) {
    block(x, y, w, h, '#0d0e24')
    block(x + 0.5, y + 0.5, w - 1, h - 1, stones[Math.floor(noise() * 4)])
    block(x + 0.5, y + 0.5, w - 1, 0.75, '#4a5583')
    block(x + 0.5, y + h - 1.5, w - 1, 1, '#1b1d3d')
    for (let i = 0; i < (w * h) / 8; i++)
      block(
        x + 1 + noise() * (w - 3),
        y + 1 + noise() * (h - 3),
        1,
        0.5,
        noise() < 0.5 ? '#8d9ccf18' : '#07082140',
      )
  }
  for (let row = 0; row < 4; row++)
    for (let x = (row % 2) * -16; x < 640; x += 32) stone(x, 6 + row * 13, 32, 13)
  block(0, 58, 640, 3, '#5f7599')
  block(0, 61, 640, 1, '#0d0e24')
  for (const side of [0, 1]) {
    c.save()
    if (side) c.transform(-1, 0, 0, 1, 640, 0)
    for (let y = 0; y < 360; y += 20) {
      const cut = (y / 20) % 2 ? 11 : 19
      stone(0, y, cut, 20)
      stone(cut, y, 30 - cut, 20)
    }
    block(30, 58, 3, 302, '#5f7599')
    block(33, 58, 1, 302, '#0d0e24')
    const shade = c.createLinearGradient(34, 0, 58, 0)
    shade.addColorStop(0, '#04051ab0')
    shade.addColorStop(1, '#04051a00')
    block(34, 61, 24, 299, shade)
    const depth = c.createLinearGradient(0, 0, 30, 0)
    depth.addColorStop(0, '#04051ac0')
    depth.addColorStop(1, '#04051a20')
    block(0, 0, 30, 360, depth)
    c.restore()
  }
  const shade = c.createLinearGradient(0, 62, 0, 82)
  shade.addColorStop(0, '#04051ab0')
  shade.addColorStop(1, '#04051a00')
  block(34, 62, 572, 20, shade)
}
// Media unidad por píxel, como los personajes. Las medidas están en esa escala.
function drawFountain() {
  // Pequeños tramos horizontales conservan el borde escalonado al ampliar.
  function oval(y, r, h, c) {
    for (let j = -h; j <= h; j++) {
      const w = Math.round(r * Math.sqrt(1 - (j / (h + 0.5)) ** 2))
      rect(-w, y + j, 2 * w, 1, c)
    }
  }
  const stone = [
    '#dbe4e8',
    '#c8d5de',
    '#8795bb',
    '#5b6488',
    '#373c64',
    '#474d72',
    '#505779',
    '#515777',
    '#545d81',
    '#4b5377',
    '#3c4468',
    '#323a5c',
    '#283050',
  ]
  function bowl(y, r, h) {
    oval(y + 15, r + 2, h + 2, ink)
    for (let j = 12; j >= 0; j--) oval(y + j, r, h, stone[j])
    oval(y, r - 5, h - 3, '#2b3058')
    oval(y + 2, r - 7, h - 5, '#136996')
    oval(y + 3, r - 10, h - 7, '#1f9dbd')
    oval(y + 4, r - 13, h - 9, '#29c2d8')
    for (let j = 0; j < 26; j++) {
      const x = Math.floor(Math.sin(j * 3.6) * (r - 18))
      rect(x, y + 2 + Math.round(Math.sin(t * 3 + j * 4) * (h - 11)), 3 + (j % 5), 1, '#9efbffb0')
    }
    for (let i = -4; i <= 4; i++)
      rect(i * Math.floor(r / 5), y + Math.round(h * Math.sqrt(1 - (i * i) / 25)) + 3, 1, 9, '#262d58')
  }
  function column(y, w, h) {
    rect(-w, y, w * 2, h, '#2b325a')
    rect(1 - w, y, w * 2 - 5, h, '#5f7599')
    rect(1 - w, y, w, h, '#92aac7')
    rect(3 - w, y, 3, h, '#e7e1cd')
    oval(y + h, w + 6, 4, '#687397')
    oval(y + h - 2, w + 6, 3, '#eee2be')
    oval(y + h - 3, w + 3, 2, '#c9bfa4')
  }
  g.save()
  g.translate(320, 0)
  g.scale(0.5, 0.5)
  oval(404, 82, 34, '#05061c99')
  glow(0, 338, 122, '#49e7ff73')
  bowl(382, 70, 30)
  column(314, 12, 66)
  bowl(312, 34, 16)
  column(282, 8, 30)
  oval(280, 12, 6, '#a8803f')
  oval(279, 12, 5, '#d5ac66')
  oval(278, 8, 4, '#56eafb')
  for (const side of [-1, 1]) {
    // Velocidad horizontal constante y caída parabólica.
    for (const [ox, oy, vx, vy, fall] of [
      [2, 276, 20, -88, 126],
      [4, 276, 10, -124, 158],
      [24, 316, 26, 8, 62],
      [14, 322, 14, 14, 66],
    ]) {
      for (let j = 0; j < 40; j++) {
        const u = (t * 1.43 + j / 40) % 1
        rect(
          side * Math.round(ox + vx * u),
          Math.round(oy + vy * u + fall * u * u),
          2,
          3,
          j % 4 === 0 ? '#dbffff' : '#65e6ffbb',
        )
      }
      const splash = (t * 3 + vx * 0.1) % 1
      rect(side * (ox + vx) - 5, oy + vy + fall, 10, 1, white)
      for (const reach of [6, 11])
        rect(
          side * (ox + vx + Math.round(reach * splash)),
          oy + vy + fall - Math.round(splash * (1 - splash) * 32),
          2,
          3,
          ice,
        )
    }
  }
  g.restore()
}
