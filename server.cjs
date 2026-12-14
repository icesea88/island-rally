const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {WebSocketServer}=require('ws')
const page=fs.readFileSync(__dirname+'/island.html')
const server=http.createServer((req,res)=>{
 if(req.url.split('?')[0]!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer'})
 res.end(page)
})
const ws=new WebSocketServer({server,path:'/race',maxPayload:8192,perMessageDeflate:false})
const rooms=new Map(),queues=new Map()
let serial=0
function send(p,msg){if(p.readyState===1)p.send(JSON.stringify(msg))}
function emit(r,msg,except){for(const p of r.players)if(p!==except)send(p,msg)}
function reject(p,msg){send(p,{op:'error',msg})}
function lobby(r){
 emit(r,{op:'lobby',code:r.code,count:r.players.length,limit:r.limit,riders:r.players.map(p=>p.rider)})
}
function start(r){
 if(r.phase!=='wait'||r.players.length<3)return
 if(r.code)rooms.delete(r.code);else queues.delete(r.limit)
 r.phase='ready';r.deadline=Date.now()+60000;r.places=0
 emit(r,{op:'start',list:r.players.map(p=>({id:p.id,rider:p.rider}))})
}
function countdown(r){
 if(r.phase!=='ready'||!r.players.every(p=>p.ready))return
 r.phase='race';r.go=Date.now()+3000;r.deadline=r.go+1200000
 emit(r,{op:'go',after:3000})
}
function closeRoom(r,why){
 if(r.phase==='wait'){if(r.code)rooms.delete(r.code);else queues.delete(r.limit)}
 r.phase='end'
 for(let p of r.players){p.room=null;reject(p,why);p.close()}
}
function leave(p){
 let r=p.room;if(!r)return
 p.room=null
 let host=r.code&&r.players[0]===p
 r.players=r.players.filter(v=>v!==p)
 if(r.phase==='wait'){
 if(host||!r.players.length)closeRoom(r,'房主已离开')
 else lobby(r)
 }else if(r.phase==='ready')closeRoom(r,'有车手在准备阶段离开，请重新组队')
 else if(r.phase==='race'&&!p.done)emit(r,{op:'left',id:p.id})
}
function packet(p,m){
 let r=p.room
 if(!r){
 if(!Number.isInteger(m.rider)||m.rider<0||m.rider>=10)return reject(p,'请选择角色')
 if(m.op==='match'&&[3,6].includes(m.n)){
 r=queues.get(m.n)||{limit:m.n,code:''};queues.set(m.n,r)
 }else if(m.op==='create'){
 let code;do{code=String(crypto.randomInt(100000,1000000))}while(rooms.has(code))
 r={code,limit:6};rooms.set(code,r)
 }else if(m.op==='join'){
 r=rooms.get(String(m.code))
 if(!r||r.players.length>=6)return reject(p,'房间不存在、已满或已开赛')
 }else return reject(p,'请求无效')
 if(!r.players)Object.assign(r,{players:[],phase:'wait',deadline:Date.now()+600000})
 p.room=r;p.rider=m.rider;r.players.push(p);send(p,{op:'you',id:p.id,host:m.op==='create'})
 lobby(r)
 if(!r.code&&r.players.length===r.limit)start(r)
 return
 }
 if(m.op==='launch'&&r.code&&r.players[0]===p&&r.phase==='wait')return start(r)
 if(m.op==='ink'&&r.phase!=='wait'&&!p.done){
 const t=Date.now()
 if(t-(p.lastInk||0)<100||!Array.isArray(m.paths)||!m.paths.length||m.paths.length>32)return
 let count=0
 for(let line of m.paths){
 if(!Array.isArray(line)||line.length<2||(count+=line.length)>256)return
 for(let a of line)if(!Array.isArray(a)||a.length!==2||!a.every(n=>Number.isInteger(n)&&Math.abs(n)<=1000))return
 }
 p.lastInk=t;emit(r,{op:'ink',id:p.id,paths:m.paths},p);return
 }
 if(m.op==='ready'&&r.phase==='ready'){p.ready=true;countdown(r);return}
 if(r.phase!=='race'||p.done||Date.now()<r.go)return
 if(m.op==='item'&&Number.isInteger(p.item)){
 let n=p.item,rivals=r.players.filter(v=>v!==p&&!v.done).sort((a,b)=>b.x-a.x)
 let ahead=rivals.filter(v=>v.x>p.x)
 let targets=n===2?rivals:n===15?rivals.filter(v=>v.x<p.x):n===11?rivals.slice(0,1):[0,1,6,17].includes(n)?ahead.slice(-1):[p]
 if(!targets.length){p.item=null;send(p,{op:'empty'});return}
 p.item=null
 emit(r,{op:'item',id:p.id,n,targets:targets.map(v=>v.id)})
 }
 if(m.op==='pos'&&Number.isFinite(m.x)){
 let t=Date.now()
 if(m.x<p.x||m.x>2430||m.x>(t-r.go)*.031+2||m.x-p.x>(t-(p.last||r.go))*.04+3)return
 p.last=t;p.x=m.x
 let marker=Math.floor((m.x-13)/81)
 if(marker>(p.got??-1)){
 p.got=marker
 if(!Number.isInteger(p.item)){p.item=crypto.randomInt(20);send(p,{op:'gift',n:p.item})}
 }
 let wheel=[0,1,2].includes(m.w)?m.w:0
 emit(r,{op:'pos',id:p.id,x:p.x,w:wheel,skill:!!m.skill},p)
 if(p.x>=2430){p.done=true;emit(r,{op:'finish',id:p.id,place:++r.places,ms:t-r.go})}
 }
}
ws.on('connection',p=>{
 Object.assign(p,{id:++serial,x:0,alive:true,limit:80,created:Date.now()})
 p.on('pong',()=>p.alive=true)
 p.on('message',s=>{
 if(--p.limit<0)return p.close()
 try{packet(p,JSON.parse(s.toString()))}catch{p.close()}
 })
 p.on('error',()=>p.terminate());p.on('close',()=>leave(p))
})
setInterval(()=>{for(let p of ws.clients){
 p.limit=80
 if(!p.room&&Date.now()-p.created>15000)p.close()
 if(p.room&&Date.now()>p.room.deadline)closeRoom(p.room,'房间超时，请重新匹配')
}},2000).unref()
setInterval(()=>{for(let p of ws.clients){if(!p.alive){p.terminate();continue}p.alive=false;p.ping()}},15000).unref()
server.listen(Number(process.env.PORT||3100),process.env.HOST||'127.0.0.1',()=>console.log('Island Rally',server.address()))
