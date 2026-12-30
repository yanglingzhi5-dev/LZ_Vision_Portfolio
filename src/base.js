import * as T from 'three'
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js"
import {asset} from "./content.js"

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function sceneFile(key){
 const controller=new AbortController()
 const deadline=setTimeout(()=>controller.abort(),20000)
 try{
  const res=await fetch(asset("models/"+key+".glb"),{signal:controller.signal})
  if(!res.ok)throw Error('The object is unavailable ('+res.status+').')
  const {scene}=await loader.parseAsync(await res.arrayBuffer(),"")
  return scene
 }finally{clearTimeout(deadline)}
}
function attachRenderer(canvas,ready,lost){
 const options={alpha:true,antialias:true,powerPreference:'default',depth:true,stencil:false,preserveDrawingBuffer:false}
 const context=canvas.getContext('webgl2',options)
 if(!context)throw new Error('Unable to open a 3D context.')
 const renderer=new T.WebGLRenderer({canvas,context,...options})
 renderer.setClearColor(0,0)
 canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault();lost() })
 canvas.addEventListener('webglcontextrestored',ready)
 return renderer
}
// Always use physical display pixels, including after a slow start. Constrain
// only the largest buffers and GPU dimensions, never the scene's level of detail.
function sizeRenderer(renderer,w,h){
 const compact=matchMedia('(pointer:coarse) and (max-width:960px)').matches
 const budget=compact?1950000:3250000
 const limit=renderer.capabilities.maxTextureSize
 const scale=Math.min(Math.max(1.32,window.devicePixelRatio||1),compact?2.5:2,Math.sqrt(budget/(w*h)),limit/w,limit/h)
 const width=Math.round(w*scale),height=Math.round(h*scale)
 if(renderer.domElement.width!==width||renderer.domElement.height!==height)
  renderer.setSize(width,height,false)
}

export {attachRenderer,sceneFile,sizeRenderer}
