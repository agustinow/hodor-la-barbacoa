function creature(boss, k, x, y, h, face = 1, pose = 0) {
  if (boss) return drawBoss(k, x, y, h, face, pose)
  // Seis por hoja. El 6 es el jefe, que tiene las suyas.
  const n = k > FOE.jefe ? k - 7 : k
  drawFit(k > FOE.jefe ? fiends2 : fiends, (n % 3) * 512, n >= 3 ? 512 : 0, 512, 512, x, y, h, face)
}

function drawBoss(k, x, y, h, face, pose) {
  const { size, poses } = bossFrames[k],
    [u, v, w, l, ax, ay] = poses[pose] ?? poses[0],
    m = h / size
  g.save()
  g.translate(x, y)
  g.scale(face, 1)
  drawPart(chiefs[k], u, v, w, l, -ax * m, -ay * m, w * m, l * m)
  g.restore()
}
