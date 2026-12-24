// Para las pruebas, todos los objetos están disponibles desde el principio. En `false` vuelven
// los tres que se desbloquean con logros y el Archivo oculta lo que no viste.
let allItems = true
const newItem = name => (allItems ? name + ' disponible' : 'Nuevo objeto: ' + name)
// El orden es el del guardado.
// prettier-ignore
const goals = [
  ['bienvenido', 'Bienvenido', 'Limpiá tu primera sala.', newItem('Visto')],
  ['cardio', 'Cardio por contrato', 'Aceptá la caminata y cumplí la cuota.', newItem('Cable auxiliar')],
  ['sinTocar', 'Sin tocar', 'Ganale a un jefe sin recibir daño.', newItem('Púa de Odella')],
  ['banda', 'La banda', 'Reuní a los tres gatos.', 'Final especial disponible'],
  ['sinAntecedentes', 'Sin antecedentes', 'Derrotá al tribunal.', 'Odella y modo Pesadilla'],
  ['unaMas', 'Una más y cierro', 'Ganale al tribunal con Odella.', 'Mautone'],
  ['emperador', 'El emperador', 'Ganale con los tres gatos.', 'Final de Julio César'],
  ['noHit', 'No hit', 'Completá un piso sin perder vida.', 'Insignia dorada'],
  ['perma', 'Perma', 'Ganale al tribunal en Pesadilla.', 'Final Pesadilla'],
  ['coleccionista', 'Coleccionista', 'Descubrí los 22 objetos originales.', 'Colección clásica'],
  ['teEscucho', 'Te escucho', 'Ganale al jefe de Mafia.', 'Fahrmut'],
  ['admin', 'Admin', 'Comprá en tres pisos de una partida.', 'Sheppard'],
  ['guia', 'Guía completa', 'Superá tres desafíos en una partida.', 'Colo'],
  ['deRebote', 'De rebote', 'Activá una sinergia.', 'Insignia de sinergia'],
  ['sinFiltro', 'Sin filtro', 'Ganá con Fahrmut.', 'Insignia de Fahrmut'],
  ['servidorEstable', 'Servidor estable', 'Ganá con Sheppard.', 'Insignia de admin'],
  ['creditos', 'Créditos', 'Ganá con Colo.', 'Insignia de experto'],
  ['elVar', 'Pedí el VAR', 'Atravesá diez balas en una partida.', 'Insignia de reflejos'],
  ['dobleTurno', 'Doble turno', 'Vencé a los nueve jefes.', 'Insignia del tribunal'],
  ['inventarioLleno', 'Inventario lleno', `Descubrí los ${activeIds.length} objetos.`, 'Archivo completo'],
].map(([key, name, task, reward]) => ({ key, name, task, reward }))
const GOAL = Object.fromEntries(goals.map((q, i) => [q.key, i]))
// Objetos que aparecen en las ofertas después de cada logro, salvo que `allItems` los libere.
const locks = {
  [ITEM.visto]: GOAL.bienvenido,
  [ITEM.cableAuxiliar]: GOAL.cardio,
  [ITEM.pua]: GOAL.sinTocar,
}
