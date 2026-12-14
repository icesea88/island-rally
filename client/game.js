import {sound,drive,silence,bindMixer,rivalAttack} from './audio.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {roster,rider} from './riders.js'
import atlas from './atlas.png'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.getElementById(s), pad=$('pad'),ctx=pad.getContext('2d')
if(!$("world").getContext("webgl2",{antialias:true,alpha:true})){document.body.innerHTML="<p style='padding:32px'>此设备需要支持 WebGL 2。请更新 Android 系统 WebView 后重试。</p>";throw Error("WebGL2 unavailable")}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,8,-8,.1,120),renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:true})
scene.background=new T.Color(0x80e2ed)
scene.fog=new T.Fog(0xb5f2f5,41,68)
scene.add(new T.HemisphereLight(0xfffaff,0xb4cafd,1.85))
const sun=new T.DirectionalLight(0xffefd4,2.1);sun.position.set(6,12,4);scene.add(sun)
const black=0x182237,white=0xfffbed,gold=0xffb408,red=0xff3c47,pi=Math.PI
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,14,10),pine=new T.ConeGeometry(.5,1,8),rock=new T.DodecahedronGeometry(.5),soft=new RoundedBoxGeometry(1,1,1,2,.2),batches=new Map(),materials=new Map()
function material(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c}));return materials.get(c)}
function add(g,c,x,y,z,w,h,d,a=0,parent){
 let o=parent?new T.Mesh(g,material(c)):new T.Object3D()
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=a
 if(parent)parent.add(o)
 else{if(!batches.has(g))batches.set(g,[]);batches.get(g).push([o,c])}return o
}
const box=(...p)=>add(cube,...p)
const types=['海岸','山坡','激流','遗迹','沙丘','吊桥','冰湖','岩地','雪地','泥沼','火山','荷塘','矿洞','云霄飞车','远洋']
const guide=['圆润更快','平滑爬坡','细长破浪','棱角攀阶','抓地越沙','平稳过桥','顺滑滑行','尖角越石','抓地防滑','细长脱泥','抓地冲坡','细长划水','平滑上轨','平稳俯冲','细长划水']
const colors=[0xffd594,0x91cc50,0x25cde9,0xbb9073,0xfabe54,0x9c5435,0xa6e9ff,0x757588,0xe6f5ff,0x935337,0x47334b,0x34bfa4,0x543747,0xff5b51,0x168fdb]
const route=[0,1,3,2,5,7,12,8,6,13,14,11,9,4,10,
 13,5,2,15,11,14,6,8,7,3,12,10,16,1,0,
 16,9,3,15,2,14,5,1,8,6,7,12,10,13,0]
const span=54,total=span*route.length
const section=x=>Math.min(route.length-1,Math.max(0,Math.floor(x/span)))
const zone=x=>route[section(x)]
const ideal=[0,0,1,2,2,0,0,2,2,1,2,1,0,0,1]
const speedMax=[8.5,7.7,8.2,7.1,7.4,8.6,9.3,7.25,7.2,7.2,7.8,7.6,9.3,10,8.45]
const weather=['晴','顺风','逆流','薄雾','阵风','雷暴','寒风','落石','大雪','雷暴','热浪','晨雾','夜灯','高空','海风']
const water=k=>[2,11,14].includes(k)
const sky=[0x97e6fd,0x9be6ed,0x95ecff,0xc7c7ca,0xffd889,0x65568a,0x9dd9ff,0xceb9b7,0xe3eeff,0x675b7f,0xff9463,0xbfe3cb,0x291d39,0x98deff,0x85ecff]
types.push('丛林','沙漠');guide.push('湿地抓地','迎风越沙');colors.push(0x62a965,0xffcb6b);ideal.push(2,2);speedMax.push(7.7,7.65);weather.push('阵雨','风沙');sky.push(0x79cd97,0xffd58c)
function ground(x){
 if(x<0||x>=total)return 0
 const u=x%span,t=u/span,k=zone(x),wave=n=>Math.sin(pi*n*t)**2
 switch(k){
 case 1:return 6*wave(1)
 case 3:return u<28?Math.floor(u/2)*.42:5.88*(54-u)/26
 case 15:return .41*wave(5)
 case 16:case 4:return 1.26*wave(3)+.65*wave(1)
 case 5:return 2.3*wave(1)
 case 7:return .15*wave(12)+.24*wave(5)
 case 8:return 2.7*wave(2)
 case 10:return u<30?u*.24:7.2*(54-u)/24
 case 12:return 1.75*wave(2)
 case 13:return u<24?10*Math.sin(pi*u/48)**2:u<36?10*Math.cos(pi*(u-24)/24)**2:3.6*Math.sin(pi*(u-36)/18)**2
 default:return 0
 }
}
let seed=95
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let chunks=new Map()
function terrain(index){
 seed=index*977+56141
 let start=index*18,end=start+18,k=zone(start+1),snow=k===6||k===8,rail=k===12||k===13
 const objs=[]
 batches.clear()
 box(k===10?0xff4b13:k===12?0x201627:k===6?0x69cefc:0x1599bd,start+9,-4.5,0,18.02,1,130)
 for(let i=0;i<48;i++)box(k===10?0xffd840:0x70e6fa,start+rand()*18,-3.98,rand()*55-28,rand()*2+.5,.02,.11)
 for(let i=0;i<8;i++){
 let x=start+rand()*18,z=i%2?-9-rand()*14:14+rand()*12,s=4+rand()*7,y=Math.min(4,ground(x))-2-rand()*3
 if(k===14||k===13||k===5)continue
 if(k===16){
 add(rock,0xd77745,x,y,z,s,11,s)
 add(rock,0xffb35c,x,y+3,z,s*.91,5,s*.9);continue
 }
 if(k===12){
 add(rock,0x38253b,x,1,-8-rand()*4,9,18,8)
 add(rock,0x904efc,x,1,-5,1,4,1,rand()-.5)
 continue
 }
 add(rock,[7,10].includes(k)?0x483c55:0x408a85,x,y-3,z,s,11,s)
 add(rock,snow?0xf3fbff:[7,10].includes(k)?0x67586c:k===4?0xffc177:0x87c845,x,y,z,s,5,s)
 if([7,10].includes(k))continue
 for(let j=0;j<3;j++){
 let X=x+(rand()-.5)*s*.55,Z=z+(rand()-.5)*s*.55,h=1.5+rand()*3
 if(k===4){box(0x258357,X,y+2,Z,.49,h,.49);box(0x258357,X+.34,y+2.6,Z,.92,.32,.34);continue}
 box(0x8c5345,X,y+2.3,Z,.24,1.8,.24)
 add(pine,snow?0x487c94:0x137e64,X,y+2.4+h*.33,Z,h*.62,h*.8,h*.62)
 add(pine,snow?white:rand()>.5?0x12aa70:0x48bc59,X,y+2.5+h*.59,Z,h*.51,h*.76,h*.51)
 }
 }
 for(let x=start;x<end;x++){
 let step=k===3&&x%span<28
 let y=ground(x+.0001),dy=step?0:ground(x+.9999)-y,a=Math.atan2(dy,1),w=Math.hypot(1,dy)+.016,X=x+.5,Y=y+dy/2
 const strip=(c,h,z,t,d,len=w)=>box(c,X-h*Math.sin(a),Y+h*Math.cos(a),z,len,t,d,a)
 if(k!==14&&k!==6&&k!==11){
 if(!rail&&k!==5)box(0x754334,X,Y-.83,0,1.01,1.17,7.88)
 if(!rail)strip(colors[k],-.201,0,.4,8,k===5?w-.065:w)
 for(let s of [-1,1]){
 strip(x%2?white:k===8?0x447bec:red,.027,s*3.94,.17,.28)
 if(x%6===0)box(k===13?0xd52b52:0x734337,X,(Y-4)/2,s*(rail?1.68:3),.53,Y+4,.54)
 }
 }else strip(colors[k],-.25,0,.5,38)
 if(rail)for(let c of drivers){
 let z=lane(c),sc=c.body.scale.x
 strip(colors[k],-.23,z,.25,7.7/drivers.length,.37)
 for(let d of [-.68,.68])strip(0xc8d6e6,-.055,z+d*sc,.15,.14)
 strip(k===13?0xe2302d:0x502d25,-.45,z,.33,.45)
 }
 if(!rail)for(let i=1;i<drivers.length;i++){
 let boundary=3.84-7.68*i/drivers.length
 if(water(k)&&x%3===0)add(rock,0xffdf57,X,.07,boundary,.25,.21,.25)
 else strip(0xfff8d2,.036,boundary,.028,.084,w*(x%2?.84:.34))
 }
 if(water(k)||k===6){
 for(let i=0;i<6;i++)box(k===6?white:0x91faff,X+rand()-.5,.014,(rand()-.5)*(k===2?7:21),.22+rand(),.018,.085)
 if(k===11)for(let s of [-1,1]){
 let z=s*(4+rand()*3);add(rock,0x48bc4a,X,.04,z,1.51,.095,1.29)
 if(x%2)for(let j=-1;j<=1;j++)add(rock,0xff81bc,X+j*.13,.18,z,.24,.33,.26,-j*.4)
 }
 if(x%4===0)for(let s of [-1,1])add(rock,k===6?white:red,X,.1,s*3.95,.45,.62,.45)
 }else if(step)box(0xffcf82,x+.06,Y+.01,0,.12,.03,7.6)

 if(x%5===0&&[0,1,3,8,15,16].includes(k)){
 for(let side of [-1,1]){
 let Z=side*(4.78+rand()*.63)
 if(k===16){add(rock,0xc86638,X,Y-.15,Z,1.7,2+rand()*3,1.54);continue}
 box(0x744135,X,Y+.36,Z,.28,3.5,.28)
 add(pine,k===8?white:0x008865,X,Y+2,Z,1.57,2.15,1.57)
 add(pine,k===8?white:0x49c056,X,Y+2.88,Z,1.22,1.82,1.22)
 }
 }
 if(k===15&&x%3===0){
 box(0x613525,X,Y+1,-5,.54,5,.56)
 for(let j=-1;j<=1;j++){
 add(rock,j?0x208655:0x136938,X+j,Y+3.4+.46*j,-5,3.1,2.9,3)
 box(0x409932,X+j*.71,Y+2,-4.56,.081,2.7+rand(),.084,.12*j)
 }
 add(rock,0x91d745,X,Y+.12,3.77,1.4,.69,.63)
 }
 if(k===16&&x%5===0){
 for(let s of [-1,1]){
 box(0x20865e,X,Y+1,-4.6,.4,2.83,.45)
 box(0x22935c,X+s*.39,Y+1+s*.25,-4.6,.88,.28,.28)
 box(0x22935c,X+s*.78,Y+1.28+s*.25,-4.6,.29,.81,.29)
 }
 add(rock,0xe98046,X,Y+.11,3.76,1.18,.6,.76)
 }
 if(k===5){
 for(let s of [-1,1]){
 strip(0xffad4b,.84,3.87*s,.104,.104)
 if(x%3===0)box(0x64322e,X,Y+.43,s*3.87,.21,1.32,.21)
 }
 }
 if(k===12&&x%5===0){
 // Keep the roof in the same batch, but hide beams between kart and camera.
 const archStart=batches.get(cube)?.length||0
 box(0x784234,X,Y+4.48,0,.53,.53,8.3)
 box(0x824831,X,Y+2,3.94,.43,5,.43)
 box(0xffd276,X,Y+4,2.1,.39,.44,.39)
 box(0x8b4c35,X,Y+2,-3.94,.42,5,.42)
 box(0x573644,X,Y+4.4,-2.91,.44,.43,2.6)
 box(0xffce4c,X,Y+3.9,-2.31,.38,.56,.38)
 for(let j of [0,2,4,5])batches.get(cube)[archStart+j][0].userData.roof=X
 }
 if(k===7||k===10||k===8)for(let s of [-1,1]){
 add(rock,k===8?white:k===10?0x302438:0x555467,X,Y+.12,s*(3.54+rand()*.6),1,rand()*1.48,.84)
 if(k===10)strip(0xff7814,.018,s*2.68,.04,.2,w*.7)
 }
 if(x%9===0&&!rail){
 box(black,X,Y+.9,-4,.09,1.8,.09)
 box(black,X,Y+1.8,-4,1.55,.86,.14)
 for(let i of [-.3,.26])for(let j of [-1,1])box(gold,X+i,Y+1.8+j*.133,-3.91,.44,.15,.06,-j*.65)
 }
 }
 for(let x of [1.9,total])if(start<=x&&x<end){
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)box((i+j)%2?black:white,x+j*.48,.034,i*.48-3.6,.48,.045,.48)
 for(let z of [-4,4]){
 box(black,x,1.65,z,.14,3.3,.14)
 box(gold,x+.62,2.85,z,1.3,.82,.08)
 for(let a of [-1,1])box(black,x+.75,2.85+a*.13,z,.46,.11,.1,-a*.65)
 }
 }
 for(let [g,list] of batches){
 let o=new T.InstancedMesh(g,material(0xffffff),list.length)
 list.forEach(([p,c],i)=>{p.updateMatrix();o.setMatrixAt(i,p.matrix);o.setColorAt(i,new T.Color(c))})
 if(k===12&&g===cube){
  o.userData.beams=[]
  list.forEach(([p],i)=>{
   if(p.userData.roof!=null)o.userData.beams.push({x:p.userData.roof,i,matrix:p.matrix,hidden:false})
  })
 }
 scene.add(o);objs.push(o)
 }
 chunks.set(index,objs);batches.clear()
}
function stream(x){
 let i=Math.floor(x/18)
 for(let [j,objs] of chunks)if(j<i-2||j>i+3){for(let o of objs){scene.remove(o);o.dispose()}chunks.delete(j)}
 for(let j=i-2;j<=i+3;j++)if(!chunks.has(j))terrain(j)
}
// Keep the first three indices compatible with the room protocol and CPU racers.
const polygon=(sides,inner=1)=>Array.from({length:sides+1},(_,i)=>{
 const a=i*2*pi/sides,r=i%2?inner:1
 return [r*Math.sin(a),r*Math.cos(a)]
})
const spokes=Array.from({length:4},(_,i)=>{
 const x=Math.cos(i*pi/4),y=Math.sin(i*pi/4)
 return [[-x,-y],[x,y]]
})
const wheelNames=['圆形','直线','三角','方形','星形','米字']
const wheelPaths=[[polygon(48)],[[[-1,0],[1,0]]],[polygon(3)],
 [[[-.707,.707],[.707,.707],[.707,-.707],[-.707,-.707],[-.707,.707]]],[polygon(10,.45)],spokes]
const presets=wheelPaths.map(paths=>paths[0])
const handBoost=1.05
// Each rough-terrain suggestion has full grip, including the four independent spokes.
const roughWheels={4:4,8:5,10:4,15:5,16:4}
const suggestion=k=>roughWheels[k]??ideal[k]
function car(color,z){
 let body=new T.Group();scene.add(body)
 const part=(g,c,x,y,z,w,h,d,a=0)=>add(g,c,x,y,z,w,h,d,a,body)
 part(soft,black,0,.08,0,2.26,.34,1.05)
 part(soft,color,0,.39,0,2.4,.54,1.13)
 part(soft,white,.9,.7,0,.38,.14,.83)
 part(soft,black,-.92,.8,0,.19,.77,1,-.18)
 part(soft,color,-1.15,1.03,0,.55,.15,1.48)
 part(soft,black,-1.19,.43,0,.1,.32,1.02)
 part(soft,0xc4e3fe,-1.25,.43,0,.04,.16,.31)
 part(soft,white,-1.15,1.035,0,.565,.158,.38)
 part(soft,black,-1.15,1.042,0,.573,.16,.18)
 const lamps=new T.MeshBasicMaterial({color:0xff354a})
 const exhaust=new T.Group()
 body.add(exhaust)
 for(let s of [-1,1]){
 part(ball,black,.49,.87,.45*s,.33,.33,.32)
 part(soft,red,-1.25,.47,.37*s,.09,.17,.28).material=lamps
 part(soft,black,-1.15,.94,.69*s,.55,.27,.084)
 part(ball,0x9ab1c4,-1.21,.135,.32*s,.27,.24,.24)
 part(ball,black,-1.277,.135,.32*s,.186,.172,.172)
 for(let i=0;i<2;i++){
  const jet=add(pine,white,-1.38,.135,.32*s,.22,.73,.22,pi/2,exhaust)
  jet.material=new T.MeshBasicMaterial({color:i?0xfffbcf:0x38ecff,transparent:true,opacity:i?1:.76,depthWrite:false})
 }
 }
 let tires=[]
 for(let x of [-.83,.83])for(let s of [-1,1]){
 let holder=new T.Group();body.add(holder);holder.position.set(x,0,s*.685)
 add(ball,black,0,0,0,.38,.38,.36,0,holder)
 add(ball,color,0,0,.15*s,.235,.235,.115,0,holder)
 let tire=new T.Mesh(undefined,material(black));holder.add(tire);tires.push({tire,holder,x})
 }
 let shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x422331,transparent:true,opacity:.22}))
 shadow.scale.set(1.72,1.05,1);shadow.rotation.order='ZXY';shadow.rotation.x=-pi/2;scene.add(shadow)
 const roadParts=body.children.slice()
 const aura=new T.Mesh(new T.TorusGeometry(1.58,.046,6,36),new T.MeshBasicMaterial({color:0x5afcff}))
 body.add(aura);aura.rotation.x=pi/2
 const boat=new T.Group(),mine=new T.Group(),coaster=new T.Group()
 body.add(boat,mine,coaster)
 for(let s of [-1,1]){
 add(soft,color,0,.25,s*.73,2.77,.54,.19,0,boat)
 add(soft,white,0,.48,s*.746,2.79,.115,.18,0,boat)
 add(soft,white,-1.63,-.095,s*.768,1.63,.075,.137,0,boat).rotation.y=.22*s
 add(soft,0x5b5362,0,.23,s*.59,2.36,.91,.27,0,mine)
 add(soft,0xaab7ce,0,.68,s*.595,2.5,.14,.29,0,mine)
 for(let x of [-.94,0,.94])add(ball,gold,x,.374,s*.735,.135,.135,.077,0,mine)
 add(soft,color,0,.36,s*.68,2.46,.61,.19,0,coaster)
 add(soft,black,.47,.91,s*.415,.176,.77,.14,.42,coaster)
 for(let x of [-.84,.84])for(let obj of [coaster,mine]){
 add(ball,black,x,-.21,s*.67,.61,.61,.27,0,obj)
 add(ball,gold,x,-.21,s*.773,.35,.35,.11,0,obj)
 }
 }
 add(soft,black,0,-.08,0,2.41,.23,1.31,0,mine)
 add(soft,0x594748,1.085,.24,0,.18,.86,1.28,0,mine)
 add(soft,color,0,.17,0,2.57,.53,1.3,0,coaster)
 add(soft,black,-.59,.74,0,.24,1.4,1.1,.18,coaster)
 add(soft,0xffb900,.32,1.16,0,.162,.15,1.03,0,coaster)
 add(soft,white,0,.038,0,2.88,.42,1.4,0,boat)
 add(soft,color,1.278,.28,0,.93,.48,1.41,.37,boat)
 add(soft,black,-1.19,.52,0,.36,.81,.51,0,boat)
 add(cube,white,-1.07,1.28,-.47,.065,2.3,.065,0,boat)
 add(cube,color,-1.43,2.18,-.47,.74,.45,.053,0,boat)
 const hazard=new T.Group();scene.add(hazard)
 add(rock,0x514257,0,0,0,1.56,1.52,1.52,0,hazard)
 let cached=-1;const switchMode=k=>{
 boat.visible=k===14;mine.visible=k===12;coaster.visible=k===13
 if(cached!==k){cached=k;for(let o of roadParts)o.visible=![12,13,14].includes(k)}
 }
 const dome=new T.Mesh(new T.SphereGeometry(1.78,20,14),new T.MeshBasicMaterial({color:0x29ddff,transparent:true,opacity:.23,depthWrite:false}))
 dome.visible=false;dome.position.y=.84;body.add(dome)
 return {body,z,lamps,exhaust,tires,shadow,switchMode,boat,hazard,aura,dome,coaster,mine}

}
const me=car(gold,1.65);let drivers=[me]
function equip(c,pts,paths=[pts]){
 c.points=pts
 let geos=[],area=0,len=0
 for(let path of paths){
 let verts=[],line=new T.CurvePath()
 path.forEach(([x,y],i)=>{
 let p=new T.Vector3(x*.62,y*.62,0)
 if(i&&p.distanceTo(verts[i-1])>.00001)line.add(new T.LineCurve3(verts[i-1],p))
 verts.push(p)
 let [a,b]=path[(i+1)%path.length];area+=x*b-y*a;len+=Math.hypot(x-a,y-b)
 })
 if(line.curves.length)geos.push(new T.TubeGeometry(line,Math.min(240,Math.max(6,(path.length-1)*2)),.071,7,false))
 }
 if(!geos.length)return
 let geo=geos.length===1?geos[0]:mergeGeometries(geos)
 c.tires[0].tire.geometry.dispose()
 c.tires.forEach(({tire})=>tire.geometry=geo)
 let round=Math.min(1,2*pi*Math.abs(area)/(len*len))
 let width=2,diam=0
 for(let j=0;j<24;j++){
 const a=j*pi/24,cs=Math.cos(a),sn=Math.sin(a)
 let lo=Infinity,hi=-Infinity
 for(let [x,y] of pts){const q=x*cs+y*sn;lo=Math.min(lo,q);hi=Math.max(hi,q)}
 width=Math.min(width,hi-lo);diam=Math.max(diam,hi-lo)
 }
 let fullness=width/diam
 let glide=Math.min(1,.63*round+.37*fullness+.038)
 let paddle=Math.min(1,1.09-fullness*.998)
 let grip=Math.min(1,fullness*1.77,Math.max(0,(1-round)*2.78))
 c.fit=[glide,fullness,paddle,grip]
 if(c===me){
 const ratings=[glide,grip,paddle]
 for(let j=0;j<3;j++){
 $('stats').children[j].querySelector('b').style.width=Math.round(ratings[j]*100)+'%'
 }
 }
}
let state,elapsed,stroke,pointer,view,focus=0
function pose(c,dt){
 let {x,z,body,angle,points,shadow}=c,k=zone(x)
 let sn=Math.sin(angle),cs=Math.cos(angle),low=0
 for(let j=0;j<points.length;j++)low=Math.max(low,-sn*points[j][0]-cs*points[j][1])
 let r=low*.62+.09
 let height=k===14?.14+.042*Math.sin(6*elapsed):k===12||k===13?.53:Math.max(.25,r)*(water(k)?.55:1)
 c.switchMode(k);c.aura.visible=c.ends>elapsed;c.aura.position.y=.5+.28*Math.sin(8*elapsed)
 for(let {holder} of c.tires){
 holder.visible=true
 holder.position.z=Math.sign(holder.position.z)*(k===14?.94:k===12||k===13?.836:.685)
 holder.position.y=k===14?.14:k===12||k===13?-.12:0
 holder.scale.setScalar(k===12||k===13?.66:1)
 }
 c.fallingRock=k===7&&x%span>=23&&x%span<36
 c.hazard.position.set(section(x)*span+33,ground(section(x)*span+33)+.59+Math.max(0,30-x%span),z)
 if(c.stun>0&&c.hit==='落石')c.hazard.position.z+=3*(1-c.stun)
 if(k===13&&x%span>23.65&&x%span<24.35&&c.jump!==section(x)){c.jump=section(x);c.vy=3.9;if(c===me){sound('jump');c.airborne=true}}
 let front=ground(x+.83),rear=ground(x-.83),tilt=Math.atan2(front-rear,1.66)
 let target=(front+rear)*.5+height*c.body.scale.x
 c.vy=Math.max(-10,c.vy-26*dt)
 c.y=Math.max(target,c.y+c.vy*dt)
 if(c.y===target){
  c.vy=0
  if(c===me&&c.airborne){sound('land');c.airborne=false}
 }
 const jump=on(c,7)?2*Math.sin(pi*(c.buff[7]-elapsed)/2):active(c,9)?2.45*Math.sin(pi*(c.ends-elapsed)/2):0
 c.lift=jump;body.position.set(x,c.y+jump,z+(c.stun>0?.085*Math.sin(63*elapsed):0));body.rotation.z=c.baseTilt=tilt+(c.stun>0?.08*Math.sin(55*elapsed):0)
 c.tires.forEach(({holder})=>holder.rotation.z=angle)
 shadow.position.set(x,ground(x)+.068,z);shadow.rotation.z=tilt
}
let ink=[],stacking=false,handPaths=null,installed=null,lastPreset=0
let presetMode=false,tips=true
try{
 presetMode=localStorage.rallyMode==='preset'
 tips=localStorage.rallyTips!=='off'
}catch{}
const tiles=wheelPaths.map((paths,i)=>{
 const b=document.createElement('button')
 b.type='button'
 const d=paths.map(path=>'M'+path.map(([x,y])=>(20+15*x).toFixed(2)+','+(20-15*y).toFixed(2)).join('L')).join('')
 b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+d+'"/></svg>'+wheelNames[i]
 b.onclick=()=>{
  if(!presetMode||!canEdit())return
  lastPreset=i
  install(wheelPaths[i],i)
 }
 $('shapes').append(b)
 return b
})
let shownTip=-2
function wheelTip(k,needsDefense){
 const i=!tips?-1:needsDefense?(k===7?2:1):suggestion(k)
 if(i===shownTip)return
 shownTip=i
 if(i>=0)$('tipText').replaceChildren(tiles[i].firstChild.cloneNode(true),wheelNames[i])
 else $('tipText').textContent='关'
 $('tips').setAttribute('aria-checked',String(tips))
 $('tips').setAttribute('aria-label',tips?'轮胎推荐已开，建议'+wheelNames[i]:'轮胎推荐已关')
 tiles.forEach((el,j)=>el.classList.toggle('suggested',j===i))
}
function showWheels(){
 $('wheelBox').classList.toggle('preset',presetMode)
 $('customMode').setAttribute('aria-pressed',String(!presetMode))
 $('presetMode').setAttribute('aria-pressed',String(presetMode))
 $('stack').hidden=presetMode
 $('erase').hidden=presetMode||!stacking
 $('bonus').textContent=installed==='hand'?'已加速 5%':'+5%'
 $('bonus').classList.toggle('earned',installed==='hand')
 tiles.forEach((el,j)=>el.setAttribute('aria-pressed',String(installed===j)))
 draw()
}
const canEdit=()=>!paused&&state!==2&&pointer==null
function switchMode(preset){
 if(!canEdit()||presetMode===preset)return
 presetMode=preset
 try{localStorage.rallyMode=preset?'preset':'custom'}catch{}
 // Switching tabs at the start never launches the race on its own.
 if(state===1&&preset)install(wheelPaths[lastPreset],lastPreset)
 else if(state===1&&handPaths)install(handPaths,'hand')
 else{showWheels();sound('tap');hud()}
}
$('presetMode').onclick=()=>switchMode(true)
$('customMode').onclick=()=>switchMode(false)
$('tips').onclick=()=>{
 tips=!tips
 try{localStorage.rallyTips=tips?'on':'off'}catch{}
 sound('tap');hud()
}
function draw(){
 const w=pad.clientWidth,h=pad.clientHeight
 ctx.clearRect(0,0,w,h)
 let lines=pointer!=null?(stacking?[...ink,stroke]:[stroke]):ink
 if(!lines.length){
 ctx.fillStyle='#637591';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 const prompt=stacking?'分笔画，点完成装上车轮':state===1&&installed!=='hand'?'当前为'+wheelNames[installed]+' · 画好后加速 5%':'随手画轮子 · 点叠画可画多笔'
 ctx.fillText(prompt,w/2,h/2);return
 }
 ctx.lineWidth=6.5;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#19263d'
 for(let path of lines){
 ctx.beginPath()
 path.forEach(([x,y])=>ctx.lineTo(w/2+x*h*.36,h/2-y*h*.36));ctx.stroke()
 }
}
function mode(value){
 stacking=value
 $('stack').textContent=value?'完成':'叠画'
 $('stack').classList.toggle('on',value)
 $('erase').hidden=!value
 draw()
}
function applyInk(){
 let points=ink.flat()
 if(!points.length)return
 let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
 let radius=Math.max(...points.map(([x,y])=>Math.hypot(x-cx,y-cy)))
 if(radius<.05)return
 let paths=ink.map(path=>path.map(([x,y])=>[(x-cx)/radius,(y-cy)/radius]))
 handPaths=paths
 install(paths,'hand')
}
function install(paths,source){
 equip(me,paths.flat(),paths)
 installed=source
 if(online){
  const cap=Math.max(2,Math.floor(256/paths.length))
  online.paths=paths.map(path=>{
   const n=Math.min(path.length,cap)
   return Array.from({length:n},(_,j)=>path[Math.round((path.length-1)*j/(n-1))].map(v=>Math.round(v*1000)))
  })
 }
 sound(state===0&&!online?'go':'fit')
 state=1;showWheels();hud()
}
$('stack').onclick=()=>{
 if(!canEdit()||presetMode)return
 if(stacking){
  if(ink.length)applyInk()
  else if(handPaths)ink=handPaths.map(line=>line.slice())
 }
 mode(!stacking)
}
$('erase').onclick=()=>{if(canEdit()&&stacking){ink.pop();draw()}}
function reset(){
 chaseReady=false
 for(let arr of chunks.values())for(let o of arr){scene.remove(o);o.dispose()}chunks.clear();fx.length=0
 ink=[];handPaths=installed=null;lastPreset=0;mode(false);pause(false);gate=null;cross.visible=false;braking=false;brake.classList.remove('down')
 state=0;elapsed=focus=0;pointer=null;$('modal').hidden=true
 for(let c of drivers){Object.assign(c,{airborne:false,warning:-1,crest:-10,swell:-1,splashed:true,buff:[],hasInk:false,lastTry:-2,toast:0,item:-1,got:-1,left:false,place:0,remote:0,ready:0,ends:0,burst:0,jump:-1,stun:0,event:-1,until:0,finish:0,x:0,y:0,v:0,vy:0,angle:0});equip(c,presets[0]);pose(c,0)}
 showWheels();hud()
}
$('again').onclick=$('reset').onclick=reset
function trace(e){
 if(e.pointerId!==pointer)return
 let r=pad.getBoundingClientRect(),h=pad.clientHeight
 let p=[(e.clientX-r.left-r.width/2)/(h*.36),(r.height/2-e.clientY+r.top)/(h*.36)]
 if(!stroke.length||Math.hypot(p[0]-stroke[stroke.length-1][0],p[1]-stroke[stroke.length-1][1])>.035){stroke.push(p);sound('pen')}
 if(stroke.length>500)stroke=stroke.filter((_,i)=>i%2===0)
 draw()
}
pad.onpointerdown=e=>{if(presetMode||!canEdit())return;pointer=e.pointerId;pad.setPointerCapture(pointer);stroke=[];trace(e)}
pad.onpointermove=trace
pad.onpointercancel=()=>{pointer=null;draw()}
pad.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 trace(e);pointer=null
 if(!canEdit()){draw();return}
 if(stroke.length>1&&stroke.some(([x,y])=>Math.hypot(x-stroke[0][0],y-stroke[0][1])>.1)){
 if(!stacking)ink=[]
 if(ink.length>=32)ink.shift()
 ink.push(stroke)
 if(!stacking)applyInk()
 }
 draw()
}
// name, active effect, duration, recharge, strong terrain, adverse terrain
const powers=[
 ['星盾','抵挡落石和横障，常驻防雷',7,25,[5,9],[4]],
 ['焰驱','持续提速 22%',5,26,[10,4],[8,6]],
 ['双星','爆发加速 55%',2,25,[13,5],[9]],
 ['破岩','常驻抗落石，撞击后加速',7,18,[7,3],[2]],
 ['逐浪','水面加速 30%，陆地加速 8%',5,21,[2,14,11],[4]],
 ['净化','解除失速和麻痹，短时免疫',3,16,[12,9],[10]],
 ['御风','乘风加速，穿桥免雷击',6,24,[1,14,5],[7]],
 ['霜华','冰雪加速，无视地面障碍',6,21,[8,6],[10]],
 ['妙笔','让任意轮形适应当前地面',9,21,[11,3,9],[6]],
 ['弹跳','腾空跳过横障和落石',2,13,[0,1,13],[5]]
]
const habitats=['海岸','山坡','逆流','雾中遗迹','沙丘','雷雨吊桥','冰湖','岩地','暴雪','雷雨泥沼','热浪','雾中荷塘','矿洞','飞车','海风']
function affinity(c,k){
 if(k===15)k=9;if(k===16)k=4
 let p=powers[c.id??0]
 return p[4].includes(k)?.09:p[5].includes(k)?-.05:0
}
const active=(c,id)=>c.id===id&&c.ends>elapsed
function cast(c){
 if(online&&(!online.go||performance.now()<online.go))return
 if(state!==1||paused||c.ready>elapsed||c.finish)return
 let p=powers[c.id]
 if(c.stun>0&&c.id!==5)return
 if(c===me)sound('skill',c.id)
 c.ends=elapsed+p[2];c.ready=elapsed+p[3]
 if(c.id===5){c.stun=0;c.until=0}
}
$('skill').onclick=()=>cast(me)
function protectedFrom(c,kind,preview=false){
 if(shield(c)||on(c,7)||kind==='雷击'&&on(c,10)||kind==='落石'&&on(c,16))return true
 if(kind==='雷击')return active(c,6)||c.id===0
 if(active(c,3)){if(!preview)c.burst=elapsed+2.6;return true}
 return active(c,9)||active(c,7)||(kind==='落石'&&c.id===3)
}
function showPower(){
 let k=zone(me.x),bonus=affinity(me,k),left=me.ends-elapsed,cd=me.ready-elapsed
 const b=$('skill')
 b.disabled=paused||state!==1||cd>0||me.stun>0&&selected!==5
 b.classList.toggle('lit',left>0)
 b.textContent=powers[selected][0]+(left>0?' '+Math.ceil(left)+'s':cd>0?' '+Math.ceil(cd)+'s':' ✦')
 $('effect').textContent=bonus>0?'优势 +9%':bonus<0?'受限 −5%':''
 $('effect').hidden=!bonus
 $('effect').style.background=bonus>0?'#167356':'#a23852'
}

let paused=false
function pause(value,preview=false){
 silence(value&&!preview)
 paused=value;$('stop').textContent=paused?'继续 ▶':'暂停 Ⅱ'
 $('stop').disabled=state!==1
 brake.classList.remove('down');braking=false
}
$('stop').onclick=()=>pause(!paused)
document.addEventListener('visibilitychange',()=>{if(!online&&document.hidden&&state===1&&!showing)pause(true)})
let braking=false,gate=null
const brake=$('brake')
brake.onpointerdown=e=>{if(state!==1||paused)return;brake.setPointerCapture(e.pointerId);braking=true;sound('brake');brake.classList.add('down')}
brake.onlostpointercapture=brake.onpointerup=brake.onpointercancel=()=>{braking=false;brake.classList.remove('down')}
const obstacles=['巨蟹',,,,,,,,,,,,'运矿车',,'跃鱼']
const cross=new T.Group(),band=new T.Group(),crab=new T.Group(),wagon=new T.Group(),fish=new T.Group()
scene.add(cross);cross.add(band,crab,wagon,fish)
function prop(o,g,c,x,y,z,w,h,d,r=0){add(g,c,x,y,z,w,h,d,r,o)}
for(let j=-8;j<8;j++)prop(band,cube,j%2?gold:0xef3432,0,.074,j*.5+.25,1.62,.045,.51)
for(let s of [-1,1]){
 prop(crab,ball,red,.98*s,1.18,0,.76,.93,.71,-s*.58)
 prop(crab,ball,white,s*.36,1.38,.16,.41,.56,.41)
 prop(crab,ball,black,s*.36,1.415,.33,.22,.29,.24)
 for(let j=-1;j<=1;j++)prop(crab,soft,0xdf3725,.72*s,.36,j*.36,.23,.85,.23,s*.82)
 prop(wagon,soft,0xff8124,s*.73,1.01,0,.19,1.09,2.1)
 for(let j of [-.68,.68]){
 prop(wagon,ball,black,s*.67,.29,j,.47,.64,.64)
 prop(wagon,rock,0x40354c,s*.26,1.44,j*.74,.84,.76,.84)
 }
 prop(fish,ball,0x254aca,.53*s,0,0,.81,.22,.68,.35*s)
 prop(fish,ball,black,.32*s,.11,.61,.18,.18,.18)
}
prop(crab,ball,0xff4b23,0,.814,0,1.69,1.24,1.38)
prop(wagon,soft,0x56475f,0,.96,0,1.44,.98,1.94)
prop(fish,ball,0x428cff,0,0,0,1.32,1.23,1.94)
prop(fish,ball,white,0,-.26,.18,1.18,.81,1.52)
prop(fish,ball,0x254aca,0,.11,-.98,1.18,.19,.55)
function sideways(){
 let i=section(me.x),k=zone(me.x)
 if(obstacles[k]&&me.x%span>=20&&(!gate||gate.i!==i)){
 let obj=k===0?crab:k===12?wagon:fish
 sound('warn')
 gate={i,obj,x:i*span+41,time:elapsed+21/(1.061*speedMax[k]),done:false}
 cross.position.set(gate.x,ground(gate.x),me.z);cross.scale.setScalar(2.6/drivers.length);band.scale.z=.39
 for(let o of [crab,wagon,fish])o.visible=o===obj
 }
 cross.visible=false
 if(!gate)return
 let t=elapsed-gate.time
 if(t>1.05||gate.i!==i)return
 cross.visible=true
 let obj=gate.obj
 obj.position.z=t*4.4;obj.position.y=k===14?Math.max(-1,1.01-.81*t*t):0
 band.visible=t<.51
 if(!gate.done&&Math.abs(t)<.4&&Math.abs(me.x-gate.x)<1.75){
 gate.done=true
 if(protectedFrom(me,'碰撞')){sound('guard');me.note='成功穿越！';me.until=elapsed+1;return}
 sound('crash');me.stun=2.36;me.v=0;me.hit='碰撞';me.note='撞上'+obstacles[k]+' · 失速';me.until=elapsed+2.36
 }
}
const clockText=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
function upcoming(c){
 let k=zone(c.x),u=c.x%span
 return (k===5||k===9||k===7)&&u>=15&&u<33
}
function hud(){
 showPower()
 let x=me.x,k=zone(x),i=section(x),left=Math.ceil(span-x%span)
 $('stop').disabled=state!==1
 $('stats').classList.toggle('empty',state===0)
 const others=drivers.filter(v=>v!==me&&!v.left).sort((a,b)=>b.x-a.x)
 const bot=others[0]||me
 $('rank').textContent=me.place||1+others.filter(v=>v.x>x).length
 $('dist').textContent=Math.floor(x)+'/'+total+'m';$('bar').value=x
 $('area').textContent=state?types[k]:'起点'
 $('clock').textContent=clockText(elapsed)+'  ·  '+weather[k]
 const danger=upcoming(me)
 const covered=danger&&protectedFrom(me,k===7?'落石':'雷击',true)
 wheelTip(k,danger&&!covered)
 let msg=types[k]+(tips?' · '+guide[k]:' · '+weather[k]),warn=false
 if(left<=15&&i<route.length-1)msg=left+' 米后 · '+types[route[i+1]]+(tips?' · '+wheelNames[suggestion(route[i+1])]:'')
 if(x>total-50)msg='最后 '+Math.ceil(total-x)+' 米 · 平稳冲刺'
 if(danger){
  const safe=covered||(k===7?me.fit[3]>.61:me.fit[2]>.77)
  warn=!safe
  if(safe)msg=(k===7?'落石 · 可安全通过':'雷击 · 已防护')+(tips&&!covered?' · 保持轮形':'')
  else msg=k===7?(tips?'落石！用三角轮越过':'前方落石！'):(tips?'雷击！用直线轮避雷':'前方雷击！')
 }
 if(gate&&gate.i===i&&!gate.done&&me.x<gate.x+1.75&&elapsed<gate.time+.46){warn=true;msg=obstacles[k]+'横穿 · '+(braking?'保持刹车':gate.x-me.x>10?'准备减速':'按住刹车')}
 else if(braking)msg='松开刹车加速'
 if(k===14&&me.crest>elapsed){warn=true;msg=me.steady>.37||shield(me)||active(me,4)?'稳住直到浪头过去':'海啸！按住刹车或开屏障'}
 if(me.until>elapsed){msg=me.note;warn=me.stun>0}
 $('gap').textContent=state===1?(bot.finish?'对手已完赛':(x>=bot.x?'领先 ':'落后 ')+Math.abs(x-bot.x).toFixed(1)+' m'):''
 $('gap').hidden=state!==1
 $('hint').textContent=state?msg:presetMode?'点选轮形，立即开跑！':'画个轮子，松手开跑！'
 $('hint').style.background=warn?'#ff8967':'#ffdc38'
 $('bolt').hidden=me.stun<=0||me.hit!=='雷击'
}
function tick(dt){
 if(state!==1)return
 elapsed+=dt;sideways()
 for(let c of drivers){
 if(c.finish)continue
 let k=zone(c.x),i=section(c.x),u=c.x%span
 const danger=upcoming(c),defense=k===7?2:1
 if(c.left)continue
 if(online&&c!==me){
 let prev=c.x;c.x+=(c.remote-c.x)*Math.min(1,dt*20);c.angle-=(c.x-prev)/.62;pose(c,dt);continue
 }
 tsunami(c,dt);gifts(c)
 if(c!==me){
 if(c.item>=0&&c.x%81>18+c.slot*5&&c.lastTry!==c.got){fire(c);c.lastTry=c.got;if(c.item>=0)c.item=-1}
 if(c.ready<=elapsed&&(danger||affinity(c,k)>0||c.id===5&&c.stun))cast(c)
 let p=presets[danger&&u>26&&i%4!==0?defense:ideal[k]]
 if(c.points!==p)equip(c,p)
 }
 let fit=active(c,8)||on(c,[14,13,12][ideal[k]])?1:c.fit[ideal[k]===2?3:ideal[k]===1?2:0]
 let speed=1.042*speedMax[k]*(.53+.47*fit)*(1+affinity(c,k))
 // Reward the equipped drawing, never the editor tab or a CPU wheel.
 if(c===me&&installed==='hand')speed*=handBoost
 if(active(c,1))speed*=1.22
 if(active(c,2))speed*=1.55
 if(c.burst>elapsed)speed*=1.36
 if(active(c,4))speed*=water(k)?1.30:1.08
 if(active(c,6))speed*=[1,14,5].includes(k)?1.24:1.11
 if(active(c,7)&&[6,8].includes(k))speed*=1.26
 if(k===13) speed*=u<24?.81:u<36?1.52:1.12
 if(k===1||k===14)speed*=1+.12*Math.sin(.22*u)
 if(k===2)speed*=.93+.07*Math.cos(.48*u)
 if(k===10&&u>=30)speed*=1.21
 if(k===5)speed*=.95+.18*Math.sin(.31*u)
 if(k===8||k===9)speed*=.94
 if(c!==me)speed*=.824+c.slot*.011+.04*Math.sin(elapsed*1.6)+Math.min(.143,Math.max(0,me.x-c.x-2)*.008)
 if(c!==me&&(on(c,0)||on(c,15)))speed*=.77
 if(on(c,1))speed*=.5
 if(on(c,2))speed*=.82
 if(on(c,6)){speed=0;c.v=0}
 if(on(c,11))speed*=.68
 if(on(c,4))speed*=1.29
 if(on(c,8))speed*=1.64
 if(on(c,18))speed*=1.21
 if(on(c,19)&&drivers.some(v=>!v.left&&v.x>c.x))speed*=1.31
 if(k===15)speed*=.94
 if(k===16)speed*=.97+.13*Math.sin(u*.37)
 if(danger&&c===me&&c.warning!==i){sound('warn');c.warning=i}
 if(danger&&u+dt*c.v>=33&&c.event!==i){
 c.event=i
 let safe=protectedFrom(c,k===7?'落石':'雷击')||(k===7?c.fit[3]>.61:c.fit[2]>.77)
 c.hit=k===7?'落石':'雷击'
 c.stun=safe?0:k===7?.95:1.65
 c.note=safe?k===7?'成功越过落石！':'成功避雷！':k===7?'落石拦路！':'被雷劈中 · 暂时麻痹'
 c.until=elapsed+(safe?1.2:c.stun)
 if(c===me){
  sound(k===7?'stone':'thunder',safe)
  if(safe)sound('guard')
 }
 if(safe&&k===7){c.vy=7.2;c.airborne=true}
 }
 if(c.stun>0){c.stun=Math.max(0,c.stun-dt);c.v=0}
 else if(c===me&&braking)c.v=Math.max(0,c.v-19*dt)
 else c.v+=(speed-c.v)*dt*(k===6?1.3:k===9||k===8?2.6:4)
 c.x+=dt*c.v;c.angle-=dt*c.v/.62
 if(c.x>=total){c.finish=elapsed;c.x=total}
 pose(c,dt)
 }
 focus+=(ground(me.x)-focus)*dt*8
 if(me.finish&&!online){
 state=2;result(1+drivers.filter(v=>v.finish&&v.finish<me.finish).length,me.finish)
 }
}
const flakes=new T.BufferGeometry(),pos=new Float32Array(330*3)
flakes.setAttribute('position',new T.BufferAttribute(pos,3))
const storm=new T.Points(flakes,new T.PointsMaterial({color:white,size:.109}))
scene.add(storm)
function climate(){
 let k=zone(me.x),rain=k===5||k===9||k===15
 scene.background.set(sky[k]);scene.fog.color.copy(scene.background)
 scene.fog.near=[3,11,12].includes(k)?35:41;scene.fog.far=[3,11,12].includes(k)?44:68
 sun.intensity=rain||k===12?.86:2.1
 storm.visible=rain||[4,8,10,16].includes(k)
 if(storm.visible){
 storm.material.color.set(k===4||k===16?0xffdd85:k===10?0xff9e12:rain?0x99ceff:white)
 storm.material.size=rain?.078:.105
 for(let j=0;j<330;j++){
 pos[3*j]=me.x+(j*3.773+elapsed*3)%19-9
 pos[3*j+1]=focus+9-(j*1.773+elapsed*(rain?12:2.3))%11
 pos[3*j+2]=(j*2.658)%14-7
 }
 flakes.attributes.position.needsUpdate=true
 }
}
function resize(){
 previewDirty=true
 // Keep the tyres above the drawing panel, including short portrait screens.
 if(!showing){
  const top=$('hint').getBoundingClientRect().top
  framing=innerWidth>innerHeight?.61:T.MathUtils.clamp(top/innerHeight-.145,.37,.58)
 }
 chaseReady=false
 let ratio=innerWidth/innerHeight
 view=Math.max(ratio>1.4?8:11,Math.min(23,8.75/ratio))
 cam.left=-view*ratio/2;cam.right=-cam.left;cam.top=view/2;cam.bottom=-view/2;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight)
 pad.width=pad.clientWidth*2;pad.height=pad.clientHeight*2;ctx.scale(2,2);if(me.points)draw()
}
let selected=0,showing=true,previewDirty=true
const place=$('place'),grid=$('grid')
const texture=new T.TextureLoader().load(atlas)
texture.colorSpace=T.SRGBColorSpace
const cutouts=roster.map((r,i)=>{
 const geo=new T.PlaneGeometry(1.89,2.34)
 const uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,(i%5+.008+.984*uv.getX(j))/5,(1-Math.floor(i/5)+.009+.982*uv.getY(j))/2)
 return new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.24,side:T.DoubleSide}))
})
function portraitCSS(el,i){
 el.style.backgroundImage='url("'+atlas+'")'
 el.style.backgroundPosition=(25*(i%5))+'% '+(i>=5?'100%':'0%')
 el.style.backgroundSize='500% 200%'
}
function select(i){
 if(i!==selected)sound('select',i)
 selected=i
 const p=powers[i]
 $('caption').textContent=p[0]+' · '+p[1]+'（'+p[2]+'秒）'
 $('adv').textContent='优势 '+p[4].map(k=>habitats[k]).join(' / ')+'　弱点 '+p[5].map(k=>habitats[k]).join(' / ')
 $('cd').textContent='冷却 '+p[3]+' 秒　·　左右滑动切换'
 portraitCSS($('doll'),i)
 document.body.style.setProperty('--tint',roster[i][6])
 $('number').textContent=String(i+1).padStart(2,'0')+' / 10'
 $('name').textContent=roster[i][0]
 Array.from(grid.children).forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})
}
roster.forEach(([name,,,,,,tone],i)=>{
 let b=document.createElement('button'),img=document.createElement('div')
 b.style.setProperty('--tone',tone);img.className='icon';portraitCSS(img,i)
 b.append(img,name);b.onclick=()=>select(i);grid.append(b)
})
let swipe
place.onpointerdown=e=>{swipe=e.clientX;place.setPointerCapture(e.pointerId)}
place.onpointerup=e=>{if(Math.abs(swipe-e.clientX)>30)select((selected+(e.clientX<swipe?1:9))%10)}
function showroom(){}
function board(car,id){
 if(car.driver)car.body.remove(car.driver,car.pilot)
 car.pilot=rider(id)
 car.pilot.scale.set(.69,.605,.67)
 car.pilot.position.set(.04,.205,0)
 car.pilot.rotation.order='YXZ'
 car.pilot.rotation.y=pi/2
 car.body.add(car.pilot)
 const model=cutouts[id].clone()
 car.id=id;car.driver=model;car.body.add(model)
 model.position.set(-.09,1.44,0)
 model.rotation.order='YXZ';model.rotation.set(-.50,-.42,0)
}
const pool=[me],palette=[gold,0xff4268,0x00adff,0x28b986,0xa05af5,0xff733c]
function arrange(list){
 while(pool.length<list.length)pool.push(car(palette[pool.length],0))
 drivers=pool.slice(0,list.length)
 pool.forEach((c,i)=>{
 c.body.visible=c.shadow.visible=i<drivers.length;c.hazard.visible=false
 if(i>=drivers.length)return
 board(c,list[i].rider);c.pid=list[i].id;c.slot=i
 c.lane=list[i].lane??((Math.floor((drivers.length-1)/2)+i)%drivers.length)
 c.z=lane(c)
 c.body.scale.setScalar(Math.min(1,3.87/drivers.length))
 c.shadow.scale.set(1.7*c.body.scale.x,1.03*c.body.scale.x,1)
 })
 $('size').textContent='/ '+list.length
 try{localStorage.driver=selected}catch{}
 showing=false;document.body.classList.remove('pick');$('lobby').hidden=true
 $('stop').hidden=$('reset').hidden=$('again').hidden=!!online
 $('change').textContent=online?'退出':'换人'
 resize();reset()
}
function openMenu(){
 pause(false);drive(false)
 disconnect();showing=true;previewDirty=true;document.body.classList.add('pick')
 $('countdown').hidden=true;$('veil').className='';$('modal').hidden=true
 select(selected)
}
$('change').onclick=()=>{if(!online||state===2||confirm('确定退出本场比赛？'))openMenu()}
$('pickAgain').onclick=openMenu
$('go').onclick=()=>{
 let list=[{rider:selected,id:0}]
 for(let i=1;i<Number($('field').value);i++)list.push({id:i,rider:(selected+i)%10})
 arrange(list)
}
let online=null,socket=null,roomCode='',myId=0,host=false
const browserMode=location.protocol.startsWith('http')
const roomQuery=new URLSearchParams(location.search).get('room')
if(browserMode&&/MicroMessenger/i.test(navigator.userAgent)){
 const sdk=document.createElement('script')
 sdk.src='https://res.wx.qq.com/open/js/jweixin-1.6.0.js'
 sdk.onload=()=>{if(roomCode)publishCode(roomCode)}
 document.head.appendChild(sdk)
}
if(browserMode){$('config').hidden=true;$('endpoint').value=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/race'}
else try{$('endpoint').value=localStorage.server||''}catch{}
function publishCode(code){
 roomCode=code
 if(browserMode){
 history.replaceState(null,'',location.pathname+(code?'?room='+code:''))
 if(window.wx?.miniProgram)wx.miniProgram.postMessage({data:{room:code}})
 }
}
function disconnect(){
 if(socket){socket.onmessage=socket.onclose=socket.onerror=null;socket.close();socket=null}
 online=null;publishCode('')
}
function lobby(msg=''){
 $('lobby').hidden=false;$('waiting').hidden=true;$('options').hidden=false;$('msg').textContent=msg
}
function failed(msg){
 if(online&&state===2&&me.place){disconnect();return}
 openMenu();lobby(msg)
}
function send(m){if(socket&&socket.readyState===1)socket.send(JSON.stringify(m))}
function connect(op,n){
 const address=$('endpoint').value.trim()
 if(!browserMode&&!/^wss:\/\/[^/?#]+\/race$/.test(address)){
 $('config').open=true;return lobby('联机需要填写自建服务的 wss 地址，单机可直接玩')
 }
 if(op==='join'&&!/^\d{6}$/.test($('pin').value))return lobby('请填写 6 位房间号')
 try{
 if(!browserMode)localStorage.server=address
 socket=new WebSocket(address)
 }catch{return lobby('请检查联机地址')}
 $('waiting').hidden=false;$('options').hidden=true;$('status').textContent='正在连接…'
 for(let el of ['roomId','members','tip'])$(el).textContent=''
 $('launch').hidden=$('invite').hidden=true
 let conn=socket
 setTimeout(()=>{if(socket===conn&&conn.readyState===0)failed('连接超时，请检查服务器')},9000)
 conn.onopen=()=>send({op,n,code:$('pin').value,rider:selected})
 conn.onclose=()=>failed('连接已断开，请重新进入')
 conn.onmessage=e=>{
 let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.op==='error')return failed(m.msg)
 if(m.op==='you'){myId=m.id;host=m.host}
 if(m.op==='lobby'){
 publishCode(m.code)
 $('status').textContent=(m.code?'好友房':'匹配中')+'  '+m.count+' / '+m.limit
 $('roomId').textContent=m.code?'房间号 '+m.code:''
 $('members').textContent=m.riders.map(i=>roster[i][0]).join(' · ')
 $('invite').hidden=!m.code;$('launch').hidden=!host;$('launch').disabled=m.count<3
 $('tip').textContent=m.code?'满 3 人后由房主开赛':'等待真人车手到齐'
 }
 if(m.op==='start'){
 publishCode('');online={ready:false,go:0,last:0}
 m.list.forEach((p,i)=>p.lane=i)
 arrange([...m.list.filter(v=>v.id===myId),...m.list.filter(v=>v.id!==myId)])
 }
 if(!online)return
 const c=drivers.find(c=>c.pid===m.id)
 if(m.op==='go')online.go=performance.now()+m.after
 if(c&&m.op==='pos'){
 c.remote=m.x;c.ends=m.skill?elapsed+.4:0
 if(!c.hasInk&&c.points!==presets[m.w])equip(c,presets[m.w])
 }
 if(c&&m.op==='ink'){
  let paths=m.paths.map(path=>path.map(([x,y])=>[x/1000,y/1000]))
  c.hasInk=true;equip(c,paths.flat(),paths)
 }
 if(c&&m.op==='left'){c.left=true;c.body.visible=c.shadow.visible=c.hazard.visible=false}
 if(c&&m.op==='finish'){
 c.place=m.place;c.finish=m.ms/1000;c.x=total
 if(c===me){state=2;result(m.place,m.ms/1000)}
 }
 if(m.op==='gift')pickup(me,m.n)
 if(m.op==='empty')notifyText(me,'暂无目标 · 换取下一箱')
 if(m.op==='item')receiveItem(m)
 }
}
$('playNet').onclick=()=>lobby()
$('normal').onclick=()=>connect('match',6)
$('quick').onclick=()=>connect('match',3)
$('create').onclick=()=>connect('create')
$('join').onclick=()=>connect('join')
$('launch').onclick=()=>send({op:'launch'})
$('back').onclick=()=>{disconnect();$('lobby').hidden=true}
$('invite').onclick=async()=>{
 let text='一起来玩画轮飞驰，好友房 '+roomCode
 if(/MicroMessenger/i.test(navigator.userAgent)){$('tip').textContent='点击微信右上角 ··· 发送给朋友，房间号 '+roomCode;return}
 if(window.RallyInvite){window.RallyInvite.share(roomCode);return}
 try{
 if(navigator.share)await navigator.share({title:'画轮飞驰',text,url:location.href})
 else{await navigator.clipboard.writeText(text+' '+location.href);$('tip').textContent='邀请链接已复制'}
 }catch{}
 $('tip').textContent='微信内可用右上角分享，或发送房间号 '+roomCode
}
function netFrame(t){
 if(!online)return true
 if(online.paths&&(!online.sentInk||t-online.sentInk>165)){
  send({op:'ink',paths:online.paths});online.sentInk=t;online.paths=null
 }
 let ready=state===1
 if(ready&&!online.ready){online.ready=true;send({op:'ready'})}
 let left=(online.go-t)/1000
 if(online.go&&online.count!==Math.max(0,Math.ceil(left))){
  online.count=Math.max(0,Math.ceil(left))
  sound(online.count?'count':'go')
 }
 $('countdown').hidden=online.go>0&&left<=0
 $('countdown').textContent=!ready?'60 秒内画轮或选预设':!online.go?'等待其他车手准备…':Math.ceil(left)+' 秒后出发'
 if(!online.go||left>0)return false
 if(state===1&&t-online.last>=100){
 let [g,,p,r]=me.fit
 send({op:'pos',x:me.x,w:g>=Math.max(p,r)?0:p>=r?1:2,skill:me.ends>elapsed})
 online.last=t
 }
 return true
}
function result(rank,seconds){
 sound('finish',rank)
 $('result').textContent=rank===1?'环岛冠军！':'第 '+rank+' 名'
 $('time').textContent=total+' 米 · '+clockText(seconds)+'.'+String(Math.floor(seconds*100)%100).padStart(2,'0')
 $('modal').hidden=false
}
const items=[
 ['乌贼','喷墨干扰前车'],['追踪弹','前车减速'],['沙尘暴','干扰全场'],['屏障','防御 6 秒'],['加速','提速 5 秒'],
 ['净化泡','解除负面效果'],['冰晶','前车短暂冻结'],['弹力鞋','跃过障碍'],['涡轮','瞬时冲刺'],['蓄电池','技能立即就绪'],
 ['防雷针','抵抗雷击'],['锚链','拖慢领跑者'],['履带','增强抓地'],['冲浪板','增强划水'],['飞轮','增强滚动'],
 ['迷雾','后方视野变窄'],['轻羽','免疫落石'],['静默铃','前车技能延迟'],['幸运星','加速并防护'],['牵引绳','落后时追赶']
]
const particles=new T.InstancedMesh(rock,new T.MeshBasicMaterial(),160)
particles.frustumCulled=false;scene.add(particles)
const fx=[],dummy=new T.Object3D()
function burst(c,count,color,force=1,trail=false){
 for(let i=0;i<count;i++){
 let p=c.body.position.clone();p.x+=trail?-1.1:0;p.y+=trail?-.22:.8
 fx.push({owner:c,p,v:new T.Vector3((Math.random()-.5)*6*force-(trail?2:0),Math.random()*5*force,(Math.random()-.5)*5*force),age:0,life:.3+Math.random()*.43,col:new T.Color(color||[gold,0x32ffde,0xff5084,white][i%4]),size:.1+Math.random()*.21})
 }
 if(fx.length>160)fx.splice(0,fx.length-160)
}
const crate=new T.Group();scene.add(crate)
prop(crate,soft,0xffa811,0,0,0,.91,.92,.91)
for(let a of [0,1])prop(crate,cube,0xffef84,0,0,0,a?.17:.95,.96,a?.95:.17)
prop(crate,cube,0xde3650,0,.25,0,.97,.14,.97)
for(let s of [-1,1])prop(crate,ball,0xf53a4d,.15*s,.55,0,.41,.23,.26,.4*s)
let boxAt=-1
function effect(c,n,d){c.buff[n]=elapsed+d}
function on(c,n){return c.buff[n]>elapsed}
function shield(c){return on(c,3)||on(c,18)||active(c,0)||active(c,5)}
function notifyText(c,text){
 if(c===me){$('toast').textContent=text;$('toast').hidden=false;c.toast=elapsed+1.9}
}
function receiveItem(m){
 const c=drivers.find(p=>p.pid===m.id)
 if(!c)return
 let n=m.n,attack=[0,1,2,6,11,15,17].includes(n)
 if(c===me)sound('item',n)
 else if(attack&&state===1){
  const side=Math.sign(c.z-me.z)*Math.min(.9,.46+Math.abs(c.z-me.z)*.085)
  rivalAttack(n,side,m.targets.includes(me.pid))
 }
 burst(c,16,null)
 for(let v of drivers){
 if(!m.targets.includes(v.pid))continue
 if(attack&&shield(v)){if(v===me)sound('block');if(c===me)notifyText(me,'对手挡住了'+items[n][0]);notifyText(v,'屏障抵挡了'+items[n][0]);burst(v,20,0x35ffff);continue}
 if(attack){if(v===me)sound('hit',n);if(c===me)notifyText(me,items[n][0]+'命中'+roster[v.id][0]);burst(v,22,n===0?0x240b42:n===6?0x7eeaff:0xff8621);notifyText(v,'受到'+items[n][0]+'干扰')}
 else notifyText(v,items[n][0]+' · '+items[n][1])
 effect(v,n,[2.4,2.5,3,6,5,1,1,2,1.4,1,18,4,12,12,12,3,14,1,4,6][n])
 if(n===5){v.stun=0;v.until=0;for(let j of [0,1,2,6,11,15])v.buff[j]=0;v.ready=Math.min(v.ready,elapsed+2)}
 if(n===9)v.ready=elapsed
 if(n===17)v.ready=Math.max(elapsed,v.ready)+5
 }
}
function fire(c){
 if(c.item<0||paused||state!==1)return
 let n=c.item;c.item=-1
 if(online){send({op:'item'});return}
 let rivals=drivers.filter(v=>v!==c&&!v.finish).sort((a,b)=>b.x-a.x)
 let ahead=rivals.filter(v=>v.x>c.x)
 let targets=n===2?rivals:n===15?rivals.filter(v=>v.x<c.x):n===11?rivals.slice(0,1):[0,1,6,17].includes(n)?ahead.slice(-1):[c]
 if(!targets.length){notifyText(c,'暂无目标 · 换取下一箱');return}
 receiveItem({id:c.pid,n,targets:targets.map(v=>v.pid)})
}
$('item').onclick=()=>fire(me)
function pickup(c,n){
 if(c===me)sound('pickup')
 c.item=n;burst(c,24,null,1.25);notifyText(c,items[n][0]+' · '+items[n][1])
}
const breaker=new T.Group()
scene.add(breaker)
const waveMat=new T.MeshStandardMaterial({color:0x13abeb,transparent:true,opacity:.83})
const surface=new T.Mesh(new T.PlaneGeometry(1,1,12,14),waveMat)
breaker.add(surface)
for(let i=0;i<=14;i++)for(let j=0;j<=12;j++){
 const t=1-i/14
 surface.geometry.attributes.position.setXYZ(i*13+j,1.2*Math.sin(pi*t)-.24*t,2.65*t-.12,(j/12-.5)*2.65)
}
surface.geometry.computeVertexNormals();waveMat.side=T.DoubleSide
const foam=[]
for(let i=0;i<=13;i++)foam.push(add(ball,white,-.22,2.48,(i/13-.5)*2.58,.51,.45,.42,0,breaker))
function lane(c){return 3.84-(c.lane+.5)*7.68/drivers.length}
function tsunami(c,dt){
 if(zone(c.x)!==14||c.finish)return
 const i=section(c.x)
 if(c.swell!==i&&c.x%span>3){
 if(c===me){sound('wave');sound('warn')}
 c.swell=i;c.crest=elapsed+2.55;c.steady=0;c.splashed=false
 }
 if(!c.crest||c.splashed)return
 let hold=c===me?braking:(c.slot+i)%3!==0
 if(hold)c.steady+=dt
 else c.steady=Math.max(0,c.steady-dt*2)
 if(elapsed>=c.crest){
 c.splashed=true
 let safe=shield(c)||c.steady>.37||active(c,4)
 if(c===me){sound('splash',safe);if(safe)sound('guard')}
 if(!safe){c.stun=1.36;c.hit='海啸';c.v*=.16}
 c.until=elapsed+1.4;c.note=safe?'成功稳船！':'海啸冲击 · 失速'
 burst(c,38,0xcffbff,1.23)
 }
}
function waveView(){
 let remaining=me.crest-elapsed
 breaker.visible=zone(me.x)===14&&remaining>-.24&&remaining<2.6
 if(breaker.visible){
 breaker.position.set(me.x+remaining*7,-Math.max(0,.3-remaining)*6,me.z)
 breaker.scale.z=2.82/drivers.length
 foam.forEach((o,i)=>{o.position.y=2.53+.19*Math.sin(elapsed*6+i*.74);o.scale.x=.62+.27*Math.sin(i+elapsed*6)})
 }
}
function dressing(){
 for(let c of drivers){
 const k=zone(c.x),s=c.body.scale.x
 let boat=k===14,mine=k===12
 c.body.rotation.x=boat?.12*Math.sin(elapsed*2.75+c.slot):mine?.029*Math.cos(c.x*6):0
 c.body.rotation.z=c.baseTilt+(boat?.065*Math.sin(elapsed*3.93+c.slot):mine?.019*Math.cos(c.x*3):0)
 c.body.position.y=c.y+(c.lift||0)+s*(boat?.12*Math.sin(elapsed*3.4):mine?.048*Math.abs(Math.sin(c.x*pi)):0)
 }
}

function gifts(c){
 let marker=Math.floor((c.x-13)/81)
 if(marker<=c.got)return
 c.got=marker
 if(c.item<0&&!online)pickup(c,Math.floor(Math.random()*items.length))
}
function visuals(dt){
 const x=me.x,k=zone(x),lift=me.body.position.y
 boxAt=13+(me.got+1)*81
 crate.visible=boxAt<total&&boxAt-x<16&&me.item<0
 crate.position.set(boxAt,ground(boxAt)+1.04+.14*Math.sin(elapsed*4),me.z)
 crate.rotation.y=elapsed*2.8;crate.rotation.z=.12*Math.cos(elapsed*4)
 if(state===1){
 if(me.lastZone!==k){burst(me,26,water(k)?0xbffbff:null);me.lastZone=k}
 if(Math.random()<dt*42&&me.v>1){
 if(k===12)burst(me,2,0xffbd36,.37,true)
 if(water(k)||braking||[4,8,16].includes(k))burst(me,3,water(k)||k===8?0xdefaff:0xffdfa6,.65,true)
 if(on(me,4)||on(me,8)||on(me,18)||active(me,1)||active(me,2))burst(me,5,0xffcb34,.42,true)
 }
 }
 for(let c of drivers){
 c.dome.visible=shield(c)
 c.dome.material.opacity=.22+.07*Math.sin(7*elapsed)
 c.driver.rotation.z=.04*Math.sin(elapsed*4+c.slot)+.28*c.body.rotation.z
 c.driver.position.y=1.44+.026*Math.sin(c.x*2)
 }
 $('boost').classList.toggle('active',state===1&&me.v>6&&(on(me,4)||on(me,8)||on(me,18)||active(me,1)||active(me,2)))
 let n=0
 for(let j=fx.length-1;j>=0;j--){
 let f=fx[j];f.age+=dt
 if(f.age>f.life){fx.splice(j,1);continue}
 f.v.y-=10*dt;f.p.addScaledVector(f.v,dt)
 if(!inView(f.owner)||(chase&&f.p.x<me.x-4.5))continue
 dummy.position.copy(f.p);dummy.rotation.set(f.age*6,f.age*3,0);dummy.scale.setScalar(f.size*(1-f.age/f.life));dummy.updateMatrix()
 particles.setMatrixAt(n,dummy.matrix);particles.setColorAt(n++,f.col)
 }
 particles.count=n;particles.instanceMatrix.needsUpdate=true;if(n)particles.instanceColor.needsUpdate=true
 $('toast').hidden=!(me.toast>elapsed)
 $('veil').className=on(me,0)?'ink':on(me,2)?'dust':on(me,15)?'fog':on(me,6)?'ice':''
 $('item').textContent=me.item<0?'道具箱':items[me.item][0]
 $('item').disabled=me.item<0||state!==1||paused
 $('item').title=me.item<0?'拾取路上的道具箱':items[me.item][1]
}
let chase=true,chaseReady=false,framing=.43,grade=0,focusY=0,pull=0
const follow=new T.PerspectiveCamera(74,1,.12,90)
const collapsed=new T.Matrix4().makeScale(0,0,0)
function roofVisibility(){
 for(const list of chunks.values())for(const mesh of list){
  if(!mesh.userData.beams)continue
  for(const part of mesh.userData.beams){
   const hide=chase&&part.x<me.x+.9&&part.x>me.x-13
   if(part.hidden===hide)continue
   part.hidden=hide
   mesh.setMatrixAt(part.i,hide?collapsed:part.matrix)
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
$('camera').onclick=()=>{
 chase=!chase;chaseReady=false
 $('camera').textContent=chase?'侧视':'跟车'
 $('camera').ariaLabel=chase?'切换到侧视':'切换到第三人称跟车视角'
 if(paused){visuals(0);viewRace(0)}
}
function followKart(dt){
 const x=me.x,k=zone(x),s=me.body.scale.x
 // Track the road over several wheelbases, not the oscillation of a drawn tyre.
 const slope=Math.atan2(ground(x+4.5)-ground(x-3.5),8)
 const base=(ground(x-.95)+2*ground(x)+ground(x+.95))/4
 const goalY=base+1.51*s+(me.body.position.y-base-.63*s)*.72
 const rush=T.MathUtils.clamp((me.v-6)/8,0,1)
 const smooth=(from,to,rate)=>chaseReady?T.MathUtils.lerp(from,to,1-Math.exp(-rate*dt)):to
 grade=smooth(grade,slope,8)
 focusY=smooth(focusY,goalY,14)
 pull=smooth(pull,rush,4)
 chaseReady=true
 // Constrain the vertical lag under hard drops, jumps and sudden changes of slope.
 const y=T.MathUtils.clamp(focusY,goalY-.38*s,goalY+.31*s)
 const range=(10.15+pull*.57)*(.075+.925*s)
 let angle=T.MathUtils.clamp(.464-grade*.85,.09,1.12)
 // Clear ridges behind the driver, particularly the steep roller-coaster plunge.
 for(let i=1;i<=10;i++){
  const behind=i*range*.1
  angle=Math.max(angle,Math.atan2(ground(x-behind)+.76-y,behind))
 }
 const height=range*Math.sin(angle),back=range*Math.cos(angle)
 follow.position.set(x-back,y+height,me.z)
 follow.rotation.order='YXZ'
 follow.rotation.set(-angle,-pi/2,me.stun?.012*Math.sin(42*elapsed):k===14?.013*Math.sin(2.75*elapsed):0)
 follow.fov=74+pull*5
 follow.setViewOffset(innerWidth,innerHeight,innerWidth>innerHeight?innerWidth*.23:0,innerHeight*(.5-framing),innerWidth,innerHeight)
 scene.fog.near=[3,11,12].includes(k)?13:21;scene.fog.far=scene.fog.near+21
}
// Visibility follows track lanes, independent of server order, rank and race logic.
function inView(c){
 return !c.left&&(!chase||Math.abs(c.lane-me.lane)<=1)
}
function viewRace(dt){
 waveView()
 roofVisibility()
 $('tag').style.display=chase?'none':''
 for(let c of drivers){
  c.body.visible=c.shadow.visible=inView(c)
  c.hazard.visible=c.body.visible&&c.fallingRock
  if(!c.body.visible)continue
  c.driver.visible=!chase
  c.pilot.visible=chase
  c.pilot.rotation.x=.045*Math.sin(elapsed*4+c.slot)
  c.pilot.rotation.z=.055*Math.sin(c.x*1.8)*Math.min(1,c.v/9)
  c.lamps.color.set(c===me&&braking?0xffeee1:0xff263d)
  const terrainId=zone(c.x)
  c.exhaust.visible=chase&&c.v>6&&(terrainId<12||terrainId>14)&&(on(c,4)||on(c,8)||on(c,18)||active(c,1)||active(c,2))
  if(c.exhaust.visible)c.exhaust.children.forEach((jet,i)=>{
   const scale=(i%2?.63:1)*(.97+.13*Math.sin(elapsed*43+i))
   jet.scale.set(.23*scale,1.12*scale,.23*scale)
   jet.position.x=-1.36-.56*scale
  })
  for(const {tire} of c.tires)tire.scale.z=chase?2.15:1
 }
 if(chase)followKart(dt)
 renderer.render(scene,chase?follow:cam)
}

try{selected=Number(localStorage.driver)||0}catch{}
select(roster[selected]?selected:0)

bindMixer(open=>{
 if(open&&(showing||online||state!==1||paused))return false
 pause(open,true)
 return true
})
onresize=resize;resize();reset()
if(roomQuery&&/^\d{6}$/.test(roomQuery)){$('pin').value=roomQuery;lobby('已填入邀请房间号，点击加入')}
let prev=performance.now()
function frame(now){
 let dt=Math.min(.12,(now-prev)/1000);prev=now
 if(showing){showroom();requestAnimationFrame(frame);return}
 if(!netFrame(now))dt=0
 const delta=dt
 if(paused){requestAnimationFrame(frame);return}
 while(dt>0){let d=Math.min(dt,1/90);tick(d);dt-=d}
 drive(state===1&&(!online||online.go>0&&now>=online.go),zone(me.x),me.v,me.lift>.05||me.airborne)
 dressing();visuals(delta);hud();let target=new T.Vector3(me.x+(innerWidth>innerHeight?2.5:1),focus+1-view*(innerWidth>innerHeight?.02:.115),0)
 cam.position.copy(target).add(new T.Vector3(-12,17,27));cam.lookAt(target)
 stream(me.x);climate();viewRace(delta)
 let p=new T.Vector3(me.x,me.body.position.y+2.67*me.body.scale.x,me.z).project(cam)
 $('tag').style.left=(p.x+1)*50+'%';$('tag').style.top=(1-p.y)*50+'%'
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
