import {Courtyard,Inspection} from './space.js'
import {exhibits,num,isSmall,clamp} from './content.js'

const $=id=>document.getElementById(id)
const body=document.body,root=document.querySelector('main')
const opening=$('opening')
const prefersStill=matchMedia('(prefers-reduced-motion:reduce)')
let view='home',current=2,quiet=prefersStill.matches,clear=false
let frameId=0,last=0,dirty=true,restoreFocus=null,desktopTravel=0,spaceDirty=true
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
const space=new Courtyard({canvas:$('world'),backdrop:$('backdrop'),anchors:pins,change:markSpace})
function markSpace(){spaceDirty=true;invalidate()}
const viewer=new Inspection($('viewer'),invalidate)
function invalidate(){
 dirty=true
 if(!document.hidden&&!frameId)frameId=requestAnimationFrame(update)
}
function update(now){
 frameId=0
 if(document.hidden)return
 // Accumulate the first cycle of fine edges under the opening, then rest until the fade.
 if(opening.open&&space.el.classList.contains('live')&&!spaceDirty&&(quiet||space.drawn>=9))return
 let dt=Math.min(.065,(now-last)*.001||.016)
 const wantedMotion=!quiet&&(!space.unavailable&&!!space.scene||viewer.active&&viewer.poster.hidden)
 if(!dirty&&dt<1/60-.0016){frameId=requestAnimationFrame(update);return}
 if(dirty||wantedMotion){
  last=now;dirty=false
  // Stop drawing the 3D set once an exhibit has finished opening.
  if(view!=='exhibit'||space.focus<.998||spaceDirty||space.retry){
   spaceDirty=false
   space.frame(dt,quiet)
  }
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
let tipTimer=0
function hint(visible){
 const tip=$('lookTip');clearTimeout(tipTimer)
 tip.classList.toggle('seen',visible&&!space.unavailable)
 if(visible)tipTimer=setTimeout(()=>tip.classList.remove('seen'),3750)
}
function declutter(active){
 clear=active
 body.classList.toggle('clear',clear)
 space.free=clear;space.recenter();hint(clear)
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
 document.title=(view==='home'?'Lingzhiyang’s Portfolio':view==='about'?'About':heading.textContent)+' — LZ Vision'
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
 if(clear){
  const dir={ArrowLeft:[.134,0],ArrowRight:[-.134,0],ArrowUp:[0,.134],ArrowDown:[0,-.134],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,1/1.1]}[e.key]
  if(dir){e.preventDefault();space.pan(...dir);hint(false);invalidate()}
  if(e.key==='0'){space.recenter();invalidate()}
  return
 }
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
const touches=new Map()
function gap(){
 const [p,q]=[...touches.values()]
 return p&&q?Math.hypot(p.x-q.x,p.y-q.y):0
}
function canDrag(e){
 if(opening.open)return false
 if(e.target.closest('button,header,.mobile-rail,.label,.bio,#back,.case-nav,#viewer')||e.button!==0)return false
 return view==='home'||view==='about'&&(clear||!isSmall.matches)
}
window.addEventListener('pointermove',e=>{
 if(opening.open)return
 if(e.pointerType==='mouse'&&!panStart){
  if(view==='exhibit')return
  space.pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
  if(!quiet)invalidate()
 }
 if(!panStart||!touches.has(e.pointerId))return
 if(clear&&touches.size>1){
  const old=gap()
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(old>2&&gap()>2)space.pan(0,0,gap()/old)
  panStart.moved=true;invalidate()
  return
 }
 if(panStart.id!==e.pointerId)return
 const delta=e.clientX-panStart.x,dy=e.clientY-panStart.y
 if(panStart.moved||Math.hypot(delta,dy)>6){
  panStart.moved=true
  if(panStart.rail){
   space.sliding=true;space.drag=-delta*space.windowBox[2]/innerWidth
  }else{
   const p=touches.get(e.pointerId)
   space.dragging=true
   body.classList.add('looking')
   hint(false)
   space.pan((e.clientX-p.x)*3.3/innerWidth,(e.clientY-p.y)*3.1/innerHeight)
  }
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  invalidate()
 }
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>space.pointer.set(0,0))
window.addEventListener('pointerdown',e=>{
 suppressClick=false
 if(!canDrag(e))return
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(!panStart)panStart={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,rail:!clear&&isSmall.matches}
})
document.addEventListener('dragstart',e=>{if(e.target.closest('.pin'))e.preventDefault()})
function finishPan(e){
 if(!panStart||!touches.has(e.pointerId))return
 touches.delete(e.pointerId)
 if(touches.size){
  const [id,p]=touches.entries().next().value
  panStart={...p,id,rail:false,moved:true};return
 }
 if(panStart.moved){
  if(panStart.rail){
   const d=panStart.x-e.clientX;space.sliding=false
   if(Math.abs(d)>Math.min(58,innerWidth*.116)){
    const to=exhibits[current].pin[0]+space.drag
    const k=exhibits.reduce((best,item,i)=>Math.abs(item.pin[0]-to)<Math.abs(exhibits[best].pin[0]-to)?i:best,current)
    select(k===current?current+Math.sign(d):k,true)
   }else select(current)
  }else{
   space.dragging=false
   if(!clear)space.recenter()
   body.classList.remove('looking')
  }
  suppressClick=true
 }
 panStart=null;invalidate()
}
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,finishPan)
window.addEventListener('blur',()=>{
 panStart=null;touches.clear();space.sliding=false;space.dragging=false
 body.classList.remove('looking')
 if(!clear)space.recenter()
 invalidate()
})
window.addEventListener('click',e=>{
 if(e.detail===0)return
 if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;return}
 if(!canDrag(e)||e.target.closest('a'))return
 const i=space.pick(e.clientX,e.clientY)
 if(i>=0&&!clear)location.hash=link(i)
 invalidate()
},true)
window.addEventListener('wheel',e=>{
 if(!clear||e.ctrlKey||space.unavailable)return
 e.preventDefault();space.pan(0,0,Math.exp(-e.deltaY*.0012));hint(false);invalidate()
},{passive:false})
window.addEventListener('keydown',onKey)
window.addEventListener('hashchange',()=>navigate())
window.addEventListener('resize',resize,{passive:true})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();invalidate()}})
document.addEventListener('lz-enter',()=>{last=performance.now();markSpace()})
document.fonts.ready.then(resize)
setMotion(quiet);navigate(true)
