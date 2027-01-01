import * as T from 'three'
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js"
import {asset} from "./content.js"

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function sceneFile(key,controller=new AbortController()){
 const url=key.includes('/')?key:'models/'+key
 const deadline=setTimeout(()=>controller.abort(),key.includes('/')?45000:20000)
 try{
  let bytes
  if(window.LZ_LOCAL_MODEL)bytes=await window.LZ_LOCAL_MODEL(url,controller.signal)
  else{
   const res=await fetch(asset(url+'.glb'),{signal:controller.signal})
   if(!res.ok)throw Error('The object is unavailable ('+res.status+').')
   bytes=await res.arrayBuffer()
  }
  clearTimeout(deadline)
  if(controller.signal.aborted)throw new Error('Cancelled model request')
  const {scene}=await loader.parseAsync(bytes,"")
  return scene
 }finally{clearTimeout(deadline)}
}
function attachRenderer(canvas,lightweight=false){
 const options={alpha:true,antialias:!lightweight,powerPreference:'default',depth:true,stencil:false,preserveDrawingBuffer:false}
 const context=canvas.getContext('webgl2',options)
 if(!context||context.isContextLost())throw new Error('Unable to open a 3D context.')
 const renderer=new T.WebGLRenderer({canvas,context,...options})
 renderer.setClearColor(0,0)
 return renderer
}
// Bound the multisampled drawing buffer, especially on high-DPI screens.
// Recovery reduces the pixel cost without simplifying the geometry.
function sizeRenderer(renderer,w,h,lightweight=false,maxWidth=Infinity){
 if(!(w>0&&h>0))return
 const compact=matchMedia('(pointer:coarse)').matches
 const budget=lightweight?940000:compact?1450000:2240000
 const limit=renderer.capabilities.maxTextureSize
 const scale=Math.min(Math.max(1.32,window.devicePixelRatio||1),lightweight?1.6:compact?2.5:2,Math.sqrt(budget/(w*h)),Math.min(limit,maxWidth)/w,limit/h)
 const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
 if(renderer.domElement.width!==width||renderer.domElement.height!==height)
  renderer.setSize(width,height,false)
}

export {attachRenderer,sceneFile,sizeRenderer}
