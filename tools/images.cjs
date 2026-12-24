// Convierte los PNG de art/originales a los WebP que carga el juego.
// Antes: npm install --no-save sharp
const fs = require('fs')
const { join } = require('path')
const sharp = require('sharp')
const from = join(__dirname, '../art/originales')
const to = join(__dirname, '../src/assets/img')
const { enlarged, to: bigger } = require('./upscale.cjs')

// Tamaños distintos del original, tomados de textures.js.
const textures = fs.readFileSync(join(__dirname, '../src/js/render/textures.js'), 'utf8')
const divisors = Object.fromEntries(
  [...textures.matchAll(/img\/([\w-]+)\.webp', 1 \/ (\d+)/g)].map(m => [m[1] + '.png', +m[2]]),
)

// Completa con transparente hasta un múltiplo exacto para que los recortes no se corran.
async function load(file) {
  if (enlarged.includes(file)) {
    const big = join(bigger, file)
    if (!fs.existsSync(big)) throw Error(file + ' va ampliado: corré antes tools/upscale.cjs')
    return sharp(big)
  }
  const image = sharp(join(from, file)),
    n = divisors[file] || 1
  if (n === 1) return image
  const { width, height } = await image.metadata(),
    right = (n - (width % n)) % n,
    bottom = (n - (height % n)) % n
  const padded = await image
    .extend({ right, bottom, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  return sharp(padded).resize((width + right) / n, (height + bottom) / n, { kernel: 'lanczos3' })
}

async function main() {
  const only = process.argv.slice(2)
  let before = 0,
    after = 0
  for (const file of fs
    .readdirSync(from)
    .filter(f => f.endsWith('.png') && (!only.length || only.includes(f)))) {
    const out = join(to, file.replace('.png', '.webp'))
    await (
      await load(file)
    )
      .webp({ quality: 92, alphaQuality: 100, smartSubsample: true, effort: 6 })
      .toFile(out)
    before += fs.statSync(join(from, file)).size
    after += fs.statSync(out).size
  }
  console.log(`${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`)
}
main()
