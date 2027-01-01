import {asset} from './content.js'
import {Character} from './character.js'

const root='#work/environment-art'
const scenes=[
 ['The Village','Village layout & architecture','Village','the-village'],
 ['The Ruins','Environmental storytelling','Ruins','the-ruins'],
 ['Peach Blossom Creek','Water, foliage & composition','Creek','peach-blossom-creek'],
 ['Lin Zhou’s Apartment','Interior design & props','Apartment','lin-zhous-apartment'],
 ['The Office','Night lighting & materials','Office','the-office']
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
const props=[
 ['boat','Fir boat',1.12,.46,'landing','I kept the gunwales low so you can see the ribs and fishing gear from the bank.'],
 ['creel','Willow creel',-.52,.29,'bank','The woven body narrows at the mouth. On the fisherman’s back, its rounded profile breaks up the straight line of the straps.'],
 ['sofa','Two-seat sofa',-.42,.29,'view4','The throw and a single cushion give the two halves of the sofa different silhouettes.'],
 ['crates','Moving boxes',.38,.36,'packing','One lid folds in while the next stays open. In the morning light those edges cast thin shadows across the cardboard.'],
 ['seat','Bentwood chair',2.52,.24,'rows','The curved backrest repeats down the aisle. The narrow supports leave a gap between the seat and the back.'],
 ['clock','Wall clock',3.0,.12,'hour','I set the hands to 10:36. The minute marks only need to hold up for the brief close-up that opens the scene.']
]
const studies=[
 {
  film:'creek',hero:'approach',alt:'The fisherman rows between flowering peach trees.',
  title:'Peach Blossom <em>Creek</em>',line:'A stretch of open water leads to a gap barely wide enough for one person.',
  section:'From water to stone',frames:[
   ['landing','Coming ashore','I let the boat drift to one side of the frame. The open patch of bank gives the fisherman a place to step out.'],
   ['bank','Changing direction','Once he’s on foot, the boat points back into the creek. I used the trunks on the opposite side to frame his way inland.'],
   ['passage','The last few steps','The path ends against a wall of rock. A thin line of daylight is enough to suggest that the gap goes somewhere.']
  ],
  technical:'Framing the water',tabs:[
   ['Reflection','reflection','When Lin Zhou comes to the water at night, the colour drains out of the banks. Watch the reflected figure break up where the ripples cross it.'],
   ['Canopy','view3','From behind the boat, the blossom clusters overlap above the fisherman’s hat. I left a strip of quiet water down the middle so his movements stay legible.']
  ],
  role:'I staged the boat journey and the landing, then worked out where the camera could leave the water and follow the fisherman into the rocks.'
 },
 {
  film:'apartment',hero:'view4',alt:'A floor lamp lights the sofa and the table beside the bedroom door.',
  title:'Lin Zhou’s <em>Apartment</em>',line:'One last night in a room that’s almost packed.',
  section:'What he takes with him',frames:[
   ['drawer','A book put away','The bed and desk leave a narrow aisle. I placed the drawer at the end of it, where the camera can look straight down over Lin Zhou’s hand.'],
   ['petal','Between the pages','I wanted the player to notice a single pink petal. Its colour stands out against the muted paper and the lines of black type.'],
   ['keys','At the door','I framed the keys against a bare patch of wood. The red tag keeps them visible as his fingers open.']
  ],
  technical:'Lighting a small room',tabs:[
   ['Lamplight','bedroom','I kept the bedroom in shadow around the edges. A pool of light on the desk draws the eye past the bed, towards the window.'],
   ['Table','table','The same lamp grazes the tabletop. I kept the space around the phone clear so its dark outline stands out against the warm wood.'],
   ['Lights out','lightsout','After the lamp goes out, the window gives just enough light to separate Lin Zhou’s face from the back of the sofa.'],
   ['Morning','packing','In daylight the light falls across the floor and the boxes. With the coffee table cleared, you can see how little is left to pack.']
  ],
  role:'I designed the apartment around the objects Lin Zhou handles. I used a warm light for the evening and checked the same furniture again in daylight before he leaves.'
 },
 {
  film:'office',hero:'late',alt:'Lin Zhou checks his phone under a desk lamp after hours.',
  title:'The <em>Office</em>',line:'At 10:36 p.m., one desk still has its light on.',
  section:'Closing time',frames:[
   ['hour','The hour','I opened on the clock before showing the room. For a moment, the only thing the player knows about the office is how late it is.'],
   ['phone','An interruption','The phone comes up in front of the keyboard. I kept the papers and the mouse at the edges so there’s a clear space for the message.'],
   ['handle','The way out','The last warm highlight lands on the door handle. I held the camera close enough to see the fingers curl around it.']
  ],
  technical:'Separating the desk from the room',tabs:[
   ['Workstation','view5','The monitor lights the papers from the front. I used the desk lamp to warm the wood and pick out the rim of the mug against the darker keyboard.'],
   ['Aisle','rows','A row of matching chairs and the overhead strips both lead towards the exit. From this angle the aisle becomes the clearest shape in the room.']
  ],
  role:'I laid out the workstations, lit the desk and framed the inserts of the clock, phone and door handle that carry Lin Zhou from his chair to the exit.'
 }
]
function sequence(items){
 return `<div class="e-traces">${items.map(([src,title,text])=>`<article>${still(media(src),title)}<h3>${title}</h3><p>${text}</p></article>`).join('')}</div>`
}
function detail(i){
 const item=studies[i-2],offset=2*(i-2)
 return `<div class="e-breadcrumb">${back}<span>${num(i+1)} <span>/</span> 05</span></div>
 <div class="e-title"><h1 tabindex="-1">${item.title}</h1><p>${item.line}</p></div>
 <button class="e-hero e-${item.film}" data-film="${item.film}" aria-label="Play ${scenes[i][0]} in game">${image(media(item.hero),item.alt,true)}<span>${icon('play')}</span></button>
 <section>${heading(item.section)}${sequence(item.frames)}</section>
 <section>${heading('Prop studies','<span>Select a model to explore in 3D</span>')}
 <div class="e-duo">${props.slice(offset,offset+2).map(([id,name],j)=>`<button class="e-prop" data-prop="${offset+j}">${image(media('model-'+id),'')}<span>${icon('mesh')}${name} ${arrow}</span></button>`).join('')}</div></section>
 <section>${heading('Technical Breakdown')}
 <div class="e-tech" data-study-id="${i-2}"><div data-frame>${still(media(item.tabs[0][1]),item.tabs[0][0])}</div>
 <div><h3>${item.technical}</h3><div class="e-switch" role="group" aria-label="Scene detail">${item.tabs.map(([name],j)=>tab(name,'frame-tab',j)).join('')}</div>
 <p aria-live="polite">${item.tabs[0][2]}</p></div></div></section>`+end(i)
}
function catalogue(){
 return `<div class="e-heading"><div><h1 tabindex="-1">Environment <em>Art</em></h1><p>Peach Blossom Spring</p></div>
 ${play('reel','Watch Environment Reel')}</div>
 <div class="e-index" role="group" aria-label="Jump to a scene">${scenes.map((s,i)=>`<button data-jump="${i}">${s[2]}</button>`).join('')}</div>
 <div class="e-list">${scenes.map(([name,skill,,slug],i)=>{
  return `<a href="${root}/${slug}" class="e-card" data-card="${i}">
   <span class="e-wash" style="--edge:url('${media('edge'+(i%3+1)+'-ink')}')"><span>${image(media('cover'+(i+1)),'',i===0)}</span></span>
   <span class="e-label"><i>${num(i+1)}</i><span><strong>${name}</strong><span>${skill}</span></span>
    <span class="e-open">Explore scene ${arrow}</span></span>
   </a>`
 }).join('')}</div>`
}
function intro(ruins){
 return `<div class="e-breadcrumb">${back}<span>0${ruins?2:1} <span>/</span> 05</span></div>
 <div class="e-title"><h1 tabindex="-1">The <em>${ruins?'Ruins':'Village'}</em></h1>
 <p>${ruins?'What can a broken roof tell us about the people who lived here?':'Seven houses, connected by a creek and its bridges.'}</p></div>`
}
function end(i){
 const ruins=i===1,next=scenes[(i+1)%scenes.length]
 return `<div class="e-credit"><h2>My role</h2>
  <div><p>${i>1?studies[i-2].role:ruins?'I designed how Lin Zhou pieces together the village’s past. I checked each clue from the player’s camera in Unity, down to the height of the knot on the gate.':'I planned the village and directed its architecture and lighting. I used Blender for the houses and terrain, then checked the sightlines on foot in Unity.'}</p>
  <p class="e-tools">Blender · Unity · AI-assisted scripting, modelling and scene assembly</p></div></div>
  <div class="e-next">${back}<a href="${root}/${next[3]}">${next[0]} ${arrow}</a></div>`
}
const footer=`<footer class="e-footer"><span>Lingzhi Yang</span><button data-top>Back to top ${arrow}</button></footer>`
function village(){
 return intro(false)+`
 <button class="e-hero" data-film="village" aria-label="Play the village walkthrough">
 ${image(media('village'),'The creek wraps around a square shaded by a flowering peach tree.',true)}
 <span>${icon('play')}</span></button>
 <section>${heading('Seven Houses','<span>Select a house to explore in 3D</span>')}
 <div class="e-houses">${houses.map(([name],i)=>`<button data-house="${i}" aria-label="Explore ${name} in 3D">${image(house('h'+(i+1)),'')}<span>${name}</span></button>`).join('')}</div></section>
 <section>${heading('Process · Finding the square')}
 <div class="e-process e-steps"><div class="e-switch" role="group" aria-label="Village construction">${['Terrain','Buildings','In game'].map((s,i)=>tab(s,'plan',i)).join('')}</div>
 <div data-plan-notes aria-live="polite">${planNotes(0)}</div>
 <div class="e-layout" data-plan-image>${still(media(plans[0][0]),plans[0][1])}</div></div></section>
  <section>${heading('Fitting the workshop into the lane')}
 <div class="e-duo"><figure>${still(media('shopstudy'),'The carpenter’s workshop in Blender')}<figcaption>I had a 7.7 × 7 m plot. I put the enclosed room on one side and left the workbench under an open bay so the carpenter could be seen from the lane.</figcaption></figure>
 <figure>${still(pair(2,false),'The workshop entrance from the lane in Unity')}<figcaption>Once the roof was in place, I adjusted the entrance steps and the nearby trees. From the path, I wanted a clear view between the posts before the player reached the bench.</figcaption></figure></div></section>
 <section>${heading('From daylight to lantern light')}
 <div class="e-duo"><figure>${still(media('square'),'The village square in daylight')}<figcaption>The tree marks the centre of the square.</figcaption></figure>
 <figure>${still(media('feast'),'The lanterns over the village feast')}<figcaption>At night, the lanterns draw attention to the table.</figcaption></figure></div></section>
 <section>${heading('Technical Breakdown')}
 <div class="e-tech"><div class="e-study">${still(house('workshop-rendered'),'Carpenter’s Workshop · Materials')}</div>
 <div><h3>Carpenter’s Workshop</h3>
 <div class="e-switch" role="group" aria-label="Workshop breakdown">${views.map((v,i)=>tab(v[1],'study',i)).join('')}</div>
 <p aria-live="polite">${views[0][2]}</p><button class="e-text" data-house="3">${icon('mesh')}Explore in 3D ${arrow}</button></div></div></section>`+end(0)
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
 <div class="e-compare-bar"><button data-reveal="100"><span>Then</span></button>${play('time','Watch Then &amp; Now')}<button data-reveal="0"><span>Now</span></button></div>
 <div class="e-switch e-places" role="group" aria-label="Comparison location">${locations.map(([,s],i)=>tab(s,'location',i)).join('')}</div>
  <p class="e-notice" role="status" hidden>Couldn’t load both images. Select the location to retry.</p>
 <section>${heading('Process · Returning to the village')}
 ${sequence([
  ['entry','01 · Keep the landmark','I wanted Lin Zhou to recognise the square before he reached it. I kept the bend in the path, the first crossing and the peach tree lined up in both periods.'],
  ['stones','02 · Break a familiar route','At the south bridge I took out the middle span. I kept both ends visible from the bank, so the player can see exactly where the old route used to go.'],
  ['beam','03 · Bring the damage closer','A broken roof reads from a distance. At ground level I needed a different clue. I laid a charred beam outside the workshop where the player’s light could catch its edges.']
 ])}</section>
 <section>${heading('What stayed behind')}
 <div class="e-traces">${traces.map(([id,name,caption],i)=>`<article><button class="e-still" data-trace="${i}" aria-label="Compare ${name} then and now">${image(pair(id,true),name)}${icon('expand')}</button><h3>${name}</h3><p>${caption}</p></article>`).join('')}</div></section>
 <section>${heading('Under the rafters')}
 <div class="e-process"><div><h3>Reading the workbench</h3>
 <p>The posts still frame the bay where the carpenter worked. Inside, I kept his tools together on the bench. Lin Zhou’s light picks them out one at a time as he turns towards the wall.</p>
 <button class="e-text" data-house="3" data-ruined>${icon('mesh')}Inspect the workshop ${arrow}</button></div>
 ${still(media('workbench'),'Tools on the workbench inside the ruined workshop')}</div></section>
 <section>${heading('A different way across')}
 <div class="e-duo"><figure>${still(media('bridge'),'The stone bridge and guesthouse in daylight')}<figcaption>The guesthouse is visible from the near bank.</figcaption></figure>
 <figure>${still(media('breach'),'The missing span in the old stone bridge')}<figcaption>After dark, the light catches the broken edge. The player has to find another way across.</figcaption></figure></div></section>
 <section>${heading('Technical Breakdown')}
 <div class="e-process"><div><h3>Keeping the village recognisable</h3>
 <p>I checked the two versions from matching camera positions. The overhead view shows where the roofs have changed, but at walking height it’s the edge of a deck or a post that tells you where you are.</p>
 <p>Try the clinic in the viewer. Line up the river-facing deck, then switch between Then and Now without moving the camera. Look at how much of the frame you can see through.</p>
 <button class="e-text" data-house="5" data-ruined>${icon('mesh')}Inspect the clinic ${arrow}</button></div>
 ${still(media('night'),'Overhead view of the ruined village at night')}</div></section>`+end(1)
}
function inspect(i,now,prop){
 const [name,,,,description]=prop?[prop[1],,,,prop[5]]:houses[i],id='h'+(i+1)
 return `<div class="e-inspect"><h2>${name}</h2>
 <div class="e-toolbar"><div class="e-switch" role="group" aria-label="View mode">${tab('3D model','mode',0)}${tab('In game','mode',1)}</div>
 ${prop?'':`<div class="e-switch" role="group" aria-label="Period"><button data-outfit="${id}" aria-pressed="${!now}">Then</button><button data-outfit="${id}-ruin" aria-pressed="${now}">Now</button></div>`}</div>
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
function planNotes(i){
 const [title,first,second]=[
  ['01 · Following the creek','I started with the walk from the cave. The creek cuts across the route, so the first choice was where to put the crossing.','I lined the bridge up with the old peach tree and left open ground around its trunk. Once you reach the tree, the paths fan out towards the houses.'],
  ['02 · Placing seven houses','I kept the terrain and the houses in separate Blender files with the same origin. That let me place each building on its own plot and still check the whole village from above.','The foundations stayed put. I could move steps, branches and overhanging eaves to make room for the player.'],
  ['03 · Walking the route','A clear path on a plan can disappear behind the first roof you pass. I walked from the cave to the square in Unity, watching for the moments when I lost sight of the tree.','The canopy is high enough to see over the eaves. At the square, the open space around the trunk gives the player room to turn and look back.']
 ][i]
 return `<h3>${title}</h3><p>${first}</p><p>${second}</p>`
}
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
 matches(hash){return /^(work|projects)\/environment-art$/.test(hash)||scenes.some(s=>hash==='work/environment-art/'+s[3]||hash==='projects/environment-art/'+s[3])}
 enter(hash){
  const key=hash.split('/')[2]
  const i=scenes.findIndex(s=>s[3]===key)
  this.list=!key
  this.el.innerHTML=(this.list?catalogue():i===0?village():i===1?ruins():detail(i))+footer
  if(key)document.title=scenes[i][0]+' · Environment Art — Lingzhi Yang'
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
  const name={village:'The Village',reel:'Environment Reel',time:'Then & Now'}[key]||scenes[studies.findIndex(s=>s.film===key)+2][0]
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
  const prop=this.prop
  const [name,x,y,n]=prop?prop.slice(1):houses[this.houseIndex]
  const onSite=this.onsite
  for(const el of frame.querySelectorAll('.puppet,.cast-actions,#cast-guide'))el.hidden=onSite
  const field=frame.querySelector('.e-onsite')
  field.hidden=frame.querySelector('.e-description').hidden=!onSite
  if(onSite){
   this.model?.dispose()
   this.model=null
   field.innerHTML=prop?image(media(n),name,true):image(pair(n,this.now),name+(this.now?' · Now':' · Then'),true)
  }else{
   field.replaceChildren()
   frame.querySelector('.cast-status').textContent='Loading 3D…'
   this.model=new Character(frame,prop?{house:true,prop:true,id:prop[0],name,yaw:x,pitch:y}:{house:true,id:'h'+(this.houseIndex+1)+(this.now?'-ruin':''),name,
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
  if('reveal' in d){
   const range=b.parentElement.previousElementSibling.querySelector('input')
   range.value=d.reveal
   range.dispatchEvent(new Event('input',{bubbles:true}))
   return
  }
  if('film' in d){this.film(d.film);return}
  if('zoom' in d){
   const still=b.querySelector('img')
   const {alt:label,src}=still
   const box=this.open('lightbox',label,`${image(src,label,true)}<p>${label}</p>`)
   if(b.closest('.e-study'))box.classList.add('e-sheet')
   return
  }
  if('trace' in d){
   const [key,title,caption]=traces[d.trace]
   this.open('memory',title,`<h2>${title}</h2>${split(key,title)}<div class="e-compare-bar"><button data-reveal="100"><span>Then</span></button><button data-reveal="0"><span>Now</span></button></div><p>${caption}</p>`)
   return
  }
  if('frameTab' in d){
   const tech=b.closest('.e-tech')
   const [name,src,text]=studies[tech.dataset.studyId].tabs[d.frameTab]
   pressed(b)
   tech.querySelector('[data-frame]').innerHTML=still(media(src),name)
   tech.querySelector('p').textContent=text
   return
  }
  if('prop' in d){
   this.prop=props[d.prop]
   this.onsite=false
   this.open('model',this.prop[1],inspect(0,false,this.prop))
   this.showHouse()
   return
  }
  if('house' in d){
   this.prop=null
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
   this.el.querySelector('[data-plan-notes]').innerHTML=planNotes(+d.plan)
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
   this.el.querySelector('.e-notice').hidden=true
   target.removeAttribute('aria-label')
   target.setAttribute('aria-busy','true')
   Promise.all(next.map(i=>i.decode())).then(()=>{
    if(b.getAttribute('aria-pressed')==='true')target.replaceChildren(...next)
   }).catch(()=>{
    if(!b.isConnected||b.getAttribute('aria-pressed')!=='true')return
    for(const button of b.parentElement.children)button.setAttribute('aria-pressed','false')
    target.setAttribute('aria-label','Could not load comparison. Select the location to retry.')
    this.el.querySelector('.e-notice').hidden=false
   }).finally(()=>{if(b.getAttribute('aria-pressed')==='true')target.removeAttribute('aria-busy')})
  }
 }
}
