// Las manos de Hodor: el dedo que dispara y el Six seven.
// Mangas del buzo. Hombro y codo acompañan la mano, sin separar el torso del paso.
function hoodieArm(sx, sy, ex, ey, hx, hy) {
  g.save()
  g.lineCap = 'round'
  for (const [w, c, shift] of [
    [4.9, '#120f1c', 0],
    [4.1, '#26233a', 0],
    [3.3, '#32314b', -0.24],
    [1.8, '#41425e', -0.65],
  ]) {
    line(sx, sy + shift, ex, ey + shift, c, w)
    line(ex, ey + shift, hx, hy + shift, c, w)
  }
  line(sx, sy - 1.3, ex, ey - 1.5, '#686880', 0.4)
  line(ex, ey - 1.5, hx, hy - 1.5, '#626782', 0.45)
  const a = Math.atan2(hy - ey, hx - ex)
  g.translate(hx, hy)
  g.rotate(a)
  for (let j = 0; j < 3; j++)
    line(-j * 0.54, -1.7, 0.54 - j * 0.54, 1.7, j === 1 ? '#494767' : '#1a182a', 0.64)
  g.restore()
}

// Las manos usan la misma paleta y escala de píxel que la cara del sprite.
const fingerPixels = [
  '  ##           ',
  ' #aa#          ',
  ' #ba#          ',
  ' #ba########## ',
  ' #cbaaaaaaaaab#',
  ' #bbbbbccccccc#',
  ' #babc######## ',
  ' #cbbcb#       ',
  ' #ccacc#       ',
  '  #cbc#        ',
  '   ###         ',
]
const palmPixels = [
  '    ##     ## ',
  '   #ab#  ##ab#',
  '   #bab##abbc#',
  '  ##baaaaacc# ',
  ' #bbbabbccc#  ',
  ' #cbbbbcc##   ',
  '  #cbcc##     ',
  '   ####       ',
]
function handPixels(pixels) {
  const palette = { '#': '#231320', a: '#ffd29c', b: '#e59a6a', c: '#9a4d3d' }
  g.scale(0.44, 0.44)
  for (let y = 0; y < pixels.length; y++)
    for (let x = 0; x < pixels[y].length; x++) {
      const c = palette[pixels[y][x]]
      if (c) rect(x - 3, y - 5, 1.08, 1.08, c)
    }
}

function maskPocket(x, y) {
  dot(x, y, 1.94, '#29283e')
  line(x - 0.9, y + 1.65, x + 0.88, y - 1.5, '#161629', 0.65)
}

function drawSixSeven(foot, h) {
  const age = 1 - p.cast,
    beat = Math.sin(age * T * 2),
    lift = easePose(age / 0.12) * easePose(p.cast / 0.13)
  g.save()
  g.translate(p.x, foot)
  g.scale(h / 43, h / 43)
  for (const side of [-1, 1]) {
    maskPocket(4.35 * side, -24)
    const x = side * (5 + 7 * lift),
      y = -24 - lift * (7 + side * beat * 5)
    hoodieArm(side * 4.5, -30, side * (6.4 + 1.8 * lift), -23 - lift * side * beat * 2, x, y)
    g.save()
    g.translate(x, y)
    g.scale(side, 1)
    handPixels(palmPixels)
    g.restore()
    head(side === -1 ? '6' : '7', x, y - 9, 10, side * beat > 0 ? gold : cream, 'center')
  }
  g.restore()
  stat(p.x - 18, foot + 4, 36, age, gold)
}

function drawFinger(foot, h, hand) {
  const { a, side, life } = hand,
    dx = Math.cos(a),
    dy = Math.sin(a),
    extension = easePose(life / 0.09),
    recoil = Math.sin(pi * clamp((0.19 - life) / 0.105, 0, 1)),
    scale = h / 43,
    shoulder = Math.abs(dx) > 0.5 ? (side * dx > 0 ? -3 : 4) : -side * Math.sign(dy) * 5,
    x = (hand.x / scale - dx * (6 + 2 * recoil)) * extension + shoulder * (1 - extension),
    y = ((hand.y - 14) / scale - dy * 6 - recoil) * extension - 23 * (1 - extension)
  g.save()
  g.translate(p.x, foot)
  g.scale(scale, scale)
  if (dy > 0.7) maskPocket(Math.sign(shoulder) * 4.35, -24)
  if (Math.abs(dx) > 0.7) maskPocket(dx * 1.2, -24)
  hoodieArm(shoulder, -30, shoulder * 0.68 + x * 0.36, y * 0.45 - 12.5, x, y)
  g.translate(x, y)
  g.rotate(a - recoil * Math.sign(dx) * 0.18)
  if (dx < 0) g.scale(1, -1)
  handPixels(fingerPixels)
  g.restore()
  if (life > 0.12) muzzle(a, (life - 0.12) / 0.07, p.x + hand.x, p.y + hand.y)
}
