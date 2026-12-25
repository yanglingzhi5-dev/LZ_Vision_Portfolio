import {Courtyard,Inspection} from './space.js'
import {exhibits,num,isSmall,clamp} from './content.js'

const $=id=>document.getElementById(id)
const body=document.body,root=document.querySelector('main')
const prefersStill=matchMedia('(prefers-reduced-motion:reduce)')
let view='home',current=2,quiet=prefersStill.matches,clear=false
let frameId=0,last=0,dirty=true,restoreFocus=null,desktopTravel=0
const link=i=>'#work/'+exhibits[i].slug
const wrap=i=>(i+exhibits.length)%exhibits.length
function readProgress(){
 try {const q=localStorage.getItem('lz-motion'); if(q!==null)quiet=q==='pause'}catch{}
}
readProgress()
const pins=exhibits.map((item,i)=>{
 const pin=document.createElement('a')
 pin.className='pin'
 pin.href=link(i);pin.setAttribute('aria-label',num(i)+' '+item.title)
 pin.style.setProperty('--delay',(-i*.86-2.7)+'s')
 pin.innerHTML='<span class="tap"></span><span class="catch"></span><span class="lead"></span><span class="dot"></span><span class="label"><span class="number">'+num(i)+'</span>'+item.title+'</span>'
 $('hotspots').append(pin);pin.half=pin.querySelector('.label').offsetWidth/2
 const row=document.createElement('a')
 row.href=link(i);row.innerHTML='<span>'+num(i)+'</span>'+item.title+'<svg><use href="#out"/></svg>'
 $('entries').append(row)
 for(const button of [pin,row]){
  function highlight(){space.hover=i;invalidate()}
  function end(){space.hover=-1;invalidate()}
  button.onmouseenter=highlight;button.onmouseleave=end
  button.onfocus=()=>{highlight(); if(isSmall.matches&&view==='home')select(i)}
  button.onblur=end
 }
 return pin
})
if(isSmall.matches){
 const back=$('back');root.append(back)
}
const space=new Courtyard({canvas:$('world'),backdrop:$('backdrop'),anchors:pins,change:invalidate})
const viewer=new Inspection($('viewer'),invalidate)
function invalidate(){
 dirty=true
 if(!document.hidden&&!frameId)frameId=requestAnimationFrame(update)
}
function update(now){
 frameId=0
 if(document.hidden)return
 let dt=Math.min(.065,(now-last)*.001||.016)
 const wantedMotion=!quiet&&(!space.unavailable||viewer.active&&viewer.poster.hidden)
 if(!dirty&&dt<1/60-.0016){frameId=requestAnimationFrame(update);return}
 if(dirty||wantedMotion){
  const repaint=dirty;last=now;dirty=false
  if(view!=='exhibit'||space.focus<.998||repaint)space.frame(dt,quiet)
  if(viewer.active)viewer.frame(dt,quiet)
 }
 if((wantedMotion||dirty)&&!frameId)frameId=requestAnimationFrame(update)
}
function select(i,announce=false){
 current=wrap(i);space.visibleIndex=current;space.drag=0
 const info=exhibits[current]
 $('railFocus').href=link(current)
 $('railFocus').querySelector('span').textContent=num(current)
 $('railFocus').querySelector('b').textContent=info.title
 for(let j=0;j<pins.length;j++){
  pins[j].toggleAttribute('data-active',j===current&&isSmall.matches)
  pins[j].tabIndex=isSmall.matches?-1:0
 }
 if(announce)$('readout').textContent=num(current)+' '+info.title
 invalidate()
}
function resize(){
 $('home').inert=clear
 for(const pin of pins)pin.half=pin.querySelector('.label').offsetWidth*.5
 if(isSmall.matches&&$('back').parentElement!==root)root.append($('back'))
 if(!isSmall.matches&&$('back').parentElement===root)body.append($('back'))
 select(current);space.resize();viewer.resize()
}
function setMotion(paused){
 quiet=paused
 body.classList.toggle('paused',quiet)
 body.classList.toggle('wants-motion',!quiet)
 const label=quiet?'Play motion':'Pause motion'
 const control=$('motion');control.title=label;control.setAttribute('aria-label',label)
 control.querySelector('use').setAttribute('href',quiet?'#play':'#pause')
 invalidate()
}
$('motion').onclick=()=>{
 setMotion(!quiet)
 try{localStorage.setItem('lz-motion',quiet?'pause':'play')}catch{}
}
prefersStill.addEventListener('change',()=>setMotion(prefersStill.matches))
function declutter(active){
 clear=active
 body.classList.toggle('clear',clear)
 const label=clear?'Show navigation':'View scene without labels'
 $('expandBtn').querySelector('use').setAttribute('href',clear?'#close':'#expand')
 $('expandBtn').setAttribute('aria-label',label);$('expandBtn').title=label
 root.inert=clear;$('header').inert=clear
 if(clear)root.scrollTop=0
 resize()
}
$('expandBtn').onclick=()=>declutter(!clear)
$('railNext').onclick=()=>select(current+1,true)
$('railPrev').onclick=()=>select(current-1,true)
function exhibit(index){
 const info=exhibits[index]
 $('chapter').textContent=num(index)
 $('exhibitTitle').textContent=info.title
 $('piece').textContent=info.caption
 $('cases').replaceChildren(...info.works.map(entry=>{
  const a=document.createElement('a')
  a.href=entry.href;a.textContent=entry.title;return a
 }))
 for(const [id,k,word] of [['prev',wrap(index-1),'Previous'],['next',wrap(index+1),'Next']]){
  $(id).href=link(k);$(id).setAttribute('aria-label',word+' exhibit, '+exhibits[k].title)
 }
 viewer.open(index)
}
function navigate(initial=false){
 if(clear)declutter(false)
 const hash=location.hash||'#home'
 const i=exhibits.findIndex((_,n)=>hash===link(n))
 const nextView=i>=0?'exhibit':hash==='#work'?'index':hash==='#about'?'about':'home'
 const newIndex=i>=0?i:current
 const oldView=view
 if(oldView==='home'&&nextView==='exhibit')restoreFocus=pins[i]
 clearTimeout(desktopTravel);body.classList.remove('travelling')
 view=nextView
 if(!initial&&view==='exhibit'&&oldView==='home'&&!quiet){
   body.classList.add('travelling')
   desktopTravel=setTimeout(()=>body.classList.remove('travelling'),850)
 }
 if(view!=='exhibit')viewer.close()
 body.dataset.view=view
 for(const section of root.querySelectorAll('section'))section.hidden=section.id!==view
 $('back').hidden=view==='home'
 $('navAbout').removeAttribute('aria-current');$('navWork').removeAttribute('aria-current')
 if(view!=='home')(view==='about'?$('navAbout'):$('navWork')).setAttribute('aria-current','page')
 select(newIndex)
 space.setRoute(view,current)
 if(view==='exhibit')exhibit(i)
 root.scrollTop=0
 resize()
 const heading=$({home:'mainTitle',index:'indexTitle',about:'aboutTitle',exhibit:'exhibitTitle'}[view])
 document.title=(view==='home'?'Peach Blossom Spring':view==='about'?'About':heading.textContent)+' — LZ Vision'
 if(!initial){
  if(view==='home'&&oldView==='exhibit'&&restoreFocus){
   if(isSmall.matches)$('railFocus').focus({preventScroll:true})
   else pins[current].focus({preventScroll:true})
   restoreFocus=null
  }else heading.focus({preventScroll:true})
 }
 invalidate()
}
function onKey(e){
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='Escape'){
  if(clear)declutter(false)
  else if(view!=='home')location.hash='#home'
  return
 }
 if(clear)return
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!dir)return
 if(view==='home'){
  e.preventDefault();select(current+dir,true)
  if(isSmall.matches)$('railFocus').focus({preventScroll:true})
  else pins[current].focus({preventScroll:true})
 }else if(view==='exhibit'&&!$('viewer').contains(e.target)){
  location.hash=link(wrap(current+dir))
 }
}
let panStart=null,suppressClick=false
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){
  space.pointer.set((2*e.clientX/innerWidth-1),(1-2*e.clientY/innerHeight))
  if(!quiet)invalidate()
 }
 if(!panStart||panStart.id!==e.pointerId)return
 const delta=e.clientX-panStart.x
 if(Math.abs(delta)>7){
  panStart.moved=true;space.sliding=true
  space.drag=-delta*space.windowBox[2]/innerWidth
  invalidate()
 }
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>space.pointer.set(0,0))
window.addEventListener('pointerdown',e=>{
 if(view!=='home'||!isSmall.matches||e.target.closest('button,header,.mobile-rail')||e.button!==0)return
 panStart={x:e.clientX,id:e.pointerId,moved:false};suppressClick=false
})
function finishPan(e){
 if(!panStart||e.pointerId!==panStart.id)return
 if(panStart.moved){
  const d=panStart.x-e.clientX;space.sliding=false
  if(Math.abs(d)>Math.min(58,innerWidth*.116)){
   const to=exhibits[current].pin[0]+space.drag
   const k=exhibits.reduce((best,item,i)=>Math.abs(item.pin[0]-to)<Math.abs(exhibits[best].pin[0]-to)?i:best,current)
   select(k===current?current+Math.sign(d):k,true)
  }else select(current)
  suppressClick=true
 }
 panStart=null
}
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,finishPan)
window.addEventListener('click',e=>{
 if(suppressClick&&e.detail>0&&e.target.closest('.pin')){
  e.preventDefault();suppressClick=false
 }
},true)
window.addEventListener('keydown',onKey)
window.addEventListener('hashchange',()=>navigate())
window.addEventListener('resize',resize,{passive:true})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();invalidate()}})
document.fonts.ready.then(resize)
setMotion(quiet);navigate(true)
