import {createServer} from "node:http"
import {createReadStream} from "node:fs"
import {stat} from "node:fs/promises"
import path from "node:path"
const types={'.json':'application/json','.html':'text/html','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.woff2':'font/woff2','.mp4':'video/mp4','.js':'text/javascript','.css':'text/css','.txt':'text/plain'}
const port=Number(process.env.PORT || 4173)
createServer(async(req,res)=>{
  let file
  try{
    const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/LZ_Vision_Portfolio\//,'/')
    file=path.resolve('.'+(route==='/'?'/index.html':route))
    if(!(file.startsWith(path.resolve('static')+path.sep)||file===path.resolve('index.html')||file===path.resolve('style.css'))||!(await stat(file)).isFile())throw Error()
  }catch{res.writeHead(404);res.end("Page not found");return}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream')
  const {size}=await stat(file)
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  res.setHeader('Accept-Ranges','bytes')
  if(range){
    const start=Number(range[1]),end=range[2]?Math.min(size-1,Number(range[2])):size-1
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
    res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1})
    if(req.method==='HEAD')res.end()
    else createReadStream(file,{start,end}).pipe(res)
  }else{
    res.setHeader('Content-Length',size)
    if(req.method==='HEAD')res.end()
    else createReadStream(file).pipe(res)
  }
}).listen(port,'127.0.0.1',()=>console.log('LZ Vision at http://127.0.0.1:'+port))
