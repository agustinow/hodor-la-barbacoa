const kinds = {
    home: "BASE",
    shop: "TIENDA",
    trial: "DESAFÍO",
    friend: "AMIGO",
    fight: "COMBATE",
    boss: "JEFE",
  },
  cats = ["Julio César", "Chihiro", "Hijo"],
  pals = ["Odella", "Fede S", "Colo", "Fahrmut", "Guille"],
  lines = {
    Odella: [
      ["Flor me preguntó cómo hago pa sacarte de casa.", "Le dije que te paso la ubicación del carrito", "y te mando una foto de la doble.", "¿Dónde queda?", "Odella  ·  ¿Viste? Ni precisé la foto."],
      ["¿Salimos a caminar? Te compro una hamburguesa.", "Si Milei se entera de que te subsidio", "el cardio, me saca el saludo.", "Dale. ¿Y papas?", "Odella  ·  Para papas no hay plata."],
      ["Bo, ¿cuántas calorías le calculás a una doble?", "Ya pesé el pan, la carne y el queso.", "Ahora vamos caminando y te invito.", "¿Y la salsa?", "Odella  ·  Pará. No me arruines el día."],
      ["Bo, ¿cómo te banearon si estabas muteado?", "Contame de camino al carrito.", "Si llegás sin putear, te pago la doble.", "¿Cuenta el chat?", "Odella  ·  Ah, ya sé cómo te banearon."],
      ["Hoy hice piernas. Necesito que me acompañes.", "Vamos por una hamburguesa, pago yo.", "Si hay escalones, me dejás ahí.", "Te llevo a upa", "Odella  ·  Pará que eso lo registro como cardio."],
      ["Flor me pidió un pedacito de lemon pie.", "Corté dos porciones iguales. Una pa ella", "y otra pa la balanza. ¿Vamos por una doble?", "¿Cuánto pesó?", "Odella  ·  Lo anoté como una fruta."]
    ],
    "Fede S": [
      ["Bo, ¿pa qué te muteás si después puteás por escrito?"],
      ["Hodor, hay 14 canales. ¿Por qué hablás en «reglas»?"],
      ["Te di admin. Desbaneate solo que me voy a dormir."],
      ["Mi frente está en expansión. Tu inventario también."],
      ["Te hice un canal de voz privado. Se llama «General»."]
    ],
    Colo: [["Si combinás la guitarra con el disparo doble, rompés el juego."]],
    Fahrmut: [
      ["¡La concha de la lora, mirá la build que armaste!"],
      ["¡Era esquivar, boludo! ¡Tenías toda la pantalla!"],
      ["¡La puta madre, Hodor! ¿Otra cuenta te tengo que agregar?"]
    ],
    Guille: [
      ["Lo más importante es seguir tus sueños amigo"],
      ["Tengo cinco minutos. Después vuelvo a desaparecer."],
      ["Acá en Japón ya es mañana. Mañana te contesto."],
      ["Te dibujé en el manga. Salís de fondo, puteando."]
    ],
    Mautone: [
      ["Dejé la moto afuera. Si llueve, metela al lado de la Play."],
      ["Vine en moto. En la esquina quise guardar partida."],
      ["Terminé el GTA VI. ¿Y ahora qué hago?"],
      ["Salí en la moto a despejarme. Terminé acá de nuevo."],
      ["Bo, ¿me cuidás el casco? Me voy a acostar un rato."],
      ["Extraño el GTA. A la moto le tengo que poner nafta yo."],
      ["Me subí a la moto y esperé que arrancara la radio."]
    ],
    Facu: [
      ["¿Sale Arc Raiders?", "Dale, equipate. Te espero en extracción."],
      ["Te hago precio de amigo. No preguntes cuánto era antes.", "A vos te hago precio. Al resto también."],
      ["¿Trajiste monedas o viniste a mirar de nuevo?", "Preguntá tranquilo. Preguntar todavía es gratis."],
      ["¿Sale una de Arc? Es entrar y salir.", "El último que me creyó perdió todo el inventario."],
      ["Te guardé lo mejor.", "Lo mejor se vendió. Te guardé el lugar."]
    ]
  };

// Los índices anteriores se mantienen para poder retomar diálogos guardados.
lines.Odella.push(
 ["Me faltan mil pasos y ya pedí la hamburguesa.","Si me acompañás a buscarla, te pago otra.","Vamos por la rambla.","¿No es acá al lado?","Odella  ·  Por eso vamos por la rambla."],
 ["Me sobran doscientas calorías.","Caminamos hasta el carrito, te pago la doble","y yo te miro comer.","¿Sin probar?","Odella  ·  El olor no lo carga la app."],
 ["Milei me cerró el Ministerio del Cardio.","Quedó una hamburguesa en el presupuesto.","¿La vamos a buscar a pata?","¿Con cheddar?","Odella  ·  Eso lo votamos a la vuelta."]
)
const banter={
 "Fede S":["Entré a Mafia y ya estaban discutiendo el parche.","El bot te muteó. Lo programé con tus propios mensajes.","El canal de apelaciones ya tiene más gente que el general.","Bo, el botón de denunciar no es para saludar."],
 Colo:["Con guitarra, 3080 y auriculares hacés rebotar el solo.","Juntá tinta y perforación. Apuntá vos al tercer tiro.","Con mis dados y el título de DM, el primer fallo sale crítico.","La garra y el atún te limpian las balas, probá.","Eso no es lag. El bicho te avisó que iba a cargar.","Hiciste el tutorial de memoria y salteaste cómo mutearte.","El jefe tiene dos fases. Vos tenés dos excusas.","¿Viste el parche? Ahora te banean en tiempo real."],
 Fahrmut:["¡La puta madre, no le escribas al juez!","¡Bo, carajo, el micro estaba abierto!","¡Qué mierda pusiste en la apelación, Hodor!","¡Me cago en el eco! Me puteé dos veces.","¡La puta que lo parió, era una sala tranquila!"],
 Guille:["En Japón sale antes el manga que tu respuesta.","Te dibujé en silencio. Me sobró media página.","Acá ya amaneció y seguís escribiendo la apelación.","En el último tomo recuperás la cuenta. No leas el epílogo."],
 Mautone:["Terminé el GTA VI. Estoy de duelo, bo.","Le puse el casco al Hijo. Ahora no me devuelve la moto."]
}
for(const [name,phrases] of Object.entries(banter))lines[name].push(...phrases.map(s=>[s]))
lines.Facu.push(
 ["¿Sale Arc Raiders después del ban?","Si extraemos te devuelvo el cambio."],
 ["¿Una rapidita de Arc?","La última duró hasta que abrió la panadería."],
 ["Bo, ¿sale Arc o vas a apelar toda la noche?","Por cinco monedas te hago de testigo."]
)
lines["Fede C"]=[
 ["Bo, con el gran angular entramos todos. Hasta los baneados."],
 ["Guille, ¿cuánto sale un 50 mm usado allá en Japón?"],
 ["Compré un lente macro. Ahora se ve tu aporte al equipo."],
 ["El autofocus detecta al Hijo y a vos te deja borroso."],
 ["Fui a Akihabara por un adaptador. Volví con otra cámara."],
 ["Probé traducir el menú de la cámara. Ahora hasta yo hablo japonés."],
 ["Quería sacar el Fuji al amanecer. Tengo 80 fotos de la niebla."],
 ["A Julio César le saqué una en RAW. Pesa más que el gato."]
]
lines.Odella.push(
 ["Bo, odio la Coca con azúcar. ¿No había Zero?","Vamos a cambiarla a pata.","De paso te compro una doble.","Tomá la mía","Odella  ·  ¿Y perderme los pasos?"],
 ["¿Caminamos hasta el carrito? Pongo Linkin Park.","Una hamburguesa si llegamos","antes de que termine In the End.","¿Y a la vuelta?","Odella  ·  A la vuelta poné Eminem, Hodor."],
 ["Hodor, ¿otra vez Eminem a todo lo que da?","Sacate la bata de Bob Esponja","y vamos por una doble.","Voy de bata","Odella  ·  Ta, caminá dos metros atrás mío."]
)
lines["Fede S"].push(["Shh, que Fahrmut me está narrando la final de Umamusume."])
lines.Fahrmut.push(["¡Fede S, poné Umamusume! ¡Me tenés mirando tu escritorio!"])
lines.Colo.push(["Entré a Mafia, dije «Alan Sineiro» y me fui."])
lines.Mautone.push(["Lican."])
function speaker(){
  return r.kind==='home'?pals[run.z]:r.kind==='friend'?(r.guest||'Mautone'):r.kind==='shop'?'Facu':null
}
function rollLine(name){
  const history=db.dialogues??={}
  const pool=lines[name]
  const record=history[name==="Fede S"?"Fede":name]??={left:[],last:-1}
  if(!record.left.length||record.size!==pool.length){
    record.size=pool.length
    record.left=pool.map((_,i)=>i)
  }
  const options=record.left.filter(i=>i!==record.last)
  const i=name==='Guille'&&record.last===-1?0:pick(options.length?options:record.left)
  record.left.splice(record.left.indexOf(i),1)
  record.last=i
  return i
}
function dialogue(){
  if(hero===facu&&r.kind==='shop')return ['Dejá la plata en la caja, fui a jugar.','La caja está abierta. Te tengo fe.']
  const pool=lines[speaker()]||lines.Odella
  return pool[r.line]||pool[0]
}
function pet(q=pets[((pets.lastPet??-1)+1)%pets.length]) {
  if (!q || !r.clear) return;
  pets.lastPet=pets.indexOf(q);
  for(let other of pets) other.love=0;
  q.love = 2;
  tone(82, 0.7, "triangle", 0.09, 58);
  toast(cats[q.id] + " · prrrrrrr");
}
function act() {
  if (state !== "play" || !r.clear) return;
  if (r.kind === "boss") {
    if(memoOpen){memoOpen=false;return}
    if (dist(p, { x: 320, y: 184 }) < 42) nextFloor();
    return;
  }
  if (!["home", "friend", "shop"].includes(r.kind) || r.paid) {
    pet();
    return;
  }
  if (r.kind === "shop") {
    if (!r.stock) {
      draft("shop");
      r.stock = choices;
      checkpoint();
    } else {
      const valid=pool()
      for(let j=0;j<r.stock.length;j++){
        if(!valid.includes(r.stock[j]))r.stock[j]=drawLoot(valid.filter(i=>!r.stock.includes(i)))
      }
      checkpoint()
      choices = r.stock;
      eventType = "shop";
      mode("choice");
    }
  }
  if (r.kind === "friend") {
    let id = [0, 1, 2].find((i) => !p.cats.includes(i));
    if (id !== undefined) {
      p.cats.push(id);
      pets.push({ x: p.x, y: p.y, id, cd: 0.2 });
      r.paid = true;
      toast(cats[id] + " se suma a la banda");
      tone(490, 0.22, "triangle", 0.08, 880);
      if (p.cats.length === 3) award(3);
      checkpoint();
    } else draft("gift");
  }
  if (r.kind === "home") {
    if (!run.z) mode("deal");
    else draft("gift");
  }
}
function choose(i) {
  const id=choices[i]
  if(state!=='choice'||id==null)return
  const cost=price(id),kind=loot[id].kind
  if(eventType==='shop'&&p.money<cost)return toast('Te faltan monedas')
  if(['Activable','Consumible'].includes(kind)&&slot(kind)!=null&&swapId!==id){
    swapId=id;return toast('Reemplazar '+items[slot(kind)][0]+' · Volvé a elegir para confirmar')
  }
  if (eventType === "shop") {
    p.money -= cost;
    run.buys=(run.buys||0)+1;if(run.buys===3)award(11);
  }
  give(id,true);delete run.offer;
  if (eventType !== "starter") r.paid = true;
  mode("play");
  checkpoint();
}
function clock() {
  return (
    Math.floor(run.time / 60) +
    ":" +
    String(Math.floor(run.time) % 60).padStart(2, "0")
  );
}
const memories = [
  [
    "19 OCT · 12:20",
    "Odella    No se, lo ideal sería jugar jueguitos",
    "Odella    Tipo estar un par de dias",
    "Odella    Jugando",
    "Hodor     No has tocado la pc",
    "Odella    Y comiendo carne",
  ],
  [
    "21 NOV · 13:25",
    "Hodor     Solo tengo que caminar un poco",
    "Odella    Me tome un 22",
    "Odella    222",
    "Odella    Así que si",
    "Odella    Si salís ahora lo pickupeas",
  ],
  [
    "18 SEP · 00:41",
    "Odella    Claramente la decisión wise es esperar dos años a que salga la ps6",
    "Hodor     La decisión wise es emular",
    "Odella    Yes",
    "Hodor     0 budget speed run",
  ],
  [
    "01 ENE · 00:06",
    "Odella    Eh feliz año Holdomor",
    "Hodor     feliz dark souls",
    "Hodor     jumpscare",
    "Hodor     odellus",
    "Hodor     dice el far",
    "Hodor     si estas para dota luego",
  ],
  [
    "18 SEP · 17:53",
    "Odella    Hodor vamo arriba negro deja de flamear",
    "Odella    No cuesta nada",
    "Odella    Nocpero te banearon todo?",
    "Hodor     Me banearon las cuentas asociadas a ese mail",
  ],
];
