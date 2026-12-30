import {asset,clamp} from './content.js'
import {drawRiver} from './river.js'
import {Goldfish} from './fish.js'
import {Garden} from './garden.js'

const mix=(a,b,t)=>a+(b-a)*t
const limit=v=>clamp(v,0,1)
const smooth=t=>t*t*(3-2*t)
const at=(box,x,y)=>[box.x+x*box.w,box.y+y*box.h]
// A monotone spline keeps the fish inside the reserved channels between
// type and illustration. Progress is tied to normal browser scrolling.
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
 constructor(root){
  this.root=root
  this.stream=root.querySelector('.stream')
  this.header=document.querySelector('header')
  this.fish=new Goldfish(root.querySelector('#goldfish'))
  this.garden=new Garden(root.querySelector('#garden'),()=>this.wake())
  this.sketch=root.querySelector('[data-art="sketch"]')
  this.mesh=root.querySelector('[data-art="mesh"]')
  this.colour=root.querySelector('.finish')
  this.motion=matchMedia('(prefers-reduced-motion: reduce)')
  this.observe=new ResizeObserver(()=>this.measure())
  this.wake=()=>{
   if(!this.active)return
   this.header.classList.toggle('scrolled',scrollY>4)
   if(!this.raf&&!this.motion.matches&&!document.hidden)this.raf=requestAnimationFrame(this.tick)
  }
  this.reset=()=>{
   this.garden.dispose()
   this.replay()
   this.measure()
  }
  this.resize=()=>this.measure()
  this.tick=stamp=>{
   this.raf=0
   if(!this.active||document.hidden||this.motion.matches)return
   if(stamp-this.last<29){this.wake();return}
   const dt=Math.min(.075,(stamp-this.last)/1000)
   this.last=stamp
   this.time+=dt
   if(this.animate(dt))this.wake()
  }
 }
 load(){
  const photo=this.root.querySelector('.portrait-photo')
  if(photo.hasAttribute('src'))return
  drawRiver(this.root)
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
  document.addEventListener('visibilitychange',this.wake)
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
  document.removeEventListener('visibilitychange',this.wake)
  this.motion.removeEventListener('change',this.reset)
  this.header.classList.remove('scrolled')
  this.garden.dispose()
 }
 replay(){
  this.time=this.last=this.position=this.pause=0
  this.jump=-1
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
  const photo=box('.portrait-photo'),hero=box('.portrait'),bund=box('#bund'),film=box('#film')
  const skills=box('#skills'),inspo=box('#inspiration'),end=box('#philosophy'),pot=box('#garden')
  const start=origin.top+scrollY
  this.bottom=Math.max(1,document.documentElement.scrollHeight-h)
  const unit=clamp(w/1340,.65,1.38),side=hero.x*.49,edge=clamp(side/(50*unit),.27,.7)
  this.fish.size(unit)
  this.garden.resize()
  this.pot=pot
  this.film=film
  this.origin=start
  this.unit=unit
  this.height=h
  const level=pot.y+pot.h*.721
  this.launch={x:pot.x+pot.w*.044,y:level-pot.h*.012}
  this.trigger=Math.min(this.bottom-2,level+start-h*.76)
  this.begin=Math.min(this.trigger-Math.min(h*.36,pot.h*.86),pot.y+start-h*.92)
  const route=[],add=(t,x,y,k=1)=>route.push([t,x,y,k])
  const street=Math.max(160,bund.y+bund.h*.82+start-h*.64)
  const bridge=Math.max(street+240,film.y+film.h*.65+start-h*.59)
  const list=Math.max(bridge+130,skills.y+start-h*.61)
  const below=Math.min(this.trigger-110,end.y+start-h*.59)
  const turn=compact?side:w-side
  const narrow=stacked&&innerWidth<=600
  add(0,...at(photo,.925,.797),.54)
  if(narrow){
   add(street*.19,w-side,hero.h*.69,edge)
   add(street*.46,w-side,bund.y-15,edge)
   add(street*.76,...at(bund,.82,.75),.77)
   add(street,...at(bund,.4,.84),1)
  }else{
   add(street*.18,...at(hero,.8,1.014),.8)
   add(street*.42,...at(hero,compact ? .62 : .114,1.034),.87)
   if(!compact)add(street*.49,side,hero.h+40,edge)
   add(street*.69,compact?bund.x+bund.w*.04:side,bund.y+bund.h*.48,edge)
   add(street,...at(bund,.47,.846),1)
  }
  const passage=mix(street,bridge,.49)
  if(compact){
   add(street+(bridge-street)*.14,turn,bund.y+bund.h-.3,edge)
   add(passage,turn,(bund.y+bund.h+inspo.y)*.5,edge)
   add(bridge-(bridge-street)*.24,turn,inspo.y+6,edge)
   if(!narrow)add(bridge-(bridge-street)*.18,film.x-6,inspo.y+20,.54)
   add(bridge-(bridge-street)*.12,narrow?turn:film.x,film.y+film.h*.64,edge)
  }else{
   add(mix(street,passage,.36),...at(bund,.84,.766),.87)
   const lane=box('#inspiration .prose').x-hero.w*.029
   add(passage,lane,inspo.y,.69)
   add(mix(passage,bridge,.55),lane,film.y+film.h*.25,.65)
   add(mix(passage,bridge,.78),...at(film,.86,.72),.84)
  }
  add(bridge,...at(film,.614,.592),.8)
  add(mix(bridge,list,.23),...at(film,compact ? .876 : .35,.82),.93)
  if(compact){
   add(mix(bridge,list,.36),w-side,film.y+film.h,edge)
   add(mix(bridge,list,.73),w-side,(film.y+film.h+skills.y)*.5,edge)
  }else{
   add(mix(bridge,list,.62),...at(film,.13,1.02),.92)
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
  add(this.trigger,this.launch.x,this.launch.y,.82)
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
  const visible=pot.y+origin-y<height
  if(pot.y+origin-y<height*1.5&&!navigator.connection?.saveData)garden.prepare()
  const p=this.jump>=0?1:limit((y-begin)/(trigger-begin))
  this.setPrint(clamp(p,this.progress-dt*1.2,this.progress+dt*.7))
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
   fish.draw(point,time,dt,this.film)
   this.pause=y>=trigger&&this.progress===1&&s>trigger-5?this.pause+dt:0
   if(this.pause>.26)this.jump=0
  }else if(this.jump<3.3){
   this.jump+=dt
   const [x,water]=at(pot,...(garden.view?.landing||[.474056,.720908]))
   const dx=x-this.launch.x,dy=water-this.launch.y,rise=pot.h*.325
   const t=this.jump/.98,age=this.jump-.94,size=clamp(pot.w/unit/690,.67,1.16)
   if(t<1.19){
    this.phase('leap')
    fish.draw({x:this.launch.x+dx*t,y:this.launch.y+dy*t-rise*4*t*(1-t),
     scale:mix(.82,size*.7,limit(t)),angle:Math.atan2(dy+4*rise*(2*t-1),dx),
     leap:true,alpha:limit((1.19-t)/.15)},time,dt,null,{y:water,age,x,scale:size})
   }else if(age<2.15){
    this.phase('splash')
    fish.impact({x,y:water},age,size)
   }else{
    this.phase('settled')
    fish.hide()
   }
  }
  if(visible&&this.progress>.42)garden.paint(time,this.jump<.94?-1:this.jump-.94)
  return this.jump<3.3
 }
}
