import {createServer} from "node:http"
import {createReadStream} from "node:fs"
import {stat} from "node:fs/promises"
import path from "node:path"
const types={'.html':'text/html','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.woff2':'font/woff2','.js':'text/javascript','.css':'text/css','.txt':'text/plain'}
const port=Number(process.env.PORT || 4173)
createServer(async(req,res)=>{
  let file
  try{
    const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/LZ_Vision_Portfolio\//,'/')
    file=path.resolve('.'+(route==='/'?'/index.html':route))
    if(!(file.startsWith(path.resolve('static')+path.sep)||file===path.resolve('index.html')||file===path.resolve('style.css'))||!(await stat(file)).isFile())throw Error()
  }catch{res.writeHead(404);res.end("Page not found");return}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream')
  createReadStream(file).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('LZ Vision at http://127.0.0.1:'+port))
