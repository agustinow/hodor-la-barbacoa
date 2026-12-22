const kitSheet=texture('equipo.png')
const kitTiles={
 24:[30,0,262,308],25:[318,25,298,281],26:[637,23,285,283],29:[939,25,309,270],
 30:[25,322,285,306],31:[390,318,150,310],32:[635,318,287,300],63:[930,364,324,227],
 56:[0,644,305,277],67:[306,650,321,275],68:[629,636,312,298],69:[942,650,312,255],
 70:[0,974,313,256],71:[314,952,307,281],72:[624,969,316,258],61:[990,935,217,319]
}
const compass=a=>((Math.round(a*4/pi)%8)+8)%8
function orientSprite(from,to,dt){
 if(from==null)return to
 const delta=Math.atan2(Math.sin(to-from),Math.cos(to-from))
 return from+clamp(delta,-dt*22,dt*22)
}
function travel(q,dx,dy,h,dt,aim=null,cat=false){
 const dist=Math.hypot(dx,dy)
 if(!cat&&(q.id===facu||q===p&&hero===facu)&&dist>.001&&!q.walk&&q.idleAge>.33){
   const last=facuMotion(q.idleAge,0,0,false)
   q.drop={height:(89-last.y)*.01,age:0}
 }
 if(q.drop){
   q.drop.age+=dt
   if(q.drop.age>.32)delete q.drop
 }
 q.walk=dist>.001
 if(q.walk){
   if(!cat)q.roll=((q.roll||0)+dist/(h*.11))%T
   if(cat&&Math.abs(dx)>.001)q.facing=Math.sign(dx)
   q.bearing=orientSprite(q.blend?q.bearing:null,Math.atan2(dy,dx),dt)
   q.cycle=((q.cycle||0)+Math.min(dt*(cat?3.5:2.65),dist/(h*(cat?1.06:strideLength))))%1
 }
 q.blend=clamp((q.blend||0)+(q.walk?13:-9)*dt,0,1)
 if(!q.blend)q.cycle=0
 q.look=orientSprite(q.look,aim??q.bearing??pi/4,dt)
}
// Cinco vistas ilustradas. Las diagonales izquierdas usan la pareja derecha.
const walkArt=['andar0.png','andar1.png','andar2.png','andar3.png','andar4.png','andar5.png','andar6.png','andar7.png','andar8.png','andar9.png','andar10.png'].map(texture)
const viewRow=[2,1,0,1,2,3,4,3]
// En cada pose los hombros, la cintura y los dos pies pertenecen al mismo
// dibujo. El eje de apoyo de cuadros.js estabiliza los cambios de zancada.
const strideLength=1.08
const standingArt=texture('reposo.png'),kickArt=texture('facu.png')
const restBounds=[[116, 36, 162, 406], [435, 37, 155, 405], [749, 36, 169, 406], [1072, 36, 165, 406], [1390, 36, 165, 406], [116, 491, 158, 419], [433, 490, 160, 420], [745, 491, 174, 419], [1051, 491, 183, 419], [1377, 491, 181, 419]]
const soccerFrames=[[105,14,320,485],[567,9,363,487],[1043,18,419,478]]
function fullFrame(id,row,cycle,amount,motion){
 if(id===10||amount>0){
  const frames=stepBounds[id][row]
  const j=Math.floor(cycle*frames.length)%frames.length
  const mirror=id!==10&&(row===0||row===4)&&j>=3
  return {art:walkArt[id],bounds:frames[j],head:walkingHead[id],mirror}
 }
 if(id===facu){
  const j=motion.swing>.67?2:motion.swing>.08?1:0
  const [u,v,w,l]=soccerFrames[j]
  return {art:kickArt,bounds:[u,v,w,l,w/2-[0,.05,.09][j]*l]}
 }
 return {art:standingArt,bounds:restBounds[id]}
}
const easePose=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
function smokePose(age){
 const s=age%12-2
 if(s<0||s>4.65)return null
 const lift=easePose(s/.79)-easePose((s-1.82)/.82)
 return {s,lift,ember:easePose((s-.7)/.45)-easePose((s-1.75)/.45)}
}
function contour(points){
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
}
function puff({s,lift,ember},paint){
 // Articular el brazo del sprite alrededor del hombro y del codo.
 const arm=[[-24,27],[-12,23],[-10,22],[-6,24],[-5,28],[-9,34],[-11,39],[-12,47],[-11.7,59],[-16,67],[-25,67]]
 g.save();g.beginPath();g.rect(-50,0,100,100);contour(arm);g.clip('evenodd');paint();g.restore()
 const sx=-10,sy=27,hx=-16+22*lift+5*Math.sin(pi*lift),hy=56-38*lift
 const dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)
 const bend=Math.sqrt(Math.max(0,14.85**2-d*d*.25))/d
 const ex=sx+dx/2-dy*bend,ey=sy+dy/2+dx*bend
 const upper=Math.atan2(ey-sy,ex-sx)-Math.atan2(13,-6)
 const lower=Math.atan2(hy-ey,hx-ex)-Math.atan2(16,0)
 function part(x,y,angle,ox,oy,path){
   g.save();g.translate(x,y);g.rotate(angle);g.translate(-ox,-oy)
   g.beginPath();contour(path);g.clip();paint();g.restore()
 }
 part(sx,sy,upper,sx,sy,[[-22,36],[-13,22],[-9,20],[-5,22],[-4,29],[-10,38],[-11,42],[-21,42]])
 dot(ex,ey,3.3,'#d88555')
 part(ex,ey,lower,-16,40,[[-22,38],[-11,38],[-11.9,61],[-16,59.8],[-22,58]])
 const a=2.17*(1-lift)-.07*lift
 const tx=hx+6.9*Math.cos(a),ty=hy+6.9*Math.sin(a)
 line(hx,hy,tx,ty,ink,1.95);line(hx,hy,tx,ty,'#ffebd5',1.12)
 if(ember>0)glow(tx,ty,5*ember,'#ff8e2caa')
 dot(tx,ty,.85+ember*.45,ember>.5?'#ffcf6a':'#dc5933')
 for(let j=0;j<13;j++){
   const u=(s-2.05-j*.071)/1.73
   if(u<=0||u>=1)continue
   g.save();g.globalAlpha*=.32*(1-u)
   dot(8+19*Math.sin(u*1.55)+u*4*Math.sin(j*.76+u*4),16-23*u*u+u*Math.cos(j)*3,1+u*5,'#dfebfa')
   g.restore()
 }
}
function drawStep(id,row,cycle,x,y,h,f,amount=1,gesture=null,motion=null){
 const {art,bounds,head,mirror}=fullFrame(id,row,cycle,amount,motion)
 const [u,v,w,l,anchor=w/2]=bounds
 const breath=id===10||amount?0:.0035*Math.sin(2.5*t+id)
 const size=h*(1+breath)
 g.save()
 g.translate(x,y-size)
 g.scale((mirror?-f:f)*h/100,size/100)
 const paint=()=>{
  g.save();g.translate(0,100)
  drawFigure(art,u,v,w,l,anchor,100,head)
  g.restore()
 }
 if(gesture)puff(gesture,paint)
 else paint()
 g.restore()
}
function stridePose(id,x,y,h,f,q,ghost,controlled){
 const moving=!!q?.walk
 const dir=moving?compass(q.bearing):f<0?3:1
 const face=dir===2||dir===6?1:dir>=3&&dir<=5?-1:1
 const cycle=q?.cycle||0
 const amount=easePose(moving?q.blend??1:0)
 const playing=controlled&&state==='play'
 const idle=!moving&&!ghost&&(state==='heroes'||playing&&r.clear)
 const smoke=id===2&&idle?smokePose(q?.idleAge??0):null
 const motion=id===facu?facuMotion(q?.idleAge||0,cycle,amount,playing):null
 const ball=motion&&!ghost&&!motion.away
 function showBall(){
   const a=(q?.bearing??dir*pi/4),r=motion.reach??.31
   const bx=x+h*(motion.x*.01*face*(1-amount)+amount*Math.cos(a)*r)
   const floor=y+h*amount*Math.sin(a)*r*.53
   const drop=q?.drop
   const fall=drop?Math.max(0,drop.height-8*drop.age**2):0
   const altitude=(1-motion.y*.01)*(1-amount)+amount*(.11+(motion.hop||0))+fall
   shadow(bx,floor,h*(.1-.058*altitude))
   football(bx,floor-h*altitude,h*.108,face*(moving?q.roll||0:motion.spin))
 }
 shadow(x,y,h*.19)
 if(ball&&dir>4)showBall()
 drawStep(id,viewRow[dir],cycle,x,y,h,face,amount,smoke,motion)
 if(ball&&dir<=4)showBall()
}
function catPose(q,h,love){
 const f=q.facing||q.face||1
 if(!q.walk)return kitty(q.x,q.y,q.id,h,f,love?2:0)
 shadow(q.x,q.y,h*.48)
 drawStep(10,q.id,q.cycle,q.x,q.y,h*.8,f)
}
