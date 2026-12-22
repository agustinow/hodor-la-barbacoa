const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  },
  dot = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, T);
    g.fill();
  },
  line = (x, y, u, v, c, w = 1) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
  },
  glow = (x, y, s, c) => {
    let f = g.createRadialGradient(x, y, 0, x, y, s);
    f.addColorStop(0, c);
    f.addColorStop(1, "transparent");
    rect(x - s, y - s, s * 2, s * 2, f);
  };
function shadow(x, y, w) {
  g.fillStyle = "#08071488";
  g.beginPath();
  g.ellipse(x, y, w, w * 0.33, 0, 0, T);
  g.fill();
}
const cover=texture('portada.png'),worlds=texture('fondos.png'),grill=texture('parrilla.png'),fiends=texture('enemigos.png'),chiefs=texture('jefes.png'),party=texture('amigos.png'),objects=texture('items.png')
const night='#100c21',dim='#bbb2ce',sun='#ffad48',cream='#fff2d6',ice='#4af2d6',edge='#514565',wine='#271832'
const num=n=>String(n).padStart(2,'0')
function label(s,x,y,n=11,c=cream,al='left',max=610,font='Body',tracking=0){
 g.save();g.fillStyle=c;g.font=n+'px '+font+',sans-serif';g.textAlign=al;g.textBaseline='middle';g.letterSpacing=tracking+'px';g.fillText(String(s),x,y,max);g.restore()
}
function head(s,x,y,n=16,c=cream,al='left',max=590){label(s.toUpperCase(),x,y,n,c,al,max,'Head')}
function tag(s,x,y,c=sun,al='left',max=580){label(s.toUpperCase(),x,y,9,c,al,max,'Head',1.2)}
function poly(points,c,b,w=1){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
function plate(x,y,w,h,c='#181329f7',b=edge,d=5){poly([[x+d,y],[x+w,y],[x+w,y+h-d],[x+w-d,y+h],[x,y+h],[x,y+d]],c,b,.8)}
function gradient(x,y,w,h,a,b,vert=false){let f=g.createLinearGradient(x,y,vert?x:x+w,vert?y+h:y);f.addColorStop(0,a);f.addColorStop(1,b);rect(x,y,w,h,f)}
function slash(x,y,n=3,c=sun){for(let i=0;i<n;i++,x+=5)poly([[x,y],[x+3,y],[x+7,y-8],[x+4,y-8]],c)}
function ringAt(x,y,s,c,w=1,portion=1){g.beginPath();if(portion>=1)g.arc(x,y,s,0,T);else g.arc(x,y,s,-pi/2,T*portion-pi/2);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function drawFit(a,u,v,w,h,x,y,s,flip=1){
 let m=s/Math.max(w,h);g.save();g.translate(x,y);g.scale(flip,1);g.drawImage(a,u,v,w,h,-w*m/2,-h*m/2,w*m,h*m);g.restore()
}
const iconRanges=[[13,266,282,20],[284,500,280,36],[514,766,276,31],[775,1014,283,25],[1022,1276,270,44],[1282,1531,298,12],[10,269,521,310],[278,509,530,300],[512,770,529,298],[798,997,526,298],[1034,1255,530,300],[1296,1485,530,300],[21,251,764,535],[268,504,764,541],[509,733,740,553],[741,943,750,540],[950,1144,743,553],[1146,1530,750,548],[13,244,1005,783],[261,476,1011,765],[483,756,994,776],[761,994,976,780],[995,1265,1000,781],[1296,1500,1000,775]]
const donutRobe=texture('bata.png')
const sandals=texture('chancletas.png')
const mafiaItems=texture('mafia.png')
const mafiaBounds=[[88,30,449,522],[640,54,604,478],[40,596,550,655],[603,651,651,567]]
function icon(i,x,y,s){
 if(kitTiles[i])return drawFit(kitSheet,...kitTiles[i],x,y,s)
 if(i>=55||i===13||i===33)return lootIcon(i,x,y,s)
 if(i===30)i=28;else if(i===31)i=30
 if(i===gambleId)return miniature(x,y,s,1,(box,orb,stroke)=>{
   stroke(20,13,25,3,ice,2)
   stroke(25,3,29,4,ice,2)
   poly([[4,8],[26,8],[23,29],[7,29]],'#625482',ink,2)
   poly([[6,12],[24,12],[21,27],[9,27]],'#c84b88')
   poly([[6,12],[15,12],[15,27],[9,27]],'#32baa9')
   line(8,14,10,25,'#a5fff2',1)
   box(3,7,24,5,cream)
   g.save();g.translate(16,19);g.rotate(.23)
   box(-6,-6,12,12,cream)
   for(let [a,b] of [[-3,-3],[3,3]])dot(a,b,1.45,ink)
   g.restore()
   orb(24,25,5,'#ef5572');line(22,25,26,25,cream,1.6)
 })
 if(i===53)return drawFit(sandals,0,0,1254,1254,x,y,s)
 if(i===52)return drawFit(donutRobe,0,0,1254,1254,x,y,s)
 if(i>=48)return drawFit(mafiaItems,...mafiaBounds[i-48],x,y,s)
 if(i>=24)return extraIcon(i,x,y,s)
 const [u,end,b,v]=iconRanges[i];drawFit(objects,u,v,end-u,b-v,x,y,s)
}
const duo=texture('duo.png')
const duoFrames=[
 [[120,4,204,491],[433,1,274,491],[852,1,202,491],[1199,1,288,491]],
 [[112,514,184,502],[438,514,282,502],[843,514,206,502],[1190,514,288,502]]
]
const fedes=texture('fedes.png')
const adminFrames=[[49,96,224,836],[320,96,436,836],[791,96,234,836],[1083,96,435,836]]
const fedec=texture('fedec.png')
const photoFrames=[[35,168,271,706],[377,168,370,706],[797,168,279,706],[1141,168,360,706]]
const newDuo=texture("andy-belen.png")
const newFrames=[
 [[99,0,250,434],[510,8,310,421],[968,9,285,421],[1396,12,318,418]],
 [[99,446,250,441],[510,446,310,441],[968,446,285,441],[1396,446,318,441]]
]
function actor(i,x,y,h,f=1,m=false,q=null,controlled=false,ghost=false){
 // Los dos anfitriones tienen arte propio, aunque se pase un estado de pose.
 if(i===guestGuille){
   shadow(x,y,h*.2)
   return layer(party,[443.5,443.5,443.5,443.5],h,x,y,f)
 }
 if(i===vendorFacu){
   const pose=r?.paid?1:Math.hypot(p.x-x,p.y-y)<119?2:Math.floor(t/2.5)%2
   shadow(x,y,h*.19)
   return layer(banda,poses[0][pose],h,x,y,1)
 }
 const playable=heroBySprite[i]
 if(playable!==undefined&&(q||!m))return stridePose(playable,x,y,h,f,q,ghost,controlled)
 if(i===9||i===10){
  const frame=m?[1,2,3,0][Math.floor(state==='heroes'?casa.steps:p.stride||0)%4]:0
  shadow(x,y,h*.19)
  layer(newDuo,newFrames[i-9][frame],h,x,y,f,i-2)
  return
 }
 if(i===8||i===4){
  const frame=m?[1,2,3,0][Math.floor((state==='heroes'?casa.steps:p.stride)||0)%4]:0
  shadow(x,y,h*.19)
  if(i===4)layer(fedes,adminFrames[frame],h,x,y,f)
  else layer(fedec,photoFrames[frame],h,x,y,f,6)
  return
 }
 if(i===0){hod(x,y,h,f,m);return}
 if(i===1||i===2){
  let phase=m?[1,2,3,2][Math.floor((state==='heroes'?casa.steps:p.stride)||0)%4]:0
  shadow(x,y,h*.19)
  layer(duo,duoFrames[i-1][phase],h,x,y,f,i)
  return
 }
 let j=i-1;shadow(x,y,h*.2)
 layer(party,[(j%4)*443.5,Math.floor(j/4)*443.5,443.5,443.5],h,x,y-(m?Math.abs(Math.sin(t*10))*2:0),f)
}
function creature(boss,k,x,y,h,face=1){
 if(k>=6)return extraMonster(boss,k,x,y,h,face)
 let u=k%3*512,v=k>=3?512:0
 if(boss){
  const [a,b,w,l]=[[0,0,509,488],[514,0,479,488],[999,0,537,488],[0,494,509,530],[513,494,481,530],[995,494,541,530]][k]
  drawFit(chiefs,a,b,w,l,x,y,h,face)
 }else drawFit(fiends,u,v,512,512,x,y,h,face)
}
function field(z){
 if(z===0){g.drawImage(grill,0,0,640,360);glow(320,70,110,'#ff8e2630')}
 else g.drawImage(worlds,((z-1)%2)*836+1,z>2?472:1,834,468,0,0,640,360)
 if(z===1){g.save();g.globalAlpha=.16;for(let i=0;i<80;i++){let x=680-((t*61+i*107)%680),y=(t*222+i*53)%360;line(x,y,x-3,y+9,'#bceaff',.65)}g.restore()}
 else if(z===3){for(let j=0;j<22;j++)rect(225+j*9,43,4,-(4+Math.sin(t*8+j)*4),j%2?teal:gold)}
 else motes(z===2?'#c18dff':'#ffc14e')
 gradient(0,0,640,76,'#0a0617cf','#0a061700',true);gradient(0,285,640,75,'#0a061700','#090519ba',true)
}
function motes(c=sun){g.save();for(let i=0;i<44;i++){let x=(i*183+t*11)%640,y=360-((i*67+t*(8+i%12))%360);g.globalAlpha=.26+.22*Math.sin(t*2+i);line(x,y,x+1,y-1-i%3,c,.55+(i%2)*.5)}g.restore()}
function coverScene(dark=true){g.drawImage(cover,0,0,640,360);gradient(0,0,410,360,'#0c021bbf','#0c021b00');if(dark)rect(0,0,640,360,'#0b0719df');motes()}
function hot(x,y,w,h,fn){let i=buttons.length;buttons.push({x,y,w,h,fn});return state!=='play'&&cursor===i}
function btn(s,x,y,w,h,fn,primary=false,c=sun){
 let on=hot(x,y,w,h,fn),active=primary||on
 plate(x,y,w,h,on?cream:primary?c:'#211933f9',on?cream:primary?c:'#756082',5)
 head(s,x+w/2,y+h/2-.3,12.5,active?night:cream,'center',w-12)
}
function pageHead(title,small,homeFn){
 coverScene();slash(27,29);tag(small,49,25);head(title,25,52,31);line(26,76,614,76,edge,.7)
 if(homeFn)btn('Volver',532,24,81,26,homeFn)
}
function stat(x,y,w,value,c){rect(x,y,w,3,'#433651');rect(x,y,w*clamp(value,0,1),3,c)}
function enterTitle(){mode('title')}
function sound(){db.sound=!db.sound;save()}
