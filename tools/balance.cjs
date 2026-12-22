// node tools/balance.cjs [tandas]. Usa las mismas semillas en cada dificultad.
const { loadGame } = require('../tests/harness.cjs')

const rounds = +(process.argv[2] || 10)
for (const nightmare of [false, true]) {
  const results = []
  for (let i = 0; i < rounds; i++) {
    const game = loadGame({ seed: 2077 + i * 701 })
    game.runFile('tests/bot.js')
    results.push(...game.run(`db.sound = false; playBot(${nightmare})`))
  }
  const wins = results.filter(q => q.won)
  const time = wins.length ? Math.round(wins.reduce((s, q) => s + q.time, 0) / wins.length) + ' s' : '—'
  const falls = [0, 1, 2, 3, 4].map(z => results.filter(q => !q.won && q.floors === z).length)
  console.log(nightmare ? 'Pesadilla' : 'Normal', `${wins.length}/${results.length} victorias, media ${time}`)
  console.log('  caídas por piso', falls.join(' · '))
  const floors = results.reduce((s, q) => s + q.floors, 0) / results.length
  console.log('  pisos superados por partida', floors.toFixed(2))
}
