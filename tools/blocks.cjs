// Junta los obstáculos de las salas en una hoja y exporta sus recortes.
// Antes: tools/upscale.cjs y npm install --no-save @napi-rs/canvas. Después: node tools/images.cjs obstaculos.png
const fs = require('fs')
const { join } = require('path')
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const { cutOut, slice } = require('./cutout.cjs')
const root = join(__dirname, '..')

// En el orden de las puertas: los cinco pisos y después sus otros ambientes. Cada hoja trae dos
// objetos, uno por fila, primero angosto y después ancho.
const places = ['barbacoa', 'costa', 'oficina', 'mafia', 'tribunal', 'patio', 'fortin', 'deposito', 'ciber']
const cell = { w: 460, h: 460 }
// Los más oscuros se perdían contra su piso.
const lift = { mafia: 1.55, tribunal: 1.4 }

async function main() {
  const sheet = createCanvas(cell.w * 4, cell.h * places.length),
    g = sheet.getContext('2d'),
    frames = []
  g.imageSmoothingQuality = 'high'
  for (const [row, place] of places.entries()) {
    const image = await loadImage(join(root, `art/ampliadas/bloques-${place}.png`)),
      items = slice(cutOut(image), 2)
    if (items.length !== 4) throw Error(place + ': ' + items.length + ' objetos en lugar de 4')
    frames.push(
      items.map((q, i) => {
        const k = Math.min((i % 2 ? 450 : 280) / q.w, 450 / q.h),
          [x, y, w, h] = [i * cell.w + 4, row * cell.h + 4, q.w * k, q.h * k].map(Math.round)
        g.filter = `brightness(${lift[place] || 1})`
        g.drawImage(q.sheet, q.x, q.y, q.w, q.h, x, y, w, h)
        return [x, y, w, h]
      }),
    )
  }
  fs.writeFileSync(join(root, 'art/originales/obstaculos.png'), sheet.toBuffer('image/png'))
  fs.writeFileSync(
    join(root, 'src/js/data/block-frames.js'),
    `// Generado por tools/blocks.cjs. Por ambiente: primer objeto angosto y ancho, segundo angosto y ancho.
// prettier-ignore
const blockFrames = [
${frames.map(row => '  ' + JSON.stringify(row)).join(',\n')},
]
`,
  )
}
main()
