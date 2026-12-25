import * as T from 'three'
import {DEG,lerp,smooth,attachRenderer,sceneFile,sizeRenderer} from './base.js'
import {asset,clamp,exhibits,isSmall} from './content.js'
import {sets} from './sets.js'
import {Terrace} from './terrace.js'
const W=1672,H=941,GATE=.969
const vec=new T.Vector3()
const pinPoints=sets.courtyard.points.map(x=>new T.Vector3(...x))
// The same world coordinates drive the on-screen labels, touch rail and camera.
const view=new T.PerspectiveCamera(2*Math.atan(H*.5/sets.courtyard.lens)*DEG,W/H,.045,140)
view.position.set(...sets.courtyard.eye)
view.lookAt(...sets.courtyard.target)
view.updateMatrixWorld()
exhibits.forEach((item,i)=>{
 const ndc=pinPoints[i].clone().project(view)
 item.pin=[(ndc.x+1)*W*.5,(1-ndc.y)*H*.5,-pinPoints[i].z]
})
export class Courtyard {
 constructor({canvas,backdrop,anchors,change}){
  this.el=canvas;this.under=backdrop;this.spots=anchors;this.change=change
  this.pointer=new T.Vector2();this.offset=new T.Vector2()
  this.mag=1;this.zoom=1;this.free=false;this.shift=new T.Vector2();this.track=new T.Vector2()
  this.time=0;this.key='';this.visibleIndex=2;this.route='home'
  this.camera=view.clone()
  this.aim=836;this.focus=0;this.drag=0;this.centerY=H/2;this.centerX=W/2
  this.width=1;this.height=1;this.windowBox=[0,0,W,H];this.hover=-1
  this.rooms=new Map()
  this.fence=null;this.expensive=0;this.drawn=0;this.retry=false
  this.loading=document.getElementById('loading')
  try{
   if(!window.WebGL2RenderingContext)throw Error()
   this.renderer=attachRenderer(canvas,()=>this.recover(),()=>this.fallback())
  }catch{this.fallback()}
  this.resize()
 }
 waiting(show){
  this.loading.hidden=!show
  document.body.classList.toggle('in-set-load',show)
  if(show){
   this.loading.querySelector('span').textContent=this.key==='studio'?'Entering the studio':'Opening the courtyard'
   document.body.style.setProperty('--load','.032')
  }
 }
 fallback(){
  this.waiting(false)
  if(this.key)this.under.style.backgroundImage='url("'+asset("img/"+this.key+"-render.webp")+'")'
  this.el.classList.remove('live');this.unavailable=true
  document.body.classList.add('offline3d')
  this.change()
 }
 recover(){
  this.fence=null
  for(const p of this.rooms.values())p.then(set=>{set.ready=false},()=>{})
  this.unavailable=false;document.body.classList.remove('offline3d')
  if(this.scene)this.under.style.backgroundImage=''
  this.change()
 }
 async load(key){
  if(this.key===key) return
  const serial=this.key=key
  this.el.classList.remove('live')
  this.scene=null;this.drawn=0;this.retry=false
  this.shift.set(0,0);this.track.set(0,0)
  this.resize()
  if(!this.renderer){this.fallback();return}
  this.under.style.backgroundImage=''
  this.waiting(!this.rooms.has(key))
  try{
   if(!this.rooms.has(key))this.rooms.set(key,sceneFile(key,f=>{
    if(serial===this.key)document.body.style.setProperty('--load',f.toFixed(3))
   }).then(g=>new Terrace(key,g,this.renderer)))
   const scene=await this.rooms.get(key)
   if(serial!==this.key)return
   this.scene=scene;this.unavailable=false
   document.body.classList.remove('offline3d')
   this.change()
  }catch(e){console.warn('3D view:',e);this.rooms.delete(key);if(this.key===serial)this.fallback()}
 }
 recenter(){
  this.shift.set(0,0);this.mag=1
 }
 pan(x,y,multiplier=1){
  const bound=this.free?1.:.52
  this.shift.x=clamp(this.shift.x+x,-bound,bound)
  this.shift.y=clamp(this.shift.y+y,-bound,bound)
  this.mag=clamp(this.mag*multiplier,1.,1.74)
 }
 pick(x,y){
  if(!this.scene||this.unavailable)return -1
  return this.scene.pick(this.camera,new T.Vector2(x/this.width*2-1,1-y/this.height*2),this.quiet)
 }
 resize(){
  this.width=Math.max(1,this.el.clientWidth);this.height=Math.max(1,this.el.clientHeight)
  if(this.renderer)sizeRenderer(this.renderer,this.width,this.height,this.renderer.lzCompact ? .72 : 1.65)
  this.updateCamera(true);this.change()
 }
 setRoute(route,index){
  this.route=route
  if(index>=0)this.visibleIndex=index
  this.drag=0;this.hover=-1
  this.load(route==='about'?'studio':'courtyard')
  this.updateCamera(true)
 }
 updateCamera(snap=false,dt=0){
  const w=this.width,h=this.height,about=this.key==='studio',narrow=isSmall.matches,ratio=w/h
  const inModel=this.route==='exhibit'
  const p=exhibits[this.visibleIndex].pin
  const weight=this.focus
  const hv=Math.min(1,weight)
  const zoom=(1+hv*.58)*this.zoom
  const sw=Math.min(W,H*ratio)*GATE/zoom,sh=sw/ratio
  const targetX=about?(narrow?1065:836):narrow?p[0]+this.drag:W/2
  const midY=about&&ratio>1.88?Math.min(465,sh*.5+26):H/2
  const midPoint=this.free&&narrow&&!about?targetX-this.track.x*.43*W:targetX
  const nx=clamp(lerp(midPoint,p[0],hv),sw/2+9,W-sw/2-9)
  const ny=clamp(lerp(midY,p[1],hv),sh/2+6,H-sh/2-6)
  const instant=snap||this.quiet||this.unavailable||this.sliding||(!narrow&&!inModel)
  this.centerX=instant?nx:smooth(this.centerX,nx,dt,8.8)
  this.centerY=instant?ny:smooth(this.centerY,ny,dt,8.8)
  this.aim=nx
  const left=this.centerX-sw/2,top=this.centerY-sh/2
  this.windowBox=[left,top,sw,sh]
  const cam=this.camera
  cam.setViewOffset(W,H,left,top,sw,sh)
  const {eye,target,lens}=sets[about?'studio':'courtyard']
  const dx=this.offset.x*(about?.038:.139)+this.track.x*(about?.22:1.614)
  const dy=this.offset.y*(about?.017:.064)+this.track.y*(about?.13:.526)
  cam.position.set(eye[0]+dx,eye[1]+dy,eye[2]+this.track.x*this.track.x*(about?.016:.144))
  cam.fov=2*Math.atan(H*.5/lens)*DEG
  cam.updateProjectionMatrix()
  cam.lookAt(...target);cam.updateMatrixWorld()
  if(this.unavailable||!this.scene){
   // The accessible still comes from the live camera at the 16:9 starting gate.
   this.under.style.backgroundSize=(GATE*W*w/sw)+'px '+(GATE*H*h/sh)+'px'
   this.under.style.backgroundPosition=((W*(1-GATE)/2-left)*w/sw)+'px '+((H*(1-GATE)/2-top)*h/sh)+'px'
  }
  if(this.route==='home'&&!this.free)this.place()
 }
 place(){
  const [l,t,w,h]=this.windowBox
  for(let i=0;i<this.spots.length;i++){
   const anchor=this.spots[i]
   const item=exhibits[i],p=item.pin
   let u,v
   if(!this.unavailable&&this.scene){
    vec.copy(pinPoints[i]).project(this.camera)
    u=(.5+vec.x*.5)*this.width;v=(.5-vec.y*.5)*this.height
   }else{u=(p[0]-l)*this.width/w;v=(p[1]-t)*this.height/h}
   const unit=this.width/w
   const dx=clamp(item.offset[0]*unit,anchor.half+13-u,this.width-u-anchor.half-13)
   const wide=clamp((this.width/this.height-2.64)/.8,0,1)
   const dy=(item.offset[1]-wide*(i===5?46:i===2?25:0))*unit
   const key=[u,v,dx,dy,unit].map(x=>Math.round(x*10)).join('-')
   if(key===anchor.location)continue
   anchor.location=key
   const st=anchor.style
   const varpx=(k,v)=>st.setProperty('--'+k,v.toFixed(2)+'px')
   varpx('u',u);varpx('v',v)
   varpx('dx',dx);varpx('dy',dy)
   varpx('bw',Math.max(45,item.hit[0]*unit));varpx('bh',Math.max(44,item.hit[1]*unit))
   varpx('len',Math.hypot(dx,dy)+.5);st.setProperty('--angle',Math.atan2(-dy,dx)+'rad')
  }
 }
 // Back pressure keeps an expensive courtyard frame from queuing up
 // behind its predecessor. Never block the main thread to wait for it.
 available(quiet){
  const r=this.renderer
  if(!r||!this.fence)return true
  const gl=r.getContext(),s=this.fence
  if(!quiet&&this.drawn>0&&!this.unavailable&&gl.clientWaitSync(s,0,0)===gl.TIMEOUT_EXPIRED)return false
  gl.deleteSync(s);this.fence=null
  const wait=performance.now()-this.started
  if(!quiet&&this.drawn>1&&this.route!=='exhibit'&&this.el.classList.contains('live')&&!r.lzCompact){
   this.expensive=wait>89?this.expensive+(wait>280?3:1):Math.max(0,this.expensive-1)
   if(this.expensive>=6){
    r.lzCompact=true
    sizeRenderer(r,this.width,this.height,.72)
   }
  }
  return true
 }
 frame(dt,quiet){
  this.quiet=quiet
  if(!quiet)this.time+=dt
  let t=this.time
  let goal=this.route==='exhibit'?1:0
  this.focus=quiet?goal:smooth(this.focus,goal,dt,8.5)
  if(quiet)this.offset.set(0,0)
  else{
   this.offset.x=smooth(this.offset.x,this.pointer.x+.126*Math.sin(t*.42),dt,4.2)
   this.offset.y=smooth(this.offset.y,this.pointer.y+.12*Math.cos(t*.54),dt,4.2)
  }
  this.zoom=quiet?this.mag:smooth(this.zoom,this.mag,dt,12.5)
  if(quiet||this.dragging)this.track.copy(this.shift)
  else this.track.lerp(this.shift,1.-Math.exp(-8.76*dt))
  this.updateCamera(false,dt)
  if(!this.scene||!this.renderer||this.unavailable)return
  this.retry=!this.available(quiet)
  if(this.retry)return
  this.started=performance.now()
  this.scene.render(this.camera,dt,t,this.hover,quiet)
  this.drawn++
  if(!quiet){
   const gl=this.renderer.getContext()
   this.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
  if(!this.el.classList.contains('live')){
   this.el.classList.add('live')
   this.el.dataset.set=this.key
   this.waiting(false)
  }
 }
}
