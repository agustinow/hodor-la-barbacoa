// Usar el mismo conjunto de semillas para cada nivel de dificultad.
const fs=require('fs'),vm=require('vm')
const ctx=new Proxy({},{get:()=>()=>ctx})
global.document={createElement:()=>({getContext:()=>ctx}),fonts:{load(){},ready:Promise.resolve()},querySelector:()=>({getContext:()=>ctx})}
global.window=global;global.localStorage={getItem(){return null},setItem(){}}
global.matchMedia=()=>({matches:false});global.Image=class{naturalWidth=1;complete=true};global.requestAnimationFrame=()=>{}
for(const k of ['loot','world','luz','art','sprites','patio','cuadros','motion','salas','enemies','play','actions','combat','music','plano','casa','ui'])vm.runInThisContext(fs.readFileSync('src/'+k+'.js','utf8'))
const sim=fs.readFileSync('prueba.js','utf8')
for(const level of [false,true]){
 const results=[]
 for(let i=0;i<+(process.argv[2]||10);i++){
  let seed=2077+i*701
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  vm.runInThisContext('db={ach:{},seen:{},memories:0,sound:false,wins:0,deaths:0,best:0};t=0')
  results.push(...vm.runInThisContext('('+sim.replace('hard=h===2','hard='+level)+')()'))
 }
 const wins=results.filter(a=>a[0]==='win')
 console.log(level?'Pesadilla':'Normal',wins.length,'/',results.length,'duración',wins.length?Math.round(wins.reduce((s,a)=>s+a[4],0)/wins.length):'sin victorias','caídas por piso',[0,1,2,3,4].map(z=>results.filter(a=>a[1].length===z).length))
}
