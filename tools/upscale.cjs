// Amplía el arte que se veía estirado y lo deja en art/ampliadas, que no se versiona.
// Hace falta Real-ESRGAN (realesrgan-ncnn-vulkan) y npm install --no-save sharp.
// REALESRGAN=/ruta/a/la/carpeta node tools/upscale.cjs [filtro]
const fs = require('fs')
const os = require('os')
const { join, basename } = require('path')
const { execFileSync } = require('child_process')
const from = join(__dirname, '../art/originales')
const to = join(__dirname, '../art/ampliadas')

// Fondos de pantalla completa: 3840 de ancho. El resto, tantas veces el original.
const screens = [
  'portada',
  'barbacoa',
  'parrilla',
  'fondo1',
  'fondo2',
  'fondo3',
  'fondo4',
  'patio',
  'fortin',
  'deposito',
  'ciber',
]
const times = { reposo: 2, 'enzo-reposo': 2, items: 1.5 }
const enlarged = [...screens, ...Object.keys(times)].map(name => name + '.png')

function jobs() {
  const sheets = fs.readdirSync(join(from, 'generadas')).filter(f => /^(casa|bloques)-/.test(f))
  return [
    ...sheets.map(f => ({ file: 'generadas/' + f, times: 2 })),
    ...Object.entries(times).map(([name, times]) => ({ file: name + '.png', times })),
    ...screens.map(name => ({ file: name + '.png', width: 3840 })),
  ]
}

async function main() {
  const sharp = require('sharp')
  const home = process.env.REALESRGAN,
    filter = process.argv[2] || ''
  if (!home) throw Error('Indicá en REALESRGAN la carpeta de realesrgan-ncnn-vulkan')
  fs.mkdirSync(to, { recursive: true })
  const big = join(os.tmpdir(), 'ampliada.png')
  for (const job of jobs().filter(q => q.file.includes(filter))) {
    const source = join(from, job.file),
      out = join(to, basename(job.file).replace(/\.\w+$/, '.png'))
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(source).mtimeMs) continue
    const args = ['-i', source, '-o', big, '-n', 'realesrgan-x4plus', '-m', join(home, 'models')]
    execFileSync(join(home, 'realesrgan-ncnn-vulkan'), args, { stdio: 'ignore' })
    const { width } = await sharp(source).metadata()
    await sharp(big, { limitInputPixels: false })
      .resize({ width: job.width || Math.round(width * job.times), kernel: 'lanczos3' })
      .png()
      .toFile(out)
    console.log(basename(out))
  }
}
if (require.main === module) main()
module.exports = { enlarged, to }
