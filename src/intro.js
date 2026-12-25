// Start the user's short ident before the larger scene bundle is ready.
// Do not force an extra wait on return visits or links to a specific exhibit.
const film=document.getElementById('opening')
const video=document.getElementById('ident')
const skip=document.getElementById('skipIntro')
const audio=document.getElementById('introAudio')
const stage=document.getElementById('world')
const seen='lz-shanshui'
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const replay=location.hash==='#intro'
function eligible(){
 if(!film.showModal||!video.canPlayType('video/mp4'))return false
 if(replay)return true
 if(location.hash||reduced.matches||navigator.connection?.saveData)return false
 try{return sessionStorage.getItem(seen)!=='seen'&&localStorage.getItem('lz-motion')!=='pause'}
 catch{return true}
}
function start(){
 let leaving=false,started=false,boot,timeout,frame,early,fade
 const watch=new MutationObserver(check)
 const done=()=>{
  clearTimeout(fade)
  if(film.open)film.close()
  video.pause()
  video.removeAttribute('src')
  video.load()
  document.body.classList.remove('presenting')
  document.dispatchEvent(new Event('lz-enter'))
 }
 function finish(){
  if(leaving)return
  leaving=true
  clearTimeout(boot);clearTimeout(timeout);clearTimeout(early)
  cancelAnimationFrame(frame)
  watch.disconnect()
  window.removeEventListener('hashchange',finish)
  window.removeEventListener('keydown',key,true)
  reduced.removeEventListener('change',finish)
  video.muted=true
  video.pause()
  film.classList.add('leaving')
  if(reduced.matches||!started)done()
  else fade=setTimeout(done,480)
 }
 function check(){
  if(leaving)return
  if(!stage.classList.contains('live')&&!document.body.classList.contains('offline3d'))return
  film.classList.add('ready')
  skip.querySelector('span').textContent='Enter courtyard'
  if(!started)early=setTimeout(()=>{if(!started)finish()},1050)
  if(video.ended)finish()
  watch.disconnect()
 }
 function key(e){
  if(e.key==='Escape'){e.preventDefault();finish()}
  e.stopPropagation()
 }
 function step(){
  if(leaving||video.ended)return
  // On narrow screens, begin closer to the river. Pull back with the
  // circle so the whole wordmark always fits and the footage stays 16:9.
  const t=Math.min(1,Math.max(0,(video.currentTime-1.68)/1.98))
  const zoom=Math.min(2.16,Math.max(1,16/9*innerHeight/innerWidth))
  video.style.transform='scale('+(1+(zoom-1)*(1-t*t*(3-2*t)))+')'
  frame=requestAnimationFrame(step)
 }
 watch.observe(stage,{attributes:true,attributeFilter:['class']})
 watch.observe(document.body,{attributes:true,attributeFilter:['class']})
 skip.onclick=finish
 audio.onclick=()=>{
  video.muted=!video.muted
  audio.setAttribute('aria-pressed',String(!video.muted))
  audio.querySelector('span').textContent=video.muted?'Sound off':'Sound on'
 }
 window.addEventListener('keydown',key,true)
 window.addEventListener('hashchange',finish)
 reduced.addEventListener('change',finish)
 film.addEventListener('cancel',e=>{e.preventDefault();finish()})
 video.addEventListener('error',finish,{once:true})
 video.addEventListener('playing',()=>{
  if(leaving||started)return
  clearTimeout(boot)
  started=true
  film.classList.add('playing')
  step()
  timeout=setTimeout(finish,11400)
 },{once:true})
 video.addEventListener('ended',()=>{
  if(leaving)return
  audio.hidden=true
  if(film.classList.contains('ready'))finish()
  else{
   film.classList.add('held')
   clearTimeout(timeout)
   timeout=setTimeout(finish,4200)
  }
 })
 document.body.classList.add('presenting')
 film.showModal()
 try{sessionStorage.setItem(seen,'seen')}catch{}
 boot=setTimeout(finish,4850)
 video.muted=true
 const small=matchMedia('(max-width:780px)').matches
 film.classList.toggle('compact-film',small&&!window.LZ_OFFLINE)
 video.src=window.LZ_OFFLINE?.['shanshui.mp4']||'./static/shanshui'+(small?'-small':'')+'.mp4?mesh=3'
 video.play()?.catch(finish)
 check()
}
try{if(eligible())start()}catch{film.close();document.body.classList.remove('presenting')}
finally{document.body.classList.remove('arriving')}
