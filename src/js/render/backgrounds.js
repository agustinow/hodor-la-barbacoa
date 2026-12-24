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
  const art = run.variant && variantArt[z].naturalWidth ? variantArt[z] : floorArt[z]
  if (art.naturalWidth) g.drawImage(art, 0, 0, 640, 360)
  else rect(0, 0, 640, 360, night)
  if (z === 0 && !run.variant) glow(136, 66, 80, '#ff8e2630')
  if (run.variant) {
    if (z === 3) {
      for (const x of [96, 163, 486, 544]) glow(x, 48, 44 + Math.sin(3 * t + x) * 8, '#4afaff35')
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
    for (let j = 0; j < 22; j++) rect(160 + j * 4, 57, 2, -(3 + Math.sin(t * 8 + j) * 3), j % 2 ? teal : gold)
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

// Cada bloque es uno de los dos objetos del ambiente, en su versión angosta o ancha. Se ajusta al
// lugar que ocupa sin deformarse más de lo justo.
function blockShape({ w, h, prop = 0 }) {
  const frame = blockFrames[doorIndex()][prop * 2 + (w > 45)],
    [, , sw, sh] = frame,
    k = Math.min((w + 6) / sw, Math.min(62, h + 32) / sh)
  const tall = clamp(h + 14, sh * k, sh * k * 1.25)
  // Si ni así llega al fondo del bloque, asoma otra fila por detrás.
  return { frame, wide: Math.max(w - 2, sw * k), tall, behind: Math.max(0, h + 14 - tall) }
}

function drawWall(wall) {
  const { bottom } = wallBox(wall),
    { frame, wide, tall, behind } = blockShape(wall),
    [u, v, sw, sh] = frame,
    middle = wall.x + wall.w / 2
  g.fillStyle = '#05030cb8'
  g.beginPath()
  g.ellipse(middle, bottom - 3, wide * 0.56, 7, 0, 0, T)
  g.fill()
  g.save()
  g.translate(middle, bottom)
  if (wall.flip) g.scale(-1, 1)
  if (behind) drawPart(blockArt, u, v, sw, sh, -wide / 2, -tall - behind, wide, tall)
  drawPart(blockArt, u, v, sw, sh, -wide / 2, -tall, wide, tall)
  g.restore()
}
