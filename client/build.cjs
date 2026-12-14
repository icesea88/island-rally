const fs=require('fs'),js=require('esbuild').buildSync({entryPoints:['game.js'],loader:{'.mp3':'dataurl','.png':'dataurl'},bundle:true,minify:true,write:false}).outputFiles[0].text;
fs.writeFileSync('../island.html',fs.readFileSync('template','utf8').replace('GAME_SCRIPT',()=>js.replaceAll('</script','<\\/script')))
