import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const roster=[
 ['小g',0xebe5ff,0xaa95cf,0xffffff,0x9976d0,'#a268d9','#b6a4ee'],
 ['小克',0xf26032,0x982242,0xfff1d8,0x603238,'#e34b25','#ff9d78'],
 ['哈吉米',0x605bfb,0x9b34d8,0x372071,0xcf5dff,'#ec40b3','#b797ff'],
 ['大小姐',0xffda86,0xdc8b58,0x302235,0xb62747,'#6351e9','#f7bb71'],
 ['哦鲸鲸',0x175ccc,0x29bdf0,0x153879,0xf9fcff,'#2571db','#77cbff'],
 ['吉拉玛',0x2f293d,0x161327,0x282334,0xffffff,'#cf234c','#adaabc'],
 ['小问',0x3750cf,0x278fff,0x233f8e,0x91dcff,'#7964e9','#79a9fc'],
 ['小雪',0xeee3ff,0xb3a4d8,0x2d2854,0xede2ff,'#a269df','#c49df7'],
 ['萧炎',0x193773,0x2565a0,0xe6f5ff,0x174279,'#7266d8','#81bdde'],
 ['奶豆',0x603525,0x3a1a22,0xffbf12,0xffefa3,'#99501d','#ffd459']
]
const pi=Math.PI,V=T.Vector3,white=0xfffbff,gold=0xffb633,cream=0xffe1ca
const shader=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const models=[]
function portrait(iris,id){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d');c.translate(256,256);c.scale(2.56,2.56)
 function oval(x,y,w,h,fill,a=0){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()}
 function line(path,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(path))}
 let faceShade=c.createRadialGradient(-7,8,18,0,0,100)
 faceShade.addColorStop(0,id===9?'#ffdc51':'#fff2e5');faceShade.addColorStop(.72,id===9?'#ffc328':'#ffe2d8');faceShade.addColorStop(1,id===9?'#eb9615':'#df958d')
 c.fillStyle=faceShade;c.fillRect(-100,-100,200,200)
 for(let s of [-1,1]){
 c.save();c.scale(s,1);c.translate(0,-3);c.scale(1,.92)
 let blush=c.createRadialGradient(53,31,0,53,31,20)
 blush.addColorStop(0,'#ff7282af');blush.addColorStop(1,'#ff798000')
 oval(53,31,21,16,blush)
 for(let x of [47,53,59])line('M'+x+' 30 l-2 4',1.3,'#fc817d')
 line('M22 -18 Q34 -26 48 -21',2.6,'#754454')
 oval(34,10,20,21,'#fffafa')
 oval(33,10,17.3,21,'#301635')
 let g=c.createLinearGradient(0,-10,0,30)
 g.addColorStop(0,'#281732');g.addColorStop(.65,iris);g.addColorStop(1,'#ffedb3')
 oval(33,10,15.6,19.5,g)
 oval(33,7,9,14,'#241735')
 for(let j=0;j<9;j++){let a=j*.31+.32;oval(33-12*Math.cos(a),10+15*Math.sin(a),.74,1.94,'#fff4ce8c',1.57-a)}
 oval(33,24,5,1.4,'#fff2cd')
 oval(26,2,4.8,4.8,'white');oval(32,-2,1.4,1.4,'white');oval(42,15,2.8,3,'white')
 line('M15 5 C21 -14 45 -17 53 2 L59 -4',4.1,'#361931')
 line('M50 -1 L60 -7',1.5,'#4a2135');line('M44 28 Q52 25 52 20',1,'#a06071');line('M47 -5 L54 -10',2.6,'#361931')
 c.restore()
 }
 c.translate(0,6);if([1,2,4,9].includes(id)){
 oval(0,34,8,6.3,'#96334a');oval(0,36,6,4,'#ff7688')
 }else line('M-7 33 Q0 41 7 33',2.2,'#982f43')
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 let geo=new T.SphereGeometry(1,48,32),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 let y=pos.getY(i),jaw=Math.max(0,-y-.05)
 geo.attributes.uv.setXY(i,(pos.getX(i)+1)/2,(y+1)/2)
 pos.setXYZ(i,pos.getX(i)*(1-.26*jaw),y-.025*jaw**3,pos.getZ(i)*(1-.12*jaw))
 }
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex}))
 m.scale.set(.96,.855,.86);m.position.set(0,2.27,.1);return m
}
export function rider(id){
 if(models[id])return models[id].clone()
 const [name,hair,tips,dress,accent,iris]=roster[id],skin=id===9?0xffc818:cream
 const root=new T.Group(),head=new T.Group()
 let parts=[]
 function put(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
 let n=g.attributes.position.count,a=new Float32Array(3*n)
 if(!g.attributes.color){
 let c=new T.Color(col)
 for(let i=0;i<n;i++)c.toArray(a,i*3)
 g.setAttribute('color',new T.BufferAttribute(a,3))
 }
 g.deleteAttribute('uv');if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i));parts.push(g)
 }
 function ball(c,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0){
 put(new T.SphereGeometry(1,w>.6?18:8,w>.6?14:6).scale(w,h,d),c,x,y,z,rx,ry,rz)
 }
 function panel(c,x,y,z,w,h,d,r=0){put(new T.BoxGeometry(w,h,d),c,x,y,z,0,0,r)}
 function jewel(c,x,y,z,r){put(new T.OctahedronGeometry(r).scale(.82,1.25,.7),c,x,y,z)}
 function finish(parent){
 let mesh=new T.Mesh(mergeGeometries(parts),shader);parent.add(mesh);parts=[]
 }
 function lock(c,path,widths,depth=1,end=c){
 const curve=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
 const geo=new T.BufferGeometry(),verts=[],cols=[],indices=[],steps=(path.length-1)*3,N=7
 for(let i=0;i<=steps;i++){
 let t=i/steps,p=curve.getPoint(t),v=curve.getTangent(t),a=new V(v.y,-v.x,0).normalize(),b=new V().crossVectors(a,v).normalize()
 let k=Math.min(widths.length-2,Math.floor(i/3)),r=T.MathUtils.lerp(widths[k],widths[k+1],i/3-k)
 for(let j=0;j<N;j++){
 let angle=j*2*pi/N,u=p.clone().addScaledVector(a,r*Math.cos(angle)).addScaledVector(b,r*depth*Math.sin(angle))
 verts.push(...u.toArray());let col=new T.Color(c).lerp(new T.Color(end),t*t)
 if(c===hair){
 col.lerp(new T.Color(0xfcf5ff),.22*Math.exp(-Math.pow((t-.42-.03*Math.cos(angle))*21,2))+.066*Math.pow(Math.sin(angle*3),8))
 }
 col.multiplyScalar(.84+.15*Math.sin(angle)+.14*Math.exp(-Math.pow((t-.45)*13,2))).toArray(cols,cols.length)
 let l=i*N+j,m=i*N+(j+1)%N
 if(i<steps)indices.push(l,l+N,m,m,l+N,m+N)
 }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(indices);geo.computeVertexNormals();put(geo,c)
 }
 function bow(c,x,y,z,r){
 for(let s of [-1,1]){
 ball(c,x+s*r*.78,y+.02,z,r*.84,r*.63,r*.38,s*.4)
 lock(c,[[x,y,z],[x+s*r*.54,y-r*.83,z],[x+s*r*1.18,y-r*1.65,z-.045]],[r*.23,r*.33,.005],.36)
 }
 ball(gold,x,y,z+r*.34,r*.43)
 jewel(new T.Color(iris),x,y,z+r*.68,r*.26)
 for(let s of [-1,1])lock(gold,[[x+s*r*.26,y,z+r*.31],[x+s*r*.9,y+r*.48,z+r*.34],[x+s*r*1.47,y+r*.53,z+r*.28]],[.008,.012,.003])
 }
 function flower(c,x,y,z,r){
 for(let j=0;j<6;j++){
 let a=j*pi/3;ball(c,x+Math.sin(a)*r*.62,y+Math.cos(a)*r*.62,z,r*.37,r*.53,r*.31,-a)
 }ball(gold,x,y,z+r*.25,r*.42)
 }
 for(let s of [-1,1]){
 ball(id===9?hair:white,.19*s,.32,0,.124,.3,.12)
 ball(id===9?hair:dress,.19*s,.15,.05,.17,.15,.235)
 ball(accent,.19*s,.18,.245,.065,.042,.035)
 }
 if(id===9){
 ball(dress,0,.81,0,.51,.64,.425)
 ball(accent,0,.79,.24,.425,.46,.22)
 }else{
 put(new T.CylinderGeometry(.26,.63,.51,32),dress,0,.76,0)
 for(let j=0;j<18;j++){
 let a=j*pi/9;ball(white,.55*Math.cos(a),.51,.55*Math.sin(a),.118,.065,.12)
 }
 put(new T.TorusGeometry(.588,.025,6,36),id===5?white:gold,0,.58,0,pi/2)
 ball(dress,0,1.16,0,.36,.41,.28)
 ball(accent,0,1.03,0,.356,.081,.301)
 for(let s of [-1,1])ball(white,s*.106,1.32,.235,.18,.09,.05,s*.56)
 if([4,5,7].includes(id))ball(white,0,.79,.401,.3,.3,.068,0,0,-.54)
 bow([4,5,7].includes(id)?dress:accent,0,1.25,.34,.122)
 jewel(gold,0,1,.315,.062)
 for(let j=0;j<14;j++){
 let a=j*2*pi/14
 lock(j%2?accent:gold,[[.305*Math.sin(a),.979,.305*Math.cos(a)],[.461*Math.sin(a),.757,.461*Math.cos(a)],[.62*Math.sin(a),.536,.62*Math.cos(a)]],[.006,.012,.019],.93)
 ball(gold,.571*Math.sin(a),.611,.571*Math.cos(a),.026)
 }
 for(let j of [-1,1]){
 lock(accent,[[j*.185,1.005,.28],[j*.261,.756,.44],[j*.423,.571,.486]],[.022,.088,.018],.32)
 jewel(gold,j*.309,.714,.47,.046)
 ball(gold,j*.19,.235,.22,.032)
 }
 }
 for(let s of [-1,1]){
 let wave=id===9&&s===1
 let y=wave?1.54:.846,x=wave?.87:.54
 lock(dress,[[s*.26,1.22,0],[s*.46,1.1,.1],[s*x,y,.32]],[.132,.183,id===9?.12:.2])
 ball(id===9?hair:accent,x*s,y,.318,id===9?.13:.205,.1,.204,s*.25)
 ball(id===9?hair:skin,(x+.01)*s,y-.03,.432,.138,.151,.13)
 }
 if([1,5,8].includes(id)){
 let c=id===1?0x7f3026:id===5?0x322938:0x205594
 panel(c,-.31,.92,.614,.52,.68,.126,.19)
 panel(cream,-.324,.946,.615,.505,.614,.093,.19)
 panel(c,-.31,.92,.679,.52,.68,.018,.19)
 for(let i of [-1,1])panel(gold,-.31-i*.051,.92+i*.266,.69,.43,.017,.01,.19)
 jewel(gold,-.31,.92,.693,.094);ball(skin,-.54,.812,.69,.116)
 }
 if(id===6){
 for(let j=0;j<15;j++){
 let a=-.75+.13*j
 panel(j%2?0x293c9e:0x496add,-.49-.34*Math.sin(a),.66+.34*Math.cos(a),.71,.099,.68,.018,a)
 panel(gold,-.49-.33*Math.sin(a),.66+.33*Math.cos(a),.73,.012,.66,.01,a)
 }ball(gold,-.49,.66,.76,.079)
 }
 finish(root)
 root.children[0].scale.y=1.16
 // Chase camera sees the back of the head. Side view uses the illustrated atlas.
 ball(hair,0,2.39,-.13,1.068,1.015,.96)
 // Graduated strands around the back
 for(let j=-5;j<=5;j++){
 let a=j*.26,x=Math.sin(a),z=-Math.cos(a),short=id===9||id===3
 lock(hair,[[x*.6,3,z*.63],[x*.96,2.38,z*.93-.1],[x*1.01,1.72,z*.88-.14],[x*(short?1:1.14),short?1.51:1.05,z*.92-.11],[x*(short?.9:1.31),short?1.35:.55+Math.abs(x)*.19,z*.82-.04]],[.113,.243,.23,.17,.006],1,tips)
 }
 for(let s of [-1,1]){
 ball(skin,s*.888,2.09,.114,.14,.198,.133)
 if(id!==9){
 ball(gold,.97*s,1.95,.51,.045)
 panel(gold,.97*s,1.84,.51,.018,.204,.018)
 jewel(new T.Color(iris),.97*s,1.705,.51,.084)
 if(id!==3){
 lock(hair,[[.82*s,2.683,.372],[1.09*s,2.18,.283],[1.014*s,1.821,.314],[1.162*s,1.603,.311],[1.23*s,1.932,.22]],[.03,.054,.037,.022,.003],.9,tips)
 lock(tips,[[.87*s,2.63,.51],[.809*s,2.132,.586],[.73*s,1.819,.535],[.738*s,1.565,.432]],[.017,.029,.014,.002])
 }
 }
 if(id===3){
 ball(accent,1.11*s,2.75,-.17,.227)
 lock(hair,[[1.11*s,2.78,-.16],[1.31*s,2.55,-.24],[1.29*s,1.92,-.4],[1.49*s,1.24,-.47],[1.26*s,.76,-.4],[1.18*s,.98,-.36]],[.13,.276,.295,.244,.12,.009],1,tips)
 }
 if(id!==9&&id!==3){
 lock(hair,[[.854*s,2.48,0],[1.037*s,1.99,.18],[.965*s,1.53,.2],[1.23*s,1.11,.15],[1.135*s,.72,.138],[.946*s,.74,.17]],[.17,.197,.16,.137,.072,.006],.98,tips)
 }
 // Locks framing cheeks
 lock(hair,[[.43*s,3.25,.216],[.82*s,2.84,.43],[.908*s,2.34,.432],[.841*s,1.867,.423],[.932*s,id===9?1.58:1.407,.367]],[.12,.182,.143,.107,.008],1,tips)
 }
 if(id===9){
 lock(hair,[[.43,3.13,.324],[.08,3.035,.624],[-.43,2.882,.764],[-.771,2.433,.498],[-.88,1.695,.44]],[.173,.248,.19,.17,.04])
 lock(hair,[[.329,3.14,.36],[.633,2.926,.559],[.876,2.48,.396],[.92,1.51,.33]],[.19,.19,.17,.039])
 }else{
 let off=[.07,-.17,.09,-.14,0,.06,-.24,.13,-.17][id]
 for(let j=-2;j<=2;j++){
 let x=j*.308,a=Math.abs(j),y=2.49+(j===0?-.108:0)+(j%2)*.064-.08*(a===2)
 lock(hair,[[x*.47+off,3.28,.232],[x*.78+off*.63,3.02,.627-.028*a],[x,2.74,.839-.054*a*a],[x+.12-off*.49, y,.99-.062*a*a]],[.09,.232,.178,.002],.74,tips)
 lock(hair,[[x*.7+off,3.097,.62-.034*a],[x-.077,2.84,.94-.058*a*a],[x-.04,2.6,.991-.059*a*a],[x+.064,y-.063,.974-.059*a*a]],[.014,.038,.026,.002],.8,tips)
 }

 }
 for(let s of [-1,1]){
 if(id===0||id===3){
 let c=id===3?0x392438:0xf4f3ff
 lock(c,[[.77*s,2.965,.121],[.965*s,3.212,.059],[.918*s,3.481,.033],[.765*s,3.755,.085]],[.184,.174,.096,.003],1,id===3?0x180f20:0xb5a2d9)
 flower(id===0?0xc7b6fa:accent,.901*s,2.84,.55,.188)
 if(id===3){
 for(let j=0;j<3;j++)
 lock(0x332038,[[.91*s,1.26,-.565],[1.587*s,1.644,-.545],[(1.968-j*.146)*s,1.067-j*.198,-.53]],[.026,.184,.006],.34)
 }
 }
 if(id===2||id===5){
 let x=.884*s
 put(new T.ConeGeometry(.403,.827,4).scale(1,1,.69),hair,x,3.183,.04,0,0,-s*.62)
 put(new T.ConeGeometry(.223,.444,4).scale(1,1,.45),id===2?0xff80b6:0xc297a8,x+.03*s,3.248,.166,0,0,-s*.62)
 }
 if([4,5,7].includes(id)){
 for(let j=0;j<7;j++){
 let a=j*.205
 ball(id===5?0x473e55:white,s*1.024*Math.sin(a),2.497+.986*Math.cos(a),.073,.165,.151,.163)
 ball(id===5?white:accent,s*.977*Math.sin(a),2.513+.953*Math.cos(a),.294,.071,.064,.067)
 }
 }
 if(id===4){
 for(let j=0;j<2;j++)ball(0x317bed,1.104*s,1.335+j*.33,-.46,.16,.46,.103,s*(j?-.76:1.09))
 }
 if(id===8){
 ball(hair,.552*s,3.242,-.167,.347,.349,.353)
 bow(0x2787cd,.618*s,3.309,.125,.166);flower(gold,.632*s,3.333,.203,.084)
 }
 if(id===6||id===7){
 let braid=id===7?.5:1
 for(let j=0;j<(id===6?10:7);j++)ball(hair,(.74+.037*(j%2))*s,1.85-j*.116,.54,.108,.149,.113,s*(j%2?.59:-.59))
 bow(accent,.745*s,id===6?.71:1.094,.571,.083)
 }
 }
 if(id===3){
 put(new T.CylinderGeometry(.403,.325,.23,10),gold,0,3.418,-.089)
 for(let j=-2;j<=2;j++)put(new T.ConeGeometry(.096,.246,5),gold,j*.156,3.58-.035*Math.abs(j),.181,0,0,-j*.22)
 jewel(accent,0,3.487,.276,.092)
 }
 if(id===1){
 bow(0x67212a,1.01,2.66,.56,.232)
 flower(0xe53418,.858,2.94,.517,.223);flower(0xff8334,1.052,2.817,.543,.145)
 }
 if(id===6){
 ball(dress,-.643,3.184,.18,.587,.204,.542,.704)
 lock(white,[[-1.02,2.857,.45],[-.612,3.19,.549],[-.228,3.43,.23]],[.036,.038,.02])
 flower(accent,-.897,2.929,.589,.238)
 for(let j=0;j<2;j++){
 panel(gold,-1-j*.11,2.66,.556,.025,.49,.026,-.11)
 jewel(gold,-1.025-j*.11,2.366+j*.153,.557,.081)
 }
 }
 if(id===2||id===5||id===7){
 bow(id===2?0x6b19c1:dress,.965,2.846,.581,.263)
 jewel(id===5?white:gold,.965,2.868,.727,.102)
 }
 if(id===4){
 bow(dress,.95,2.587,.442,.157)
 lock(hair,[[-.292,3.329,0],[-.391,3.672,-.069],[.036,3.796,-.098],[.349,3.609,-.11]],[.045,.067,.055,.002])
 }
 if(id===9)flower(0xffd55b,.726,2.819,.595,.148)
 if([2,5,7].includes(id))for(let i=0;i<5;i++){
 let x=.59+i*.098;ball(gold,x,2.841-.191*Math.sin(i*.76),.683,.033)
 }
 // Keep each rider recognizable from behind the kart.
 if([0,1,2,4,5,6,7].includes(id)){
  const ribbon=[0x9366da,0x8a2238,0x50239b,0,0xf5faff,0xeae4ff,0x213c98,0x393975][id]
  const first=parts.length
  bow(ribbon,id===2||id===5?.68:0,2.43,id===2||id===5?.976:1.16,id===2||id===5?.24:.335)
  for(let i=first;i<parts.length;i++)parts[i].scale(1,1,-1)
 }
 if(id===8||id===9)flower(id===9?0xffd55b:0x5485ff,-.72,2.74,-.86,.222)
 finish(head)
 head.position.y=-1.445
 let pivot=new T.Group();pivot.scale.set(.729,.844,.766);pivot.position.y=1.705;pivot.add(head);root.add(pivot)
 models[id]=root
 return root.clone()
}
