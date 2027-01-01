import {asset} from './content.js'
import {Character} from './character.js'

const root='#work/environment-art'
const scenes=[
 ['The Village','Village layout & architecture','Village','the-village'],
 ['The Ruins','Environmental storytelling','Ruins','the-ruins'],
 ['Peach Blossom Creek','Water, foliage & composition','Creek'],
 ['Lin Zhou’s Apartment','Interior design & props','Apartment'],
 ['The Office','Night lighting & materials','Office']
]
const houses=[
 ['House by the Bridge',-8,5.5,5,'A patchwork quilt hangs on a low rack outside the front window. Its faded squares are still visible in the ruins.'],
 ['Village Chief’s House',13,5.4,6,'Two red lanterns frame a pair of doors. The front gable gives this house a taller profile across the square.'],
 ['Terrace Farmhouse',6,6,7,'The long, low roof extends over a lean-to. Baskets and grain spill out into the yard.'],
 ['Carpenter’s Workshop',7,5.1,2,'An open bay puts the carpenter and his tools in view from the path. The posts still mark its edges after the roof gives way.'],
 ['Ah He’s Home',-7,9,8,'The peach tree and a low wall make a small courtyard. From the lane you can see straight through the gate.'],
 ['Riverside Clinic',-14,7.1,3,'A raised deck runs along the water. I laid out the drying trays at the edge so their colours read from the opposite bank.'],
 ['South Bank Guesthouse',-10,5.7,4,'A round window and a hanging bell mark the guesthouse at the end of the stone bridge.']
]
const traces=[
 ['shoes','The little shoes','Lin Zhou finds a bundle packed beside a child’s shoes. Why would someone stitch an extra sole onto each shoe for a child who could barely walk?'],
 ['twig','A ring of twigs','The fisherman hung the ring low enough for a child to see. Beyond the west bridge, Lin Zhou spots the same crooked twist.'],
 ['bell','The brass bell','The south bridge has fallen. The guesthouse bell still carries across the water, giving Lin Zhou a reason to look for another way across.']
]
const views=[
 ['rendered','Materials','I kept the roof tiles cooler than the timber so the eaves would stand out against the wall.'],
 ['clay','Clay','I checked the shape without colour. The recess under the roof lets the workbench sit in shadow while the posts catch the light.'],
 ['wire','Wireframe','The long beams need very few edges. Most of the detail lives along the tile ends and in the small joints that break the silhouette.'],
 ['uv','Timber UVs','The pine beams share a repeating texture. Their UVs run along the length of each piece, so the grain turns with the frame.']
]
const url=s=>asset('env/'+s)
const compact=matchMedia('(max-width:700px)')
const narrow=()=>compact.matches||navigator.connection?.saveData
const media=s=>url((s==='village'&&narrow()?'narrow/':'media/')+s+'.webp')
const house=s=>url('houses/'+s+'.webp')
const pair=(s,now)=>s==='bell'?media('trace2'+Number(now)):url((narrow()?'narrow/':'compare/')+(now?'now':'then')+s+'.webp')
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`
const arrow=icon('arrow')
const num=n=>String(n).padStart(2,'0')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const back=`<a href="${root}" class="e-back">${arrow}Environment Art</a>`
const play=(key,label)=>`<button class="e-play" data-film="${key}">${icon('play')}${label}</button>`
const image=(src,alt,priority=false)=>`<img alt="${alt}" src="${src}" decoding="async" ${priority?'fetchpriority="high"':'loading="lazy"'}>`
const still=(src,alt)=>`<button class="e-still" data-zoom aria-label="Enlarge · ${alt}">${image(src,alt)}${icon('expand')}</button>`
const heading=(name,aside='')=>`<div class="e-head"><h2>${name}</h2>${aside}</div>`
const tab=(name,key,index,selected=0)=>`<button data-${key}="${index}" aria-pressed="${selected===index}">${name}</button>`
function catalogue(){
 return `<div class="e-heading"><div><h1 tabindex="-1">Environment <em>Art</em></h1><p>Peach Blossom Spring</p></div>
 ${play('reel','Watch Environment Reel')}</div>
 <div class="e-index" role="group" aria-label="Jump to a scene">${scenes.map((s,i)=>`<button data-jump="${i}">${s[2]}</button>`).join('')}</div>
 <div class="e-list">${scenes.map(([name,skill,,slug],i)=>{
  const open=slug?`a href="${root}/${slug}"`:`button data-view="${i}"`
  return `<${open} class="e-card" data-card="${i}">
   <span class="e-wash" style="--edge:url('${media('edge'+(i%3+1)+'-ink')}')"><span>${image(media('cover'+(i+1)),'',i===0)}</span></span>
   <span class="e-label"><i>${num(i+1)}</i><span><strong>${name}</strong><span>${skill}</span></span>
    ${slug?`<span class="e-open">Explore scene ${arrow}</span>`:`<span class="e-open">View still ${icon('expand')}</span>`}</span>
   </${slug?'a':'button'}>`
 }).join('')}</div>`
}
function intro(ruins){
 return `<div class="e-breadcrumb">${back}<span>0${ruins?2:1} <span>/</span> 05</span></div>
 <div class="e-title"><h1 tabindex="-1">The <em>${ruins?'Ruins':'Village'}</em></h1>
 <p>${ruins?'What can a broken roof tell us about the people who lived here?':'Seven houses, connected by a creek and its bridges.'}</p></div>`
}
function end(ruins){
 return `<div class="e-credit"><h2>My role</h2>
  <div><p>${ruins?'I designed how Lin Zhou pieces together the village’s past. I checked each clue from the player’s camera in Unity, down to the height of the knot on the gate.':'I planned the village and directed its architecture and lighting. I used Blender for the houses and terrain, then checked the sightlines on foot in Unity.'}</p>
  <p class="e-tools">Blender · Unity · AI-assisted scripting, modelling and scene assembly</p></div></div>
  <div class="e-next">${back}<a href="${root}/${scenes[ruins?0:1][3]}">${ruins?'The Village':'The Ruins'} ${arrow}</a></div>`
}
const footer=`<footer class="e-footer"><span>Lingzhi Yang</span><button data-top>Back to top ${arrow}</button></footer>`
function village(){
 return intro(false)+`
 <button class="e-hero" data-film="village" aria-label="Play the village walkthrough">
 ${image(media('village'),'The creek wraps around a square shaded by a flowering peach tree.',true)}
 <span>${icon('play')}</span></button>
 <section>${heading('Seven Houses','<span>Select a house to explore in 3D</span>')}
 <div class="e-houses">${houses.map(([name],i)=>`<button data-house="${i}" aria-label="Explore ${name} in 3D">${image(house('h'+(i+1)),'')}<span>${name}</span></button>`).join('')}</div></section>
 <section>${heading('Finding the square')}
 <div class="e-process"><div><h3>The view from the cave</h3><p>Where would the fisherman look when he left the cave? I lined up the first bridge with the old peach tree. Its canopy stays visible even when a roof hides the path.</p>
 <p>I left a ring of open ground around the trunk. From there, you can see which paths lead to a doorway and which cross the water.</p></div>
 <div class="e-layout"><div class="e-switch" role="group" aria-label="Village construction">${['Terrain','Buildings','In game'].map((s,i)=>tab(s,'plan',i,1)).join('')}</div>
 <div data-plan-image>${still(media('layout'),'Blender study of the houses around the central peach tree')}</div></div></div></section>
 <section>${heading('From daylight to lantern light')}
 <div class="e-duo"><figure>${still(media('square'),'The village square in daylight')}<figcaption>The tree marks the centre of the square.</figcaption></figure>
 <figure>${still(media('feast'),'The lanterns over the village feast')}<figcaption>At night, the lanterns draw attention to the table.</figcaption></figure></div></section>
 <section>${heading('Technical Breakdown')}
 <div class="e-tech"><div class="e-study">${still(house('workshop-rendered'),'Carpenter’s Workshop · Materials')}</div>
 <div><h3>Carpenter’s Workshop</h3>
 <div class="e-switch" role="group" aria-label="Workshop breakdown">${views.map((v,i)=>tab(v[1],'study',i)).join('')}</div>
 <p aria-live="polite">${views[0][2]}</p><button class="e-text" data-house="3">${icon('mesh')}Explore in 3D ${arrow}</button></div></div></section>`+end(false)
}
function split(key='dawn',label='View from the bridge'){
 return `<div class="e-compare" style="--split:50%"><div class="e-pair">
 ${image(pair(key,true),label+' · Now',true)}${image(pair(key,false),label+' · Then',true)}</div>
 <span aria-hidden="true"><i></i></span>
 <input type="range" min="0" max="100" value="50" aria-label="Reveal the village before the ruins" aria-valuetext="50% then, 50% now"></div>`
}
const locations=[['dawn','Bridge'],[1,'Aerial'],[2,'Workshop'],[3,'Clinic'],[4,'Guesthouse']]
function ruins(){
 return intro(true)+`
 ${split()}
 <div class="e-compare-bar"><span>Then</span>${play('time','Watch Then &amp; Now')}<span>Now</span></div>
 <div class="e-switch e-places" role="group" aria-label="Comparison location">${locations.map(([,s],i)=>tab(s,'location',i)).join('')}</div>
 <section>${heading('What stayed behind')}
 <div class="e-traces">${traces.map(([id,name,caption],i)=>`<article><button class="e-still" data-trace="${i}" aria-label="Compare ${name} then and now">${image(pair(id,true),name)}${icon('expand')}</button><h3>${name}</h3><p>${caption}</p></article>`).join('')}</div></section>
 <section>${heading('Under the rafters')}
 <div class="e-process"><div><h3>Where the fire reached</h3>
 <p>The carpenter once worked here in full view of the path. I left the posts standing around his empty bench. Look under the open roof and you’ll see the darkest burns near the fallen lamp and wood shavings.</p>
 <button class="e-text" data-house="3" data-ruined>${icon('mesh')}Inspect the workshop ${arrow}</button></div>
 ${still(pair(2,true),'The workshop with its rafters exposed')}</div></section>
 <section>${heading('A different way across')}
 <div class="e-duo"><figure>${still(media('bridge'),'The stone bridge and guesthouse in daylight')}<figcaption>The guesthouse is visible from the near bank.</figcaption></figure>
 <figure>${still(media('breach'),'The missing span in the old stone bridge')}<figcaption>After dark, the light catches the broken edge. The player has to find another way across.</figcaption></figure></div></section>
 <section>${heading('Technical Breakdown')}
 <div class="e-process"><div><h3>Keeping the village recognisable</h3>
 <p>I kept the footprints of the seven houses and the bends in the creek. I broke the rooflines, opened gaps in the plaster and moved the light source closer to the player.</p>
 <p>Switch between the two states in the 3D viewer to see where the timber structure stays intact.</p>
 <button class="e-text" data-house="5" data-ruined>${icon('mesh')}Inspect the clinic ${arrow}</button></div>
 ${still(media('night'),'Overhead view of the ruined village at night')}</div></section>`+end(true)
}
function inspect(i,now){
 const [name,,,,description]=houses[i],id='h'+(i+1)
 return `<div class="e-inspect"><h2>${name}</h2>
 <div class="e-toolbar"><div class="e-switch" role="group" aria-label="View mode">${tab('3D model','mode',0)}${tab('In game','mode',1)}</div>
 <div class="e-switch" role="group" aria-label="Period"><button data-outfit="${id}" aria-pressed="${!now}">Then</button><button data-outfit="${id}-ruin" aria-pressed="${now}">Now</button></div></div>
 <div class="puppet"><span class="c-shadow"></span><span role="status" class="cast-status">Loading 3D…</span></div>
 <div class="e-onsite" hidden></div>
 <div class="cast-actions">
 <button data-act="less" aria-label="Zoom out">−</button>
 <button data-act="more" aria-label="Zoom in">+</button>
 <button data-act="wire" aria-label="Wireframe">${icon('mesh')}<span>Wireframe</span></button>
 <button data-act="reset" aria-label="Reset view">${icon('reset')}<span>Reset</span></button></div>
 <p id="cast-guide"><span>Drag to rotate · Scroll or pinch to zoom · Shift + drag to pan</span><span>Drag to rotate · Pinch to zoom · Two fingers to pan</span></p>
 <p class="e-description" hidden>${description}</p></div>`
}
function unload(video){
 if(!video)return
 video.pause()
 video.removeAttribute('src')
 video.load()
 video.remove()
}
function pressed(button){
 for(const b of button.parentNode.querySelectorAll('button'))b.setAttribute('aria-pressed',b===button)
}
const plans=[['base','Creek, paths and planting before the houses'],['layout','Blender study of the houses around the central peach tree'],['village','The completed village in the game']]
export class Environment{
 constructor(area,display){
  this.el=area
  this.display=display
  area.addEventListener('click',e=>this.click(e))
  area.addEventListener('input',e=>{
   if(e.target.type!=='range')return
   const n=+e.target.value
   e.target.parentNode.style.setProperty('--split',n+'%')
   e.target.setAttribute('aria-valuetext',n+'% then, '+(100-n)+'% now')
  })
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    this.stopLoop()
    this.dialog?.querySelector('video')?.pause()
   }
  })
  window.addEventListener('pagehide',()=>this.stopLoop())
 }
 matches(hash){return /^(work|projects)\/environment-art(\/the-(village|ruins))?$/.test(hash)}
 enter(hash){
  const key=hash.split('/')[2]
  this.list=!key
  this.el.innerHTML=(this.list?catalogue():key==='the-village'?village():ruins())+footer
  if(key)document.title=scenes[key==='the-village'?0:1][0]+' · Environment Art — Lingzhi Yang'
  const focus=this.list&&this.fromCase&&this.lastCard?this.el.querySelector(`[data-card="${this.lastCard}"]`):null
  ;(focus||this.el.querySelector('h1')).focus({preventScroll:true})
  const restore=this.list&&this.fromCase?this.lastScroll:0
  this.fromCase=!!key
  window.scrollTo(0,restore||0)
  if(!this.list)return
  for(const card of this.el.querySelectorAll('.e-card')){
   card.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||reduce.matches||navigator.connection?.saveData||this.dialog)return
    this.stopLoop()
    this.delay=setTimeout(()=>this.preview(card),180)
   })
   card.addEventListener('pointerleave',()=>this.stopLoop())
  }
 }
 leave(){
  if(!this.el.childElementCount)return
  if(this.list){
   this.lastScroll=scrollY
   this.lastCard=document.activeElement?.closest('.e-card')?.dataset.card
  }
  this.stopLoop()
  this.close()
  this.el.replaceChildren()
  if(!this.matches(location.hash.slice(1)))this.fromCase=false
 }
 stopLoop(){
  clearTimeout(this.delay)
  this.watch?.disconnect()
  this.watch=null
  unload(this.loop)
  this.loop=null
 }
 preview(card){
  if(document.hidden||this.dialog||!card.matches(':hover'))return
  const video=this.loop=document.createElement('video')
  video.muted=true
  video.loop=true
  video.playsInline=true
  video.setAttribute('aria-hidden','true')
  video.src=url('media/loop'+(+card.dataset.card+1)+'.mp4')
  video.onplaying=()=>video.classList.add('visible')
  card.querySelector('.e-wash>span').append(video)
  this.watch=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting&&video===this.loop)this.stopLoop()
  })
  this.watch.observe(card)
  video.play().catch(()=>{if(video===this.loop)this.stopLoop()})
 }
 open(type,name,body){
  this.stopLoop()
  this.close()
  const dialog=this.dialog=document.createElement('dialog')
  dialog.className='e-dialog e-'+type
  dialog.setAttribute('aria-label',name)
  dialog.innerHTML=`<button class="e-close" aria-label="Close" data-close autofocus>${icon('close')}</button>${body}`
  dialog.addEventListener('cancel',e=>{e.preventDefault();this.close()})
  this.el.append(dialog)
  dialog.showModal()
  document.body.classList.add('e-locked')
  return dialog
 }
 close(){
  const dialog=this.dialog
  if(!dialog)return
  this.model?.dispose()
  this.model=null
  unload(dialog.querySelector('video'))
  dialog.close()
  dialog.remove()
  this.dialog=null
  document.body.classList.remove('e-locked')
 }
 film(key){
  const name={village:'The Village',reel:'Environment Reel',time:'Then & Now'}[key]
  const film=this.open('cinema',name,`<video controls playsinline aria-label="${name}"></video><p role="status" hidden></p>`)
  const video=film.querySelector('video')
  video.onerror=()=>{
   if(!video.hasAttribute('src'))return
   const p=film.querySelector('p')
   p.hidden=false
   p.textContent='This film could not load. Close the player and try again.'
  }
  video.src=url(key==='time'?'compare/time.mp4':'media/'+key+'.mp4')
  video.play().catch(()=>{})
 }
 showHouse(){
  const frame=this.dialog.querySelector('.e-inspect')
  const [name,x,y,n]=houses[this.houseIndex]
  const onSite=this.onsite
  for(const el of frame.querySelectorAll('.puppet,.cast-actions,#cast-guide'))el.hidden=onSite
  const field=frame.querySelector('.e-onsite')
  field.hidden=frame.querySelector('.e-description').hidden=!onSite
  if(onSite){
   this.model?.dispose()
   this.model=null
   field.innerHTML=image(pair(n,this.now),name+(this.now?' · Now':' · Then'),true)
  }else{
   field.replaceChildren()
   frame.querySelector('.cast-status').textContent='Loading 3D…'
   this.model=new Character(frame,{house:true,id:'h'+(this.houseIndex+1)+(this.now?'-ruin':''),name,
    yaw:-Math.atan2(x,19),pitch:Math.atan2(y,Math.hypot(x,19))},this.display)
  }
 }
 click(e){
  if(e.target===this.dialog){
   const r=this.dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.close()
   return
  }
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if('close' in d){this.close();return}
  if('jump' in d||'top' in d){
   const card=this.el.querySelector('[data-card="'+d.jump+'"]')
   const target=card||this.el.querySelector('h1')
   target.focus({preventScroll:true})
   if(card)card.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})
   else window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})
   return
  }
  if('film' in d){this.film(d.film);return}
  if('zoom' in d||'view' in d){
   const still=b.querySelector('img')
   const label='view' in d?scenes[d.view][0]:still.alt
   const src='view' in d?media('view'+(+d.view+1)):still.src
   const box=this.open('lightbox',label,`${image(src,label,true)}<p>${label}</p>`)
   if(b.closest('.e-study'))box.classList.add('e-sheet')
   return
  }
  if('trace' in d){
   const [key,title,caption]=traces[d.trace]
   this.open('memory',title,`<h2>${title}</h2>${split(key,title)}<div class="e-compare-bar"><span>Then</span><span>Now</span></div><p>${caption}</p>`)
   return
  }
  if('house' in d){
   this.houseIndex=+d.house
   this.now='ruined' in d
   this.onsite=false
   this.open('model',houses[this.houseIndex][0],inspect(this.houseIndex,this.now))
   this.showHouse()
   return
  }
  if('outfit' in d){
   this.now=d.outfit.endsWith('-ruin')
   if(this.onsite){pressed(b);this.showHouse()}
   return
  }
  if(b.getAttribute('aria-pressed')==='true')return
  if('mode' in d){
   pressed(b)
   this.onsite=d.mode==='1'
   this.showHouse()
  }else if('study' in d){
   pressed(b)
   const [id,title,caption]=views[d.study]
   const tech=b.closest('.e-tech')
   tech.querySelector('.e-study').innerHTML=still(house('workshop-'+id),'Carpenter’s Workshop · '+title)
   tech.querySelector('p').textContent=caption
  }else if('plan' in d){
   pressed(b)
   const [id,alt]=plans[d.plan]
   this.el.querySelector('[data-plan-image]').innerHTML=still(media(id),alt)
  }else if('location' in d){
   pressed(b)
   const [id,label]=locations[d.location]
   const target=this.el.querySelector('.e-pair')
   // Keep the current pair aligned until both images for this view are ready.
   const next=[true,false].map(now=>{
    const img=new Image()
    img.src=pair(id,now)
    img.alt=label+(now?' · Now':' · Then')
    return img
   })
   target.setAttribute('aria-busy','true')
   Promise.all(next.map(i=>i.decode())).then(()=>{
    if(b.getAttribute('aria-pressed')==='true')target.replaceChildren(...next)
   }).catch(()=>{
    if(b.isConnected&&b.getAttribute('aria-pressed')==='true')target.replaceChildren(...next)
   }).finally(()=>{if(b.getAttribute('aria-pressed')==='true')target.removeAttribute('aria-busy')})
  }
 }
}
