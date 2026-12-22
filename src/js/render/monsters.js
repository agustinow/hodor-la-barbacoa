function creature(boss, k, x, y, h, face = 1, pose = 0) {
  if (boss) return drawBoss(k, x, y, h, face, pose)
  if (k >= 6) return extraMonster(k, x, y, h, face)
  drawFit(fiends, (k % 3) * 512, k >= 3 ? 512 : 0, 512, 512, x, y, h, face)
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

function extraMonster(k, x, y, s, f) {
  miniature(x, y, s, f, (B, O, L) => {
    const fire = '#f54829',
      metal = '#7f86c3',
      plum = '#962fa6',
      sea = '#20bbc7'
    const eyes = (y, c = gold) => {
      for (let d of [-1, 1]) {
        poly(
          [
            [16 + 9 * d, y - 3],
            [16 + d, y],
            [16 + 3 * d, y + 3],
            [16 + 7 * d, y + 2],
          ],
          c,
          ink,
          1,
        )
        dot(16 + d * 5, y, 1, white)
      }
    }
    const sides = fn => {
      for (let d of [-1, 1]) fn(d)
    }
    switch (k) {
      case 7:
        sides(d => O(16 + 10 * d, 10, 5, teal))
        poly(
          [
            [10, 16],
            [22, 16],
            [16, 31],
          ],
          sun,
          ink,
        )
        O(16, 15, 9, sun)
        break
      case 8:
        for (let i of [7, 25]) O(i, 20, 6, metal)
        B(5, 6, 22, 14, plum)
        break
      case 9:
        sides(d => L(16 + 7 * d, 17, 16 + 13 * d, 4, gold, 5))
        O(16, 17, 11, fire)
        B(9, 20, 14, 6, metal)
        break
      case 10:
        L(16, 2, 16, 27, gold, 4)
        O(16, 18, 10, sea)
        break
      case 11:
        poly(
          [
            [1, 25],
            [16, 2],
            [31, 25],
          ],
          plum,
          ink,
        )
        O(16, 15, 8, red)
        O(16, 15, 4, gold)
        dot(16, 15, 2, ink)
        return
      case 12:
        for (let j = 0; j < 6; j++)
          L(16, 16, 16 + 13 * Math.cos((j * pi) / 3 + t), 16 + 13 * Math.sin((j * pi) / 3 + t), metal, 4)
        O(16, 16, 9, plum)
        break
    }
    eyes(15)
  })
}
