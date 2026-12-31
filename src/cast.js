import {entries} from './roster.js'
import {asset} from './content.js'
import {Character} from './character.js'

const catalogue='#work/characters-and-props'
const art=path=>asset('cast/'+path)
const media=name=>art('media/'+name+'.webp')
const studio=name=>art('studio/'+name+'.webp')
const num=n=>String(n).padStart(2,'0')
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const back='<a class="cast-link" href="'+catalogue+'">'+icon('arrow')+'Characters &amp; Props</a>'
const expand=icon('expand')
function link(e){return catalogue+'/'+e.slug}
function cabinet(){
 return `<div class="c-title"><h1 tabindex="-1">Characters &amp; <em>Props</em></h1></div>
  <div class="c-sub"><span>Peach Blossom Spring</span></div>
  <div class="c-grid">${entries.map((e,index)=>`
   <a class="c-card" href="${link(e)}" data-id="${e.id}" style="--ink:url('${media(e.id+'-ink')}')">
    <div class="c-wash"><div class="c-print"><img width="720" height="900" src="${media(e.id+'-cover')}" alt="" loading="${index<5?'eager':'lazy'}" decoding="async"></div></div>
    <span>${e.name}</span>
   </a>`).join('')}</div>
  <footer><span>Lingzhi Yang</span><a href="#home" class="cast-link">Back to home ${icon('arrow')}</a></footer>`
}
function model(e){
 const ctrl=(act,label,sym,txt='')=>`<button data-act="${act}" type="button" aria-label="${label}" title="${label}">${sym?icon(sym):txt}</button>`
 return `<div class="cast-slot"><div class="c-frame${e.outfits?' with-outfits':''}">
   <div class="puppet" aria-label="Interactive 3D model of ${e.name}">
    <img class="c-poster" src="${media(e.id+'-cover')}" alt="${e.name}">
    <span class="c-view">3D View</span>
    <div class="cast-status" role="status">Loading 3D…</div>
    <div class="c-shadow"></div>
   </div>
   ${e.outfits?'<div class="c-outfits" role="group" aria-label="Outfit">'+e.outfits.map(([key,name])=>'<button data-outfit="'+key+'">'+name+'</button>').join('')+'</div>':''}
   <div class="cast-actions" role="group" aria-label="Model controls">
    <span class="c-hint"><svg viewBox="0 0 24 24"><path d="M5 17C-2 14 1 7 12 7S27 15 14 17H9m3-3-3 3 3 3"/></svg>Drag to rotate</span>
    ${ctrl('less','Zoom out','','−')}${ctrl('more','Zoom in','','+')}
    <button data-act="wire" aria-label="Wireframe" title="Wireframe" aria-pressed="false">${icon('mesh')}<span>Wireframe</span></button>
    ${ctrl('reset','Reset view','reset')}${ctrl('motion','Pause motion','pause')}${ctrl('full','Full screen','expand')}
   </div>
   <span class="sr" id="cast-guide">Use arrow keys to rotate, plus and minus to zoom, Shift and drag to pan, W for wireframe and 0 to reset. Full screen supports two-finger pan and pinch.</span>
  </div></div>`
}
function plate(src,alt,caption='',kind=''){
 return `<figure><button class="c-plate ${kind}" aria-label="Enlarge image · ${alt}"><img loading="lazy" src="${src}" alt="${alt}">${expand}</button>
   ${caption?'<figcaption>'+caption+'</figcaption>':''}</figure>`
}
function film(e){
 return `<figure class="c-scene">
   <button class="c-clip" aria-label="Play ${e.cinematic?'cinematic':'gameplay'} · ${e.name}">
    <img src="${media(e.id+'-scene')}" alt="${e.description}">
    <span>${icon('play')}<b>Play film</b></span>
   </button>
   <figcaption>${e.cinematic?'Cinematic':'In game'} &nbsp;/&nbsp; ${e.scene}
    <button class="c-still" aria-label="Enlarge still · ${e.name}">${expand} View still</button>
   </figcaption>
  </figure>`
}
function chapter(e){
 const i=entries.indexOf(e),next=entries[(i+1)%entries.length],prev=entries[(i+entries.length-1)%entries.length]
 return `<div class="c-row">${back}<div class="c-paging">
   <a href="${link(prev)}" aria-label="Previous character · ${prev.name}">‹</a>${num(i+1)} <span>/</span> ${num(entries.length)}<a href="${link(next)}" aria-label="Next character · ${next.name}">›</a>
  </div></div>
  <article class="c-hero">
   ${model(e)}
   <div class="c-copy"><small>Peach Blossom Spring</small><h1 tabindex="-1">${e.name.replace('The ','The <em>')+(e.name.startsWith('The ')?'</em>':'')}</h1><p>${e.intro}</p></div>
   ${film(e)}
  </article>
  ${e.id==='ahe'?ahHeStudy():e.id==='carpenter'?carpenterStudy():study(e)}
  <footer>${back}<a class="cast-link c-next" aria-label="Next character · ${next.name}" href="${link(next)}">${next.name} ${icon('arrow')}</a></footer>`
}
const ahHeViews=[
 ['Rendered','studio/rendered','A studio close-up of the carved face','The grain runs down the face. A small painted blossom sits just above the hairline.'],
 ['Wireframe','tech/wireframe','Triangulated head and upper body','Counts include the peach twig ring. Ah He’s eyes and braid can move independently of her head.'],
 ['UV Layout','tech/uv','UV coordinates of the twigs, flowers and ties','The twigs and the flowers use separate tiling materials. These coordinates come from the ring in Ah He’s hand.'],
 ['Rigging','tech/rigging','Selected pivots of Ah He’s articulated puppet','The ring follows her left hand. Her braid pivots from the torso, so it can swing as she turns her head.']
]
function views(e){
 if(!e?.tech)return ahHeViews
 const [,,key,,face,wire,uv,rig]=e.tech
 return [
  ['Rendered','studio/'+e.id+'-face',e.name+' · model detail',face],
  ['Wireframe','tech/'+key+'-wireframe',e.name+' · triangulated mesh',wire],
  ['UV Layout','tech/'+key+'-uv',e.name+' · texture coordinates',uv],
  ['Rigging','tech/'+key+'-rigging',e.name+' · joint positions',rig]
 ]
}
function technical(e){
 const studies=views(e)
 const [vertices,triangles,,edition]=e?.tech||['70,580','133,104',null,'In-game model']
 return `<section class="c-tech"><h2>Technical <em>Breakdown</em></h2>
   <div class="c-tech-grid">
    <div><div class="c-modes" role="group" aria-label="Technical view">${studies.map(([name],i)=>`<button aria-pressed="${i===1}" data-view="${i}">${name}</button>`).join('')}</div>
    <div class="c-study">${plate(art(studies[1][1]+'.webp'),studies[1][2],'','technical')}</div></div>
    <div class="c-stats"><small>${edition}</small><dl><dt>Modelling</dt><dd>Blender</dd><dt>Engine</dt><dd>Unity</dd><dt>Vertices</dt><dd>${vertices}</dd><dt>Triangles</dt><dd>${triangles}</dd><dt>Rigging</dt><dd>${e?.outfits?'Skeletal rig':'Articulated puppet'}</dd></dl>
     <p aria-live="polite">${studies[1][3]}</p></div>
   </div></section>`
}
function study(e){
 let html=''
 if(e.compare){
  const [title,note]=e.compare
  const images=e.outfits
   ?plate(studio('lin-outfits'),'City and trail versions of Lin Zhou','Costume study')+plate(studio('lin-coat'),'The hood and cuff of the outdoor coat','Model detail')
   :plate(studio(e.id+'-early'),e.name+' · first model','Early model','sheet')+plate(studio(e.id+'-refined'),e.name+' · revised model','Refined model','sheet')
  html+=`<section><h2>Design <em>Process</em></h2>
   <div class="c-pair ${e.outfits?'c-clothes':''}">${images}</div>
   <div class="c-pair c-note"><div><h3>${title}</h3>${e.outfits?'':'<button class="compare-btn">Compare models '+icon('arrow')+'</button>'}</div><p>${note}</p></div>
  </section>`
 }
 if(e.id==='fisher')html+=`<section><h2>Design <em>Process</em></h2>
   <div class="c-pair c-joiner">
    ${plate(studio('fisher-back'),'Earlier costume study, seen from the back','Early costume study','detail')}
    <div><h3>A basket at the waist</h3><p>I tried hanging a small creel from a rope belt. In the boat the basket sits almost entirely out of view. The broad brim of the hat does more to identify him from the riverbank.</p>
     ${plate(studio('fisher-strap'),'Cord threaded through the rim of the basket','Model detail &nbsp;/&nbsp; The fastening','detail')}</div>
   </div></section>`
 if(e.tech)html+=technical(e)
 if(e.prop){
  const [name,copy,key,caption,type]=e.prop
  const isPlate=type==='studio'
  const label=isPlate?'Model detail':e.cinematic?'Cinematic':'In game'
  const image=plate(isPlate?studio(key):media(key),caption,label+' &nbsp;/&nbsp; '+caption,isPlate?'detail':'footage')
  html+=`<section class="c-prop"><div><small>Prop study</small><h3>${name}</h3><p>${copy}</p></div>${image}</section>`
 }
 return html
}
function ahHeStudy(){
 return `<section><h2>Design <em>Process</em></h2>
   <div class="c-pair">${plate(studio('early'),'Ah He’s original model sheet','Early model','sheet')}${plate(studio('refined'),'Ah He’s refined model sheet','Refined model','sheet')}</div>
   <div class="c-pair c-note"><div><h3>A change in expression</h3><button class="compare-btn">Compare models ${icon('arrow')}</button></div><p>In the first model, Ah He has round eyes and a small smile. In the second, her upper eyelids sit a little lower. The carved locks frame her face more closely, with a few flowers tucked into her hair.</p></div>
  </section>
  ${technical()}
  <section class="c-prop"><div><small>Prop study</small><h3>The peach twig ring</h3><p>Two children need a way to recognise Ah He’s gate. The fisherman helps tie a ring of twigs, leaving a crooked knot they can pick out from the path.</p></div>
   ${plate(media('ahe-ring'),'A flowering twig ring held in Ah He’s hand','In game &nbsp;/&nbsp; Tying the knot','wide')}</section>`
}
function carpenterStudy(){
 return `<section><h2>Tools <em>of the trade</em></h2>
    <div class="c-pair c-joiner">
     ${plate(studio('mallet'),'The carved mallet, apron and tools','Model detail &nbsp;/&nbsp; The mallet','tool')}
     <div><h3>A working hand</h3><p>Three tool handles peek out of the carpenter’s apron. At supper, he sets his mallet aside and presses down on the stool with both hands to check that all four legs sit flat.</p>
     ${plate(media('carpenter-prop'),'The carpenter’s handiwork in the village','In game &nbsp;/&nbsp; The carpenter’s work','wide')}</div>
    </div></section>`
}

// Only the hovered cabinet has a video decoder. Release it even if the
// play promise is still pending when focus or the route changes.
function releaseVideo(video){
 video.pause()
 video.removeAttribute('src')
 video.load()
 video.remove()
}
class Clips {
 constructor(root,signal){
  const options={signal}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)return
  for(const card of root.querySelectorAll('.c-card')){
   const start=()=>{
    if(this.card===card)return
    this.clear()
    this.card=card
    this.timer=setTimeout(()=>{
     if(document.hidden||!card.isConnected)return
     const v=this.video=document.createElement('video')
     v.muted=true;v.loop=true;v.playsInline=true
     v.setAttribute('aria-hidden','true')
     v.src=art('media/'+card.dataset.id+'-hover.mp4')
     card.querySelector('.c-print').append(v)
     v.play().then(()=>{if(v===this.video)v.classList.add('live')}).catch(()=>{if(v===this.video)this.clear()})
    },190)
   }
   const end=()=>{if(this.card===card)this.clear()}
   card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start()},options)
   card.addEventListener('pointerleave',end,options)
   card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))start()},options)
   card.addEventListener('blur',end,options)
  }
  const clear=()=>this.clear()
  document.addEventListener('visibilitychange',clear,options)
  window.addEventListener('pagehide',clear,options)
  const observer=new IntersectionObserver(changes=>{
   for(const change of changes){
    if(!change.isIntersecting&&this.card===change.target)clear()
   }
  })
  root.querySelectorAll('.c-card').forEach(card=>observer.observe(card))
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 }
 clear(){
  clearTimeout(this.timer)
  if(this.video)releaseVideo(this.video)
  this.video=this.card=null
 }
}
export class Cast {
 constructor(root,display){
  this.root=root;this.display=display
  this.y=0
  if('scrollRestoration' in history)history.scrollRestoration='manual'
  root.addEventListener('click',event=>{
   const tab=event.target.closest('[data-view]')
   if(tab){
    const [,image,alt,copy]=views(this.entry)[+tab.dataset.view]
    for(const b of tab.parentNode.children)b.setAttribute('aria-pressed',b===tab)
    root.querySelector('.c-study').innerHTML=plate(art(image+'.webp'),alt,'','technical')
    root.querySelector('.c-stats p').textContent=copy
   }
   const image=event.target.closest('.c-plate')?.querySelector('img')
   if(event.target.closest('.c-clip'))this.enlarge(null,this.entry)
   else if(event.target.closest('.c-still'))this.enlarge(root.querySelector('.c-clip img'))
   else if(image||event.target.closest('.compare-btn'))this.enlarge(image)
  })
 }
 matches(hash){return /^(work|projects)\/characters-and-props(\/|$)/.test(hash)}
 enter(hash){
  this.abort=new AbortController()
  const id=hash.split('/')[2]
  const entry=entries.find(e=>e.slug===id)
  if(id&&!entry)history.replaceState(history.state,'',catalogue)
  this.entry=entry
  this.root.innerHTML=entry?chapter(entry):cabinet()
  document.title=(entry?.name||'Characters & Props')+' — Lingzhi Yang'
  if(entry){
   this.last=entry.id
   this.model=new Character(this.root.querySelector('.c-frame'),entry,this.display)
  }else this.clips=new Clips(this.root,this.abort.signal)
  const focus=(!entry&&this.last&&this.root.querySelector('[data-id="'+this.last+'"]'))||this.root.querySelector('h1')
  focus.focus({preventScroll:true})
  scrollTo(0,entry?0:this.y)
  if(!entry&&focus.matches('a')){
   const rect=focus.getBoundingClientRect()
   if(rect.bottom<0||rect.top>innerHeight)focus.scrollIntoView({block:'center'})
  }
  if(!entry)window.addEventListener('scroll',()=>{this.y=scrollY},{passive:true,signal:this.abort.signal})
 }
 leave(){
  if(!this.abort)return
  this.abort.abort()
  this.dialog?.close()
  this.model?.dispose()
  this.clips?.clear()
  this.clips=this.model=this.abort=null
  this.root.replaceChildren()
 }
 enlarge(image,clip){
  const dialog=this.dialog=document.createElement('dialog')
  dialog.className='plate-dialog'
  dialog.setAttribute('aria-label',clip?clip.name+' · '+clip.scene:image?.alt||'Compare early and refined models')
  dialog.innerHTML=`<button class="dismiss" aria-label="Close">${icon('close')}</button>`
  let playFilm
  if(clip){
   const video=document.createElement('video')
   video.controls=true
   video.disablePictureInPicture=true
   video.muted=true
   video.playsInline=true
   video.setAttribute('aria-label',clip.name+' · '+clip.scene)
   video.poster=media(clip.id+'-scene')
   dialog.classList.add('film-dialog')
   const group=document.createElement('figure')
   group.innerHTML='<figcaption>'+clip.name+' <span>/</span> '+(clip.cinematic?'Cinematic':'Gameplay')+'</figcaption>'
   const retry=document.createElement('button')
   retry.textContent='Retry video'
   retry.hidden=true
   group.prepend(video,retry)
   dialog.append(group)
   playFilm=()=>{
    retry.hidden=true
    video.src=art('media/'+clip.id+'-film.mp4')
    video.play().catch(()=>{if(video.error)retry.hidden=false})
   }
   retry.onclick=playFilm
   video.onerror=()=>{retry.hidden=false}
   const pause=()=>{if(document.hidden)video.pause()}
   document.addEventListener('visibilitychange',pause)
   dialog.addEventListener('close',()=>{
    document.removeEventListener('visibilitychange',pause)
    video.onerror=null
    releaseVideo(video)
   },{once:true})
  }else if(image){
   const zoom=document.createElement('button')
   zoom.className='plate-zoom'
   zoom.setAttribute('aria-label','Zoom image')
   const copy=image.cloneNode()
   copy.loading='eager'
   zoom.append(copy)
   zoom.onclick=()=>dialog.classList.toggle('magnified')
   dialog.append(zoom)
  }else{
   const prefix=this.last==='ahe'?'':this.last+'-'
   dialog.insertAdjacentHTML('beforeend',`<div class="compare">
    <img src="${studio(prefix+'refined')}" alt="Refined model">
    <img src="${studio(prefix+'early')}" alt="Early model">
    <div class="split"></div>
    <input type="range" value="50" aria-label="Reveal early model">
    </div><div class="compare-key"><span>Early model</span><span>Refined model</span></div>`)
   dialog.querySelector('input').oninput=e=>dialog.style.setProperty('--split',e.target.value+'%')
  }
  dialog.querySelector('.dismiss').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  dialog.addEventListener('close',()=>{
   dialog.remove()
   if(this.dialog===dialog)this.dialog=null
   this.model?.invalidate()
  },{once:true})
  document.body.append(dialog)
  dialog.showModal()
  playFilm?.()
 }
}
