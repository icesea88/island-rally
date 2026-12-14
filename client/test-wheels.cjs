// Run in client/ after npm ci. Set CHROMIUM_PATH for a system Chromium.
const {chromium}=require('playwright')
const fs=require('node:fs')
const source=fs.readFileSync('game.js','utf8')+`
window.checkWheels=()=>{
 const check=(ok,text)=>{if(!ok)throw Error(text)}
 const selectWheel=i=>tiles[i].click()
 const start=()=>{$('go').click();$('presetMode').click()}
 const measure=()=>{
  me.x=me.v=0
  tick(1/90)
  return me.v
 }
 select(1)
 start()
 check(state===0,'opening presets launched race')
 selectWheel(0)
 const base=measure()
 $('customMode').click()
 check(measure()===base,'switching the editor gave a free boost')
 ink=wheelPaths[0]
 applyInk()
 let ratio=measure()/base
 check(Math.abs(ratio-1.05)<1e-8,'custom bonus '+ratio)
 $('presetMode').click()
 check(measure()===base,'preset kept hand boost')
 for(let i=0;i<tiles.length;i++){
  selectWheel(i)
  check(installed===i&&me.fit.every(Number.isFinite),'invalid preset '+i)
 }
 check(me.points.length===8,'spokes')
 $('customMode').click()
 check(installed==='hand'&&me.points.length===49,'lost hand wheel')
 $('presetMode').click()
 check(installed===5,'lost preset')
 for(let k=0;k<types.length;k++){
  me.x=route.indexOf(k)*span+5
  hud()
  check(shownTip===suggestion(k),'wrong tip '+types[k])
  selectWheel(shownTip)
  check(me.fit[[0,2,3][ideal[k]]]>.99,'poor fit '+types[k])
 }
 me.x=route.indexOf(5)*span+21
 selectWheel(0)
 check(shownTip===1&&$('hint').textContent.includes('直线'),'lightning hint')
 $('tips').click()
 check(shownTip===-1&&$('hint').textContent==='前方雷击！'&&!document.querySelector('.suggested'),'toggle removed warning or leaked hint')
 $('tips').click()
 selectWheel(1)
 check(!$('hint').textContent.includes('用直线'),'safe wheel not recognized')
 selectWheel(0);me.buff[3]=elapsed+2;hud()
 check(shownTip===0&&!$('hint').textContent.includes('直线'),'shield tip')
 online={};selectWheel(5)
 check(online.paths.length===4&&online.paths.every(l=>l.length===2),'multiplayer paths')
 online=null
 const times=[]
 for(let count of [3,6]){
  $('field').value=String(count)
  start()
  const visited=new Set()
  for(let j=0;j<54000&&state!==2;j++){
   const k=zone(me.x),i=section(me.x)
   visited.add(i)
   const w=upcoming(me)&&k===5?1:suggestion(k)
   if(installed!==w)selectWheel(w)
   braking=!!gate&&gate.i===i&&me.x>gate.x-6&&elapsed<gate.time+.43
   if(me.crest-elapsed>0&&me.crest-elapsed<.57)braking=true
   if(me.item>=0&&j%36===0)fire(me)
   if(me.ready<=elapsed)cast(me)
   tick(1/90)
  }
  check(me.finish&&visited.size===45&&drivers.length===count,'race incomplete')
  times.push({count,sections:visited.size,seconds:me.finish.toFixed(2)})
 }
 return {ratio,terrains:types.length,times}
}
`
const js=require('esbuild').buildSync({stdin:{contents:source,resolveDir:__dirname},loader:{'.png':'dataurl','.mp3':'dataurl'},bundle:true,minify:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:360,height:700}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};window.AudioContext=undefined})
  await p.setContent(fs.readFileSync('template','utf8').replace('GAME_SCRIPT',()=>js))
  console.log(await p.evaluate(()=>checkWheels()))
  if(errors.length)throw Error(errors.join(', '))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
