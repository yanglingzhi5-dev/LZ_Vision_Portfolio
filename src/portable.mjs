// Package the current site as a single file for in-person viewing.
import {readFile, writeFile, readdir, mkdir} from 'node:fs/promises'
import {extname} from 'node:path'
import './build.mjs'

const types={'.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4','.glb':'model/gltf-binary','.woff2':'font/woff2'}
const files={}
for(const dir of ['img','about','models','type','cast/studio','cast/tech','cast/media','cast/models','env/media','env/houses','env/models','env/compare','env/narrow','']){
  const base=dir?dir+'/':''
  for(const entry of await readdir('static/'+base)){
    const type=types[extname(entry)]
    if(!type||entry==='shanshui-small.mp4')continue
    const key=base+entry
    const bytes=await readFile('static/'+key)
    files[key]='data:'+type+';base64,'+bytes.toString('base64')
  }
}
function inline(key){
  if(!files[key])throw Error('Missing '+key)
  const url=files[key]
  delete files[key]
  return url
}
const css=(await readFile('style.css','utf8'))
  .replace(/url\("\.\/static\/([^"]+)"\)/g,(_,name)=>'url("'+inline(name)+'")')
const js=await readFile('static/vision.js','utf8')
const intro=await readFile('static/intro.js','utf8')
const notices=await Promise.all(['Three-LICENSE.txt','Meshoptimizer-LICENSE.txt','type/Cormorant-Garamond-OFL.txt','type/Manrope-OFL.txt']
  .map(key=>readFile('static/'+key,'utf8')))
const page=(await readFile('index.html','utf8'))
  .replace('./static/blossom.svg',()=>inline('blossom.svg'))
  .replace(/<link rel="preload"[^>]*>/g,'')
  .replace(/<link rel="stylesheet" href="\.\/style\.css\?celadon=\d+">/,()=>'<style>'+css+'</style>')
  .replace('<script src="./static/intro.js?celadon=1" fetchpriority="high" defer></script>','')
  .replace(/<script src="\.\/static\/vision\.js\?celadon=\d+" defer><\/script>/,'')
  .replace('</body>',()=>'<script>window.LZ_OFFLINE='+JSON.stringify(files)+'</script>\n<script>'+intro+'</script>\n<script>'+
     js.replace(/<\/script/gi,'<\\/script')+'</script>\n<!--\n'+notices.join('\n').replaceAll('--','- -')+'-->\n</body>')
if(!page.includes('window.LZ_OFFLINE=')||page.includes('src="./static/'))throw Error('Template has changed')
await mkdir('dist',{recursive:true})
await writeFile('dist/LZ-Vision-Portfolio.html',page)
console.log('dist/LZ-Vision-Portfolio.html',Buffer.byteLength(page),'bytes')
