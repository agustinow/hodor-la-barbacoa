// Geometría en coordenadas del mundo. Se reservan el centro y los cuatro accesos.
const layouts=[
 [[180,127,64,47],[396,217,64,47]],
 [[26,55,136,84],[478,55,136,84],[26,246,136,84],[478,246,136,84]],
 [[148,168,110,44],[382,168,110,44]],
 [[198,55,64,129],[378,200,64,130]],
 [[142,110,47,44],[451,110,47,44],[142,229,47,44],[451,229,47,44]],
 [[26,55,222,76],[392,251,222,79],[180,219,59,52],[401,114,59,52]],
 [[26,126,184,33],[430,226,184,33],[222,227,52,51],[366,108,52,51]],
 [[26,55,95,70],[519,55,95,70],[26,256,95,74],[519,256,95,74],[213,170,48,44],[379,170,48,44]],
 [[118,133,101,39],[421,133,101,39],[248,246,41,84],[351,246,41,84]],
 [[26,55,203,66],[411,55,203,66],[139,206,95,50],[406,206,95,50]],
 [[113,55,48,93],[479,235,48,95],[218,150,52,108],[370,128,52,108]],
 [[120,113,45,147],[475,113,45,147],[240,55,42,75],[358,255,42,75]],
 [[26,233,167,41],[447,111,167,41],[234,106,49,53],[357,222,49,53]],
 [[145,55,115,83],[380,55,115,83],[145,247,115,83],[380,247,115,83]],
 [[105,162,49,59],[486,162,49,59],[225,112,45,40],[370,112,45,40],[225,231,45,40],[370,231,45,40]],
 [[26,111,113,40],[501,232,113,40],[211,200,63,130],[366,55,63,129]]
]
let walls=[],nodes=[]
function layoutRoom(){
 walls=(layouts[r.layout]||[]).map(([x,y,w,h])=>({x:r.mirror?640-x-w:x,y,w,h}))
 nodes=[]
 for(const {x,y,w,h} of walls)for(const u of [x-17,x+w+17])for(const v of [y-17,y+h+17])
  if(u>=52&&u<=588&&v>=89&&v<=302&&!solid(u,v,15))nodes.push({x:u,y:v})
 for(const a of nodes)a.links=nodes.filter(b=>a!==b&&!blocked(a,b,14))
}
function solid(x,y,pad){
 for(const b of walls)if(x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad)return b
}
function blocked(a,b,pad=2){
 const dx=b.x-a.x,dy=b.y-a.y
 for(const w of walls){
  const l=w.x-pad,r=w.x+w.w+pad,u=w.y-pad,d=w.y+w.h+pad
  if(Math.max(a.x,b.x)<=l||Math.min(a.x,b.x)>=r||Math.max(a.y,b.y)<=u||Math.min(a.y,b.y)>=d)continue
  if(!dx||!dy)return true
  const x1=(l-a.x)/dx,x2=(r-a.x)/dx,y1=(u-a.y)/dy,y2=(d-a.y)/dy
  if(Math.max(0,Math.min(x1,x2),Math.min(y1,y2))<Math.min(1,Math.max(x1,x2),Math.max(y1,y2)))return true
 }
 return false
}
function steer(e,p=run.p){
 if(!walls.length||!blocked(e,p,e.size-.1))return p
 if(e.turn&&e.age<e.until&&dist(e,e.turn)>2)return e.turn
 const pad=e.size-.1
 let open=nodes.filter(n=>!blocked(e,n,pad)).map(n=>({n,first:n,c:dist(n,e)})),seen=new Set()
 while(open.length){
  open.sort((a,b)=>b.c-a.c)
  const {n,first,c}=open.pop()
  if(seen.has(n))continue
  seen.add(n)
  if(!blocked(n,p,pad)||(!blocked(n,p,7.9)&&dist(n,e)>4)){e.until=e.age+.32;e.turn=first;return first}
  for(const m of n.links)if(!seen.has(m))open.push({n:m,first,c:c+dist(n,m)})
 }
 return p
}
function slide(o,x,y,s){
 const a=solid(x,o.y,s)
 if(a)x=x>o.x?a.x-s:a.x+a.w+s
 const b=solid(x,y,s)
 if(b)y=y>o.y?b.y-s:b.y+b.h+s
 o.x=x;o.y=y
 return !!(a||b)
}
function drawWalls(){
 const c=[sun,'#79cee7','#d592fb',teal,'#ff785e'][run.z]
 for(const {x,y,w,h} of walls){
  plate(x-3,y+4,w+6,h+3,'#090615ab','#09061555')
  plate(x,y,w,h,'#100e1c','#080716',4)
  for(let j=8;j<w-5;j+=7)line(x+j,y+h-10,x+j-2,y+h-3,c+'42',2)
  plate(x,y-4,w,h-6,'#282337',c+'99',4)
  gradient(x+2,y-3,w-4,h-9,c+'36','#0e0b20a0',true)
  for(let k=1;k<Math.ceil(w/59);k++){
   let u=x+Math.round(w*k/Math.ceil(w/59))
   line(u,y-3,u,y+h-11,'#110e20',2);line(u+2,y-3,u+2,y+h-11,c+'40')
  }
  for(const a of [x+6,x+w-6])for(const b of [y+2,y+h-16]){dot(a,b,2,'#100c1e');dot(a,b-.6,1,c+'99')}
  for(let j=0;j<3;j++)line(x+w/2-9+j*7,y+h/2-3,x+w/2-5+j*7,y+h/2-11,c+'95',3)
  rect(x+6,y+h-10,w-12,1,c);glow(x+w/2,y+h-9,17,c+'36')
 }
}
