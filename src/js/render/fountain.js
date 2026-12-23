// Las Caras. La piedra es estática, el reflejo y los chorros se dibujan en cada cuadro.
let stoneFloor
function courtyard() {
  if (!stoneFloor) {
    stoneFloor = document.createElement('canvas')
    stoneFloor.width = 640
    stoneFloor.height = 360
    const c = stoneFloor.getContext('2d')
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
        for (let i = 0; i < 55; i++)
          block(
            x + Math.floor(noise() * 38),
            y + Math.floor(noise() * 22),
            1 + Math.floor(noise() * 3),
            1,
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
  }
  g.drawImage(stoneFloor, 0, 0)
  glow(320, 185, 128 + 7 * Math.sin(t * 2), '#42d5ff2d')
}
function drawFountain() {
  // Pequeños tramos horizontales conservan el borde escalonado al ampliar.
  function oval(y, r, h, c) {
    for (let j = -h; j <= h; j++) {
      const w = Math.round(r * Math.sqrt(1 - (j / (h + 0.5)) ** 2))
      rect(-w, y + j, 2 * w, 1, c)
    }
  }
  function bowl(y, r, h) {
    oval(y + 7, r + 1, h + 1, ink)
    for (let j = 6; j >= 0; j--)
      oval(y + j, r, h, ['#c8d5de', '#8795bb', '#373c64', '#505779', '#515777', '#545d81', '#283050'][j])
    oval(y, r - 3, h - 2, '#2b3058')
    oval(y + 1, r - 4, h - 3, '#136996')
    oval(y + 2, r - 6, h - 4, '#29c2d8')
    for (let j = 0; j < 13; j++) {
      const x = Math.floor(Math.sin(j * 3.6) * (r - 9))
      rect(x, y + Math.round(Math.sin(t * 3 + j * 4) * (h - 5)), 2 + (j % 4), 1, '#9efbffb0')
    }
    for (let i = -2; i <= 2; i++)
      rect(i * Math.floor(r / 3), y + Math.round(h * Math.sqrt(1 - (i * i) / 9)) + 1, 1, 5, '#262d58')
  }
  function column(y, w, h) {
    rect(-w, y, w * 2, h, '#2b325a')
    rect(1 - w, y, w, h, '#92aac7')
    rect(2 - w, y, 2, h, '#e7e1cd')
    oval(y + h, w + 3, 2, '#687397')
    oval(y + h - 1, w + 3, 1, '#eee2be')
  }
  g.save()
  g.translate(320, 0)
  oval(202, 41, 17, '#05061c99')
  glow(0, 169, 61, '#49e7ff73')
  bowl(191, 35, 15)
  column(157, 6, 33)
  bowl(156, 17, 8)
  column(141, 4, 15)
  oval(140, 6, 3, '#d5ac66')
  oval(139, 4, 2, '#56eafb')
  for (const side of [-1, 1]) {
    // Velocidad horizontal constante y caída parabólica.
    for (const [ox, oy, vx, vy, fall] of [
      [1, 138, 10, -44, 63],
      [2, 138, 5, -62, 79],
      [12, 158, 13, 4, 31],
      [7, 161, 7, 7, 33],
    ]) {
      for (let j = 0; j < 24; j++) {
        const u = (t * 1.43 + j / 24) % 1
        rect(
          side * Math.round(ox + vx * u),
          Math.round(oy + vy * u + fall * u * u),
          2,
          2,
          j % 4 === 0 ? '#dbffff' : '#65e6ffbb',
        )
      }
      const splash = (t * 3 + vx * 0.2) % 1
      rect(side * (ox + vx) - 3, oy + vy + fall, 6, 1, white)
      rect(
        side * (ox + vx + Math.round(5 * splash)),
        oy + vy + fall - Math.round(splash * (1 - splash) * 16),
        1,
        2,
        ice,
      )
    }
  }
  g.restore()
}
