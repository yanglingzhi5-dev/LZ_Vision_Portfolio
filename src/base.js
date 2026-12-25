import * as T from 'three'
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js"
import {asset,clamp,exhibits,isSmall} from "./content.js"

const DEG=180/Math.PI
const lerp=T.MathUtils.lerp
const smooth=(current,to,dt,rate=7)=>lerp(current,to,1-Math.exp(-dt*rate))
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function sceneFile(key,progress){
 const res=await fetch(asset("models/"+key+".glb"))
 if(!res.ok)throw Error('The object is unavailable ('+res.status+').')
 const expected=Number(res.headers.get('Content-Length'))
 let data
 if(expected>0&&res.body&&progress&&!window.LZ_OFFLINE){
  const stream=res.body.getReader()
  const chunks=[]
  let loaded=0
  while(true){
   const {value,done}=await stream.read()
   if(done)break
   chunks.push(value);loaded+=value.byteLength
   progress(Math.min(.76,loaded/expected*.76))
  }
  data=await new Blob(chunks).arrayBuffer()
 }else data=await res.arrayBuffer()
 progress?.(.779)
 const {scene}=await loader.parseAsync(data,"")
 progress?.(.924)
 return scene
}
function attachRenderer(canvas,ready,lost){
 const options={alpha:true,antialias:canvas.id==='objectCanvas',powerPreference:'high-performance',depth:true,stencil:false,preserveDrawingBuffer:false}
 const context=canvas.getContext('webgl2',options)
 if(!context)throw new Error('Unable to open a 3D context.')
 const renderer=new T.WebGLRenderer({canvas,context,...options})
 renderer.setClearColor(0,0)
 canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault();lost() })
 canvas.addEventListener('webglcontextrestored',ready)
 return renderer
}
function sizeRenderer(renderer,w,h,ratio=1.65){
 const scale=Math.max(.6,Math.min(window.devicePixelRatio||1,ratio,Math.sqrt(2950000/(w*h))))
 const width=Math.round(w*scale),height=Math.round(h*scale)
 if(renderer.domElement.width!==width||renderer.domElement.height!==height)
  renderer.setSize(width,height,false)
}

export {DEG,lerp,smooth,attachRenderer,sceneFile,sizeRenderer}
