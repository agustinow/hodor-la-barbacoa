// Dark Souls I. Las fuentes y condiciones se detallan en la planilla de diseño.
const coloFacts=[
 ['Gough se dice ciego. ¿Viste el casco? Le taparon los ojos con resina.','gough-s-helm','El texto del casco atribuye el sabotaje a quienes lo despreciaban. No confirma si además perdió la vista.'],
 ['Si le decís que no a Gough y matás a Kalameet, te llama leyenda.','hawkeye-gough','El diálogo tras la victoria cambia según la respuesta inicial al pedido de Gough.'],
 ['Un invasor te puede desbloquear a Quelana. Basta su llama +10 en las Profundidades.','quelana-of-izalith','La llama del visitante también sirve. Debe ocurrir antes de matar al Lecho del Caos si aún no hablaste con ella.'],
 ['Perdé una mancha con cinco humanidades y le mandás un bicho a otro jugador.','vagrant','Al morir antes de recuperar cinco o más humanidades líquidas, podés crear un Vagrant hostil en línea.'],
 ['Un Vagrant que llega al jugador número veinte se vuelve un espectro negro.','vagrant','Cada mundo que lo deja escapar lo pasa a otro. Al destinatario número veinte cambia de forma.'],
 ['¿Sabés de qué está hecho el núcleo del Gólem de Hierro? De un hueso de dragón.','core-of-an-iron-golem','Era un hueso de dragón eterno. El herrero gigante puede volver a convertir ese núcleo en un arma de hueso de dragón.'],
 ['Cuando murió el dios herrero, de sus losas salieron los demonios de titanita.','demon-titanite','La titanita demonio describe a la deidad sin nombre y el origen de las bestias.'],
 ['El huevo te come unas cien mil almas y te cambia la patada por un mordisco.','parasite-egg','En la última fase del parásito, una larva muerde en lugar de la patada normal.'],
 ['El Demonio Ciempiés nació justo donde al hijo de Izalith se le cayó el anillo.','centipede-demon','Sus hermanas le dieron el anillo para aliviar el dolor de la lava. El anillo y el demonio comparten origen.'],
 ['Sif también renguea de cachorro si le queda poca vida contra Manus.','sif','Tanto la invocación joven del Abismo como el jefe adulto tienen una animación de agotamiento.'],
 ['Para el juego, toda la mitad humana de Quelaag cuenta como cabeza.','chaos-witch-quelaag','Los impactos a distancia en el torso humano pueden causar el aturdimiento de un disparo a la cabeza.'],
 ['¿Te cayó un Estus de la nada? Alguien avivó tu última hoguera en su mundo.','estus-flask','En línea, avivar la última hoguera donde descansó otro jugador puede regalarle una carga.']
]
const coloIdle={deck:[],last:-1,age:0,left:0,wait:4}
function updateColo(dt,allowed){
 const q=coloIdle
 if(!allowed){q.age=q.left=0;q.wait=4;return}
 if(q.left>0){q.left=Math.max(0,q.left-dt);return}
 q.age+=dt
 if(q.age<q.wait)return
 if(!q.deck.length)q.deck=coloFacts.map((_,i)=>i)
 const id=pick(q.deck.filter(i=>i!==q.last))
 q.deck.splice(q.deck.indexOf(id),1)
 q.last=id;q.left=6;q.age=0;q.wait=12
}
function coloBubble(x,y){
 if(!coloIdle.left)return
 const words=coloFacts[coloIdle.last][0].split(' '),lines=['']
 for(const w of words){
  let j=lines.length-1
  if(lines[j].length+w.length>33)lines.push(w)
  else lines[j]+=(lines[j]?' ':'')+w
 }
 const h=23+lines.length*13,w=209,l=clamp(x-w/2,6,634-w)
 const below=y-h<43,top=below?y+90:y-h
 const tip=clamp(x,l+12,l+w-12),base=below?top:top+h
 plate(l,top,w,h,'#130e20f7','#e29f57',6)
 poly([[tip-6,base],[tip+6,base],[tip,base+(below?-6:6)]],gold)
 tag('Colo   /   Dark Souls',l+11,top+10,gold)
 lines.forEach((s,i)=>label(s,l+11,top+24+i*13,11,cream,'left',w-22))
}

// Los doce pentágonos se proyectan sobre una esfera. La luz queda fija
// mientras los paneles pasan por delante y desaparecen en el borde.
const panels=[[0,0,1],[0,0,-1]]
for(let j=0;j<10;j++){
 const a=j*pi/5+.24
 panels.push([Math.cos(a)*2/Math.sqrt(5),Math.sin(a)*2/Math.sqrt(5),(j%2?1:-1)/Math.sqrt(5)])
}
const ballFrames=[]
function ballPixels(frame){
 const pixels=[],a=frame*T/48,c=Math.cos(a),s=Math.sin(a)
 for(let y=-12;y<12;y++)for(let x=-12;x<12;x++){
   const u=(x+.5)/11.25,v=(y+.5)/11.25,r=u*u+v*v
   if(r>1.12)continue
   const z=Math.sqrt(Math.max(0,1-r))
   const scores=panels.map(([i,j,k])=>(u*c+z*s)*i+v*j+(z*c-u*s)*k).sort((a,b)=>b-a)
   const shade=clamp(Math.floor(4*(.23+.6*z-.38*v-.22*u)),0,3)
   const leather=['#89859d','#b5b3c4','#e3dde1','#fff9eb']
   const patch=['#100e22','#211c34','#34304a','#48465e']
   const seam=scores[0]-scores[1]<.045&&scores[1]-scores[2]<.24
   const color=r>.95?'#100c1c':scores[0]>.946?patch[shade]:seam?leather[Math.max(0,shade-2)]:leather[shade]
   pixels.push([x,y,color])
 }
 return pixels
}
function football(x,y,r,spin){
 const frame=((Math.round(spin*48/T)%48)+48)%48
 let tile=ballFrames[frame]
 if(!tile){
   tile=ballFrames[frame]=document.createElement('canvas')
   tile.width=tile.height=24
   const ctx=tile.getContext('2d')
   for(const [i,j,c] of ballPixels(frame)){ctx.fillStyle=c;ctx.fillRect(i+12,j+12,1,1)}
 }
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(tile,x-r,y-r,r*2,r*2)
 g.restore()
}
function facuMotion(age,cycle,amount,playing){
 const charging=playing&&p.kickAim!=null
 const shot=playing&&p.kick>0
 const away=playing&&shots.some(b=>b.ball)
 if(charging||shot||away){
   const swing=shot?easePose(p.kick/.16):0
   return {swing,wind:charging?p.charge:0,away,x:30,y:89,spin:0}
 }
 // Se controla en el suelo, se levanta con el empeine y se vuelve a tocar
 // en el descenso. El contacto ocurre en el cambio de velocidad vertical.
 const elapsed=Math.max(0,age-.55),period=.82
 const u=(elapsed/period)%1
 const contact=Math.min(u,1-u)*period
 const ready=easePose((age-.27)/.26)
 const lift=ready*easePose(1-contact/.23)*(1-amount)
 const arc=4*u*(1-u)
 const stride=(cycle*2)%1
 return {swing:lift,wind:0,away:false,
   x:29+ready*(20+1.8*Math.sin(T*elapsed/(period*2))),
   y:89-ready*(49+30*arc),spin:elapsed*4.1,
   reach:.32+.095*4*stride*(1-stride),hop:.044*4*stride*(1-stride)}
}
function returnKick(b){
 if(b.back)return
 b.back=true;b.touched.clear();b.d*=.5;b.bounce=0
 sparks(b.x,b.y,ice,4)
}
const recallDelay=4
const kickDuration=1.4
const airsoftRate=()=>has(73)?1.25:1
function chargeKick(dt){
 if(p.charge>=1)return
 p.charge=Math.min(1,p.charge+dt*airsoftRate()/kickDuration)
 if(p.charge>=1-1e-9){
   p.charge=1
   tone(540,.105,"triangle",.038,1040)
   sparks(p.x,p.y-actorHeight(),gold,6)
 }
}
function prepareKick(a){
 if(state!=='play'||hero!==facu||r.clear||r.pending||memoOpen||p.cd>0||shots.some(b=>b.ball))return
 p.kickAim=a??p.sight??(nearest(p)?angle(p,nearest(p)):p.face>0?0:pi)
}
function moveKick(b,dt){
 if(b.loose){
  if(dist(b,p)<=26){sparks(p.x,p.y,ice,4);return false}
  shots.push(b);return false
 }
 b.elapsed+=dt
 b.roll+=Math.hypot(b.vx,b.vy)*dt/b.size*(b.vx<0?-1:1)
 b.altitude+=b.vz*dt-290*dt*dt
 b.vz-=580*dt
 if(b.altitude<=0){
   b.altitude=0
   b.vz=b.vz< -26?-b.vz*.52:0
 }
 if(!b.back&&b.elapsed>=b.turnAt)returnKick(b)
 if(!b.back&&b.elapsed*b.speed>=b.range){
  if(b.touched.size||b.ricochet)returnKick(b)
  else{
   endBullet(b);b.loose=true;b.vx=b.vy=0;shots.push(b);return false
  }
 }
 if(!b.back)return true
 const d=dist(b,p),v=Math.max(b.speed*1.35,d/Math.max(.01,1.2-b.elapsed))
 if(d<=Math.max(9,v*dt)||b.elapsed>=1.2){
  endBullet(b);sparks(p.x,p.y,ice,3);return false
 }
 b.vx=(p.x-b.x)*v/d;b.vy=(p.y-b.y)*v/d
 if(blocked(b,p,b.size))b.high=true
 return true
}
