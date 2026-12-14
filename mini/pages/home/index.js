const origin='https://example.com'
Page({
 data:{src:''},
 onLoad(q){
 const r=/^\d{6}$/.test(q.room)?'?room='+q.room:''
 this.setData({src:origin+'/'+r})
 },
 message(e){const rows=e.detail.data||[];this.room=(rows[rows.length-1]||{}).room||''},
 onShareAppMessage(e){
 const m=/[?&]room=(\d{6})(?:&|$)/.exec(e.webViewUrl||'')
 const code=m?m[1]:this.room
 return {title:'画轮飞驰 · '+(code?'来我的好友房 '+code:'一起参加环岛赛'),path:'/pages/home/index'+(code?'?room='+code:'')}
 }
})
