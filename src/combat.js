function mapView(x,y,w,h,large=false){
 const a=run.rooms,X=a.map(q=>q.x),Y=a.map(q=>q.y),minX=Math.min(...X),minY=Math.min(...Y)
 let dx=Math.max(...X)-minX,dy=Math.max(...Y)-minY,s=large?Math.min((w-60)/dx,(h-23)/dy):Math.min(w/dx,h/dy)
 function pos(q){return [x+w/2+(q.x-minX-dx/2)*s,y+h/2+(q.y-minY-dy/2)*s]}
 for(let q of a)for(let j of q.links)if(j>=0)line(...pos(q),...pos(a[j]),large?'#655878':'#847e93',large?2:1)
 for(let q of a){let [u,v]=pos(q),c=q===r?ice:q.kind==='boss'?red:q.clear?dim:q.kind==='fight'?'#8d86af':gold
 if(large){let name=q===r?'Estás acá':q.kind==='fight'&&!q.seen?'Combate':kinds[q.kind]
 plate(u-25,v-10,50,20,c,night,3);head(name,u,v,10,night,'center',46)}
 else {let d=q===r?3:2;rect(u-d,v-d,d*2,d*2,c);if(q===r)ringAt(u,v,4.6,cream,.55)}}
}
// Las guías se cierran hacia el centro. El borde exterior delimita el daño.
const danger='#ff3159',ember='#ff8740',flare='#fff6b2'
function laneFX(h,vertical){
 const w=vertical?270:584,progress=clamp(1-h.delay/h.warning,0,1)
 const active=h.delay<=0
 g.save()
 if(vertical){g.translate(h.x,60);g.rotate(pi/2)}else g.translate(28,h.y)
 const heat=g.createLinearGradient(0,-16,0,16)
 heat.addColorStop(0,'#ff365889');heat.addColorStop(.5,'#49062387');heat.addColorStop(1,'#ff365889')
 rect(0,-16,w,32,heat)
 for(const sign of [-1,1]){
  const y=sign*16
  line(0,y,w,y,'#260b24',3.2)
  line(0,y,w,y,active?gold:danger,1.65)
  for(let x=3;x<w-9;x+=14){
    line(x,y-sign*1.8,x+4,y-sign*5.8,'#ffb167bb',1.6)
    if(x%42===3)line(x,y,x+9,y,flare,1.4)
  }
  if(!active){
   const edge=sign*(14-progress*14)
   line(0,edge,w,edge,'#ffb659ce',1.1)
   for(let x=18;x<w;x+=48){
    const v=sign*(11-8*progress)
    poly([[x-4,v],[x,v-sign*3],[x+4,v]],null,flare,1.3)
   }
  }
 }
 if(active){
   rect(0,-15,w,30,'#ff174aa0')
   line(0,0,w,0,'#ff622c',18);line(0,0,w,0,flare,6)
   for(let j=0;j<w;j+=9){
     const y=9*Math.sin(j*13+t*37)
     line(j,y,j+8,9*Math.sin((j+9)*13+t*37),white,1.3)
   }
 }else{
   for(let x=42;x<w;x+=144){
    g.save();g.translate(x,0);g.rotate(-vertical*pi/2)
    poly([[-9,7],[0,-9],[9,7]],'#380b22',ember,1)
    rect(-1,-3,2,5,flare);rect(-1,3,2,2,flare)
    g.restore()
   }
 }
 g.restore()
}
function hazardFX(){
 const h=r.hazard
 if(!h||r.clear)return
 laneFX(h,h.vertical)
 if(h.cross)laneFX(h,!h.vertical)
 if(h.delay>0){
   ringAt(h.x,h.y,12,night,3)
   ringAt(h.x,h.y,12,flare,2,1-h.delay/h.warning)
 }
}
function chargeFX(e){
 const w=e.range,s=e.size+6,progress=1-e.tell/e.warning
 if(!w)return
 g.save();g.translate(e.x,e.y);g.rotate(e.a)
 gradient(0,-s,w,2*s,'#e2284d22','#f1423677')
 for(const y of [-s,s]){
   line(0,y,w,y,'#320822',3)
   line(0,y,w,y,ember,1.4)
   line(0,y,w*progress,y,flare,2)
 }
 for(let x=(progress*52)%26;x<w-10;x+=26){
  const pts=[[x,-7],[x+7,0],[x,7]]
  poly(pts,null,'#460a2e',4);poly(pts,null,gold,2)
 }
 if(e.k===7)for(let x=14;x<w-8;x+=26){
   poly([[x+5,-4],[x,0],[x+5,4]],null,cream,1.5)
 }
 if(e.k===9)for(const side of [-1,1])for(let x=36;x<w;x+=72){
   line(x,side*s,x,side*(s+13),danger,2)
   dot(x,side*(s+13),3,gold)
 }
 g.beginPath();g.arc(w,0,s,-pi/2,pi/2);g.strokeStyle=ember;g.lineWidth=1.5;g.stroke()
 ringAt(w,0,6,cream,1.4,progress);dot(w,0,2,flare)
 g.restore()
}
// Dos siluetas con centro luminoso. Se guarda la textura para los anillos densos.
const ammunition=[]
function ammoTexture(fast){
 const k=+fast
 if(ammunition[k])return ammunition[k]
 const canvas=document.createElement('canvas')
 canvas.width=120;canvas.height=84
 const c=canvas.getContext('2d')
 c.scale(3,3);c.translate(26,14)
 const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=color;c.fill()}
 const aura=c.createRadialGradient(0,0,2,0,0,13)
 aura.addColorStop(0,'#ff5358bb');aura.addColorStop(1,'#ff124500')
 disc(0,0,13,aura)
 const trail=c.createLinearGradient(-25,0,1,0)
 trail.addColorStop(0,'#ee134000');trail.addColorStop(1,'#ff4239ee')
 c.fillStyle=trail;c.beginPath();c.moveTo(fast?-25:-17,0);c.lineTo(0,-4.8);c.lineTo(0,4.8);c.fill()
 if(fast){
  for(const [size,color] of [[6.2,'#280929'],[5,ember],[3,flare]]){
   c.beginPath();c.moveTo(size*1.2,0);c.lineTo(-1,-size);c.lineTo(-size*1.55,0);c.lineTo(-1,size);c.closePath()
   c.fillStyle=color;c.fill()
  }
 }else{
  disc(0,0,6,'#320a2b');disc(0,0,5,danger);disc(.7,0,3.8,'#ff7954');disc(1,0,2.7,flare)
 }
 disc(1,-1,1.35,'#fff')
 ammunition[k]=canvas
 return canvas
}
function enemyShot(b){
 if(!document.createElement){dot(b.x,b.y,b.size,danger);return}
 g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx))
 if(b.reverse>0){
   g.beginPath();g.arc(0,0,8,-pi/2,pi/2);g.strokeStyle=gold;g.lineWidth=1.5;g.stroke()
   poly([[-8,-3],[-12,0],[-8,3]],null,cream,1.3)
 }
 if(b.curve){
   const side=Math.sign(b.curve)
   poly([[-16,side*6],[-10,side*2],[-4,0]],null,ember,1.8)
 }
 g.drawImage(ammoTexture(b.vx*b.vx+b.vy*b.vy>=165*165),-26,-14,40,28)
 g.restore()
}
function drawEnemy(e){
 let boss=e.k===6,z=run.z,s=boss?77:e.pup?20:e.k===2?39:32
 let y=e.y+Math.sin(t*4+e.seed)*(boss||[1,3,4].includes(e.k)?2:1)
 shadow(e.x,e.y+s*.4,s*.39)
 if(boss||e.flash>0)glow(e.x,y,s*.85,e.flash>0?'#ffd75399':zones[z][3]+'77')
 let id=boss?bossArt(e.awake):e.k
 creature(boss,id,e.x,y,s,boss?1:e.x>p.x?-1:1)
 if(e.flash>0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;creature(boss,id,e.x,y,s,boss?1:e.x>p.x?-1:1);g.restore()}
 enemyTell(e)
 if(e.exposed>0){
   const d=s*.51
   for(const a of [-1,1])for(const b of [-1,1]){
     const x=e.x+a*d,v=y+b*d
     poly([[x-a*6,v],[x,v],[x,v-b*6]],null,ice,1.6)
   }
   stat(e.x-12,y+d+3,24,e.exposed/3.5,ice)
 }
 if(e.volley>0){
   const count=6+z+(hard?2:0),radius=31+9*e.volley/.58
   ringAt(e.x,e.y,radius,'#ff4679ad',1.3)
   for(let i=0;i<count;i++){
    const a=e.volleyAngle+T*i/count
    const x=e.x+radius*Math.cos(a),v=e.y+radius*Math.sin(a)
    line(x,v,x+6*Math.cos(a),v+6*Math.sin(a),gold,1.6)
    dot(x,v,2.4,danger);dot(x,v,1.25,cream)
   }
 }
 if(e.gate>0||e.stun>0)ringAt(e.x,e.y,s*.55,ice,2)
 if(!boss&&e.hp<e.max)stat(e.x-10,e.y-s*.56,20,e.hp/e.max,red)
}
function exits(){
 if(!r.clear)return
 if(inHub()){
 let i=r.links.findIndex(k=>k>=0)
 plate(276,108,81,22,'#081724e9',ice);head('Salir',316,119,13,ice,'center')
 hot(265,99,103,50,()=>enter(r.links[i],i));glow(316,153,49,'#00d2ff4a');return}
 r.links.forEach((j,i)=>{
 if(j<0)return
 let q=run.rooms[j],c=q.kind==='boss'?red:q.clear?dim:q.kind==='fight'?cream:gold
 let x=[596,320,44,320][i],y=[187,313,187,61][i]
 glow(x,y,38,c+'50')
 plate(x-31,y-10,62,20,'#0d0b1af5',c,4);head(kinds[q.kind],x,y,10.5,c,'center',56)
 g.save();g.translate(x,y);g.rotate(i*pi/2);g.translate((i%2?12:34)+Math.sin(t*4)*1.4,0);poly([[0,-5],[6,0],[0,5]],c);g.restore()
 hot(x-36,y-17,72,34,()=>enter(j,i))
 })
}
function heart(x,y,c){
 const rim=[[1,0],[3,-2],[5,-2],[6,0],[6,2],[0,7],[-6,2],[-6,0],[-5,-2],[-3,-2],[-1,0]]
 g.save();g.translate(x,y-2)
 poly(rim.map(([a,b])=>[a,b+1.6]),'#3b132e','#11091e',2)
 poly(rim,c)
 poly([[-6,1],[0,4],[6,1],[0,7]],'#2d07254a')
 rect(-4,-1,3,1.5,'#ffffff97');rect(-5,.5,1.5,1.5,'#ffffff66')
 g.restore()
}
function frameHUD(x,y,w,h,c=edge){
 plate(x,y+2,w,h,'#090619bd',null,7)
 plate(x,y,w,h,'#100d20f5',c,7)
 line(x+7,y+1,x+w-1,y+1,'#ffffff22',1)
}
function vitalHUD(){
 frameHUD(7,5,202,40,p.hp<=2?red:'#836181')
 const gap=Math.min(15,117/Math.max(1,p.max-1))
 for(let i=0;i<p.max;i++){g.save();g.translate(20+i*gap,17);g.scale(Math.min(1,gap/14),1);heart(0,0,i<p.hp?'#ff485e':'#493852');g.restore()}
 head(p.hp+'/'+p.max,170,18,13,cream,'right',24)
 line(175,11,175,25,edge,1)
 poly([[181,13],[187,11],[193,13],[192,20],[187,24],[182,20]],p.shield?'#20535e':night,p.shield?ice:edge)
 head(String(p.shield),187,18,11,p.shield?ice:dim,'center',10)
 dot(19,34,6,'#af5736');dot(19,33,5.4,gold);dot(19,33,3.7,'#bc6929')
 rect(18,30,2,6,cream);head(String(p.money),29,34,12,gold,'left',20)
 const links=Object.keys(bonuses).filter(linked)
 if(links.length){
   ringAt(55,33,3.6,ice,1.6);ringAt(60,33,3.6,ice,1.6)
   head(String(links.length),68,34,11,ice)
 }
 if(touch){
   head(heroes[hero][0],199,34,11,cream,'right',96)
 }else{
   for(const [x,w,k,v,c] of [[94,49,'Q',p.power/100,ice],[166,34,'ESP',1-p.dc/dashCD(),sun]]){
     head(k,x-3,34,9,c,'right')
     rect(x,31,w,5,'#382d4c');rect(x,31,w*clamp(v,0,1),5,c)
     rect(x,31,w*clamp(v,0,1),1,'#ffffff77')
   }
 }
}
function stageHUD(){
 const z=run.z,boss=r.kind==='boss'
 poly([[223,0],[417,0],[407,29],[392,41],[248,41],[233,29]],'#0f0b1eec','#75516a')
 line(261,41,379,41,gold,1.3)
 head(num(z+1),249,16,20,gold,'center')
 line(264,7,260,24,edge,1.5)
 head(zones[z][0],331,15,16,cream,'center',132)
 const what=r.clear?inHub()?'Base':boss?'Piso superado':kinds[r.kind]:boss?'Jefe de piso':'Oleada '+Math.max(1,r.wave+(r.pending?1:0))+' / '+(r.kind==='trial'?3:2)
 tag(what,320,31,gold,'center',132)
 if(db.showTime){frameHUD(423,11,43,23);head(clock(),445,23,12,cream,'center',38)}
 frameHUD(473,5,106,39);mapView(483,13,86,23)
 hot(470,0,111,50,()=>{stopGame();tab=1})
 frameHUD(587,5,45,39)
 for(let x of [603,612])rect(x,17,5,15,cream)
 hot(584,0,55,50,stopGame)
}
function slotWait(id){return id===57&&p.reroll===run.z?'PISO':p.cool[id]||0}
function hudDanger(x,y){
 const near=q=>Math.abs(q.x-x)<43&&Math.abs(q.y-y)<43
 return near(p)||bad.some(near)||r.mobs?.some(near)||r.traps?.some(near)||shots.some(b=>b.loose&&near(b))
}
function itemHUD(){
 for(const [i,kind] of ['Activable','Consumible'].entries()){
   const id=slot(kind)
   if(id==null)continue
   const cd=slotWait(id),c=tiers[loot[id].tier].color
   const x=touch?493-i*56:33+i*54,y=touch?326:328
   g.save()
   if(!r.clear&&hudDanger(x,y))g.globalAlpha=.32
   frameHUD(x-22,y-22,44,44,c)
   icon(id,x,y-3,32)
   if(cd){rect(x-19,y-19,38,32,'#0a0719ca');head(String(cd),x,y-4,17,cream,'center')}
   plate(x-20,y+10,40,11,cd?edge:c,null,3)
   head(cd?(cd==='PISO'?'SIG.':'SALAS'):touch?(i?'USAR':'ACTIVAR'):(i?'X':'R'),x,y+16,10,cd?cream:night,'center',36)
   g.restore()
   hot(x-25,y-25,50,50,()=>useItem(i===1))
 }
}
function actionHUD(x,y,ability){
 const v=ability?p.power/100:1-clamp(p.dc/dashCD(),0,1),c=ability?ice:sun
 const caption=ability?hero===facu?'Llamar':'Poder':'Dash'
 const timer=ability?(hero===facu?Math.ceil(p.recall)+'s':Math.floor(v*100)+'%'):p.dc.toFixed(1)+'s'
 g.save()
 if(hudDanger(x,y))g.globalAlpha=.32
 dot(x,y,27,'#100a21db');ringAt(x,y,24,'#544561',3);ringAt(x,y,24,c,3,v)
 if(ability)poly([[x+2,y-19],[x-8,y-6],[x-1,y-6],[x-4,y+2],[x+8,y-11],[x+1,y-11]],v>=1?c:dim)
 else for(let a of [-9,0])poly([[x+a,y-15],[x+a+6,y-9],[x+a,y-3]],null,v>=1?c:dim,3)
 head(v>=1?caption:timer,x,y+9,12,v>=1?cream:dim,'center',39)
 g.restore();hot(x-27,y-27,54,54,ability?special:dash)
}
function bossHUD(list){
 const w=touch?252:336,x=(touch?275:320)-w/2
 list.slice(0,2).forEach((e,i)=>{
   const y=326-i*32,v=clamp(e.hp/e.max,0,1)
   frameHUD(x,y,w,28,'#b54d67')
   const name=e.name||(!run.alt&&run.z===4&&e.awake?'La cuenta asociada':bossName())
   head(name,x+11,y+9,12,cream,'left',w-58)
   head(Math.ceil(v*100)+'%',x+w-10,y+9,11,'#ffabb1','right')
   rect(x+10,y+17,w-20,6,'#402238');rect(x+10,y+17,(w-20)*v,6,'#df244e')
   rect(x+10,y+17,(w-20)*v,2,'#ff8181')
   for(let j=1;j<4;j++)rect(x+10+(w-20)*j/4,y+17,1.5,6,night)
 })
}
function hud(){
 vitalHUD();stageHUD()
 if(memoOpen)return
 itemHUD()
 const effects=[p.whey>0?'Whey '+Math.ceil(p.whey)+'s':'',p.fernet?'Fernet':'',p.ball?'Ovillo':'',p.guard?'DM':'',p.dice?'+'+Math.round(p.dice*100)+'% CRIT':''].filter(Boolean)
 if(effects.length){plate(8,49,166,16,night,edge);head(effects.join(' · '),15,57,11,gold,'left',152)}
 const bosses=r.mobs?.filter(e=>e.k===6&&e.hp>0)||[]
 if(bosses.length)bossHUD(bosses)
 else if(p.deal===1){
   frameHUD(199,330,210,24);head('Cardio',211,342,12,gold);stat(257,341,101,p.steps/1600,sun);head(Math.floor(p.steps/16)+'%',398,342,11,cream,'right')
 }else if(db.tips!==false){
   const tip=hero===facu&&!r.clear?(shots.some(b=>b.loose)?'Recogé la pelota o '+(touch?'tocá Llamar':'apretá Q'):touch?'Mantené a la derecha y soltá para patear':'Mantené clic o flechas y soltá para patear'):touch?(r.clear?'Tocá una salida':'Arrastrá para moverte y apuntar'):r.clear?'E   Interactuar       C   Acariciar       Tab   Mapa':'WASD   Mover       Espacio   Esquivar       Q   Poder       P   Pausa'
   label(tip,touch?261:320,345,11,cream,'center',touch?284:333)
 }
 if(!touch&&!r.clear)head('Q   '+(hero===facu&&p.recall>0?'Llamar '+Math.ceil(p.recall)+'s':powers[hero]),628,345,12,p.power>=100?ice:dim,'right',123)
 if(touch){
   if(!r.clear){actionHUD(600,268,false);actionHUD(554,323,true)}
   for(const s of Object.values(sticks)){
     let v=Math.atan2(s.y-s.b,s.x-s.a),l=Math.min(26,Math.hypot(s.x-s.a,s.y-s.b))
     dot(s.a,s.b,26,'#130d29aa');ringAt(s.a,s.b,26,'#ffffffa0',1);dot(s.a+l*Math.cos(v),s.b+l*Math.sin(v),9,'#ffffffbc')
   }
 }
}
function visit(){
 if(!r.clear)return
 if(r.kind==='boss'){
 glow(320,184,55,'#35f9d898')
 for(let i=0;i<25;i++){let a=t*2+i*T/25;dot(320+29*Math.cos(a),184+13*Math.sin(a),1.5,ice)}
 plate(264,134,112,23,night,ice);head(run.z===4?'Ver final':'Siguiente piso',320,146,12,ice,'center')
 hot(255,132,130,68,nextFloor)
 if(memoOpen){plate(102,76,436,210,'#100e21fa','#84624a');chat(run.z,122,98,395);btn('Cerrar',263,247,114,27,()=>memoOpen=false)}
 else btn('Leer el chat',245,241,150,28,()=>memoOpen=true)
 return}
 if(!['friend','home','shop'].includes(r.kind))return
 if(r.paid)return
 let name=hero===facu&&r.kind==='shop'?'Autoservicio':speaker(),msg=dialogue()[0]
 let y=inHub()?48:82
 plate(103,y,434,44,'#110e20f4','#866446')
 head(name,115,y+11,11,gold)
 label(msg,115,y+28,11.6,cream,'left',294)
 btn(r.kind==='shop'?'Comprar':r.kind==='friend'?'Hablar':!run.z?'Responder':'Recibir',420,y+8,106,28,act,true)
}
function actorHeight(){
 return inHub()?86:['home','friend','shop'].includes(r.kind)?56:43
}
// Usar el mismo nombre que el diálogo de la sala.
const hostSprites={...Object.fromEntries(heroes.map(([name],id)=>[name,heroSprite(id)])),
 Guille:guestGuille,Facu:vendorFacu}
function arena(){
 const home=inHub(),height=actorHeight()*(p.whey>0?1.3:1)
 const host=hostSprites[speaker()]??null
 const hostX=home?126:320,hostY=home?233:211
 const drawHost=()=>{
  if(host==null||home&&hero===1)return
  if(hero===facu&&host===vendorFacu){
   plate(294,186,52,27,night,gold);head('CAJA',320,199,13,gold,'center');return
  }
  actor(host,hostX,hostY,height,p.x>hostX?1:-1,false,{look:p.x>hostX?pi/4:3*pi/4})
  if(r.kind==='friend'&&!r.paid){
   const k=[0,1,2].find(id=>!p.cats.includes(id))
   if(k!==undefined)kitty(351,hostY,k,24,-1)
  }
 }
 const foot=p.y+(home?9:14)
 g.save()
 if(shake&&db.shake!==false)g.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake))
 if(home)nocturna();else field(run.z)
 if(foot>=hostY)drawHost()
 drawWalls()
 exits()
 hazardFX()
 fieldThreats()
 if(r.egg){glow(r.egg.x,r.egg.y,18,ice+'88');dot(r.egg.x,r.egg.y,7,cream);dot(r.egg.x,r.egg.y,4,gold)}
 for(const [o,radius,c] of [[p.zone,48,gold],[p.puddle,62,'#e98653'],[p.sword,62,sun]]){
  if(o){dot(o.x,o.y,radius,c+'38');ringAt(o.x,o.y,radius,c,1.5)}
 }
 if(p.sword)icon(58,p.sword.x,p.sword.y-10,33)
 if(p.smoke)for(let i=0;i<6;i++)dot(p.smoke.x+9*Math.cos(i+t),p.smoke.y-4*i,12,'#c4acce66')
 for(const e of r.mobs||[])if(e.tell>0)chargeFX(e)
 if(p.glue>0)for(const e of r.mobs||[]){
  const y=e.y+e.size*.55
  glow(e.x,y,23,'#ffc34288')
  for(let j=-2;j<=2;j++)dot(e.x+j*5,y+Math.sin(j*4+t*3)*2,5-Math.abs(j),'#f9af3fc9')
  ringAt(e.x,y,13,gold,1.5,p.glue/5)
 }
 for(let e of r.mobs||[]){drawEnemy(e);if(e.photo>0)ringAt(e.x,e.y,e.size+5,ice,2,e.photo/5)}
 for(let q of pets){catPose(q,home?38:22,q.love>0);if(q.love>0)heart(q.x,q.y-(home?43:28)+2*Math.sin(t*5),red)}
 if(p.inv>0&&!r.clear)ringAt(p.x,p.y,13,ice,1.3)
 if(p.special>0)glow(p.x,p.y,30,'#ff6e23be')
 if(hero!==facu&&p.dash>0)for(let j=1;j<=3;j++){
   g.save();g.globalAlpha=.38-j*.09;actor(heroSprite(hero),p.x-p.dx*j*10,p.y+(home?9:14)-p.dy*j*10,height,p.face,true,p,true,true);g.restore()
 }
 if(!r.clear&&p.manual&&p.sight!=null){
   const a=p.sight,x=p.x+Math.cos(a)*45,y=p.y+Math.sin(a)*45
   ringAt(x,y,6,'#150e21',3);ringAt(x,y,6,p.focused===2?gold:ice,1.4)
   dot(x,y,1.5,cream)
 }
 if(p.pulse>0){
  g.save();g.globalAlpha=Math.min(1,p.pulse*6)
  ringAt(p.x,p.y,12+(.32-p.pulse)*135,gold,1.6)
  head('¡Contra!',p.x,p.y-36+p.pulse*12,11,gold,'center');g.restore()
 }
 if(p.riposte>0)ringAt(p.x,p.y,15,gold,1.6,p.riposte/(has(44)?1.7:.85))
 if(hero!==facu&&p.kick>0&&p.sight!=null){
  const x=p.x+Math.cos(p.sight)*14,y=p.y+Math.sin(p.sight)*14
  glow(x,y,13,ice+'90');dot(x,y,3.5,white)
 }
 actor(heroSprite(hero),p.x,foot,height,p.face,p.move,p,true)
 if(foot<hostY)drawHost()
 if(p.shutter>0){
   const x=p.x+8*p.face,y=foot-height*.59
   g.save();g.globalAlpha=p.shutter/.32
   glow(x,y,55,'#bdfdffeb')
   ringAt(x,y,10+(.32-p.shutter)*92,ice,1.6)
   for(let j=0;j<8;j++)line(x,y,x+21*Math.cos(j*pi/4),y+21*Math.sin(j*pi/4),cream,1.6)
   g.restore()
 }
 if(p.yarn>0){
   ringAt(p.x,p.y,31,'#7beddd55',1)
   ringAt(p.x,p.y,33,ice,1,p.yarn/6)
   for(let j=0;j<3;j++){
    const {x,y}=yarnBall(j)
    glow(x,y,14,'#55ffe488');dot(x,y,8,ink);dot(x,y,7,'#188886')
    for(let v=-3;v<=3;v+=3)line(x-4,y+v+2,x+4,y+v-2,ice,1)
    line(x-3,y-5,x+2,y+5,cream,1)
   }
 }
 if(hero===facu&&p.kickAim!=null){
   const color=p.charge>=1?gold:ice
   stat(p.x-17,p.y-height-7,34,p.charge,color)
   const step=6+6*p.charge
   for(let i=1;i<=5;i++)dot(p.x+Math.cos(p.kickAim)*i*step,p.y+Math.sin(p.kickAim)*i*step,1.3,color)
 }
 if(!r.clear)dot(p.x,p.y,2,cream)
 for(let i=0;i<has(14);i++){let o=orbit(i);icon(14,o.x,o.y,14)}
 for(let b of shots){
   if(b.ball){
     if(b.loose){
       shadow(b.x,b.y+6,7);ringAt(b.x,b.y,10+Math.sin(t*6),gold,1.6)
       football(b.x,b.y,b.size,b.roll);continue
     }
     const h=b.high?25:b.altitude
     shadow(b.x,b.y+b.size,b.size*(1-h/52))
     if(b.charge===1||b.back)glow(b.x,b.y-h,b.size*2,b.back?'#55f5ea77':'#ffca5788')
     football(b.x,b.y-h,b.size,b.roll);continue
   }
   if(b.donut){
     ringAt(b.x,b.y,4,'#301626',6)
     ringAt(b.x,b.y,4,'#e89c51',4.6)
     ringAt(b.x,b.y-.7,4,b.c,3.5)
     for(let i=0;i<5;i++){
       const a=t*6+i*T/5
       dot(b.x+4*Math.cos(a),b.y-.7+4*Math.sin(a),.8,i%2?gold:white)
     }
     continue
   }
   if(b.wave)ringAt(b.x,b.y,10,ice,1.5)
   const {x,y,vx,vy,size,c}=b
   line(x,y,x-vx*.034,y-vy*.034,ink,3)
   line(x,y,x-vx*.034,y-vy*.034,c,1.6)
   dot(x,y,size+1,ink);dot(x,y,size,c);dot(x-.5,y-.5,size*.54,white)
 }
 for(let q of fx)if(q.u!==undefined){line(q.x,q.y,q.u,q.v,ice,3);line(q.x,q.y,q.u,q.v,cream,1)}else rect(q.x,q.y,2,2,q.c)
 for(const b of bad)enemyShot(b)
 g.restore()
 if(r.pending&&!r.clear){const boss=r.kind==='boss';frameHUD(218,49,204,27,boss?red:gold);head(boss?bossName():'Preparate · Oleada '+(r.wave+1),320,63,15,boss?red:cream,'center',188)}
 visit();hud()
 if(hero===5&&r.clear&&!memoOpen)coloBubble(p.x,foot-height-7)
}

// Las áreas se dibujan debajo de los actores y los proyectiles, en coordenadas del mundo.
function fieldThreats(){
 for(const q of r.traps||[]){
  const {x,y,radius,left}=q
  const progress=clamp(1-left/q.timing,0,1)
  const mine=q.kind==='mine'
  dot(x,y,radius,left>0?'#420e2b88':'#ff5828aa')
  for(let j=0;j<4;j++){
   const a=pi*.5*j+(mine?pi*.25:0),dx=Math.cos(a),dy=Math.sin(a)
   const u=x+dx*(radius+2),v=y+dy*(radius+2),gap=4+6*(1-progress)
   poly([[u,v],[u+dx*gap-dy*3,v+dy*gap+dx*3],[u+dx*gap+dy*3,v+dy*gap-dx*3]],left>0?ember:flare,night,1)
  }
  ringAt(x,y,radius,night,3)
  ringAt(x,y,radius,danger,1.6)
  ringAt(x,y,radius,flare,1.8,progress)
  if(mine){
   for(let j=0;j<6;j++){
    const a=q.angle+j*pi/3
    line(x+7*Math.cos(a),y+7*Math.sin(a),x+11*Math.cos(a),y+11*Math.sin(a),ember,1.8)
   }
   dot(x,y,5,night);dot(x,y,3,Math.sin(left*23)>0?danger:gold)
  }else if(left>0){
   ringAt(x,y,radius*(1-progress),ember,1.2)
   head('!',x,y,14,flare,'center')
  }else{
   glow(x,y,radius,ember)
   for(let j=0;j<12;j++){
    const a=j*pi/6,dx=x+Math.cos(a)*23,dy=y+Math.sin(a)*23
    line(dx,dy,dx+2,dy-6-3*Math.sin(t*23+j),flare,2)
   }
  }
 }
 for(const e of r.mobs||[]){
  if(e.hp<=0)continue
  if(e.k===4){
    const target=shieldLink(e)
    if(target){
     line(e.x,e.y,target.x,target.y,'#31104f',4)
     line(e.x,e.y,target.x,target.y,'#dc90ff',1.4)
     const u=t*1.9%1
     dot(e.x+(target.x-e.x)*u,e.y+(target.y-e.y)*u,2.7,cream)
     ringAt(target.x,target.y,target.size+8,'#df99ff',2)
    }
  }
  if(e.lock>0){
   const dx=Math.cos(e.aim),dy=Math.sin(e.aim)
   let d=0
   while(d<660){
    const x=e.x+dx*d,y=e.y+dy*d
    if(x<28||x>612||y<60||y>329||solid(x,y,4))break
    d+=2
   }
   const x=e.x+d*dx,y=e.y+d*dy
   line(e.x,e.y,x,y,'#690e3d99',4)
   line(e.x,e.y,x,y,e.lock>.22?danger:flare,1.45)
   ringAt(x,y,5,red,1.4)
  }
 }
}
function enemyTell(e){
 if(e.k===2&&(e.tell>0||e.dash>0)&&!(e.stun>0)){
  g.save();g.translate(e.x,e.y);g.rotate(e.a)
  for(const [c,w] of [[night,6],['#7bbffc',4],[white,1.3]]){
   g.beginPath();g.arc(0,0,e.size+7,-pi/2,pi/2)
   g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  g.restore()
 }
 if(e.lock>0)ringAt(e.x,e.y,19,flare,2,1-e.lock/.72)
 if(e.burst>0)for(let i=0;i<e.burst;i++)dot(e.x-3+i*6,e.y-22,2,ember)
 if(e.spin>0)for(let side of [-1,1]){
  line(e.x+14*side*Math.cos(e.aim),e.y+14*side*Math.sin(e.aim),
    e.x+21*side*Math.cos(e.aim),e.y+21*side*Math.sin(e.aim),gold,2)
 }
}
