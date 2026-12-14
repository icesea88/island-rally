const WS=require('ws'),assert=require('node:assert/strict')
const sockets=[]
async function client(packet){
 let w=new WS(process.env.TEST_URL||'ws://127.0.0.1:3100/race')
 sockets.push(w);w.msg=[];w.on('message',s=>w.msg.push(JSON.parse(s)))
 await new Promise((ok,no)=>{w.on('open',ok);w.on('error',no)})
 w.say=o=>w.send(JSON.stringify(o));w.say({...packet,rider:sockets.length%10})
 return w
}
const sleep=t=>new Promise(ok=>setTimeout(ok,t))
async function wait(w,op){
 for(let i=0;i<100;i++){
 let j=w.msg.findIndex(m=>m.op===op)
 if(j>=0)return w.msg.splice(j,1)[0]
 await sleep(20)
 }
 throw Error('missing '+op)
}
;(async()=>{
 const a=await client({op:'create'}),code=(await wait(a,'lobby')).code
 const b=await client({op:'join',code})
 a.say({op:'launch'});await sleep(80);assert(!a.msg.some(m=>m.op==='start'))
 const c=await client({op:'join',code});await wait(c,'lobby')
 b.say({op:'launch'});await sleep(80);assert(!a.msg.some(m=>m.op==='start'))
 a.say({op:'launch'})
 for(let w of [a,b,c]){assert.equal((await wait(w,'start')).list.length,3);w.say({op:'ready'})}
 await wait(a,'go')
 const lines=[[[-1000,0],[1000,0]],[[0,-1000],[0,1000]],[[-707,-707],[707,707]],[[707,-707],[-707,707]]]
 a.say({op:'ink',paths:lines})
 assert.deepEqual((await wait(b,'ink')).paths,lines)
 assert.deepEqual((await wait(c,'ink')).paths,lines)
 let d=await client({op:'join',code});await wait(d,'error')
 for(let n of [3,6]){
 const list=[]
 for(let j=0;j<n;j++)list.push(await client({op:'match',n}))
 for(let w of list)assert.equal((await wait(w,'start')).list.length,n)
 console.log(n+' matched')
 }
 await sleep(3650)
 a.say({op:'pos',x:14,w:2});assert.equal((await wait(b,'pos')).x,14)
 let g=await wait(a,'gift');assert(g.n>=0&&g.n<20)
 b.say({op:'pos',x:17,w:1});await wait(a,'pos')
 a.say({op:'item'})
 assert.equal((await wait(c,'item')).n,g.n)
 b.close();await wait(c,'left')
 console.log('room, ready, positions, pickup, disconnect OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>sockets.forEach(w=>w.close()))
