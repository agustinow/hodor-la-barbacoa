// La página publicada trae el juego completo. El arte y la música conservan su carga diferida.
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
const src = path.join(root, 'src')
const read = file => fs.readFileSync(path.join(src, file), 'utf8')

function sitePage() {
  const html = read('index.html')
  const scripts = /(?:[ \t]*<script src="([^"]+)"><\/script>\s*)+/g
  let groups = 0
  const page = html.replace(scripts, block => {
    groups++
    const files = [...block.matchAll(/src="([^"]+)"/g)].map(m => m[1])
    const code = files.map(file => '// ' + file + '\n' + read(file)).join('\n;\n')
    if (/<\/script/i.test(code)) throw Error('Hay un cierre de script en el código del juego')
    // Los nombres compartidos entre archivos quedan fuera del ámbito global del navegador.
    return `  <script>\n;(function () {\n${code}\n})()\n  </script>\n`
  })
  if (groups !== 1 || /<script src=/.test(page)) throw Error('Revisá los scripts de index.html')
  return page
}

if (require.main === module) {
  const dist = path.join(root, 'dist')
  fs.mkdirSync(dist, { recursive: true })
  for (const file of ['assets', 'style.css', 'game.webmanifest'])
    fs.cpSync(path.join(src, file), path.join(dist, file), { recursive: true })
  fs.writeFileSync(path.join(dist, 'index.html'), sitePage())
}
module.exports = { sitePage }
