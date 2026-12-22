// Las frases rotan sin repetirse y se conservan al continuar.
for (const [name, pool] of Object.entries(lines)) {
  let prev = -1
  for (let round = 0; round < 50; round++) {
    const seen = new Set()
    for (let i = 0; i < pool.length; i++) {
      const id = rollLine(name)
      check(!seen.has(id) && (pool.length === 1 || id !== prev), 'repetida ' + name)
      if (!round && !i && name === 'Guille') check(id === 0, 'presentación de Guille')
      seen.add(id)
      prev = id
    }
  }
}
hero = 0
start()
choose(0)
const phrase = dialogue()[0]
checkpoint()
resume()
check(dialogue()[0] === phrase, 'continuar')
for (let i = 0; i < lines.Odella.length; i++) {
  r.line = i
  mode('deal')
  draw()
  check(dialogue().length === 5, 'trato')
}
