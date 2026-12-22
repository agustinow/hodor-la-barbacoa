// ID estable, nombre, texto corto, rareza, tema, afinidad, uso. Los huecos son bajas.
const catalog=[
  [0, "Championes rojos", "+8% al caminar y −10% de espera de esquiva.", "Común", "Indumentaria", "Mautone", "Pasivo"],
  [1, "Lamen", "Curá 3 vidas.", "Común", "Comida", "—", "Consumible"],
  [2, "RTX 3080", "+20% de cadencia de disparo.", "Épico", "Tecnología", "—", "Pasivo"],
  [3, "Corte vikingo", "+20% de daño base.", "Raro", "Estilo", "—", "Pasivo"],
  [4, "Meta Quest 3", "Segundo carril al 55% durante 6 s. Recarga en 3 salas.", "Épico", "Tecnología", "Odella", "Activable"],
  [5, "Guitarra eléctrica", "Los impactos saltan a otro enemigo cercano por 3 de daño.", "Dorado", "Musical", "Odella", "Pasivo"],
  [6, "Boletera", "Un rebote extra por disparo.", "Común", "Transporte", "—", "Pasivo"],
  [7, "Well spoken", "Atravesá un rival adicional.", "Raro", "Chat", "—", "Pasivo"],
  [8, "Camisa floreada", "Cada 5.ª ráfaga explota al impactar.", "Raro", "Indumentaria", "—", "Pasivo"],
  [9, "Mute all", "Bloqueá un golpe en esta sala. Recarga en 2 salas.", "Raro", "Chat", "Hodor", "Activable"],
  [10, "Mouse RGB", "Guiado manual de hasta 30° por 5 s. Recarga en 3 salas.", "Épico", "Tecnología", "Odella", "Activable"],
  [11, "Ubicación en vivo", "Revela al jefe y suma 8 puntos de crítico.", "Común", "Tecnología", "—", "Pasivo"],
  [12, "Auriculares", "Al esquivar lanzás una onda de daño.", "Raro", "Musical", "—", "Pasivo"],
  [13, "Emulador de PS6", "−2 al comprar y +2 monedas por combate.", "Raro", "Gaming", "Mautone", "Pasivo"],
  [14, "Multimedia omitido", "Un satélite intercepta proyectiles.", "Épico", "Chat", "—", "Pasivo"],
  [16, "Smurf", "Reviví una vez con 3 vidas y 3 s de gracia.", "Dorado", "Gaming", "Hodor", "Pasivo"],
  [17, "Piratería", "Duplicá un pasivo que admita otra copia.", "Épico", "Gaming", "—", "Consumible"],
  [18, "Garra charrúa", "Tus gatos atacan un 75% más rápido.", "Raro", "Gatos", "Hodor", "Pasivo"],
  [20, "Joystick azul", "Los impactos sueltan dos fragmentos laterales.", "Épico", "Gaming", "Colo", "Pasivo"],
  [21, "Doble tilde", "Segundo disparo al 50% por el mismo eje.", "Raro", "Chat", "Belén", "Pasivo"],
  [22, "Cable auxiliar", "Cada 12 críticos recuperás una vida.", "Raro", "Musical", "Odella", "Pasivo"],
  [23, "Púa de Odella", "+45% de daño a corta distancia.", "Raro", "Musical", "Odella", "Pasivo"],
  [24, "Mate amargo", "Recuperá 40 de energía.", "Común", "Bebida", "—", "Consumible"],
  [25, "Casco de Mautone", "Medio segundo extra de inmunidad al golpe.", "Común", "Transporte", "Mautone", "Pasivo"],
  [26, "Burger Vilas", "+2 de vida máxima y curá 2.", "Épico", "Comida", "Odella", "Pasivo"],
  [29, "Bizcochos", "Curá 1 vida o 2 al superar un desafío.", "Común", "Comida", "—", "Consumible"],
  [30, "Palillos", "Atravesá un rival y ganá 40% de daño al pasar.", "Raro", "Comida", "—", "Pasivo"],
  [31, "Control remoto", "Frená rivales 1,5 s. Jefes −30%. Recarga en 3 salas.", "Épico", "Tecnología", "—", "Activable"],
  [32, "Nafta súper", "Esquiva un 25% más larga.", "Común", "Transporte", "Mautone", "Pasivo"],
  [33, "Chat de All", "Al recibir un golpe lanzás 10 proyectiles.", "Raro", "Chat", "Hodor", "Pasivo"],
  [34, "Entrada de cine", "Un escudo extra en la sala del jefe.", "Común", "Cine", "—", "Pasivo"],
  [35, "Manga de Guille", "Dos tintazos en cada tiro de precisión.", "Épico", "Arte", "Guille", "Pasivo"],
  [37, "Celular roto", "+40% de daño a larga distancia.", "Raro", "Tecnología", "Hodor", "Pasivo"],
  [38, "Dados del Colo", "Tirá un d20 para ganar crítico. Recarga en 2 salas.", "Raro", "Rol", "Colo", "Activable"],
  [39, "Última ranked", "+50% de daño con 2 vidas o menos.", "Épico", "Gaming", "Belén", "Pasivo"],
  [40, "Lata de atún", "Tus gatos atacan un 50% más rápido.", "Común", "Gatos", "—", "Pasivo"],
  [43, "Tecla Enter", "Cada dos contras ganás un escudo. Máximo 2.", "Raro", "Chat", "—", "Pasivo"],
  [44, "Una más y me voy", "La aceleración de la contra dura el doble.", "Raro", "Gaming", "Belén", "Pasivo"],
  [48, "Jäger con Monster", "Una contra deja el 45% de espera de esquiva.", "Raro", "Bebida", "Odella", "Pasivo"],
  [49, "Barrita de proteína", "+1 de vida máxima y curá 1. Uso único.", "Común", "Comida", "Odella", "Consumible"],
  [50, "Bata de Bob Esponja", "Absorbé el primer balazo de cada sala.", "Épico", "Indumentaria", "Hodor", "Pasivo"],
  [51, "RTX 5070 Ti", "Cada sexta ráfaga lanza dos misiles.", "Dorado", "Tecnología", "Odella", "Pasivo"],
  [52, "Bata de Los Simpson", "Cada contra lanza 8 donas en círculo.", "Épico", "Indumentaria", "Odella", "Pasivo"],
  [53, "Chancletas", "+15% al caminar. Tope de equipo +30%.", "Común", "Indumentaria", "Odella", "Pasivo"],
  [54, "Espermatrago", "50% ganás dos pasivos o 50% perdés una copia.", "Raro", "Bebida", "Fede S", "Instantáneo"],
  [55, "Creatina", "+18% de daño en el disparo principal.", "Raro", "Suplemento", "Odella", "Pasivo"],
  [56, "Maple de 200 huevos", "Dejá un huevo que cura 1. Recarga en 4 salas.", "Dorado", "Comida", "Facu", "Activable"],
  [57, "Munchkin", "Cambiá una oferta por piso. Conserva rarezas.", "Épico", "Rol", "Fede S", "Activable"],
  [58, "Espada espiral de Dark Souls", "Clavá un foco de 3 pulsos. Recarga en 3 salas.", "Dorado", "Gaming", "—", "Activable"],
  [59, "Pipas", "Cada 5 aciertos disparás cáscaras laterales.", "Raro", "Comida", "Fahrmut", "Pasivo"],
  [60, "Scoop de whey protein", "+30% de tamaño y +40% de daño por 15 s.", "Raro", "Suplemento", "Facu", "Consumible"],
  [61, "Vaso de fernet abandonado", "Si guardás el poder una sala, el próximo deja un charco lento.", "Raro", "Bebida", "Fede S", "Pasivo"],
  [62, "Plushie de Oguri Cap", "Al quedar un rival, +25% de cadencia por 6 s.", "Épico", "Gaming", "Fahrmut", "Pasivo"],
  [63, "Joystick tryhard", "+4% de daño por acierto, hasta +20%. Fallar reinicia.", "Raro", "Gaming", "Fahrmut", "Pasivo"],
  [64, "Título de DM", "Repetí un crítico fallido por sala. Con dados es seguro.", "Épico", "Rol", "Colo", "Pasivo"],
  [65, "Premium en NexusMods", "Duplicá un pasivo acumulable por piso.", "Épico", "Gaming", "Andy", "Pasivo"],
  [66, "Mal Viaje", "Al recibir daño dejá un señuelo de humo por sala.", "Raro", "Estilo", "Andy", "Pasivo"],
  [67, "Play 4 Vieja", "Tras 3 s de disparo continuo empujás rivales.", "Raro", "Gaming", "Andy", "Pasivo"],
  [68, "Cámara Full Frame", "Marcá en cono. +30% de daño por 5 s. Recarga en 3 salas.", "Épico", "Tecnología", "Fede C", "Activable"],
  [69, "Denver Steak", "+25% de daño a rivales con más de media vida.", "Raro", "Comida", "Fede C", "Pasivo"],
  [70, "Smash Burger", "Tus bajas con disparos causan daño alrededor.", "Raro", "Comida", "Fede C", "Pasivo"],
  [71,"Pechuga de Pollo","Tras una baja, tu próximo impacto pega +30%.","Raro","Comida","Facu","Pasivo"],
  [72,"Botines de potrero","Tras esquivar, tu próximo impacto pega +25%.","Raro","Indumentaria","Facu","Pasivo"],
  [73,"M4 de Airsoft","+25% de cadencia. Facu carga la patada un 25% más rápido.","Raro","Tecnología","Mautone","Pasivo"]
].map(([id,name,text,tier,type,owner,kind])=>({id,name,text,tier,type,owner,kind}))
const loot=Object.fromEntries(catalog.map(q=>[q.id,q]))
const activeIds=catalog.map(q=>q.id)
const items=Object.fromEntries(catalog.map(q=>[q.id,[q.name,q.text]]))
const tiers={
 Común:{color:'#D3D9E2',weight:52,cost:3,marks:1},
 Raro:{color:'#86C8FF',weight:30,cost:5,marks:2},
 Épico:{color:'#CBA3FF',weight:14,cost:7,marks:3},
 Dorado:{color:'#FFCB59',weight:4,cost:10,marks:4}
}
const bonuses={
 Facu:['Pared y devolución','Cada cuarto acierto vuelve un tiro que daña al regresar'],
 Hodor:['Breaking Run','+15% de daño y guiado tras 48 unidades'],
 Odella:['Una vuelta más','Caminar carga una onda de daño'],
 Mautone:['Punto muerto','Tras esquivar, perforás un rival extra'],
 Fahrmut:['Subí el volumen','El poder empuja e interrumpe'],
 'Fede S':['Foto finish','Tres aciertos seguidos dan 8 de energía por oleada'],
 Colo:['Tirada de salvación','El primer crítico bloquea una bala'],
 'Fede C':['Profundidad de campo','Sostené el eje para ensanchar el tiro'],
 Andy:['Ingeniero','Cada cuarto impacto deja adhesivo'],
 Belén:['One more game','Oleada sin daño, un ovillo protector'],
 Musical:['Bis','Cada tercer impacto genera un eco'],
 Comida:['Sobremesa','Curá una vida extra al vencer al jefe'],
 Bebida:['Última ronda','Recuperá 15 de energía al limpiar una sala'],
 Tecnología:['Overclock','Los activables por salas recargan una sala antes'],
 Transporte:['Vía rápida','Las esquivas recargan un 15% antes'],
 Indumentaria:['De entrecasa','Sumá 0,3 s de inmunidad al recibir daño'],
 Chat:['Silencio','Una contra borra las balas en un radio de 60'],
 Gaming:['Puntaje alto','Cada 10 bajas ganás una moneda']
}
const stackable=[0,3,6,7,14]
const has=id=>p.bag[id]||0
const copies=()=>stackable.filter(id=>has(id)===1)
const price=id=>Math.max(1,tiers[loot[id].tier].cost-2*has(13))
const equipment=()=>Object.keys(p.bag).map(Number).concat(p.tasted?[54]:[])
const slotIds=Object.fromEntries(['Activable','Consumible'].map(k=>[k,activeIds.filter(i=>loot[i].kind===k)]))
const slot=kind=>slotIds[kind].find(has)
const linked=key=>(p.links?.[key]||0)>=3
let swapId=null
function refreshLinks(){
 const old=p.links||{}
 p.links={}
 for(const id of equipment()){
  if(loot[id].kind==="Consumible")continue
  for(const key of [loot[id].owner,loot[id].type]){
   if(key in bonuses)p.links[key]=(p.links[key]||0)+1
  }
 }
 for(const key in bonuses){
  if(linked(key)&&!(old[key]>=3)){award(13);toast(bonuses[key].join(' · '))}
  if(linked(key)&&p.lastLost===key)delete p.lastLost
  if(!linked(key)&&old[key]>=3){p.lastLost=key;toast('Sinergia perdida · '+bonuses[key][0])}
 }
}
function pool(){
 return activeIds.filter(i=>
  (!(i in locks)||db.ach[locks[i]]) &&
  (!has(i)||(stackable.includes(i)&&has(i)<2)) &&
  (i!==17||copies().length) && (i!==49||!p.bar) &&
  (i!==26||!p.burger) && (![18,40].includes(i)||p.cats.length))
}
function drawLoot(ids){
 const available=Object.keys(tiers).filter(k=>ids.some(i=>loot[i].tier===k))
 let n=Math.random()*available.reduce((s,k)=>s+tiers[k].weight,0)
 const tier=available.find(k=>(n-=tiers[k].weight)<0)
 return pick(ids.filter(i=>loot[i].tier===tier))
}
function offer(count=3){
 const ids=pool(),result=[]
 while(ids.length&&result.length<count){
  const id=drawLoot(ids)
  result.push(id);ids.splice(ids.indexOf(id),1)
 }
 return result
}
function reroll(){
 if(state!=='choice'||!has(57)||p.reroll===run.z)return
 const ids=pool().filter(id=>!choices.includes(id))
 const next=choices.map(i=>{
  const alt=pick(ids.filter(k=>loot[k].tier===loot[i].tier))
  if(alt==null)return i
  ids.splice(ids.indexOf(alt),1);return alt
 })
 if(next.every((v,i)=>choices[i]===v))return toast('No hay alternativas de la misma rareza')
 p.reroll=run.z;swapId=null;choices=next
 if(eventType==='shop')r.stock=choices
 run.offer={type:eventType,ids:choices}
 checkpoint();toast('Munchkin · Oferta renovada')
}
function collection(){
 if(activeIds.every(i=>i>=24||db.seen[i]))award(9)
 if(activeIds.every(i=>db.seen[i]))award(19)
}
function gamble(){
 p.tasted=true
 const stakes=Object.keys(p.bag).flatMap(id=>Array(has(id)).fill(+id))
 if(Math.random()<.5){
  const ids=pool().filter(i=>loot[i].kind==='Pasivo'),won=[]
  while(ids.length&&won.length<2){
   const i=drawLoot(ids);ids.splice(ids.indexOf(i),1);won.push(items[i][0]);equip(i)
  }
  toast('Ganaste · '+(won.join(' + ')||'Sin pasivos disponibles'))
 }else if(stakes.length){
  const i=pick(stakes)
  if(!--p.bag[i])delete p.bag[i]
  if(i===26){p.max-=2;p.hp=Math.min(p.hp,p.max)}
  if(i===43)p.enterCount=0
  if(i===61)p.fernet=false
  if(i===63)p.streak=0
  toast('Perdiste · '+items[i][0])
 }else toast('No tenías nada que perder')
 ttl=4
}
function equip(i){
 const kind=loot[i].kind
 if(kind==='Activable'||kind==='Consumible'){
  const prev=slot(kind)
  if(prev!=null)delete p.bag[prev]
 }
 db.seen[i]=1;p.bag[i]=has(i)+1
 if(i===26){p.burger=true;p.max+=2;heal(2)}
 combos.forEach(([ids,name,effect],j)=>{
  if(ids.includes(i)&&combo(j)){award(13);toast(name+' · '+effect)}
 })
}
function give(i,reward=false){
 if(!loot[i])return
 db.seen[i]=1
 if(i===54)gamble()
 else{
  toast(items[i].join(' · '));equip(i)
  if(reward&&has(65)&&p.premium!==run.z&&copies().includes(i)){
   p.premium=run.z;equip(i);toast('NexusMods · '+items[i][0]+' ×2')
  }
 }
 refreshLinks();collection();tone(523,.26,'triangle',.06,1046)
}
function draft(type,count=3){
 choices=offer(count);eventType=type;mode('choice')
 if(type!=='shop'){
  run.offer={type,ids:choices}
  checkpoint()
 }
}
function useItem(consumable=false){
 if(state!=='play'||memoOpen)return
 const id=slot(consumable?'Consumible':'Activable')
 if(id==null)return
 if(id===57)return toast('Usá Munchkin al elegir una recompensa')
 if(!consumable&&p.cool[id])return toast('Recarga · '+p.cool[id]+' salas')
 if([1,29,56].includes(id)&&p.hp>=p.max)return toast('Vida completa')
 if([4,9,10,31,38,58,68].includes(id)&&(r.clear||r.pending))return toast('Usalo durante el combate')
 let message=items[id][0]
 const a=p.sight??(p.face<0?pi:0)
 switch(id){
  case 1:heal(3);break
  case 4:p.quest=6;break
  case 9:p.shield++;break
  case 10:p.rgb=5;break
  case 17:{
   const k=pick(copies())
   if(k==null)return toast('Sin pasivos para duplicar')
   equip(k);message+=' · '+items[k][0];break
  }
  case 24:if(p.power>=100)return toast('Energía completa')
   p.power=Math.min(100,p.power+40);break
  case 29:heal(r.kind==='trial'&&r.clear?2:1);break
  case 31:p.remote=1.5;break
  case 38:{
   const n=1+Math.floor(Math.random()*20)
   p.dice=n===20?.35:n>10?.2:.1
   message='d20 · '+n+'  /  +'+Math.round(p.dice*100)+'% crítico';break
  }
  case 49:p.bar=true;p.max++;heal(1);break
  case 56:r.egg={x:p.x,y:p.y};break
  case 58:{
   const o={x:p.x+48*Math.cos(a),y:p.y+48*Math.sin(a)}
   p.sword={...(blocked(p,o)||solid(o.x,o.y,5)?{x:p.x,y:p.y}:o),left:3,next:0};break
  }
  case 60:p.whey=15;break
  case 68:{
   const targets=r.mobs.filter(e=>e.hp>0&&!blocked(p,e)&&Math.cos(angle(p,e)-a)>=Math.cos(pi/6))
   if(!targets.length)return toast('Apuntá la cámara a un enemigo')
   for(const e of targets){e.photo=5;sparks(e.x,e.y,white)}
   message+=' · '+targets.length+' en foco';break
  }
  default:return
 }
 if(consumable){delete p.bag[id];refreshLinks()}
 else p.cool[id]=(({9:2,38:2,56:4})[id]||3)-(linked("Tecnología")?1:0)
 tone(690,.15);toast(message)
 if(r.clear)checkpoint()
}

// Los disparos derivados nunca vuelven a disparar efectos de impacto principal.
function itemArea(o,radius,damage,color,skip){
 for(const e of r.mobs)if(e!==skip&&dist(o,e)<radius&&!blocked(o,e))hit(e,damage)
 for(let j=0;j<16;j++)sparks(o.x+radius*Math.cos(T*j/16),o.y+radius*Math.sin(T*j/16),color,1)
}
function pushAway(radius,interrupt){
 for(const e of r.mobs||[])if(e.k!==6&&dist(p,e)<radius&&!blocked(p,e)){
  const a=angle(p,e)
  for(let j=0;j<8;j++)if(slide(e,clamp(e.x+Math.cos(a)*4,52,588),clamp(e.y+Math.sin(a)*4,89,302),e.size))break
  if(interrupt){e.tell=e.burst=e.lock=e.spin=0;e.stun=.4}
  sparks(e.x,e.y,ice)
 }
}
function itemTick(dt){
 if(r.egg&&p.hp<p.max&&dist(r.egg,p)<16){heal(1);delete r.egg;sparks(p.x,p.y,gold);if(r.clear)checkpoint()}
 if(r.clear||r.pending)return
 for(const k of ['quest','rgb','remote','solo','whey','safeDash'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt)
 for(const k of ['zone','puddle','smoke'])if(p[k]&&(p[k].life-=dt)<=0)p[k]=null
 if(p.sword&&(p.sword.next-=dt)<=0){
  itemArea(p.sword,62,8,sun);p.sword.next=.55
  if(!--p.sword.left)p.sword=null
 }
 if(has(62)&&!p.oguri&&r.mobs.filter(e=>e.hp>0).length===1){
  p.oguri=true;p.solo=6;sparks(p.x,p.y,gold)
 }
 if(p.fanRest>0&&(p.fanRest-=dt)<=0){p.fan=0;p.vented=false}
}
function finishItems(){
 for(const key in p.cool)if(p.cool[key]>0)p.cool[key]--
 if(linked('Bebida'))p.power=Math.min(100,p.power+15)
 if(has(61)&&!p.powered)p.fernet=true
 if(r.kind==='boss'&&linked('Comida'))heal(1)
 p.sword=p.zone=p.puddle=p.smoke=null
 p.quest=p.remote=p.rgb=p.solo=p.dice=0
}
function guide(b,dt){
 const q=nearest(b)
 if(!q)return
 const current=Math.atan2(b.vy,b.vx),target=angle(b,q)
 const change=Math.atan2(Math.sin(target-current),Math.cos(target-current))
 const turn=Math.min(dt*5,b.breaking?Infinity:b.remainingTurn)
 const a=current+clamp(change,-turn,turn)
 const speed=Math.hypot(b.vx,b.vy)
 b.vx=speed*Math.cos(a);b.vy=speed*Math.sin(a)
 b.remainingTurn-=Math.abs(a-current)
}
function mainImpact(b,e,base,killed){
 if(linked('Facu')&&++p.wallCount%4===0){
  const back=bullet(shots,e,angle(e,p),460,base*.5,ice,4,1.2)
  back.touched.add(e);back.wallPass=true
 }
 const group=b.volley
 if(!group.hit){
  group.hit=true
  if(has(63))p.streak=Math.min(5,p.streak+1)
  if(linked('Fede S')&&!p.finishBonus&&++p.chain>=3){
   p.finishBonus=true;p.power=Math.min(100,p.power+8)
  }
  if(has(59)&&++p.seeds%5===0){
   for(const sign of [-1,1])bullet(shots,e,group.a+sign*pi/2,330,b.base*.5,gold).touched.add(e)
  }
  if(has(8)&&b.boom)itemArea(e,65,8,gold)
  if(linked('Odella')&&p.walkCharge>=200){itemArea(e,75,5,ice);p.walkCharge=0}
 }
 if(b.crit&&linked('Colo')&&!p.rolled){p.guard=p.rolled=true}
 if(linked('Andy')&&++p.hitCount%4===0)p.zone={x:e.x,y:e.y,life:1.5}
 if(linked('Musical')&&++p.echo%3===0)bullet(shots,b.origin,group.a,420,b.d*.5,ice)
 if(has(70)&&killed)itemArea(e,55,b.base*.6,sun,e)
 if(has(30)&&!b.boosted){b.d*=1.4;b.boosted=true}
 if(b.crit&&has(22)&&!group.crits.has(e)){
  group.crits.add(e)
  if(++p.crits%12===0)heal(1)
 }
 if(has(5)&&!b.jumped){
  const q=nearest(e,e)
  if(q&&dist(e,q)<180){
   b.jumped=true;hit(q,3)
   fx.push({x:e.x,y:e.y,u:q.x,v:q.y,life:.13,c:teal})
  }
 }
 if(has(20))for(const sign of [-1,1])
  bullet(shots,e,Math.atan2(b.vy,b.vx)+sign*pi/2,238,base*.4,white,2,.75).touched.add(e)
}
