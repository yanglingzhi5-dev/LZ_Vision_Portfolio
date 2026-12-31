import * as T from 'three'
import {attachRenderer,sceneFile,sizeRenderer} from './base.js'
import {exhibits} from './content.js'
import {LightStage} from './light.js'
import {exhibit,release,resetWire} from './space.js'

// Only one exhibit is on screen at a time. Home and About share the canvas,
// shadow maps and decoded models. A request from a previous page may finish
// warming the cache, but it cannot take the canvas back.
export class Display {
 constructor(canvas){
  this.canvas=canvas
  this.stage=canvas.parentNode
  this.scene=new T.Scene()
  this.cache=new Map()
  this.capacity=matchMedia('(pointer:coarse)').matches?2:3
  this.serial=0
  this.watch(canvas)
  const resume=()=>{
   if(!this.owner||document.hidden)return
   if(this.failed)this.retry()
   else if(this.renderer?.getContext().isContextLost())this.lost()
  }
  window.addEventListener('online',resume)
  window.addEventListener('pageshow',resume)
  document.addEventListener('visibilitychange',resume)
 }
 watch(canvas){
  canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   if(this.canvas===canvas)this.lost()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
   if(this.canvas!==canvas)return
   this.broken=false
   if(this.owner&&!document.hidden)this.retry()
  })
 }
 lost(){
  if(this.broken)return
  this.broken=true
  this.lightweight=true
  this.canvas.hidden=true
  this.discardRenderer()
  if(this.owner)this.fallback()
 }
 discardRenderer(){
  // Release Three's bindings too. The CPU geometry remains reusable.
  resetWire(this.piece)
  this.piece?.destroy?.()
  this.scene.clear()
  this.piece=null
  if(this.renderer){
   for(const piece of this.cache.values())release(piece)
   this.light?.dispose()
   this.renderer.dispose()
   this.renderer=this.light=null
  }
 }
 open(){
  if(this.renderer){
   if(this.renderer.getContext().isContextLost())throw Error('3D interrupted')
   return
  }
  if(this.broken){
   // Some devices never send a restore event. Replace just the invalid
   // surface. Home input handlers are on its stable parent.
   const fresh=this.canvas.cloneNode(false)
   fresh.width=fresh.height=1
   this.canvas.replaceWith(fresh)
   this.canvas=fresh
   this.watch(fresh)
   this.broken=false
  }
  this.renderer=attachRenderer(this.canvas,this.lightweight)
 }
 model(index){
  const cached=this.cache.get(index)
  if(cached){
   this.cache.delete(index)
   this.cache.set(index,cached)
   return cached
  }
  if(this.pending?.index===index)return this.pending.promise
  const info=typeof index==='object'?index:exhibits[index],controller=new AbortController()
  const promise=sceneFile(info.file,controller).then(obj=>{
   if(info.prepare){
    const model=info.prepare(obj)
    if(controller.signal.aborted){model.destroy();throw Error('Character changed')}
    return model
   }
   if(controller.signal.aborted)throw Error('Model loading was interrupted')
   const piece=exhibit(obj,info)
   this.cache.set(index,piece)
   while(this.cache.size>this.capacity){
    const first=this.cache.keys().next().value
    release(this.cache.get(first))
    this.cache.delete(first)
   }
   return piece
  }).finally(()=>{if(this.pending?.controller===controller)this.pending=null})
  this.pending={index,controller,promise}
  return promise
 }
 start(owner,index,delay=0){
  clearTimeout(this.timer)
  clearTimeout(this.idle)
  resetWire(this.piece)
  // The garden's depth maps and the cabinet never appear together.
  // Evict GPU allocations before decoding a character. Keep the bounded
  // home cache on the CPU so returning won't re-download its geometry.
  if(index?.prepare&&this.light){
   this.scene.clear()
   this.piece=null
   for(const exhibit of this.cache.values())release(exhibit)
   this.light.dispose()
   this.light=null
   this.renderer?.renderLists.dispose()
  }
  this.owner=owner
  this.index=index
  this.failures=0
  this.failed=false
  const serial=++this.serial
  if(this.pending&&this.pending.index!==index){
   this.pending.controller.abort()
   this.pending=null
  }
  if(delay)this.timer=setTimeout(()=>this.load(serial),delay)
  else this.load(serial)
 }
 async load(serial){
  if(serial!==this.serial||!this.owner)return
  try{
   this.open()
   const requested=this.index
   const piece=await this.model(requested)
   if(serial!==this.serial){
    if(piece.destroy&&(!this.owner||this.index!==requested)&&piece!==this.piece)piece.destroy()
    return
   }
   if(this.renderer.getContext().isContextLost()){piece.destroy?.();return this.lost()}
   if(this.piece!==piece){
    this.scene.clear()
    this.scene.add(piece.group)
    this.piece=piece
    if(piece.character)this.scene.add(piece.lights)
    else{
     this.light??=new LightStage(this.lightweight)
     this.light.direct(this.renderer,this.scene,piece)
    }
   }
   this.failed=false
   this.owner.connected(piece)
  }catch(error){
   if(serial!==this.serial)return
   if(this.renderer?.getContext().isContextLost())return this.lost()
   if(!this.renderer){
    this.broken=true
    this.lightweight=true
   }
   this.fallback(error)
  }
 }
 fallback(error){
  ++this.serial
  clearTimeout(this.timer)
  this.canvas.hidden=true
  this.failed=true
  if(error)console.warn('3D preview interrupted:',error.message)
  this.owner.unavailable()
  // Bound consecutive failures and keep a manual retry available on Home.
  const delay=[1100,3600][this.failures++]
  if(delay&&window.WebGL2RenderingContext)this.timer=setTimeout(()=>{
   if(!document.hidden&&this.owner&&this.failed)this.retry()
  },delay)
 }
 retry(manual=false){
  if(!this.owner)return
  clearTimeout(this.timer)
  if(manual)this.failures=0
  this.load(++this.serial)
 }
 stop(owner){
  if(this.owner!==owner)return
  ++this.serial
  clearTimeout(this.timer)
  this.owner=null
  this.canvas.hidden=true
  resetWire(this.piece)
  if(this.pending?.index?.prepare){
   this.pending.controller.abort()
   this.pending=null
  }
  if(this.piece?.character){
   this.scene.clear()
   this.piece.destroy()
   this.piece=null
   this.renderer?.renderLists.dispose()
  }
  // Do not let a detached character's prepare function retain its frame.
  if(this.index?.prepare)this.index=null
  if(this.canvas.parentNode!==this.stage)this.stage.prepend(this.canvas)
  this.canvas.tabIndex=0
  this.canvas.removeAttribute('aria-hidden')
  // An idle page needs no large colour, antialiasing or depth buffers.
  this.idle=setTimeout(()=>{
   if(!this.owner&&this.renderer)this.renderer.setSize(1,1,false)
  },1200)
 }
 resize(w,h,maxWidth){
  if(this.renderer)sizeRenderer(this.renderer,w,h,this.lightweight,maxWidth)
 }
 render(owner,camera,time,pitch,yaw,age=-1){
  if(this.owner!==owner||!this.renderer||this.failed||!this.piece)return false
  try{
   const gl=this.renderer.getContext()
   if(gl.isContextLost()){this.lost();return false}
   const {group,root,ripple}=this.piece
   if(!this.piece.character){
    this.piece.time.value=time
    if(ripple)ripple.age.value=age
    this.light.tilt(pitch)
   }
   group.rotation.set(pitch,yaw,0,'XYZ')
   group.updateMatrixWorld(true)
   if(root)root.value.copy(group.matrixWorld).invert()
   this.renderer.render(this.scene,camera)
   if(gl.isContextLost()){this.lost();return false}
   this.canvas.hidden=false
   this.failures=0
   return true
  }catch(error){
   this.discardRenderer()
   this.fallback(error)
   return false
  }
 }
}
