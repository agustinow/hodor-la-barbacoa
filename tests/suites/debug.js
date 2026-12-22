// Cinco toques en HODOR abren un perfil aparte que no se guarda.
const original = JSON.stringify(db)
mode('title')
for (let j = 0; j < 5; j++) debugTap()
check(normalProfile && unlock(2) && db.memories === 31 && activeIds.every(i => db.seen[i]), 'debug')
hero = 2
start()
choose(0)
checkpoint()
for (let j = 0; j < 5; j++) debugTap()
check(!normalProfile && JSON.stringify(db) === original, 'aislamiento')
