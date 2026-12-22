// Dibuja el fondo de la casa y exporta sus obstáculos.
// Antes: npm install --no-save @napi-rs/canvas. Después: node tools/images.cjs casa.png
const fs = require('fs')
const { join } = require('path')
const root = join(__dirname, '..')
const c = require('@napi-rs/canvas').createCanvas(2400, 3360),
  g = c.getContext('2d')
g.scale(3, 3)
const blocks = []
let seed = 156
function rnd() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
function light(x, y, r, c) {
  let f = g.createRadialGradient(x, y, 0, x, y, r)
  f.addColorStop(0, c)
  f.addColorStop(1, c.slice(0, 7) + '00')
  rect(x - r, y - r, r * 2, r * 2, f)
}
function rug(x, y, w, h, c) {
  rect(x, y, w, h, c)
  for (let n of [3, 6, 13]) {
    g.strokeStyle = '#ecae7959'
    g.lineWidth = n === 6 ? 2 : 1
    g.strokeRect(x + n, y + n, w - 2 * n, h - 2 * n)
  }
  for (let a = x + 10; a < x + w - 6; a += 10)
    for (let b = y + 10; b < y + h - 5; b += 10)
      path([a - 3, b, a, b - 3, a + 3, b, a, b + 3], '#ebae7b26', 1, true)
}

const mint = '#62e9c4',
  gold = '#ffbe62',
  cream = '#fff2dc',
  gray = '#c6bdd9'
function rect(x, y, w, h, col) {
  g.fillStyle = col
  g.fillRect(x, y, w, h)
}
rect(0, 0, 800, 1120, '#130f21')
for (let i = 0; i < 800; i += 16) for (let j = 0; j < 1120; j += 16) rect(i, j, 1, 1, '#3d314f')

function path(p, col, w = 6, fill = false) {
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  if (fill) {
    g.fillStyle = col
    g.fill()
  } else {
    g.strokeStyle = col
    g.lineWidth = w
    g.stroke()
  }
}
const wall = p => {
    for (let [d, w, c] of [
      [8, 16, '#0f071659'],
      [3, 10, '#29172a'],
      [0, 8, '#603643'],
      [-3, 6, '#b2644e'],
      [-6, 2, '#f5b979'],
    ])
      path(
        p.map((v, i) => v + (i % 2 ? d : 0)),
        c,
        w,
      )
  },
  door = p => path(p, '#cd8f60', 3)
const bar = [70, 380, 70, 276, 148, 232, 400, 153, 520, 130, 603, 130, 603, 355, 515, 380, 70, 380]
path(bar, '#443043', 1, true)
rect(70, 380, 215, 353, '#193833')
rect(285, 380, 440, 353, '#302942')
path([515, 380, 603, 355, 725, 355, 725, 380], '#302942', 1, true)
rect(285, 733, 440, 303, '#352842')
g.save()
g.beginPath()
g.rect(285, 380, 440, 655)
g.clip()
for (let y = 380; y < 1040; y += 12)
  for (let x = 285 - rnd() * 84; x < 730; x += 84) {
    rect(x, y, 83.5, 11.5, ['#76454a', '#76454a', '#844c4d', '#6c4047', '#794447'][Math.floor(rnd() * 5)])
    rect(x, y, 83, 1, '#f4b67638')
    for (let j = 0; j < 14; j++)
      rect(x + rnd() * 65, y + rnd() * 10, 4 + rnd() * 14, 0.6, j % 2 ? '#260b1e28' : '#eaad7d22')
  }
rug(528, 513, 165, 160, '#542b46')
rug(310, 913, 145, 114, '#3a344c')
rug(590, 877, 118, 135, '#4b3147')
rug(486, 741, 64, 130, '#60283e')
g.restore()
rect(285, 733, 185, 142, '#253951')
rect(470, 733, 95, 303, '#302942')
for (let x = 76; x < 279; x += 24) for (let y = 396; y < 732; y += 24) rect(x, y, 3, 3, '#2c5345')
rect(70, 380, 212, 655, '#284737')
for (let i = 0; i < 300; i++)
  rect(
    76 + ((i * 53) % 97),
    388 + ((i * 71 + i * i * 13) % 641),
    4,
    3,
    ['#436140', '#375b41', '#547045'][i % 3],
  )
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 25; j++)
    rect(178 + i * 26, 381 + j * 25, 25, 24, ['#ac7965', '#b7836e', '#ac806e'][(i + j * 2) % 3])
path([70, 380, 70, 1035, 285, 1035], '#427565', 6)
for (let y = 398; y < 1035; y += 80) rect(65, y, 10, 11, '#ae8d69')
for (let y of [422, 462, 646, 688, 730, 910, 950, 990]) {
  dot(98, y, 20, '#1c3933')
  dot(95, y - 4, 16, '#39775a')
  dot(90, y - 10, 9, '#569568')
  dot(104, y - 6, 3, gold)
  dot(89, y + 3, 3, cream)
}

g.save()
path(bar, '#302936', 1, true)
g.clip()
for (let i = 0; i < 20; i++) {
  rect(70 + i * 30, 120, 1, 265, '#463d49')
  rect(70, 140 + i * 30, 550, 1, '#463d49')
}
g.restore()
box(81, 298, 58, 68, '#914f36')
for (let i = 0; i < 7; i++) rect(88, 305 + i * 9, 44, 4, '#392833')
box(250, 328, 45, 43, '#d2cdd1')
rect(250, 343, 45, 3, '#888291')
box(301, 326, 119, 45, '#754534')
rect(306, 329, 109, 33, '#b88372')
rect(309, 330, 20, 29, cream)
box(429, 327, 105, 34, '#7f4832')
for (let i = 0; i < 4; i++) box(434 + i * 25, 332, 20, 24, '#905b41')
g.save()
g.translate(219, 221)
g.rotate(-0.29)
box(0, 0, 124, 45, '#b5906d')
for (let i = 0; i < 2; i++) box(7 + 55 * i, 10, 54, 31, '#d3b18f')
g.restore()
dot(194, 291, 31, '#b8b6ae')
dot(194, 289, 30, '#eae4d7')
box(469, 149, 119, 40, '#926448')
for (let i = 0; i < 3; i++) box(474 + 37 * i, 154, 33, 13, '#19182d')
box(508, 198, 37, 23, '#504967')

box(402, 198, 19, 19, '#d2bfb1')
for (let i = 0; i < 8; i++) {
  let x = 412 - i * 4,
    y = 218 + i * 14
  dot(x, y, 8, i < 4 ? '#50f4c22f' : '#a180ff30')
  dot(x, y, 3, i < 4 ? mint : '#bc91ff')
}
function box(x, y, w, h, c = '#685067') {
  blocks.push([x, y, w, h])
  rect(x - 4, y + 1, w + 8, h + 9, '#1009195a')
  rect(x - 2, y - 2, w + 4, h + 8, '#19172a')
  rect(x, y, w, h + 4, c)
  rect(x, y + h - 3, w, 8, '#1b0d235e')
  rect(x + 1, y + 1, w - 2, 2, '#ffffff44')
  g.strokeStyle = '#190b203a'
  g.lineWidth = 1
  g.strokeRect(x + 3, y + 4, w - 6, h - 9)
  for (let i = 0; i < (w * h) / 45; i++) rect(x + rnd() * (w - 5), y + rnd() * h, 4, 0.7, '#ffd9a71a')
}
function dot(x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}
box(293, 388, 81, 44, '#976348')
box(302, 396, 43, 27, '#acb4b8')
rect(307, 401, 33, 17, '#657382')
dot(394, 409, 13, '#b19665')
box(415, 388, 46, 44, '#dbd3c6')
for (let x of [427, 448]) for (let y of [400, 420]) dot(x, y, 8, '#373541')
box(291, 501, 96, 58, '#b48153')
box(295, 688, 78, 37, '#825037')
box(306, 694, 22, 22, '#2a2331')
box(378, 665, 84, 60, '#737584')
rect(419, 665, 3, 60, '#393a49')

path([475, 384, 552, 380, 475, 450], '#976248', 1, true)
path([482, 390, 531, 387, 482, 433], '#241c27', 1, true)

box(559, 384, 75, 27, '#845337')
box(551, 545, 44, 119, '#403c55')
box(597, 614, 45, 50, '#403c55')
box(644, 614, 40, 50, '#403c55')
box(660, 631, 20, 25, '#303657')
box(609, 552, 61, 43, '#915638')

function bed(x, y, w, h) {
  box(x, y, w, h, '#83647a')
  box(x + 6, y + h - 29, w - 12, 23, '#c3a99f')
  rect(x, y + h - 37, w, 4, '#ae8896')
}
wall([168, 380, ...bar.slice(0, -2), 240, 380])
wall([603, 355, 725, 355, 725, 1035, 285, 1035, 285, 668])
wall([285, 380, 285, 580])
wall([470, 380, 470, 440])
wall([285, 733, 470, 733, 470, 768])
wall([725, 733, 565, 733, 565, 768])
wall([565, 827, 565, 1035])
wall([470, 827, 470, 875, 285, 875])
door([168, 380, 240, 380])
door([285, 580, 285, 668])
door([470, 768, 470, 827])
door([565, 768, 565, 827])
door([470, 875, 565, 875])
door([647, 355, 710, 355])

path([725, 397, 725, 677], '#92b4e6', 7)
path([285, 450, 285, 555], '#92b4e6', 7)
g.save()
g.translate(708, 532)
g.rotate(-Math.PI / 2)

g.restore()
path([603, 167, 603, 321], '#409878', 10)
g.save()
g.translate(630, 246)
g.rotate(-Math.PI / 2)

g.restore()

for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) rect(289 + i * 20, 736 + j * 19, 19, 18, '#354961')
box(295, 741, 56, 124, '#48749a')
path([350, 742, 350, 864], '#93c8e6', 4)
dot(309, 757, 9, '#cad5d5')
dot(309, 757, 5, '#596a7a')
box(375, 741, 44, 23, '#d8dbd8')
dot(397, 754, 9, '#87a6b8')
rect(373, 737, 48, 4, '#aae2ff')
for (const x of [383, 433]) {
  dot(x, 849, 15, '#e1dfd5')
  dot(x, 849, 10, '#7f98a7')
}
rect(369, 859, 28, 9, '#eee5d7')
box(298, 883, 100, 37, '#74503e')
rect(346, 883, 3, 37, '#4b302b')
dot(340, 909, 2, gold)
dot(355, 909, 2, gold)
path([285, 929, 285, 1010], '#aacffa', 7)
rect(289, 926, 11, 89, '#182044')
rect(293, 929, 4, 81, '#354479')
box(314, 934, 120, 91, '#a18a80')
rect(314, 988, 120, 5, '#856c66')
box(353, 996, 42, 23, '#574154')
box(483, 985, 68, 40, '#493537')
path([560, 880, 560, 961], '#8cbdbf', 5)

path([725, 788, 725, 946], '#9dcffc', 7)
rect(712, 787, 9, 157, '#161631')
rect(716, 790, 3, 150, '#354479')
box(707, 840, 12, 54, '#ddd8cc')
rect(709, 843, 2, 48, '#595469')
box(615, 752, 81, 35, '#825438')
box(619, 757, 73, 24, '#181729')

box(572, 847, 22, 65, '#60403a')
box(572, 963, 23, 61, '#eee8da')
box(574, 924, 23, 25, '#804229')
box(616, 901, 78, 123, '#d6cfcb')
rect(616, 990, 78, 6, '#b3a7b1')
for (let i = 0; i < 2; i++) box(619 + i * 38, 998, 34, 20, '#fff9ee')
for (let x of [597, 696]) {
  box(x, 1001, 17, 22, '#aa6040')
  dot(x + 8, 1012, 5, '#e9ba86')
}

g.save()
g.translate(525, 800)
g.rotate(-Math.PI / 2)

g.restore()
door([64, 1080, 109, 1080])

for (let [x, y] of [
  [695, 425],
  [311, 471],
  [321, 700],
  [135, 275],
  [553, 336],
  [451, 1012],
  [695, 806],
]) {
  dot(x, y, 12, '#392038')
  dot(x, y, 10, '#ae674a')
  for (let i = 0; i < 9; i++)
    dot(x + Math.cos(i * 2.4) * i, y - 4 + Math.sin(i * 2.4) * i, 5, ['#31615b', '#44816b', '#86a557'][i % 3])
}
for (let i = 0; i < 12; i++) {
  rect(598, 165 + i * 13, 9, 11, '#347467')
  rect(599, 166 + i * 13, 2, 9, '#609586')
}
for (let y = 400; y < 665; y += 47) {
  path([721, y, 721, y + 33, 596, y + 99, 596, y + 66], '#ffc77818', 1, true)
}
for (let [x, y, r] of [
  [490, 408, 115],
  [696, 465, 152],
  [330, 497, 104],
  [112, 309, 115],
  [520, 698, 80],
  [645, 1011, 95],
  [453, 997, 87],
])
  light(x, y, r, '#ffad4445')
for (let y = 207; y < 330; y += 16) light(411 - (y - 207) * 0.28, y, 28, y < 265 ? '#52ffd257' : '#b679ff53')
light(525, 165, 77, '#3cccfe58')
light(644, 772, 92, '#4bafff52')
for (let i = 0; i < 25000; i++) rect(70 + rnd() * 650, 130 + rnd() * 905, 1, 1, '#ffe1bf11')
fs.writeFileSync(join(root, 'art/originales/casa.png'), c.toBuffer('image/png'))
fs.writeFileSync(
  join(root, 'src/js/data/house-plan.js'),
  `// Generado por tools/house.cjs. Muebles como [x, y, ancho, alto].
// prettier-ignore
const furnishings = ${JSON.stringify(blocks)}
`,
)
