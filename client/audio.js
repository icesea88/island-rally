import theme from '../music/bay.mp3'

const $=id=>document.getElementById(id)
const prefs={music:65,fx:85,air:70,muted:false}
try{ Object.assign(prefs, JSON.parse(localStorage.rallyMix)) }catch{}
let ctx,master,score,white,wind,grain,roll,hum,engine,duck
let away=false, paused=false, racing=false, last=-1, detail=0, contact=0, sample=0, voices=0, pen=0
const buses={}
const at=()=>ctx.currentTime
const silent=()=>paused||away||document.hidden||prefs.muted
function aim(param,value,rate=.045){
 param.setTargetAtTime(value,at(),rate)
}
function update(){
 if(!ctx)return
 for(const key in buses)aim(buses[key].gain,prefs[key]/100,.02)
 aim(master.gain,prefs.muted?0:.96,.015)
 if(paused||away||document.hidden)ctx.suspend().catch(()=>{})
 else if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
function lifecycle(value){away=value;update()}
window.rallyBackground=lifecycle
document.addEventListener('visibilitychange',update)
window.addEventListener('pagehide',()=>lifecycle(true))
window.addEventListener('pageshow',()=>lifecycle(false))
function gain(out,volume=1){
 const g=ctx.createGain()
 g.gain.value=volume;g.connect(out)
 return g
}
function filtered(type,hz,q){
 const f=ctx.createBiquadFilter()
 f.type=type;f.frequency.value=hz;f.Q.value=q
 return f
}
function bed(out,hz,q){
 const src=ctx.createBufferSource(),filter=filtered('bandpass',hz,q),amp=gain(out,0)
 src.buffer=white;src.loop=true;src.connect(filter);filter.connect(amp)
 src.start(0,Math.random()*3)
 return (pitch,volume)=>{aim(filter.frequency,pitch,.23);aim(amp.gain,volume*.72,.17)}
}
async function soundtrack(){
 const raw=atob(theme.slice(theme.indexOf(',')+1)),data=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
 const loop=ctx.createBufferSource()
 loop.buffer=await ctx.decodeAudioData(data.buffer)
 loop.loop=true
 // Some older decoders retain the MP3 encoder delay.
 loop.loopStart=loop.buffer.duration>80.02?1105/44100:0
 loop.loopEnd=Math.min(loop.buffer.duration,loop.loopStart+80)
 loop.connect(score);loop.start()
}
function start(){
 if(ctx){if(!silent()&&ctx.state!=='running')update();return}
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 try{ctx=new Audio({latencyHint:'interactive'})}catch{return}
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-6;limiter.knee.value=5;limiter.ratio.value=10;limiter.attack.value=.003;limiter.release.value=.15
 limiter.connect(ctx.destination)
 master=gain(limiter,prefs.muted?0:.96)
 for(const key of ['music','fx','air'])buses[key]=gain(master,prefs[key]/100)
 duck=gain(buses.music);score=gain(duck,racing?.94:.59)
 white=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 const data=white.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 wind=bed(buses.air,300,.82);grain=bed(buses.air,2000,1.1)
 roll=bed(buses.fx,420,.8)
 engine=ctx.createOscillator();engine.type='triangle';hum=gain(buses.fx,0)
 engine.connect(hum);engine.start()
 update()
 soundtrack().catch(err=>console.warn('BGM',err))
}
for(let e of ['pointerdown','touchend','keydown','click'])document.addEventListener(e,start,true)
if(window.RallyInvite)start()

// Short-lived voices. Stop each source after the release and cap dense event bursts.
function voice(wave,hz,end,duration,volume,delay=0,bus='fx',attack=.006,q=1,pan=0){
 if(!ctx||silent()||!prefs[bus]||voices>=48)return
 const t=at()+delay,amp=gain(buses[bus],0)
 if(pan&&ctx.createStereoPanner){
  const stereo=ctx.createStereoPanner()
  stereo.pan.value=pan;stereo.pan.linearRampToValueAtTime(pan*.32,t+duration)
  amp.disconnect();amp.connect(stereo);stereo.connect(buses[bus])
 }
 let src,freq
 if(wave==='noise'){
  src=ctx.createBufferSource();src.buffer=white
  const f=filtered('bandpass',hz,q)
  src.connect(f);f.connect(amp);freq=f.frequency
 }else{
  src=ctx.createOscillator();src.type=wave;src.connect(amp);freq=src.frequency
 }
 freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(volume,t+attack)
 amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 voices++;src.onended=()=>{voices--;src.disconnect();amp.disconnect()}
 src.start(t,wave==='noise'?Math.random()*(4-duration):0);src.stop(t+duration+.01)
}
const tone=(...a)=>voice('sine',...a)
const hiss=(...a)=>voice('noise',...a)
const note=k=>440*2**((k-69)/12)
function chime(keys,step=.071,g=.145,length=.32){
 keys.forEach((k,i)=>{
  const f=note(k)
  tone(f*1.013,f,length,g,i*step)
  tone(f*2.01,f*2,length*.52,g*.24,i*step)
 })
}
function dip(value=.46,length=.65){
 duck.gain.cancelScheduledValues(at())
 aim(duck.gain,value,.022)
 duck.gain.setTargetAtTime(1,at()+length,.22)
}
function thud(){
 tone(183,48,.39,.46);hiss(1600,170,.43,1.15)
 hiss(590,260,.44,.84,.076)
}
function boost(){
 voice('triangle',144,936,.53,.19,0,'fx',.14)
 hiss(280,4200,.72,.78,0,'fx',.21)
}
function bubbles(){
 for(let j=0;j<5;j++)tone(270+j*81,730+j*175,.13,.175,j*.048)
}
function item(n){
 switch(n){
 case 0:bubbles();hiss(510,150,.45,.82);break
 case 1:hiss(460,4200,.48,.82,0,'fx',.155);tone(520,95,.37,.18);break
 case 2:case 15:hiss(360,1850,1.4,.72,0,'fx',.32);hiss(2400,390,.88,.45,.25);break
 case 4:case 8:case 19:boost();break
 case 5:case 13:bubbles();chime([74,78,81]);break
 case 6:case 16:chime([86,90,93,86],.048,.105,.48);hiss(6000,3100,.26,.26);break
 case 7:tone(180,1100,.4,.24,0,'fx',.056);break
 case 11:case 12:case 14:
  for(let j=0;j<4;j++){hiss(2200,460,.18,.55,.06*j);tone(350+j*62,155,.13,.17,.06*j)}
  break
 case 17:chime([81,78,74],.1,.19,.62);break
 default:chime([69,74,78,81+(n===18?5:0)],.06,.138,.51);tone(179,370,.41,.126)
 }
}
export function sound(name,n=0){
 if(!ctx||silent()||!prefs.fx)return
 switch(name){
 case 'tap':tone(570,832,.076,.126);break
 case 'select':chime([62, [66,69,71,73,74,76,78,79,81,83][n]],.057,.13,.245);break
 case 'pen':
  if(at()<pen)return
  pen=at()+.048;hiss(2100+Math.random()*750,1220,.104,.25);break
 case 'fit':tone(290,510,.116,.157);hiss(2300,480,.097,.47);break
 case 'count':tone(494,494,.16,.22);break
 case 'go':chime([62,69,74,81],.063,.17);boost();break
 case 'brake':hiss(1550,550,.57,.91);voice('triangle',632,187,.37,.122,.025);break
 case 'jump':tone(237,820,.34,.16);hiss(460,2000,.38,.48);break
 case 'land':tone(119,49,.18,.34);hiss(1000,235,.22,.73);break
 case 'pickup':chime([81,86,90],.053,.132);tone(340,980,.13,.14);break
 case 'skill':
  chime([[74,78,81],[62,69,81],[74,81,86],[50,57,62],[66,74,81],[74,78,86],[69,76,81],[81,86,90],[69,74,78],[62,74,86]][n],.078,.16,.5)
  item([3,4,8,12,13,5,19,6,16,7][n]);break
 case 'item':item(n);break
 case 'hit':voice('triangle',295,74,.34,.24,.17);hiss(1460,170,.28,.82,.17);break
 case 'block':tone(987,987,.47,.2,.17);tone(1480,1480,.46,.135,.215);break
 case 'guard':chime([86,81,86],.06,.135,.44);break
 case 'warn':dip(.55,.51)
  for(const t of [0,.21])voice('triangle',760,580,.184,.237,t)
  break
 case 'crash':dip();thud();break
 case 'thunder':
  dip();hiss(3450,230,.59,.97);hiss(242,85,1.84,2.5,.07,'fx',.115)
  if(!n)for(let j=0;j<6;j++)voice('sawtooth',144+j*25,68,.17,.111,j*.105)
  break
 case 'stone':thud();for(let j=1;j<=4;j++)hiss(710+j*210,215,.25,.73,j*.104);break
 case 'wave':dip(.45,1.1);hiss(380,2460,2.55,.71,0,'fx',1.86);break
 case 'splash':hiss(2420,298,1.46,.94,0,'fx',.09);if(!n)thud();break
 case 'finish':
  dip(.29,1.98)
  chime(n===1?[62,66,69,74,81,78,81,86]:[62,69,73,74,78,76,74],.148,.225,.74)
  if(n===1)chime([50,54,57,62,69,66,69,74],.148,.15,.86)
  break
 }
}

// Bass and treble bands for the 17 terrain types, in route-table order.
const beds=[
 [425,.66,2300,.13],[290,.55,1700,.07],[540,.98,2430,.25],[246,.45,1050,.07],
 [290,.62,2520,.107],[165,.98,3240,.237],[480,.47,2520,.077],[210,.49,1040,.115],
 [360,.72,1710,.14],[295,.65,3100,.26],[145,1.18,610,.28],[385,.4,1670,.092],
 [158,.67,880,.085],[460,.69,2220,.146],[335,.93,1820,.19],[370,.5,3500,.18],[373,.71,2800,.131]
]
function accent(k){
 const bird=(a,b,t)=>tone(a,b,.22,.046,t,'air',.048)
 if([1,11,15].includes(k)){
  bird(1730,2860,0);bird(2530,1870,.14);if(k===15)bird(1980,2790,.38)
 }else if(k===0||k===14){
  hiss(890,226,2.45,.61,0,'air',.69)
  if(Math.random()<.44){bird(932,1310,.3);bird(1300,738,.42)}
 }else if(k===12||k===3){
  for(let i=0;i<3;i++)tone(826,1280,.36,.067/(i+1),.19*i,'air')
 }else if(k===5||k===9)hiss(210,110,2.35,1.63,0,'air',.23)
 else if(k===10){
  for(let i=0;i<5;i++)tone(92,216,.19,.086,.38*i,'air')
 }else if(k===6)hiss(3100,650,.41,.31,0,'air',.012,7)
 else hiss(390,950,2.57,.32,0,'air',.88,2)
}
export function drive(active,k,speed,lift){
 if(!ctx||(active&&silent()))return
 const now=at()
 if(active!==racing){racing=active;aim(score.gain,active?.94:.59,.31)}
 if(!active)k=-1
 if(last===k&&now<sample)return
 sample=now+.065
 if(last!==k){last=k;detail=now+.32;contact=now}
 const v=active?Math.min(speed/10,1.55):0
 const [lo,l,hi,h]=beds[Math.max(0,k)],swell=.77+.2*Math.sin(now*2.78)+.13*Math.sin(now*1.76)
 wind(lo*swell,active?l*swell:0)
 grain(hi,active?h*(swell+.28*v):0)
 const wet=[0,2,11,14].includes(k),rail=k===12||k===13
 roll(wet?1350:rail?610:k===6?2450:270+380*v,lift?0:v*(wet?.29:rail?.37:k===6?.126:.46))
 aim(hum.gain,lift||wet&&k!==0||rail?0:v*.042,.095)
 aim(engine.frequency,63+v*82+Math.sin(now*33)*2,.075)
 if(!active)return
 if(now>=detail){accent(k);detail=now+2.45+Math.random()*2.46}
 if(v>.12&&!lift&&now>=contact){
  contact=now+(rail?.16:.34)/v
  if(rail){
   for(const t of [0,.055]){
    tone(k===12?359:464,143,.095,.131*v,t);hiss(1800,480,.14,.49*v,t)
   }
  }else if(wet)hiss(2180,600,.47,.32*v,0,'fx',.041)
  else if([3,5,7,8,9,15].includes(k)){
   hiss(k===8?2350:930,370,.165,.43*v)
   tone(116,65,.124,.105*v)
  }
 }
}
export function silence(value){paused=value;update()}

// The host resolves targets immediately. Give the cast its own attack before
// the impact / shield sound, without delaying the simulation.
export function rivalAttack(n,pan,target){
 if(!ctx||silent()||!prefs.fx)return
 const g=target?1.1:.68
 const cue=(wave,f,to,d,level,t=0)=>voice(wave,f,to,d,level*g,t,'fx',.009,1,pan)
 if(target){
  dip(.4,.64)
  cue('triangle',1220,855,.135,.225)
  cue('triangle',1420,935,.135,.225,.109)
 }
 switch(n){
 case 0:
  for(let j=0;j<3;j++)cue('sine',240+j*130,750+j*215,.15,.24,.065*j)
  cue('noise',970,164,.39,.63);break
 case 1:cue('triangle',320,1340,.26,.23);cue('noise',1320,4600,.29,.71);break
 case 2:cue('noise',460,2890,.89,.96);cue('noise',2790,350,.74,.68,.124);break
 case 6:
  for(let j=0;j<3;j++)cue('sine',1760-j*340,1750-j*340,.33,.169,j*.046)
  cue('noise',5200,1300,.23,.49);break
 case 11:
  for(let j=0;j<3;j++){cue('noise',3290,680,.15,.7,.074*j);cue('triangle',632,310,.12,.207,.074*j)}
  break
 case 15:cue('sine',390,173,.66,.243);cue('noise',2900,630,.72,.52);break
 case 17:cue('sine',1319,1319,.67,.201);cue('sine',1976,1976,.47,.126);cue('sine',880,880,.51,.185,.115);break
 }
}
const panel=$('audioPanel')
function display(){
 document.body.classList.toggle('muted',prefs.muted)
 $('muteAll').textContent=prefs.muted?'恢复声音':'全部静音'
 for(const key of ['music','fx','air']){
  $(key+'Level').value=prefs[key]
  $(key+'Value').textContent=prefs[key]+'%'
 }
}
function save(){
 try{localStorage.rallyMix=JSON.stringify(prefs)}catch{}
 display();update()
}
export function bindMixer(toggle){
 let resume=false
 function close(){
  if(panel.hidden)return
  panel.hidden=true
  if(resume)toggle(false)
  resume=false
 }
 for(const el of document.querySelectorAll('.speaker')){
  el.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path class="waves" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="cross" d="M16 9l6 6m0-6-6 6"/></svg>'
  el.onclick=()=>{resume=toggle(true);panel.hidden=false}
 }
 for(const key of ['music','fx','air']){
  $(key+'Level').oninput=e=>{prefs[key]=+e.target.value;prefs.muted=false;save()}
 }
 $('fxLevel').onchange=()=>sound('pickup')
 $('airLevel').onchange=()=>{if(ctx)accent(15)}
 $('muteAll').onclick=()=>{prefs.muted=!prefs.muted;save();sound('tap')}
 $('mixDone').onclick=close
 panel.onclick=e=>{if(e.target===panel)close()}
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 document.addEventListener('click',e=>{
  if(e.target.closest('#change,#reset,#stack,#erase,#camera,#playNet,#go,#again,#pickAgain,#back,#join,#quick,#create,#normal,.speaker'))sound('tap')
 })
 display()
}
