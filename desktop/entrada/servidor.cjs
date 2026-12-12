// Servidor local para probar la compilación de Windows sin instalar paquetes.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve(__dirname,'dist'),ip='127.0.0.1',port=43176
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.json':'application/json','.woff2':'font/woff2','.woff':'font/woff','.wav':'audio/wav','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.jpg':'image/jpeg'}
if(!fs.existsSync(path.join(root,'index.html')))throw Error('Falta dist. Extrae el ZIP completo antes de abrirlo.')
http.createServer((req,res)=>{
 try{
  const u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
  const f=path.resolve(root,'.'+(u==='/'?'/index.html':u))
  if(!['GET','HEAD'].includes(req.method)||!f.startsWith(root+path.sep)||!fs.statSync(f).isFile())throw Error()
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'})
  fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
 }catch{res.writeHead(404);res.end()}
}).on('error',err=>{console.error(err.code==='EADDRINUSE'?'Puerto ocupado. Cierra la ventana anterior y vuelve a abrir el juego.':err.message);process.exitCode=1})
.listen(port,ip,()=>{
 const url='http://'+ip+':'+port+'/'
 console.log('Villa Cuenca: '+url+'\nMantén abierta esta ventana. Para terminar, cierra el juego y pulsa Ctrl+C.')
 if(process.platform==='win32')require('node:child_process').spawn('explorer.exe',[url],{stdio:'ignore'}).unref()
})
