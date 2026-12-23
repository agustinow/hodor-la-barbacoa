function nocturna() {
  if (!salon.naturalWidth) return false
  g.drawImage(salon, 0, 0, 640, 360)
  g.save()
  g.globalCompositeOperation = 'lighter'
  glow(74, 115, 63, 'rgba(255,87,10,' + (0.11 + 0.055 * Math.sin(t * 9) + 0.023 * Math.sin(23 * t)) + ')')
  glow(488, 103, 65, 'rgba(27,130,241,' + (0.09 + 0.035 * Math.sin(t * 3)) + ')')
  for (let i = 0; i < 16; i++) {
    let b = (t * 0.41 + i * 0.39) % 1
    rect(
      52 + ((i * 13) % 43) + 3 * Math.sin(b * 7 + i),
      119 - b * 45,
      1,
      1.3,
      'rgba(255,168,46,' + (1 - b) + ')',
    )
  }
  g.restore()
  return true
}

function field(z) {
  if (r.kind === 'faces') return courtyard()
  if (run.variant && variantArt.naturalWidth) {
    // El borde de la pared queda por encima del primer punto transitable.
    const x = z % 2 ? 838 : 1,
      y = z < 2 ? 1 : 472,
      wall = z < 2 ? 154 : 112
    g.drawImage(variantArt, x, y, 833, wall, 0, 0, 640, 78)
    g.drawImage(variantArt, x, y + wall, 833, 468 - wall, 0, 78, 640, 282)
  } else if (floorArt[z].naturalWidth) g.drawImage(floorArt[z], 0, 0, 640, 360)
  else rect(0, 0, 640, 360, night)
  if (z === 0 && !run.variant) glow(320, 70, 110, '#ff8e2630')
  if (run.variant) {
    if (z === 3) {
      for (const x of [84, 190, 450, 556]) glow(x, 48, 44 + Math.sin(3 * t + x) * 8, '#4afaff35')
    } else motes(['#e8ffa5', '#ffdd88', '#ffd8a8'][z])
  } else if (z === 1) {
    g.save()
    g.globalAlpha = 0.16
    for (let i = 0; i < 80; i++) {
      let x = 680 - ((t * 61 + i * 107) % 680),
        y = (t * 222 + i * 53) % 360
      line(x, y, x - 3, y + 9, '#bceaff', 0.65)
    }
    g.restore()
  } else if (z === 3) {
    for (let j = 0; j < 22; j++) rect(225 + j * 9, 43, 4, -(4 + Math.sin(t * 8 + j) * 4), j % 2 ? teal : gold)
  } else motes(z === 2 ? '#c18dff' : '#ffc14e')
  gradient(0, 0, 640, 76, '#0a0617cf', '#0a061700', true)
  gradient(0, 285, 640, 75, '#0a061700', '#090519ba', true)
}

function motes(c = sun) {
  g.save()
  for (let i = 0; i < 44; i++) {
    let x = (i * 183 + t * 11) % 640,
      y = 360 - ((i * 67 + t * (8 + (i % 12))) % 360)
    g.globalAlpha = 0.26 + 0.22 * Math.sin(t * 2 + i)
    line(x, y, x + 1, y - 1 - (i % 3), c, 0.55 + (i % 2) * 0.5)
  }
  g.restore()
}

function coverScene(dark = true) {
  g.drawImage(cover, 0, 0, 640, 360)
  gradient(0, 0, 410, 360, '#0c021bbf', '#0c021b00')
  if (dark) rect(0, 0, 640, 360, '#0b0719df')
  motes()
}

// Las paredes frenan el centro del cuerpo, y los pies se dibujan 14 más abajo. El bloque se
// dibuja donde esos pies se detienen: apoyan contra el frente y por detrás quedan tapados.
function wallBox({ x, y, w, h }) {
  const top = y - 2,
    foot = y + h + 18
  return { x, w, top, foot, bottom: Math.min(foot, 334) }
}

function drawWall(wall) {
  const c = [sun, '#79cee7', '#d592fb', teal, '#ff785e'][run.z]
  const { x, w, top, bottom } = wallBox(wall),
    y = top + 4,
    h = bottom - y
  plate(x - 3, y + 4, w + 6, h + 3, '#090615ab', '#09061555')
  plate(x, y, w, h, '#100e1c', '#080716', 4)
  for (let j = 8; j < w - 5; j += 7) line(x + j, y + h - 10, x + j - 2, y + h - 3, c + '42', 2)
  plate(x, y - 4, w, h - 6, '#282337', c + '99', 4)
  gradient(x + 2, y - 3, w - 4, h - 9, c + '36', '#0e0b20a0', true)
  for (let k = 1; k < Math.ceil(w / 59); k++) {
    let u = x + Math.round((w * k) / Math.ceil(w / 59))
    line(u, y - 3, u, y + h - 11, '#110e20', 2)
    line(u + 2, y - 3, u + 2, y + h - 11, c + '40')
  }
  for (const a of [x + 6, x + w - 6])
    for (const b of [y + 2, y + h - 16]) {
      dot(a, b, 2, '#100c1e')
      dot(a, b - 0.6, 1, c + '99')
    }
  for (let j = 0; j < 3; j++)
    line(x + w / 2 - 9 + j * 7, y + h / 2 - 3, x + w / 2 - 5 + j * 7, y + h / 2 - 11, c + '95', 3)
  rect(x + 6, y + h - 10, w - 12, 1, c)
  glow(x + w / 2, y + h - 9, 17, c + '36')
}
