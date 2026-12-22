let inspect=0,tab=0,hoverPos=null
function title(){
 coverScene(false);gradient(0,140,252,210,'#0b041ace','#0b041a00')
 slash(35,33);tag('Ciudad de la Costa     /     04:45',58,29,ice)
 g.save();g.translate(35,97);g.transform(1,-.05,-.1,1,0,0)
 for(let [dy,c] of [[6,'#4b1034'],[3,'#eb5026'],[0,cream]])label('HODOR',0,dy,100,c,'left',249,'Cover',-.7)
 poly([[1,32],[229,32],[222,53],[0,53]],sun);label('LA BARBACOA',114,42,15,night,'center',211,'Head',4)
 g.restore()
 let y=db.save?165:178
 function opt(s,fn){
 let on=hot(33,y,187,28,fn)
 if(on){poly([[33,y],[219,y],[209,y+26],[33,y+26]],sun);slash(215,y+25,2)}
 else gradient(33,y,165,26,'#10051ebf','#10051e00')
 if(on)poly([[42,y+8],[48,y+13],[42,y+18]],night)
 head(s,on?55:42,y+13,15,on?night:cream,'left',158);y+=31}
 if(db.save)opt('Continuar · Piso '+(db.save.z+1),resume)
 opt('Nueva partida',()=>{hero=0;hard=false;mode('heroes')})
 opt('Archivo',()=>{page=0;filters={};filterField=null;inspect=sheet=0;mode('book')})
 opt('Cómo jugar',()=>{back='title';mode('help')})
 opt('Ajustes',()=>{back='title';mode('settings')})
 tag('Récord   '+db.best+'     /     Victorias   '+db.wins,35,339,dim)
 if(!storageOK)tag('Sin guardado local',603,339,red,'right')
}
function itemText(i,x,y,w){
 let s=items[i][1],words=s.split(' '),a='',b=''
 if(s.length<=30){label(s,x,y+5,11,cream,'center',w);return}
 for(let word of words){if(b||a.length+word.length>Math.ceil(s.length/2)+2)b+=' '+word;else a+=' '+word}
 label(a.trim(),x,y,11,cream,'center',w);label(b.trim(),x,y+14,11,cream,'center',w)
}
function linkPreview(id){
 const q=loot[id]
 if(q.kind==='Consumible')return [q.type+(q.owner==='—'?'':' · '+q.owner),'Uso único']
 const prev=q.kind==='Activable'?loot[slot(q.kind)]:null,owned=equipment().includes(id)
 const changes=[]
 for(const key of Object.keys(bonuses)){
   const matches=v=>v&&(v.owner===key||v.type===key)
   const before=p.links[key]||0
   const gain=matches(q)&&!owned?1:0
   const after=before+gain-(matches(prev)&&prev.id!==id?1:0)
   if(before>=3&&after<3)changes.push('Perdés '+bonuses[key][0])
   else if(before<3&&after>=3)changes.push('Activa '+bonuses[key][0])
 }
 const fields=[q.type,q.owner].filter(k=>k!=='—').map(k=>{
   if(!bonuses[k])return k
   const n=p.links[k]||0
   const next=n+(owned?0:1)-(prev&&prev.id!==id&&[prev.owner,prev.type].includes(k)?1:0)
   return k+' '+Math.min(n,3)+(next!==n&&n<3?' > '+Math.min(next,3):'')+'/3'
 })
 return [fields.join('   ·   '),changes.join('  /  ')]
}
function reward(){
 let shop=eventType==='shop',starter=eventType==='starter'
 pageHead(shop?hero===facu?'Autoservicio':'El puesto de Facu':starter?'Elegí tu primer objeto':eventType==='trial'?'Desafío superado':'Un regalo de los gurises',shop?'Tienda    /    '+p.money+' monedas':starter?'Cuenta suspendida    ·    Apelación':'Botín    /    Piso '+(run.z+1))
 const canRoll=has(57)&&p.reroll!==run.z
 choices.forEach((id,i)=>{
 const q=loot[id],tier=tiers[q.tier],cost=price(id)
 let x=26+i*199,c=tier.color,on=hot(x,89,189,208,()=>choose(i)),y=on?85:89
 plate(x,y,189,208,'#17132b',on?c:edge,9);g.save();g.clip();gradient(x,y,189,130,c+'2c',c+'00',true)
 for(let n=0;n<tier.marks;n++){
   const dx=x+12+8*n
   poly([[dx,y+10],[dx+3,y+14],[dx,y+18],[dx-3,y+14]],c)
 }
 tag(q.tier,x+14+tier.marks*8,y+14,c,'left',60)
 head(q.kind,x+179,y+14,11,c,'right',77)
 let cx=x+94,cy=y+49;glow(cx,cy,53,c+'49')
 for(let j=0;j<8;j++){let a=t*.14+j*pi/4;dot(cx+Math.cos(a)*36,cy+Math.sin(a)*32,1,c)}
 icon(id,cx,cy+Math.sin(2*t+i)*2,61);g.restore()
 head(q.name,cx,y+91,18,cream,'center',174)
 itemText(id,cx,y+111,171)
 const [traits,change]=linkPreview(id)
 line(x+18,y+135,x+171,y+135,edge,.7)
 label(traits,cx,y+(change?145:152),11,c,'center',172)
 if(change)head(change,cx,y+160,11,change.includes('Perdés')?red:ice,'center',174)
 plate(x+12,y+174,165,25,on?c:'#2d2644',c,4)
 head(swapId===id?'Confirmar cambio'+(shop?' · '+cost:''):shop?'Comprar   /   '+cost+' monedas':id===gambleId?'Probar suerte':q.kind==='Consumible'?'Guardar':has(id)?'Potenciar ×2':'Equipar',cx,y+186,12,on?night:c,'center')
 })
 if(canRoll)btn('R  /  Munchkin',26,311,132,30,reroll,true,ice)
 if(shop)btn('Salir',480,311,134,29,leaveOffer)
 else if(!starter)btn('Dejar',501,311,113,29,leaveOffer)
 const hint=swapId!=null?'Reemplazás '+items[slot(loot[swapId].kind)][0]:shop?'«'+dialogue()[1]+'»':starter?'Tres objetos distintos del mismo personaje activan su sinergia.':'Los consumibles se guardan en la ranura X.'
 label(hint,canRoll?319:starter?320:249,325,11,dim,'center',canRoll?300:starter?564:438)
}
function leaveOffer(){
 if(eventType!=='shop')r.paid=true
 delete run.offer;mode('play');checkpoint()
}
let sheet=0,filterField=null,filters={}
const facets={tier:'Rareza',type:'Tema',kind:'Uso',owner:'Afinidad'}
function filteredIds(){
 return activeIds.filter(i=>Object.entries(filters).every(([k,v])=>loot[i][k]===v))
}
function libraryFilters(){
 if(filterField){
   const k=filterField,values=[null,...new Set(activeIds.map(id=>loot[id][k]))]
   head('Filtrar por '+facets[k],26,144,16,gold)
   btn('Cancelar',504,128,110,26,()=>filterField=null)
   values.forEach((v,j)=>btn(v===null?'Todos':v==='—'?'Sin afinidad':v,26+j%4*148,165+Math.floor(j/4)*36,140,31,()=>{
     if(v===null)delete filters[k];else filters[k]=v
     filterField=null;sheet=0;inspect=filteredIds()[0]
   },(filters[k]??null)===v,ice))
   return
 }
 Object.entries(facets).forEach(([k,title],j)=>btn(filters[k]==='—'?'Sin afinidad':filters[k]||title+'  +',26+j*124,119,117,27,()=>filterField=k,!!filters[k],ice))
 btn('Limpiar',523,119,91,27,()=>{filters={};sheet=0;inspect=0})
}

function book(){
 pageHead('Archivo','La barbacoa',enterTitle)
 ;['Objetos','Logros','Mensajes'].forEach((s,i)=>btn(s,26+i*128,85,121,25,()=>{page=i;filterField=null;sheet=0;inspect=i?0:filteredIds()[0]},page===i))
 const ids=filteredIds()
 if(page===1||(!page&&!filterField)){
   const size=page?10:18,total=Math.max(1,Math.ceil((page?goals:ids).length/size))
   btn((sheet+1)+' / '+total+'   ›',413,85,87,25,()=>{
     sheet=(sheet+1)%total;inspect=page?sheet*size:ids[sheet*size]
   })
 }
 if(!page){
   libraryFilters()
   if(filterField)return
   tag(ids.filter(i=>db.seen[i]).length+' / '+ids.length+' vistos',613,98,ice,'right')
   if(!ids.length){head('Sin coincidencias',320,225,21,cream,'center');label('Cambiá un filtro o tocá Limpiar.',320,251,12,dim,'center');return}
   if(!ids.includes(inspect))inspect=ids[0]
   ids.slice(sheet*18,sheet*18+18).forEach((i,j)=>{
     let x=26+j%6*56,y=158+Math.floor(j/6)*60,seen=db.seen[i],on=hot(x,y,51,54,()=>inspect=i)
     plate(x,y,51,54,on?'#342747':'#19152c',inspect===i?gold:edge)
     if(seen){icon(i,x+25,y+25,40);rect(x+10,y+49,31,2,tiers[loot[i].tier].color)}
     else head('?',x+25,y+26,21,dim,'center')
   })
   plate(376,158,238,174)
   const known=db.seen[inspect],q=loot[inspect],c=tiers[q.tier].color
   if(known){
     tag(q.tier+' · '+q.kind,495,174,c,'center',211)
     glow(495,213,44,c+'44');icon(inspect,495,213,60)
     head(q.name,495,255,19,cream,'center',211)
     label(q.type+(q.owner==='—'?'':' · '+q.owner),495,274,11,c,'center',211)
     itemText(inspect,495,297,209)
   }else{
     head('?',495,212,56,edge,'center');head('Sin descubrir',495,260,20,gold,'center')
     label(inspect in locks?goals[locks[inspect]][1]:'Encontralo durante una partida.',495,291,11,dim,'center',209)
   }
 }else if(page===1){
 tag(Object.keys(db.ach).length+' / '+goals.length+' logros',613,98,ice,'right')
 goals.forEach(([name,task,reward],i)=>{if(Math.floor(i/10)!==sheet)return;let x=26+Math.floor(i%10/5)*299,y=122+i%5*44
 let ok=db.ach[i];plate(x,y,288,40,ok?'#1c2930':'#171326',ok?'#39645a':edge,4)
 head(ok?'✓':num(i+1),x+18,y+20,15,ok?ice:dim,'center')
 head(name,x+37,y+12,12,ok?ice:cream,'left',138)
 label(reward,x+277,y+12,9,ok?gold:dim,'right',96);label(task,x+37,y+28,10,dim,'left',236)})
 }else{
 memories.forEach(([s],i)=>btn((i+1)+'   /   '+s,26,124+i*43,158,35,()=>inspect=i,i===inspect))
 plate(197,124,417,207)
 if(db.memories&(1<<inspect))chat(inspect,211,140,385)
 else{creature(true,inspect,402,195,104);head('Vencé a cualquiera de los dos jefes del piso '+(inspect+1),404,274,16,gold,'center',370);label('Recuperá los mensajes de ese piso.',404,299,11,dim,'center')}
 }}
function chat(i,x,y,w){
 tag(memories[i][0],x,y+1)
 memories[i].slice(1).forEach((s,j)=>{
 let k=s.indexOf(' '),yy=y+25+j*25;head(s.slice(0,k),x,yy,11,s.startsWith('Hodor')?ice:gold)
 label(s.slice(k).trim(),x+49,yy,11.3,cream,'left',w-48)
 })
}
function settings(){
 pageHead('Ajustes','Preferencias',()=>mode(back))
 for(let [j,[a,b,k]]of [['Reloj en partida','Mostrá el tiempo transcurrido junto al mapa','showTime'],['Música y efectos','M para silenciar en cualquier momento','sound'],['Movimiento de cámara','Sacudidas al recibir daño o activar el poder','shake'],['Ayuda en pantalla','Muestra los controles durante la partida','tips']].entries()){
 let y=84+j*51;plate(26,y,588,46);head(a,42,y+14,15);label(b,42,y+32,11,dim)
 btn(db[k]===false?'Apagado':'Encendido',477,y+7,122,32,()=>{db[k]=db[k]===false;save()},db[k]!==false,ice)}
 btn(screenLabel(),26,298,179,32,fullscreen)
 btn('Banda sonora',216,298,141,32,showAlbum,true,ice)
 label(storageOK?'Guardado automático local':'El navegador no permite guardar',614,315,11,dim,'right')
}
function help(){
 pageHead('Cómo jugar','Manual de supervivencia',()=>mode(back))
 btn('Bestiario',409,24,112,26,()=>{beast=0;mode('bestiary')},true,ice)
 let guides=[['Movimiento','W A S D','Arrastrá a la izquierda.'],['Puntería','Flechas / mouse','Arrastrá a la derecha.'],['Esquive','Espacio','Atravesá disparos.'],['Poder','Q','Activá con la barra llena.'],['Interactuar','E','Hablá o comprá.'],['Acariciar','C','También podés tocar al gato.'],['Objetos','R / X','Activar / consumir.'],['Pausa y mapa','P / Esc','Consultá las rutas y el equipo.']]
 guides.forEach(([n,k,d],i)=>{let y=99+i*31;line(26,y+16,351,y+16,edge,.6);head(n,26,y,12);label(k,130,y,11,gold);label(d,212,y,10,dim,'left',140)})
 plate(371,88,243,246);tag('Objetivo',390,108);head('Recuperá tu cuenta',390,131,20)
 ;[...(hero===facu?['Mantené y soltá para patear.','Recogé la pelota o llamala con Q.']:['Disparás solo. Si apuntás vos, cada','tercer tiro perfora y pega más fuerte.']),'','Pasá por una bala o un enemigo con','el dash para devolver una ráfaga.','Las paredes frenan los disparos.','','Vencé a los jefes de los cinco pisos.','Sumá gatos en las salas de amigos.','Tus logros se guardan entre partidas.'].forEach((s,j)=>label(s,390,158+j*16,11,cream,'left',207))
}
let beast=0
function bestiary(){
 pageHead('Bestiario','Cómo jugar    /    Enemigos comunes',()=>mode('help'))
 const ids=rivals.map((_,k)=>k).filter(k=>k!==6)
 ids.forEach((k,i)=>{
   const x=26+i%4*80,y=89+Math.floor(i/4)*82
   const hover=hot(x,y,74,76,()=>beast=k)
   plate(x,y,74,76,k===beast?'#382338':'#161226',k===beast?gold:hover?cream:edge,6)
   creature(false,k,x+37,y+30,46)
   head(rivals[k][1],x+37,y+63,11,k===beast?gold:cream,'center',68)
 })
 const [,name,attack,tactic]=rivals[beast]
 plate(354,89,260,240,'#151124fa',edge)
 glow(484,138,62,'#ff685331')
 creature(false,beast,484,136,80)
 head(name,484,191,21,gold,'center')
 function wrapHint(text,y,color){
   const words=text.split(' ')
   let row=''
   for(const word of words){
     if((row+word).length>37){
       label(row.trim(),484,y,12,color,'center',236);y+=15;row=''
     }
     row+=word+' '
   }
   label(row.trim(),484,y,12,color,'center',236)
 }
 wrapHint(attack,219,cream)
 tag('Cómo enfrentarlo',484,265,ice,'center')
 wrapHint(tactic,285,cream)
}
function pause(){
 pageHead('En pausa',zones[run.z][0]+'   /   '+clock())
 btn('Continuar',465,25,148,31,()=>mode('play'),true)
 btn(screenLabel(),265,25,185,31,fullscreen)
 ;['Equipo','Mapa','Ayuda','Ajustes','Menú principal'].forEach((s,i)=>btn(s,26,90+i*41,132,34,()=>{if(i<2){tab=i;inspect=0}else if(i===4)enterTitle();else{back='pause';mode(i===2?'help':'settings')}},i===(tab===2?0:tab),ice))
 label('Puntaje   '+run.score,26,311,11,dim);label('Bajas   '+p.kills,26,329,11,dim)
 plate(171,90,443,242)
 if(tab===2){
  const groups=Object.keys(bonuses).sort((a,b)=>Number(b===p.lastLost)-Number(a===p.lastLost)||(p.links[b]||0)-(p.links[a]||0))
  const pages=Math.ceil(groups.length/4)
  if(inspect>=pages)inspect=0
  head('Sinergias',189,110,18)
  label('Tres piezas distintas',295,110,11,dim)
  btn((inspect+1)+' / '+pages+'   ›',502,98,94,25,()=>inspect=(inspect+1)%pages)
  groups.slice(inspect*4,inspect*4+4).forEach((k,i)=>{
    const y=137+i*49,active=linked(k),bag=equipment()
    const ids=activeIds.filter(id=>loot[id].kind!=='Consumible'&&[loot[id].owner,loot[id].type].includes(k))
    const objects=ids.filter(id=>bag.includes(id)===active).map(id=>loot[id].name)
    head(k+'   /   '+bonuses[k][0],189,y,13,active?ice:gold,'left',302)
    head(active?'Activa':(p.lastLost===k?'Perdida · ':'')+(p.links[k]||0)+'/3',593,y,12,active?ice:p.lastLost===k?red:cream,'right')
    label(bonuses[k][1],189,y+14,10.8,cream,'left',403)
    label((active?'Equipado · ':'Te faltan · ')+objects.join('  /  '),189,y+27,10,dim,'left',403)
    if(i<3)line(189,y+36,594,y+36,edge,.6)
  })
  return
 }
 if(tab===1){mapView(190,109,400,163,true);if(has(11))label('Jefe detectado · '+bossName(),390,282,11,gold,'center');tag('Tu posición',195,305,ice);tag('Jefe',310,305,red);tag('Visitada',386,305,dim);tag('Especial',500,305,gold);return}
 let list=equipment();if(inspect>=list.length)inspect=0
 head(heroes[hero][0],189,112,18);btn('Sinergias  ›',499,98,98,25,()=>{tab=2;inspect=0},false,ice);label(p.cats.map(k=>cats[k]).join(' + '),486,112,10,ice,'right',125)
 if(list.length>24)btn('Página '+(1+Math.floor(inspect/24)),281,98,74,25,()=>inspect=(Math.floor(inspect/24)+1)*24>=list.length?0:(Math.floor(inspect/24)+1)*24)
 list.forEach((id,j)=>{if(Math.floor(j/24)!==Math.floor(inspect/24))return;let x=189+j%8*51,y=132+Math.floor(j%24/8)*46,on=hot(x,y,45,42,()=>inspect=j)
 plate(x,y,45,42,'#271f3e',inspect===j?gold:on?ice:tiers[loot[id].tier].color);icon(id,x+22,y+20,32);if(has(id)>1)label('×'+has(id),x+43,y+35,10,white,'right')})
 let id=list[inspect]
 if(id==null)return
 const q=loot[id],c=tiers[q.tier].color
 head(q.name,190,282,15,c,'left',195)
 label(q.tier+' · '+q.type+' · '+(id===54?'Marca':q.kind),597,282,10,c,'right',201)
 const waitFor=q.kind==='Activable'?slotWait(id):0
 label(q.text,190,300,11,white,'left',waitFor?314:405)
 if(waitFor)head(waitFor==='PISO'?'Próximo piso':waitFor+' sala'+(waitFor===1?'':'s'),595,300,11,gold,'right')
 const details=[q.owner,q.type].filter(k=>bonuses[k]&&q.kind!=='Consumible')
  .map(k=>k+' '+Math.min(3,p.links[k]||0)+'/3'+(linked(k)?' · '+bonuses[k][0]:''))
 const match=combos.find(([ids])=>ids.includes(id))
 if(match)details.push(match[1]+' '+match[0].filter(has).length+'/'+match[0].length)
 label(details.join('    /    ')||(q.owner!=='—'?q.owner:''),190,318,11,ice,'left',407)
}
function dialog(){
 rect(0,0,640,360,'#080519bd');plate(92,77,456,211,night,'#b89467',12)
 if(state==='confirm'){tag('Partida guardada',119,106);head('¿Empezar de nuevo?',119,142,29);label('Se pierde la partida en curso. Conservás el archivo y los logros.',119,182,12,dim,'left',403);btn('Cancelar',119,225,158,35,()=>mode('heroes'));btn('Nueva partida',290,225,230,35,start,true);return}
 const talk=dialogue()
 actor(1,167,260,154);tag('Odella    /    Trato opcional',241,105)
 head('Cardio por contrato',241,132,23)
 label('«'+talk[1],241,160,13,cream,'left',279);label(talk[2]+'»',241,177,13,cream,'left',279)
 label('Hamburguesa al terminar · +1 vida máx. y curás 4',241,205,11,ice,'left',283)
 btn(hero===belen?"Deal!":talk[3],241,230,138,32,()=>{p.deal=1;r.paid=true;checkpoint();mode('play');toast(hero===belen?"You owe me a burger!":talk[4])},true)
 btn(hero===belen?'Maybe later':'Después veo',387,230,137,32,()=>mode('play'))
}
function ending(){
 let win=state==='win',all=p.cats.length===3,cl=win?gold:red
 if(win){nocturna();gradient(0,0,465,360,'#0a0319ff','#0a071b55');actor(heroSprite(hero),455,298,141,-1);p.cats.forEach((id,i)=>kitty(391+i*58,305,id,51,i?-1:1))}
 else{field(run.z);rect(0,0,640,360,'#0b041dca');glow(473,171,170,'#ff323652');creature(true,bossArt(),466,178,244);motes(red)}
 tag(win?'Apelación aceptada   /   Final '+(hard?'III':all?'II':'I'):'Se terminó la partida',35,57,cl)
 head(win?hard?'Sin apelación':all?'El emperador':'Una más y cierro':'Cuenta suspendida',34,100,37,cream,'left',332)
 let copy=win?hard?['El tribunal te pide que moderes el servidor.','Fahrmut abandonó Mafia.']:all?['Julio César pisa Enter.','Se archivan todas las denuncias.']:['Te devuelven la cuenta. Odella ya está en Mafia.','«Nos jugamos al menos un lolcito»']:['«¿Probaste con otra cuenta?»','«Me banearon las cuentas asociadas a ese mail»']
 copy.forEach((s,i)=>label(s,36,148+20*i,13,i?ice:cream,'left',314))
 line(36,199,329,199,edge)
 ;[['Piso',run.z+1],['Bajas',p.kills],['Tiempo',clock()],['Puntos',run.score]].forEach(([s,n],i)=>{tag(s,36+76*i,218,dim);head(String(n),36+76*i,239,19)})
 btn('Otra partida',35,280,164,35,()=>mode('heroes'),true);btn('Menú',209,280,109,35,enterTitle)
}
function draw(){
 syncScreen()
 buttons=[]
 if(state==='title')title()
 else if(state==='heroes')drawHome()
 else if(state==='choice')reward()
 else if(state==='pause')pause()
 else if(state==='book')book()
 else if(state==='help')help()
 else if(state==='bestiary')bestiary()
 else if(state==='settings')settings()
 else if(state==='album')drawAlbum()
 else if(state==='dead'||state==='win')ending()
 else if(state==='play')arena()
 else {coverScene();dialog()}
 if(normalProfile&&state==='title')tag('Debug   /   sin guardado',611,340,gold,'right')
 if(ttl>0&&['play','heroes','choice','title'].includes(state)){
 let y=state!=='play'?2:r.clear?280:46
 if(state==='play'&&!r.clear&&(r.pending||notice.startsWith('Eliminá')||notice.startsWith('Oleada')||notice===bossName()))return
 if(inHub()&&y>200)y=278
 if(state==='play'&&r.kind==='boss'&&r.clear)return
 const width=state==='play'&&!r.clear?276:352
 g.save();g.globalAlpha=Math.min(1,ttl*3);plate(320-width/2,y,width,21,'#0e0b1af2','#725378')
 label(notice,320,y+10,10.5,cream,'center',width-15);g.restore()
 }
}
const wide=document.getElementById?.('wide')
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
function screenLabel(){return isFull()?'Salir de pantalla completa':'Pantalla completa'}
function syncScreen(){
 if(!wide)return
 const view=state==='title'||state==='play'?state:'other'
 if(wide.parentNode.dataset.screen!==view)wide.parentNode.dataset.screen=view
}
function screenChanged(){
 if(!wide)return
 const label=screenLabel()
 wide.querySelector('span').textContent=label
 wide.setAttribute('aria-label',label)
 wide.setAttribute('aria-pressed',String(isFull()))
 wide.querySelector('path').setAttribute('d',isFull()
   ?'M9 3V9H3 M21 9H15V3 M15 21V15H21 M3 15H9V21'
   :'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15')
 if(!isFull()){try{screen.orientation?.unlock?.()}catch{}}
}
let hintTimer
function screenHint(message){
 const hint=document.getElementById('hint')
 hint.textContent=message
 clearTimeout(hintTimer)
 hintTimer=setTimeout(()=>hint.textContent='',6500)
}
async function fullscreen(){
 const root=document.documentElement
 const enter=root.requestFullscreen||root.webkitRequestFullscreen
 const exit=document.exitFullscreen||document.webkitExitFullscreen
 try{
   if(isFull()){await exit.call(document);return}
   if(!enter)throw Error()
   await enter.call(root,{navigationUI:'hide'})
 }catch{
   const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
   screenHint(standalone()?'Ya estás en modo aplicación. Girá el dispositivo para jugar.':
     apple?'En Safari, tocá Compartir → Agregar a inicio. Abrí el juego desde ese ícono.':
     touch?'Abrí el enlace en el navegador y elegí Agregar a pantalla principal en el menú.':
     'El navegador bloqueó la pantalla completa. Usá la opción Pantalla completa de su menú.')
   return
 }
 if(touch&&isFull()){
   try{await screen.orientation?.lock?.('landscape')}catch{}
 }
}
if(wide){
 wide.onclick=()=>{wake();wide.blur();fullscreen()}
 document.addEventListener('fullscreenchange',screenChanged)
 document.addEventListener('webkitfullscreenchange',screenChanged)
 screenChanged()
}
function point(e){let b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*640/b.width,y:(e.clientY-b.top)*360/b.height}}
function over(o){return buttons.findIndex(b=>o.x>=b.x&&o.y>=b.y&&o.x<=b.x+b.w&&o.y<=b.y+b.h)}
function click(i){if(wait>0||!buttons[i])return;tone(385,.085);buttons[i].fn()}
let screenPointer=null
cv.onpointerdown=e=>{
 e.preventDefault();wake()
 if(e.pointerType==='mouse')cv.focus({preventScroll:true})
 cv.setPointerCapture(e.pointerId)
 if(e.pointerType!=='mouse')touch=true
 let o=point(e),i=over(o)
 if(state==='title'&&o.x>28&&o.x<293&&o.y>42&&o.y<150){debugTap();return}
 if(i>=0){
   if(buttons[i].fn===fullscreen&&e.pointerType!=='mouse'){
     if(wait<=0)screenPointer=e.pointerId
   }else click(i)
   return
 }
 if(state==='heroes'){
  if(wait<=0&&!casa.list&&!casa.talk){
   walkHome(casa.cx+(o.x-320)/1.2,casa.cy+(o.y-187)/1.2)
   if(e.pointerType!=='mouse')sticks.left={id:e.pointerId,...o,a:o.x,b:o.y}
  }
  return
 }
 if(state!=='play')return
 if(r.clear){
  let nearestPet,limit=inHub()?24:17
  for(let q of pets){
   let d=Math.hypot(o.x-q.x,o.y-q.y+(inHub()?17:10))
   if(d<limit){nearestPet=q;limit=d}
  }
  if(nearestPet){pet(nearestPet);return}
 }
 if(e.pointerType!=='mouse')sticks[o.x<320?'left':'right']={id:e.pointerId,...o,a:o.x,b:o.y}
 else {aim=o;held=true}
 if(e.pointerType==='mouse'||o.x>=320)prepareKick(e.pointerType==='mouse'?angle(p,o):null)
}
cv.onpointermove=e=>{
 const o=point(e)
 if(e.pointerType==='mouse'){
  const i=over(o)
  if(i>=0&&state!=='play')cursor=i
  cv.style.cursor=i>=0?'pointer':state==='play'?'crosshair':'default'
 }
 aim=o;for(let s of Object.values(sticks))if(s.id===e.pointerId){
  Object.assign(s,o)
  const dx=o.x-s.a,dy=o.y-s.b,l=Math.hypot(dx,dy)
  if(l>28){s.a=o.x-dx*28/l;s.b=o.y-dy*28/l}
 }}
cv.onpointerup=cv.onpointercancel=e=>{
 if(e.type==="pointerup"&&e.pointerType!=="mouse")wake()
 if(e.pointerId===screenPointer){
   screenPointer=null
   if(e.type==='pointerup'&&buttons[over(point(e))]?.fn===fullscreen)fullscreen()
 }
 if(e.type==='pointerup'&&e.pointerType==='mouse'&&held&&state==='play'&&hero===facu&&p.kickAim!=null){
   p.kickAim=angle(p,point(e))
 }
 if(e.type==='pointercancel'&&state==='play'&&(held||sticks.right?.id===e.pointerId)){p.kickAim=null;p.charge=0}
 held=false;for(let k in sticks)if(sticks[k].id===e.pointerId)delete sticks[k]}
function stopGame(){tab=0;inspect=0;mode('pause')}
window.onkeydown=e=>{
 let k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey||e.altKey)return
 if((state==='heroes'&&k==='tab')||k.startsWith('arrow')||k===' '||k==='enter')e.preventDefault()
 if(e.target===wide&&['enter',' '].includes(k)){wide.click();return}
 if(e.repeat)return;keys[k]=true;wake()
 if(k==='f')return fullscreen()
 if(k==='m')return sound()
 if(state==='heroes'){if(k==='tab')e.preventDefault();return homeKey(k)}
 if(state==='play'){
 if(k.startsWith('arrow'))prepareKick(Math.atan2(+!!keys.arrowdown-!!keys.arrowup,+!!keys.arrowright-!!keys.arrowleft))
 if(k===' ')dash()
 if(k==='e')act()
 if(k==='c')pet()
 if(k==='q')special()
 if(k==='r'||k==='x')useItem(k==='x')
 if(k==="p"||k==="escape"){if(memoOpen)memoOpen=false;else stopGame()}
 if(k==='tab'){e.preventDefault();stopGame();tab=1}
 return}
 if(state==='choice'&&k==='r')return reroll()
 if(k==='escape'||k==='p'){
 if(state==='choice'&&swapId!=null){swapId=null;ttl=0;return}
 if(state==='choice'&&eventType==='shop')return leaveOffer()
 if(state==='pause'||state==='deal')mode('play')
 else if(['help','settings'].includes(state))mode(back)
 else if(state==='album')mode('settings')
 else if(state==='bestiary')mode('help')
 else if(state==='confirm')mode('heroes')
 else if(state!=='choice')mode('title')
 return}
 if(state==='choice'&&['1','2','3'].includes(k))click(+k-1)
 if(k==='enter'||k===' ')click(cursor)
 if(buttons.length&&k.startsWith('arrow'))cursor=(cursor+buttons.length+(['arrowdown','arrowright'].includes(k)?1:-1))%buttons.length
}
window.onkeyup=e=>keys[e.key.toLowerCase()]=false
document.addEventListener?.('visibilitychange',()=>{
 if(document.hidden&&state==='play')stopGame()
 music()
})
window.onblur=()=>{keys={};sticks={};held=false;if(state==='play')stopGame()}
let last=0
function frame(now){let dt=Math.min(.06,(now-last)/1000);last=now;t+=dt;ttl-=dt;wait-=dt;music()
 while(dt>.00001){let d=Math.min(.012,dt);if(state==='heroes')updateHome(d);else update(d);dt-=d}
 draw();requestAnimationFrame(frame)}
function load(){
 let all=[...walkArt,standingArt,kickArt,kitSheet,newDuo,houseArt,cover,worlds,grill,objects,fiends,chiefs,party,salon,crew,jedi,duo,banda,fedec,fedes,mafiaItems,donutRobe,sandals]
 rect(0,0,640,360,night);head('HODOR',320,160,36,gold,'center');tag('Encendiendo la barbacoa',320,203,cream,'center');stat(222,227,196,all.filter(a=>a.naturalWidth).length/all.length,ice)
 if(all.every(a=>a.complete&&a.naturalWidth)){document.fonts.ready.then(()=>requestAnimationFrame(frame))}
 else if(all.some(a=>a.complete&&!a.naturalWidth)){label('No se cargó el arte. Volvé a abrir el juego.',320,260,12,red,'center')}
 else requestAnimationFrame(load)
}
touch=matchMedia('(pointer:coarse)').matches
document.fonts.load('12px Cover');document.fonts.load('12px Body');load()
