{
 const orig=drawStep, check=(b,label)=>{if(!b)throw Error(label)}
 const seen=new Set()
 drawStep=(id,row,c,x,y,h,f)=>{
   check(stepBounds[id][row].length===6,'Recortes')
   seen.add([id,row,f,Math.floor(c*6)].join('/'))
 }
 hero=0;start();choices=[26];choose(0)
 for(let id=0;id<10;id++)for(let d=0;d<8;d++){
   let q={},a=d*pi/4
   for(let i=0;i<60;i++){
     travel(q,Math.cos(a),Math.sin(a),53,1/60)
     check(compass(q.bearing)===d,'Orientación')
     actor(heroSprite(id),300,200,53,1,true,q,true)
   }
 }
 check(seen.size===480,'Vistas y cuadros '+seen.size)
 for(let id=0;id<3;id++){
   const q={id,x:100,y:100}
   for(let i=0;i<60;i++){travel(q,1,0,38,1/60,null,true);catPose(q,38,false)}
   travel(q,0,0,38,.2,null,true);catPose(q,38,true)
 }
 check(seen.size===498,'Gatos')
 drawStep=orig
 for(const hz of [30,60,120]){
   let q={}
   for(let i=0;i<hz;i++)travel(q,90/hz,0,53,1/hz)
   check(Math.abs(q.cycle-90/(53*strideLength)%1)<1e-6,'Frecuencia')
 }
 hero=facu;start();choices=[26];choose(0);enter(1);r.pending=false;r.clear=false;walls=[];p.x=200;p.y=150
 function testKick(input,target,a){
   shots=[];p.cd=0;keys=input;held=!!target;aim=target
   player(.01);keys={};held=false;player(.01)
   const b=shots.find(b=>b.ball)
   check(b&&Math.cos(Math.atan2(b.vy,b.vx)-a)>.999999,'Patada '+a)
 }
 for(let d=0;d<8;d++){
   let a=d*pi/4,x=Math.round(Math.cos(a)),y=Math.round(Math.sin(a))
   testKick({arrowup:y<0,arrowdown:y>0,arrowleft:x<0,arrowright:x>0},null,a)
 }
 testKick({},{x:300,y:187},Math.atan2(37,100))
 console.log('OK · 480 poses, 18 pasos felinos, Facu con ocho direcciones y mouse')
}
{
 // Comprobar los recortes reales. Una prueba de fase sola no detecta
 // cuando se recortan piernas y torso por separado.
 const original=g.drawImage
 const spans=[]
 g.drawImage=(art,u,v,w,l,...dest)=>spans.push([art,u,v,w,l,...dest])
 try{
  for(let id=0;id<10;id++)for(let row=0;row<5;row++)for(let j=-1;j<6;j++){
   const cycle=j<0?0:(j+.5)/6, amount=j<0?0:1
   const motion=facuMotion(0,cycle,amount,false)
   spans.length=0
   drawStep(id,row,cycle,0,0,53,1,amount,null,motion)
   const {art,bounds:[u,v,w,l]}=fullFrame(id,row,cycle,amount,motion)
   if(!spans.some(([a,x,y,width,height])=>a===art&&x===u&&width===w&&y<=v+l*.42&&y+height>=v+l-.01))
    throw Error('Corte de cuerpo '+[id,row,j])
  }
 }finally{g.drawImage=original}
 const q={}
 for(let j=0;j<40;j++)travel(q,2,0,53,1/60)
 for(let j=0;j<10;j++)travel(q,0,0,53,1/60)
 if(q.blend||q.walk||q.cycle)throw Error('No frenó')
 console.log('OK · continuidad hombros-pies, reposo y frenado')
}
{
 hero=2;mode('heroes')
 for(let i=0;i<340;i++)updateHome(.01)
 const age=casa.body.idleAge
 if(smokePose(age)?.ember!==1||smokePose(0)!==null)throw Error('Pitada')
 draw()
 keys={w:true};updateHome(.01);keys={}
 if(casa.body.idleAge!==0)throw Error('Corte al caminar')
 for(const n of [0,1,2,3]){
  const touch=facuMotion(.55+n*.82,0,0,false)
  const peak=facuMotion(.96+n*.82,0,0,false)
  if(touch.swing<.999||peak.swing!==0||peak.y>=touch.y)throw Error('Contacto y vuelo')
 }
 console.log('OK · Mautone en casa, corte de pitada y contactos del empeine')
}
{
 hero=0;start();choices=[26];choose(0)
 const verify=(kind,name,art,x0)=>{
   enter(run.rooms.findIndex(room=>room.kind===kind))
   if(speaker()!==name||!dialogue()[0])throw Error('Diálogo de '+name)
   const original=g.drawImage
   let match=false
   try{
     g.drawImage=(img,x,...args)=>{
       if(img===art&&(x0==null||x===x0))match=true
       original(img,x,...args)
     }
     arena()
   }finally{g.drawImage=original}
   if(!match)throw Error('Anfitrión incorrecto en '+kind+' de '+name)
 }
 verify('shop','Facu',banda)
 run.z=4;floor();verify('home','Guille',party,443.5)
 verify('friend','Fede C',standingArt,restBounds[photographer][0])
 if(heroBySprite[guestGuille]!=null||heroBySprite[vendorFacu]!=null)throw Error('IDs de invitados')
 for(let i=0;i<heroes.length;i++)if(heroBySprite[heroSprite(i)]!==i)throw Error('ID de personaje '+i)
 console.log('OK · tienda de Facu, Guille en el Tribunal, Fede C en amigos y diez jugables')
}
