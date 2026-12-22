// node tests/run.cjs [filtro]. Cada archivo de suites/ corre en un juego nuevo.
const fs = require('fs')
const path = require('path')
const { loadGame } = require('./harness.cjs')

async function main() {
  const filter = process.argv[2] || ''
  const suites = fs.readdirSync(path.join(__dirname, 'suites')).filter(f => f.includes(filter))
  let failed = 0
  for (const file of suites) {
    const start = Date.now()
    try {
      const game = loadGame({ seed: 2077 })
      game.runFile('tests/bot.js')
      await game.runFile('tests/suites/' + file)
      console.log('OK    ' + file.padEnd(20) + (Date.now() - start) + ' ms')
    } catch (error) {
      failed++
      console.log('FALLA ' + file + '\n' + error.stack)
    }
  }
  console.log(failed ? `${failed} de ${suites.length} fallaron` : `${suites.length} suites pasaron`)
  process.exitCode = failed ? 1 : 0
}
main()
