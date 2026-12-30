import * as T from 'three'
import {sceneFile} from './base.js'
import {exhibit,release} from './space.js'
import {LightStage} from './light.js'
import {exhibits} from './content.js'

// The same orthographic gate is used for the two print layers and the live scene.
export function composeGarden(obj){
 const scene=new T.Scene(),piece=exhibit(obj,exhibits[0])
 const {size,center,group,root}=piece
 const w=size.x*1.075,h=w/1.42
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,9)
 camera.position.set(center.x,center.y-.024,5)
 camera.updateMatrixWorld()
 scene.add(group)
 const point=new T.Vector3(.04,.355,.545).add(obj.position)
 const age={value:-1}
 obj.traverse(m=>{
  if(!m.isMesh||!['Water','Drift'].includes(m.name))return
  m.material.defines={RIVER:1}
  m.material.uniforms.impact={value:point}
  m.material.uniforms.rippleAge=age
 })
 function pose(){
  group.rotation.set(exhibits[0].pitch,exhibits[0].yaw,0,'XYZ')
  group.updateMatrixWorld(true)
  root.value.copy(group.matrixWorld).invert()
 }
 pose()
 const p=point.clone().applyMatrix4(group.matrixWorld).project(camera)
 return {camera,scene,piece,age,pose,landing:[(p.x+1)/2,(1-p.y)/2]}
}

// Load only on approach. Static print and colour layers also work without WebGL.
export class Garden {
 constructor(el,redraw){
  this.el=el
  this.redraw=redraw
  this.canvas=el.querySelector('canvas')
  this.canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault()
   this.dispose()
  })
  this.canvas.addEventListener('webglcontextrestored',()=>{this.failed=false;this.redraw()})
  this.ticket=0
 }
 async prepare(){
  if(this.pending||this.view||this.failed||!window.WebGL2RenderingContext)return
  this.pending=true
  const ticket=++this.ticket
  try{
   const gl=this.canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
   if(!gl)throw Error('No accelerated 3D context')
   const obj=await sceneFile('valley')
   if(ticket!==this.ticket)return
   this.view=composeGarden(obj)
   this.renderer=new T.WebGLRenderer({canvas:this.canvas,context:gl,alpha:true,antialias:true})
   this.renderer.setClearColor(0,0)
   this.light=new LightStage()
   const {scene,piece,pose}=this.view
   this.light.direct(this.renderer,scene,piece)
   pose()
   this.light.tilt(exhibits[0].pitch)
   this.resize()
   this.last=-1
   this.redraw()
  }catch{
   if(ticket===this.ticket){this.dispose();this.failed=true}
  }finally{if(ticket===this.ticket)this.pending=false}
 }
 resize(){
  if(!this.renderer)return
  const w=Math.min(1350,Math.round(this.el.clientWidth*Math.min(2,Math.max(devicePixelRatio,1.4))))
  if(w!==this.canvas.width){
   this.renderer.setSize(w,Math.round(w/1.42),false)
   this.last=-1
  }
 }
 paint(time,age){
  if(!this.renderer||time-this.last<(age>=0&&age<2 ? .034 : .09))return
  this.last=time
  const {piece,age:clock,scene,camera}=this.view
  piece.time.value=time
  clock.value=age
  this.renderer.render(scene,camera)
  this.canvas.parentNode.classList.add('live')
 }
 dispose(){
  this.ticket++
  this.pending=false
  this.canvas.parentNode.classList.remove('live')
  if(this.view)release(this.view.piece)
  if(this.light){
   this.light.maps.forEach(t=>t.dispose())
   this.light.simple.dispose()
   this.light.mat.dispose()
   this.light.floor.geometry.dispose()
  }
  this.renderer?.dispose()
  this.view=this.light=this.renderer=null
 }
}
