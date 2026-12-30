import {asset,clamp} from './content.js'
import {Goldfish} from './fish.js'
import {Garden} from './garden.js'

const mix=(a,b,t)=>a+(b-a)*t
const limit=v=>clamp(v,0,1)
const smooth=t=>t*t*(3-2*t)
const at=(box,x,y)=>[box.x+x*box.w,box.y+y*box.h]
// Interpolate within the margins without overshooting into the type.
function sample(path,s){
 let i=0
 while(i<path.length-2&&s>path[i+1][0])i++
 const a=path[i],b=path[i+1],u=limit((s-a[0])/(b[0]-a[0]))
 function value(k){
  const prev=path[i-1]||a,next=path[i+2]||b,d=b[k]-a[k]
  const slope=e=>d*e>0?2*d*e/(d+e):0
  return mix(a[k],b[k],smooth(u))+u*(1-u)*((1-u)*slope(a[k]-prev[k])-u*slope(next[k]-b[k]))
 }
 return {x:value(1),y:value(2),scale:value(3)}
}
function reveal(el,p){
 el.style.setProperty('--from',100-116*p+'%')
 el.style.setProperty('--to',116-116*p+'%')
}
export class About {
 constructor(root,display){
  this.root=root
  this.stream=root.querySelector('.stream')
  this.header=document.querySelector('header')
  this.fish=new Goldfish(root.querySelector('#goldfish'))
  this.garden=new Garden(root.querySelector('#garden'),()=>this.wake(),display)
  this.sketch=root.querySelector('[data-art="sketch"]')
  this.mesh=root.querySelector('[data-art="mesh"]')
  this.colour=root.querySelector('.finish')
  this.motion=matchMedia('(prefers-reduced-motion: reduce)')
  this.observe=new ResizeObserver(()=>this.measure())
  this.wake=()=>{
   if(!this.active)return
   if(!this.raf&&!this.motion.matches&&!document.hidden)this.raf=requestAnimationFrame(this.tick)
  }
  this.reset=()=>{
   this.garden.dispose()
   this.replay()
   this.measure()
  }
  this.resize=()=>this.measure()
  this.resume=()=>{this.last=0;this.wake()}
  this.tick=stamp=>{
   this.raf=0
   if(!this.active||document.hidden||this.motion.matches)return
   if(stamp-this.last<29){this.wake();return}
   const dt=this.last?Math.min(.16,(stamp-this.last)/1000):1/30
   this.last=stamp
   this.time+=dt
   if(this.animate(dt))this.wake()
  }
 }
 load(){
  const photo=this.root.querySelector('.portrait-photo')
  if(photo.hasAttribute('src'))return
  if(!window.LZ_OFFLINE){
   photo.sizes='(max-width:600px) 142vw, 76vw'
   photo.srcset=asset('about/portrait-small.webp')+' 1280w, '+asset('about/portrait.webp')+' 2560w'
  }
  photo.src=asset('about/portrait.webp')
  for(const layer of this.root.querySelectorAll('img[data-art]')){
   layer.loading='lazy'
   layer.decoding='async'
   layer.src=asset('about/'+layer.dataset.art+'.webp')
  }
 }
 show(){
  this.load()
  this.active=true
  this.replay()
  this.observe.observe(this.root)
  this.observe.observe(this.header)
  window.addEventListener('resize',this.resize)
  window.addEventListener('scroll',this.wake,{passive:true})
  document.addEventListener('visibilitychange',this.resume)
  this.motion.addEventListener('change',this.reset)
  this.measure()
 }
 hide(){
  if(!this.active)return
  this.active=false
  this.observe.disconnect()
  cancelAnimationFrame(this.raf)
  this.raf=0
  window.removeEventListener('resize',this.resize)
  window.removeEventListener('scroll',this.wake)
  document.removeEventListener('visibilitychange',this.resume)
  this.motion.removeEventListener('change',this.reset)
  this.garden.dispose()
 }
 replay(){
  this.time=this.last=this.position=this.pause=0
  this.jump=-1
  this.garden.last=-Infinity
  this.phase(this.motion.matches?'still':'glass')
  this.progress=-1
  this.setPrint(this.motion.matches?1:0)
  this.fish.hide()
 }
 phase(name){
  if(this.root.dataset.phase!==name)this.root.dataset.phase=name
 }
 measure(){
  if(!this.active)return
  if(this.motion.matches){this.wake();return}
  const origin=this.stream.getBoundingClientRect(),w=origin.width,h=innerHeight
  const box=s=>{
   const b=this.root.querySelector(s).getBoundingClientRect()
   return {x:b.left-origin.left,y:b.top-origin.top,w:b.width,h:b.height}
  }
  const compact=innerWidth<=800,stacked=compact&&matchMedia('(orientation: portrait)').matches
  const photo=box('.portrait-photo'),hero=box('.portrait')
  const space=id=>{
   const title=box(id+' h2'),text=box(id+' .prose'),y=title.y+title.h
   const bottom=compact?box(id+' .prose p').y:text.y+text.h
   return {x:title.x,y,w:title.w,h:bottom-y}
  }
  const first=space('#story'),second=space('#inspiration')
  const skills=box('#skills'),inspo=box('#inspiration'),end=box('#philosophy'),pot=box('#garden')
  const start=origin.top+scrollY
  this.bottom=Math.max(1,document.documentElement.scrollHeight-h)
  const unit=clamp(w/1340,.65,1.38),side=hero.x*.49,edge=clamp(side/(50*unit),.27,.7)
  this.fish.size(unit)
  this.garden.resize()
  this.pot=pot
  this.origin=start
  this.unit=unit
  this.height=h
  const level=pot.y+pot.h*.721
  this.launch={x:pot.x+(stacked?Math.min(126*unit,pot.w*.23):pot.w*.044),y:level-pot.h*.012}
  this.trigger=Math.min(this.bottom-2,level+start-h*.76)
  this.begin=Math.min(this.trigger-Math.min(h*.36,pot.h*.86),pot.y+start-h*.92)
  const route=[],add=(t,x,y,k=1)=>route.push([t,x,y,k])
  const intro=Math.max(140,first.y+first.h*.52+start-h*.59)
  const work=Math.max(intro+220,second.y+second.h*.5+start-h*.57)
  const list=Math.max(work+130,skills.y+start-h*.61)
  const below=Math.min(this.trigger-110,end.y+start-h*.59)
  add(0,...at(photo,.925,.797),.54)
  if(compact){
   // Cross only in the short gap below each heading on single-column screens.
   const cross=(area,t,from,to,span)=>{
    const mid=area.y+area.h*.5
    add(t-span,from,mid-8,edge)
    add(t-span*.62,mix(from,to,.18),mid,.75)
    add(t,mix(from,to,.55),mid,.88)
    add(t+span*.62,mix(from,to,.84),mid,.68)
    add(t+span,to,mid+8,edge)
   }
   const span=Math.min(intro*.4,110)
   add(intro*.21,w-side,Math.max(hero.h*.7,photo.h*.89),edge)
   cross(first,intro,w-side,side,span)
   add(mix(intro,work,.5),side,(first.y+second.y)*.5,edge)
   cross(second,work,side,w-side,Math.min(118,(work-intro)*.23))
   add(mix(work,list,.61),w-side,(second.y+skills.y)*.5,edge)
  }else{
   add(intro*.18,...at(hero,.8,1.014),.8)
   add(intro*.42,...at(hero,.114,1.034),.87)
   add(intro*.49,side,hero.h+40,edge)
   add(intro*.73,side,first.y+first.h*.34,edge)
   add(intro,...at(first,.47,.52),1)
   const passage=mix(intro,work,.49)
   add(mix(intro,passage,.47),...at(first,.86,.74),.87)
   const lane=box('#inspiration .prose').x-hero.w*.029
   add(passage,lane,inspo.y,.69)
   add(mix(passage,work,.55),lane,second.y+second.h*.17,.65)
   add(mix(passage,work,.78),...at(second,.83,.41),.84)
   add(work,...at(second,.48,.5),1)
   add(mix(work,list,.47),...at(second,.14,.83),.89)
  }
  add(list,compact?w-side:w*.47,skills.y-16,compact?edge:.71)
  if(compact){
   add(mix(list,below,.08),w-side,skills.y+58,edge)
   add(mix(list,below,.92),w-side,end.y-25,edge)
  }else{
   add(mix(list,below,.18),w*.69,skills.y+skills.w*.079,.87)
   add(mix(list,below,.33),w-side,skills.y+skills.h*.264,edge)
   add(mix(list,below,.73),w-side,skills.y+skills.h*.8,edge)
  }
  add(below,w*.86,end.y+10,.83)
  add(mix(below,this.trigger,.41),stacked?side:w*.519,end.y+Math.min(43,end.h*.066),stacked?edge:.8)
  add(mix(below,this.trigger,.72),stacked?side:pot.x-16,pot.y+pot.h*.48,edge)
  add(this.trigger,this.launch.x-30*unit,this.launch.y-9*unit,.82)
  // Very tall windows can show more than one chapter at once.
  for(let i=route.length-2;i>0;i--)route[i][0]=Math.min(route[i][0],route[i+1][0]-1)
  this.path=route
  this.wake()
 }
 setPrint(p){
  if(p===this.progress)return
  this.progress=p
  const mesh=limit(p*2.3),final=limit((p-.46)/.54)
  reveal(this.mesh,mesh)
  reveal(this.colour,final)
  this.sketch.style.visibility=mesh===1?'hidden':''
  this.mesh.style.visibility=final===1?'hidden':''
 }
 animate(dt){
  const {pot,origin,height,trigger,begin,unit,fish,garden,time}=this
  const y=clamp(scrollY,0,this.bottom)
  if(y<2){
   if(this.position>0||this.jump>=0)this.replay()
   return false
  }
  this.position=mix(this.position,y,1-Math.exp(-dt*11))
  if(this.jump>=0&&y<begin-16){
   this.jump=-1
   this.pause=0
   this.garden.last=-Infinity
  }
  const visible=pot.y+origin-y<height
  if(pot.y+origin-y<height*1.5&&!navigator.connection?.saveData)garden.prepare()
  const p=this.jump>=0?1:limit((y-begin)/(trigger-begin))
  this.setPrint(clamp(p,this.progress-dt*1.2,this.progress+dt*.7))
  const [x,water]=at(pot,...(garden.view?.landing||[.474056,.720908]))
  const dx=x-this.launch.x,dy=water-this.launch.y,rise=pot.h*.325
  if(this.jump<0){
   this.phase('swim')
   const s=Math.min(this.position,trigger)
   const point=sample(this.path,s)
   const a=sample(this.path,s-6),b=sample(this.path,s+6)
   const drift=limit((point.scale-.42)/.52)*unit
   point.x+=drift*9*Math.sin(time*1.11)
   point.y+=drift*5*Math.cos(time*1.78)
   point.angle=Math.atan2(b.y-a.y,b.x-a.x)+.07*Math.sin(2*time)
   point.alpha=limit(y/44)
   this.pause=y>=trigger&&this.progress===1&&s>trigger-5?this.pause+dt:0
   if(this.pause){
    // Curl up to meet the tangent of the flight path before taking off.
    const u=smooth(limit(this.pause/.46))
    point.x=mix(point.x,this.launch.x,u)
    point.y=mix(point.y,this.launch.y,u)+14*unit*Math.sin(Math.PI*u)
    point.angle=mix(point.angle,Math.atan2(dy-4*rise,dx),u)
    point.wake=1-u
    if(u===1)this.jump=0
   }
   fish.draw(point,time,dt)
  }else if(this.jump<3.3){
   this.jump+=dt
   const t=this.jump/.98,age=this.jump-.94,size=clamp(pot.w/unit/690,.67,1.16)
   if(t<1.19){
    this.phase('leap')
    fish.draw({x:this.launch.x+dx*t,y:this.launch.y+dy*t-rise*4*t*(1-t),
     scale:mix(.82,size*.7,limit(t)),angle:Math.atan2(dy+4*rise*(2*t-1),dx),
     leap:true,alpha:limit((1.19-t)/.15)},time,dt,{y:water,age,x,scale:size,diving:t>.77})
   }else if(age<2.15){
    this.phase('splash')
    fish.impact({x,y:water},age,size)
   }else{
    this.phase('settled')
    fish.hide()
   }
  }
  if(visible&&this.progress>.42)garden.paint(time,this.jump<.94?-1:this.jump-.94,dt)
  return this.jump<3.3
 }
}
