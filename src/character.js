import * as T from 'three'
import {clamp} from './content.js'
import {wireframe,resetWire,release} from './space.js'

// A puppet consists of rigid nested pivots. Keep the original transforms and
// vertex colour, and use the same texture for all parts of each material.
function prepare(obj,id,house){
 const group=new T.Group(),lights=new T.Group()
 const box=new T.Box3().setFromObject(obj,true)
 const size=box.getSize(new T.Vector3())
 if(house){
  // Keep full-size Blender exports inside the shared orthographic camera.
  obj.scale.multiplyScalar(2/Math.max(size.x,size.y,size.z))
  box.setFromObject(obj,true).getSize(size)
 }
 obj.position.sub(box.getCenter(new T.Vector3()))
 group.add(obj)
 const key=new T.DirectionalLight(0xfff6eb,2.12)
 key.position.set(-2.35,3,3)
 const rim=new T.DirectionalLight(0xffebdf,2.1)
 rim.position.set(2,3,-3)
 const fill=new T.HemisphereLight(0xfffaff,0xf2e4de,1.38)
 if(house){key.intensity*=1.09;fill.intensity*=1.09}
 lights.add(key,fill,rim)
 const textures=new Set()
 obj.traverse(o=>{
  if(!o.isMesh)return
  for(const prop of Object.values(o.material))if(prop?.isTexture)textures.add(prop)
 })
 function joint(name){
  const node=obj.getObjectByName(name)
  if(!node)return ()=>{}
  const {x,y,z}=node.rotation,sy=node.scale.y
  return (a,b=0,c=0,scale=1)=>{
   node.rotation.set(x+a,y+b,z+c)
   node.scale.y=sy*scale
  }
 }
 const chest=joint('Chest'),head=joint('Head'),braid=joint('Braid')
 const elbow=joint('RElbow')
 const eyes=[joint('Eye1'),joint('Eye-1')]
 const carpenter=id==='carpenter'
 return {obj,size,group,lights,character:true,
  pose(t){
   const breath=Math.sin(t*1.64),turn=Math.sin(t*.81)
   chest(.009*breath,.009*turn)
   head(.016*Math.sin(1.3*t),.053*turn,.013*Math.sin(.96*t))
   braid(0,0,.024*Math.sin(t*.81-.34))
   if(carpenter)elbow(.033*breath)
   const eye=1-.92*Math.max(0,1-Math.abs((t+1.8)%3.97-2.98)/.095)
   eyes.forEach(blink=>blink(0,0,0,eye))
  },
  destroy(){
   resetWire(this)
   release(this)
   for(const tex of textures){
    tex.dispose()
    tex.source.data?.close?.()
   }
   textures.clear()
  }
 }
}

export class Character {
 constructor(frame,entry,display){
  this.frame=frame
  this.display=display
  this.entry=entry
  this.clock=0
  this.raf=0
  this.pointers=new Map()
  this.abort=new AbortController()
  this.viewport=frame.querySelector('.puppet')
  this.status=frame.querySelector('.cast-status')
  this.shadow=frame.querySelector('.c-shadow')
  this.actions=frame.querySelector('.cast-actions')
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,25)
  this.camera.position.z=6
  this.paused=entry.house||matchMedia('(prefers-reduced-motion:reduce)').matches
  this.reset()
  this.listen()
  if(!entry.house)this.updateButton('motion',this.paused)
  this.resize=new ResizeObserver(()=>this.fit())
  this.resize.observe(this.viewport)
  this.observer=new IntersectionObserver(([e])=>{
   this.inView=e.isIntersecting
   this.invalidate()
  })
  this.inView=true
  this.observer.observe(frame)
  this.load(entry.outfits?.[0][0]||entry.id)
 }
 load(id){
  if(this.file===id)return
  if(this.file){
   this.display.stop(this)
   this.piece=null
   this.pointers.clear()
   this.status.textContent='Loading 3D…'
  }
  this.file=id
  this.ready(false)
  for(const b of this.frame.querySelectorAll('[data-outfit]'))b.setAttribute('aria-pressed',b.dataset.outfit===id)
  // Rapid paging should only start a download for the final selection.
  const house=!!this.entry.house
  this.display.start(this,{file:(house?'env/models/':'cast/models/')+id,prepare:obj=>prepare(obj,id,house)},90)
 }
 get active(){return this.display.owner===this&&!this.abort.signal.aborted}
 ready(ok){
  this.viewport.setAttribute('aria-busy',!ok)
  this.frame.classList.toggle('is-ready',ok)
  this.actions.querySelectorAll('button').forEach(b=>b.disabled=!ok)
 }
 unavailable(){
  cancelAnimationFrame(this.raf)
  this.raf=0
  this.piece=null
  this.ready(false)
  this.viewport.setAttribute('aria-busy',false)
  this.status.innerHTML='<button class="retry-cast">Retry 3D</button>'
 }
 connected(piece){
  this.piece=piece
  this.last=0
  const canvas=this.display.canvas
  this.viewport.prepend(canvas)
  canvas.setAttribute('aria-label',this.entry.name+' · Drag to rotate, scroll to zoom, Shift and drag to pan')
  canvas.setAttribute('aria-describedby','cast-guide')
  if(this.wire)piece.obj.traverse(m=>wireframe(m,true))
  this.updateButton('wire',!!this.wire)
  this.status.textContent=''
  this.fit()
  this.draw()
  if(!this.piece)return
  this.ready(true)
  this.invalidate()
 }
 fit(){
  if(!this.active||!this.piece)return
  const w=this.viewport.clientWidth,h=this.viewport.clientHeight
  if(!w||!h)return
  this.display.resize(w,h)
  const d=this.piece.size
  this.span=this.entry.house
   ?Math.max((d.y+.45*d.z)/.89,Math.hypot(d.x,d.z)*h/(w*.9))
   :this.entry.id==='child'
   ?Math.max(d.y+.6*d.z,Math.hypot(d.x,d.z)*h/(w*.9))
   :Math.max(d.y/.882,d.x*h/(w*.88))
  // Cast entries can carry a prop caption. Only the environment viewer
  // supplies the boolean flag and the angles for fitting a standalone prop.
  if(this.entry.house&&this.entry.prop===true){
   const {yaw,pitch}=this.entry,c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw))
   const height=d.y*Math.cos(pitch)+(d.z*c+d.x*s)*Math.abs(Math.sin(pitch))
   this.span=Math.max(height/.88,(d.x*c+d.z*s)*h/(w*.88))
  }
  this.aspect=w/h
  this.invalidate()
 }
 reset(){
  this.yaw=this.entry.yaw
  this.pitch=this.entry.pitch??.062
  this.zoom=1
  this.dx=this.dy=0
  this.invalidate()
 }
 draw(){
  if(!this.active||!this.piece||!this.span)return
  const c=this.camera,h=this.span/this.zoom,w=h*this.aspect
  const max=(this.span-h)*.5
  this.dx=clamp(this.dx,-max,max)
  this.dy=clamp(this.dy,-max,max)
  c.left=this.dx-w/2;c.right=this.dx+w/2
  c.top=this.dy+h/2;c.bottom=this.dy-h/2
  c.updateProjectionMatrix()
  // Project a soft contact mark with the soles, including in the zoomed view.
  const ground=-this.piece.size.y*.5*Math.cos(this.pitch)
  const shade=this.shadow.style
  shade.top=(50+(this.dy-ground)*100/h)+'%'
  shade.left=(50-this.dx*100/w)+'%'
  if(this.entry.id==='child'||this.entry.house){
   // The bed touches the ground in four places. Project its footprint
   // through the same yaw, pitch and orthographic zoom as the model.
   const {x,z}=this.piece.size
   const cs=Math.cos(this.yaw),sn=Math.sin(this.yaw),tilt=Math.sin(this.pitch)
   this.shadow.classList.add('bed-shadow')
   shade.width=(x*100/w)+'%'
   shade.height=(z*100/h)+'%'
   shade.transform='translate(-50%,-50%) matrix('+[cs,-sn*tilt,sn,cs*tilt,0,0].join(',')+')'
   shade.opacity=String(clamp(tilt*5,0,1))
  }else{
   shade.width=(.54*this.piece.size.y*100/w)+'%'
   shade.opacity=String(Math.max(0,1-1.9*Math.abs(this.pitch-.07)))
  }
  if(!this.entry.house)this.piece.pose(this.clock)
  this.display.render(this,c,0,this.pitch,this.yaw)
 }
 invalidate(){
  this.dirty=true
  if(!this.raf&&this.active&&this.piece&&!document.hidden&&this.inView)this.raf=requestAnimationFrame(this.tick)
 }
 tick=now=>{
  this.raf=0
  if(!this.active||!this.piece||document.hidden||!this.inView)return
  const moving=!this.paused&&this.inView&&!document.body.classList.contains('presenting')&&!document.querySelector('.plate-dialog[open]')
  if(moving&&!this.pointers.size&&now>(this.restUntil||0)&&now-(this.last||0)>=39){
   this.clock+=Math.min((now-(this.last||now))*.001,.065)
   this.last=now
   this.dirty=true
  }
  if(this.dirty){this.dirty=false;this.draw()}
  if(moving&&this.piece&&!this.raf)this.raf=requestAnimationFrame(this.tick)
 }
 updateButton(id,on){
  const b=this.actions.querySelector('[data-act='+id+']')
  b.setAttribute('aria-pressed',on)
  if(id==='wire')return
  const full=id==='full'
  b.setAttribute('aria-label',full?on?'Close full screen':'Full screen':on?'Play motion':'Pause motion')
  b.title=b.getAttribute('aria-label')
  b.querySelector('use').setAttribute('href','#'+(full?on?'close':'expand':on?'play':'pause'))
 }
 toggleWire(){
  if(!this.piece)return
  this.wire=!this.wire
  if(this.wire)this.piece.obj.traverse(m=>wireframe(m,true))
  else resetWire(this.piece)
  this.updateButton('wire',this.wire)
  this.invalidate()
 }
 expand(){
  if(this.modal){this.collapse();return}
  const dialog=this.modal=document.createElement('dialog')
  dialog.className='cast-theatre'
  dialog.setAttribute('aria-label',this.entry.name+' model')
  this.origin=this.frame.parentNode
  this.origin.style.height=this.origin.offsetHeight+'px'
  document.body.append(dialog)
  dialog.append(this.frame)
  dialog.addEventListener('cancel',e=>{e.preventDefault();this.collapse()})
  dialog.showModal()
  this.updateButton('full',true)
  this.display.canvas.focus({preventScroll:true})
  this.fit()
 }
 collapse(){
  if(!this.modal)return
  this.origin.append(this.frame)
  this.origin.style.height=''
  this.modal.close()
  this.modal.remove()
  this.modal=null
  this.updateButton('full',false)
  if(this.active){
   this.actions.querySelector('[data-act=full]').focus({preventScroll:true})
   this.fit()
  }
 }
 scale(factor,x=0,y=0){
  const old=this.zoom
  if(!Number.isFinite(factor)||!this.span)return
  this.zoom=clamp(old*factor,1,4.7)
  const shift=this.span*(1/old-1/this.zoom)
  this.dx+=x*shift;this.dy-=y*shift
  this.restUntil=performance.now()+1000
  this.invalidate()
 }
 listen(){
  const el=this.viewport,pointers=this.pointers
  const on=(node,type,fn,opts)=>node.addEventListener(type,fn,{...opts,signal:this.abort.signal})
  on(document,'visibilitychange',()=>this.invalidate())
  on(document,'lz-enter',()=>this.invalidate())
  on(this.frame,'click',e=>{
   const button=e.target.closest('button')
   if(!button)return
   if(button.dataset.outfit){this.load(button.dataset.outfit);return}
   if(button.matches('.retry-cast')){
    this.status.textContent='Loading 3D…'
    this.display.retry(true);return
   }
   switch(button.dataset.act){
    case 'motion':this.paused=!this.paused;this.updateButton('motion',this.paused);break
    case 'wire':this.toggleWire();break
    case 'reset':this.reset();break
    case 'full':this.expand();break
    case 'more':this.scale(1.28);break
    case 'less':this.scale(1/1.28);break
   }
   this.invalidate()
  })
  on(el,'dblclick',()=>this.reset())
  on(el,'wheel',e=>{
   if(!this.piece||!e.deltaY)return
   if(!this.modal&&this.zoom===1&&e.deltaY>0)return
   e.preventDefault()
   const box=el.getBoundingClientRect()
   this.scale(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-130,130)*.0025),
    (e.clientX-box.left-box.width/2)/box.height,(e.clientY-box.top-box.height/2)/box.height)
  },{passive:false})
  on(el,'pointerdown',e=>{
   if(!this.piece||e.button!==0||pointers.size>1)return
   el.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,e)
  })
  on(el,'pointermove',e=>{
   const prev=pointers.get(e.pointerId)
   if(!prev||!this.piece)return
   pointers.set(e.pointerId,e)
   const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
   const unit=1/el.clientHeight
   if(pointers.size>1||e.shiftKey||this.zoom>1&&e.pointerType==='touch'&&!this.modal&&!this.entry.house){
    let pan=this.span*unit/this.zoom
    if(pointers.size>1){
     const q=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
     const distance=p=>Math.max(10,Math.hypot(q.clientX-p.clientX,q.clientY-p.clientY))
     this.scale(distance(e)/distance(prev))
     pan*=.5
    }
    this.dx-=dx*pan;this.dy+=dy*pan
   }else{
    this.yaw+=dx*unit*5.5
    if(e.pointerType!=='touch'||this.modal||this.entry.house)this.pitch=clamp(this.pitch+dy*unit*3.6,-1.46,1.46)
   }
   this.invalidate()
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(el,type,e=>{
   pointers.delete(e.pointerId)
   this.restUntil=performance.now()+900
  })
  on(el,'keydown',e=>{
   if(e.target.tagName!=='CANVAS')return
   switch(e.key.toLowerCase()){
    case 'arrowleft':this.yaw-=.18;break
    case 'arrowright':this.yaw+=.18;break
    case 'arrowup':this.pitch=Math.max(-1.46,this.pitch-.13);break
    case 'arrowdown':this.pitch=Math.min(1.46,this.pitch+.13);break
    case 'w':this.toggleWire();break
    case '0':this.reset();break
    case '+':case '=':this.scale(1.18);break
    case '-':this.scale(.85);break
    default:return
   }
   e.preventDefault()
   this.invalidate()
  })
 }
 dispose(){
  this.abort.abort()
  cancelAnimationFrame(this.raf)
  this.collapse()
  this.observer.disconnect()
  this.resize.disconnect()
  this.display.stop(this)
  this.display.canvas.setAttribute('aria-describedby','gestures')
  this.piece=null
 }
}
