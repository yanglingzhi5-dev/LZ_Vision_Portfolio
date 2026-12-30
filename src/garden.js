import * as T from 'three'
import {exhibits} from './content.js'

// The sketch, the wire drawing and the colour print use this exact crop.
function composeGarden(piece){
 const {size,center,ripple}=piece
 const w=size.x*1.075,h=w/1.42
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,9)
 camera.position.set(center.x,center.y-.024,5)
 camera.updateMatrixWorld()
 const {pitch,yaw}=exhibits[0]
 const p=ripple.point.clone().applyEuler(new T.Euler(pitch,yaw,0,'XYZ')).project(camera)
 return {camera,pitch,yaw,landing:[(p.x+1)/2,(1-p.y)/2]}
}

export class Garden {
 constructor(el,redraw,display){
  this.el=el
  this.finish=el.querySelector('.finish')
  this.redraw=redraw
  this.display=display
 }
 prepare(){
  if(this.requested||!this.display||!window.WebGL2RenderingContext)return
  this.requested=true
  this.display.start(this,0)
 }
 connected(piece){
  this.view=composeGarden(piece)
  const canvas=this.display.canvas
  canvas.hidden=true
  canvas.tabIndex=-1
  canvas.setAttribute('aria-hidden','true')
  this.finish.append(canvas)
  this.resize()
  this.redraw()
 }
 resize(){
  if(!this.view)return
  const w=this.el.clientWidth
  this.display.resize(w,w/1.42,1350)
  this.last=-Infinity
 }
 paint(time,age,dt){
  if(!this.view)return
  // Give the fish and scroll input priority when the last frame was slow.
  const interval=dt>.085 ? .24 : (age>=0&&age<2 ? .05 : .1)
  if(time>=this.last&&time-this.last<interval)return
  this.last=time
  const {camera,pitch,yaw}=this.view
  // Do not suppress the matching print until a complete frame exists.
  if(this.display.render(this,camera,time,pitch,yaw,age))this.finish.classList.add('live')
 }
 unavailable(){
  this.view=null
  this.finish.classList.remove('live')
 }
 dispose(){
  this.display?.stop(this)
  this.requested=false
  this.unavailable()
 }
}
