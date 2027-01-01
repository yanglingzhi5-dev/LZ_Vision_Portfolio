import {films} from './films.js'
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
 const item=studies[i-2]
 return `<div class="e-breadcrumb">${back}<span>${num(i+1)} <span>/</span> 05</span></div>
 <div class="e-title"><h1 tabindex="-1">${item.title}</h1><p>${item.line}</p></div>
 ${feature(i,media(item.hero),item.alt)}
 <section>${heading('Process · '+item.section)}${sequence(item.frames)}</section>
 ${gallery()}
  <section>${heading('Technical Breakdown')}
 <div class="e-tech" data-study-id="${i-2}"><div data-frame>${i===4?officeMap():still(media(item.tabs[0][1]),item.tabs[0][0])}</div>
 <div><h3>${item.technical}</h3><div class="e-switch" role="group" aria-label="Scene detail">${item.tabs.map(([name],j)=>tab(name,'frame-tab',j)).join('')}</div>
 <p aria-live="polite">${item.tabs[0][2]}</p>${i===4?workstation():''}</div></div>
 ${i===2?stoneStudy():''}</section>`+end(i)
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
 ${feature(0,media('village'),'The creek wraps around a square shaded by a flowering peach tree.')}
  <section>${heading('Process · Finding the square')}
 <div class="e-process e-steps"><div class="e-switch" role="group" aria-label="Village construction">${['Terrain','Buildings','In game'].map((s,i)=>tab(s,'plan',i)).join('')}</div>
 <div data-plan-notes aria-live="polite">${planNotes(0)}</div>
 <div class="e-layout" data-plan-image>${still(media(plans[0][0]),plans[0][1])}</div></div></section>
 ${residences('V')}
 <section>${heading('Fitting the workshop into the lane')}
 <div class="e-duo"><figure>${still(media('shopstudy'),'The carpenter’s workshop in Blender')}<figcaption>I had a 7.7 × 7 m plot. I put the enclosed room on one side and left the workbench under an open bay so the carpenter could be seen from the lane.</figcaption></figure>
 <figure>${still(pair(2,false),'The workshop entrance from the lane in Unity')}<figcaption>Once the roof was in place, I adjusted the entrance steps and the nearby trees. From the path, I wanted a clear view between the posts before the player reached the bench.</figcaption></figure></div></section>
 <section>${heading('From daylight to lantern light')}
 <div class="e-duo"><figure>${still(media('square'),'The village square in daylight')}<figcaption>The tree marks the centre of the square.</figcaption></figure>
 <figure>${still(media('feast'),'The lanterns over the village feast')}<figcaption>At night, the lanterns draw attention to the table.</figcaption></figure></div></section>
 ${gallery()}
 <section>${heading('Technical Breakdown')}
 <div class="e-tech"><div class="e-study">${still(house('workshop-rendered'),'Carpenter’s Workshop · Materials')}</div>
 <div><h3>Carpenter’s Workshop</h3>
 <div class="e-switch" role="group" aria-label="Workshop breakdown">${views.map((v,i)=>tab(v[1],'study',i)).join('')}</div>
 <p aria-live="polite">${views[0][2]}</p><button class="e-text" data-house="3">${icon('mesh')}Explore in 3D ${arrow}</button></div></div>${stoneStudy()}</section>`+end(0)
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
 ${feature(1,media('entry'),'Lin Zhou returns to the ruined village.')}
 <section>${heading('Then &amp; Now','<span>Drag to compare</span>')}
 ${split()}
 <div class="e-compare-bar"><button data-reveal="100"><span>Then</span></button>${play('time','Watch Then &amp; Now')}<button data-reveal="0"><span>Now</span></button></div>
 <div class="e-switch e-places" role="group" aria-label="Comparison location">${locations.map(([,s],i)=>tab(s,'location',i)).join('')}</div>
  <p class="e-notice" role="status" hidden>Couldn’t load both images. Select the location to retry.</p></section>
 <section>${heading('Process · Returning to the village')}
 ${sequence([
  ['entry','01 · Keep the landmark','I wanted Lin Zhou to recognise the square before he reached it. I kept the bend in the path, the first crossing and the peach tree lined up in both periods.'],
  ['stones','02 · Break a familiar route','At the south bridge I took out the middle span. I kept both ends visible from the bank, so the player can see exactly where the old route used to go.'],
  ['beam','03 · Bring the damage closer','A broken roof reads from a distance. At ground level I needed a different clue. I laid a charred beam outside the workshop where the player’s light could catch its edges.']
 ])}</section>
 ${residences('R')}
 <section>${heading('What stayed behind')}
 <div class="e-traces">${traces.map(([id,name,caption],i)=>`<article><button class="e-still" data-trace="${i}" aria-label="Compare ${name} then and now">${image(pair(id,true),name)}${icon('expand')}</button><h3>${name}</h3><p>${caption}</p></article>`).join('')}</div></section>
 ${gallery()}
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
const filmKeys=['village','ruins','creek','apartment','office']
const clock=t=>Math.floor(t/60)+':'+num(t%60)
function chapters(key,current=-1){
 const items=films[key]
 if(!items||items.length<2)return ''
 const total=items.reduce((s,c)=>s+c.duration,0)
 return `<div class="e-chapters" role="group" aria-label="Play from a chapter"><span>${icon('play')} ${clock(Math.round(total))}</span>
 <div>${items.map(({name},i)=>`<button data-film="${key}" data-chapter="${i}" ${current===i?'aria-current="true"':''}><i>${num(i+1)}</i>${name}</button>`).join('')}</div></div>`
}
function feature(i,src,alt){
 const key=filmKeys[i]
 return `<button class="e-hero e-${key}" data-film="${key}" aria-label="Play ${scenes[i][0]} in game">${image(src,alt,true)}<span>${icon('play')}</span></button>${chapters(key)}`
}
const codes='VRCAO'
const linked={
 V:[[10,16,17,18,19],[20,21,22],[23,24,25],[9,26,27,38],[11,28,29],[13,30,31],[15,32,33,34]],
 R:[[9,16],[17,18],[19,12],[11,20,25,29],[10,21],[22],[15,23]]
}
const building=id=>'VR'.includes(id[0])&&+id.slice(1)<8
const titleOf=id=>building(id)?houses[+id.slice(1)-1][0]:library.data[id].name
const preview=id=>url('previews/'+id+'.webp')
const pairs={V08:'R08',R08:'V08',V10:'R09',R09:'V10',V15:'R15',R15:'V15'}
function residences(k){
 return `<section>${heading(k==='R'?'Seven Houses in Ruins':'Seven Houses','<span>Select a house to explore in 3D</span>')}
 <div class="e-houses">${houses.map(([name],i)=>`<button data-id="${k+num(i+1)}" aria-label="Explore ${name} in 3D">${image(preview(k+num(i+1)),'')}<span>${name}</span></button>`).join('')}</div></section>`
}
let library,pending
async function requestLibrary(){
 if(!pending){
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),18000)
  pending=fetch(url('library.json'),{signal:controller.signal}).then(r=>{
  if(!r.ok)throw Error()
  return r.json()
 }).then(value=>{library=value}).catch(err=>{pending=null;throw err}).finally(()=>clearTimeout(timeout))
 }
 return pending
}
function gallery(){
 return `<section class="e-library">${heading('Props &amp; Assets','<span>Loading collection…</span>')}</section>`
}
function tile(id,active=false){
 const a=library.data[id],name=titleOf(id)
 const pic=a.models?image(preview(id),''):`<span class="e-crop" style="background-image:url('${preview(id[0])}');background-position:${a.pos.join('% ')}%"></span>`
 return `<button data-id="${id}" class="e-item ${a.models?'e-object':''}" ${active?'aria-current="true"':''} aria-label="${name} · ${a.models?'3D model':a.studio?'Model study':'In game'}">
 <span class="e-thumb">${pic}</span><span>${icon(a.models?'mesh':'expand')}${name}</span></button>`
}
function stones(i=0){
 const counts=library.lod[i]
 return `<div class="e-head"><h3>Stone library</h3><label>Study <select data-rock aria-label="Choose stone">${library.lod.map((_,j)=>`<option value="${j}"${j===i?' selected':''}>${num(j+1)} / ${library.lod.length}</option>`).join('')}</select></label></div>
 <div class="e-levels">${image(preview('rock'+i),'The same stone at three levels of detail')}
 ${counts.map((n,j)=>`<div><strong>LOD ${j}</strong><span>${n.toLocaleString('en-US')} triangles</span></div>`).join('')}</div>
 <p>From the bank, a chip in the stone catches the light. Across the creek, only the outline matters. The last mesh keeps ${(100*counts[2]/counts[0]).toFixed(1)}% of the triangles in the first.</p>`
}
function stoneStudy(){
 return '<div class="e-rocks"></div>'
}
function inspect(){
 return `<div class="e-inspect">
 <h2></h2><div class="e-toolbar"></div>
 <div class="e-stage">
 <div class="puppet"><span class="c-shadow"></span><span role="status" class="cast-status"></span></div>
 <div class="e-onsite" hidden></div>
 <button data-step="-1" aria-label="Previous item">${arrow}</button><button data-step="1" aria-label="Next item">${arrow}</button>
 </div>
 <div class="e-variants"></div>
 <div class="cast-actions">
 <button data-act="less" aria-label="Zoom out">−</button>
 <button data-act="more" aria-label="Zoom in">+</button>
 <button data-act="wire" aria-label="Wireframe">${icon('mesh')}<span>Wireframe</span></button>
 <button data-act="reset" aria-label="Reset view">${icon('reset')}<span>Reset</span></button></div>
 <p id="cast-guide"><span>Drag to rotate · Scroll or pinch to zoom · Shift + drag to pan</span><span>Drag to rotate · Pinch to zoom · Two fingers to pan</span></p>
 <p aria-live="polite" class="e-description"></p>
 <div class="e-rail"></div></div>`
}


const deskItems=[['O03','Workstation',74,82],['O04','Keyboard',52,74],['O06','Desk lamp',78,41],['O05','Phone',41,59]]
function officeMap(){
 return `<div class="e-map">${still(media('view5'),'Workstation')}
 ${deskItems.map(([id,name,x,y],i)=>`<button data-id="${id}" aria-label="Explore ${name} in 3D" style="left:${x}%;top:${y}%">${i+1}</button>`).join('')}</div>`
}
function workstation(){
 return `<div class="e-desk"><div class="e-switch" role="group" aria-label="Open a desk model">
 ${deskItems.map(([id,n],i)=>`<button data-id="${id}"><b>${num(i+1)}</b>${n} ${icon('mesh')}</button>`).join('')}</div></div>`
}
function unload(video){
 if(!video)return
 video.onerror=video.onended=video.onplaying=null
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
  area.addEventListener('change',e=>{
   const sel=e.target
   if(sel.matches('[data-rock]')){
    const section=sel.closest('.e-rocks')
    section.innerHTML=stones(+sel.value)
    section.querySelector('select').focus({preventScroll:true})
   }
  })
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
  if(!this.list){this.scene=codes[i];this.populate();return}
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
  this.ticket=null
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
film(key,index=0){
  const list=films[key]||[{name:'Then & Now'}]
  const name=key==='time'?'Then & Now':key==='reel'?'Environment Reel':scenes[filmKeys.indexOf(key)][0]
  const box=this.dialog?.classList.contains('e-cinema')?this.dialog:this.open('cinema',name,
   `<video controls playsinline aria-label="${name}"></video><p role="status" hidden></p><div class="e-seek"></div>`)
  const video=box.querySelector('video'),p=box.querySelector('p')
  const item=list[index]
  box.querySelector('.e-seek').innerHTML=chapters(key,index)
  const current=box.querySelector('[aria-current]')
  if(current)current.parentNode.scrollLeft=current.offsetLeft-current.parentNode.offsetLeft-12
  p.hidden=true
  video.setAttribute('aria-label',name+' · '+item.name)
  video.onerror=()=>{
   if(!box.isConnected||!video.hasAttribute('src'))return
   p.hidden=false
   p.innerHTML=`Couldn’t play this chapter. <button data-film="${key}" data-chapter="${index}">Try again</button>`
  }
  video.onended=()=>{if(box.isConnected&&list[index+1])this.film(key,index+1)}
  video.src=url(item.file?'films/'+(narrow()&&item.mobile||item.file):'compare/time.mp4')
  video.play().catch(()=>{})
 }
 async populate(){
  const node=this.el.querySelector('.e-library')
  try{await requestLibrary()}catch{
   if(node.isConnected)node.innerHTML=heading('Props &amp; Assets')+'<button class="e-text" data-reload>Collection unavailable · Try again</button>'
   return
  }
  if(!node.isConnected)return
  const items=this.items=Object.keys(library.data).filter(id=>!building(id)&&id[0]===this.scene)
  const cats=this.categories=['All',...new Set(items.map(id=>library.data[id].cat))]
  node.innerHTML=heading('Props &amp; Assets',`<span>${items.length} studies · ${items.filter(id=>library.data[id].models).length} interactive</span>`)+`
   <div class="e-switch e-filter" role="group" aria-label="Filter assets">${cats.map((cat,i)=>tab(cat,'cat',i)).join('')}</div>
   <div class="e-grid"></div><div class="e-pages"><span role="status"></span><button data-more>Show more ${arrow}</button></div>`
  this.filter(0)
  const rocks=this.el.querySelector('.e-rocks')
  if(rocks)rocks.innerHTML=stones()
 }
 filter(cat){
  this.filtered=this.items.filter(id=>!cat||library.data[id].cat===this.categories[cat])
  this.shown=0
  this.el.querySelector('.e-grid').replaceChildren()
  this.more()
 }
 more(){
  const list=this.filtered,grid=this.el.querySelector('.e-grid'),pages=this.el.querySelector('.e-pages')
  const next=compact.matches?(this.shown?8:4):(this.shown?12:8)
  const slice=list.slice(this.shown,this.shown+next)
  grid.insertAdjacentHTML('beforeend',slice.map(id=>tile(id)).join(''))
  if(this.shown){
   const first=grid.children[this.shown]
   first.focus({preventScroll:true})
   if(first.getBoundingClientRect().top<0)first.scrollIntoView({block:'start'})
  }
  this.shown+=slice.length
  pages.hidden=list.length<=slice.length
  pages.querySelector('button').hidden=this.shown===list.length
  pages.querySelector('span').textContent=this.shown+' of '+list.length
 }
 async view(id){
  if(!library){
   const serial=this.ticket={}
   try{await requestLibrary()}catch{
    if(this.ticket===serial)this.open('memory','Collection unavailable',`<p>Collection unavailable.</p><button class="e-text" data-id="${id}">Try again</button>`)
    return
   }
   if(this.ticket!==serial)return
  }
  const fresh=!this.dialog?.classList.contains('e-model')
  if(fresh){
   this.open('model',titleOf(id),inspect())
   this.room=null
   this.order=building(id)?houses.map((_,i)=>id[0]+num(i+1)):this.filtered?.includes(id)?this.filtered:[id]
  }
  this.show(id,library.data[id].models?0:1)
 }
 show(id,mode,variant=0,keep=false){
  const a=library.data[id],isHome=building(id),west=id==='V08'&&variant===1,name=west?'West Bridge':titleOf(id),now=id[0]==='R'
  const home=isHome?id:this.room
  const model=a.models?.[variant]
  const target=isHome?(now?'V':'R')+id.slice(1):!west&&pairs[id]
  const old=this.model
  old?.dispose()
  this.model=null
  this.selection=id
  this.mode=mode
  this.variant=variant
  const box=this.dialog,frame=box.querySelector('.e-inspect'),field=frame.querySelector('.e-onsite')
  const prior=document.activeElement
  const focus=prior?.closest('.e-toolbar,.e-variants')&&prior.tagName==='BUTTON'
  const focusKey=focus&&Object.keys(prior.dataset)[0]
  const onsite=mode===1
  box.setAttribute('aria-label',name)
  box.scrollTop=0
  frame.classList.remove('is-ready')
  frame.querySelector('h2').innerHTML=home&&!isHome?`<button data-return>${titleOf(home)}</button> <span> / </span>${name}`:name
  const imgMode=a.studio?'Model study':'In game'
  const modes=isHome?['3D model','In game','Interior props']:a.models?['3D model',...(a.photo&&!west?[imgMode]:[])]:[]
  const toolbar=frame.querySelector('.e-toolbar')
  toolbar.innerHTML=`<div class="e-switch" role="group" aria-label="View mode">${modes.map((s,i)=>tab(s,'mode',i,mode)).join('')}</div>
   ${target?`<div class="e-switch" role="group" aria-label="Period">${tab('Then','period',0,+now)}${tab('Now','period',1,+now)}</div>`:''}`
  toolbar.hidden=modes.length<=1&&!target
  const variants=frame.querySelector('.e-variants')
  variants.innerHTML=!onsite&&a.models.length>1?`<div class="e-switch" role="group" aria-label="Model variants">${a.models.map((m,i)=>tab(m.label,'variant',i,variant)).join('')}</div>`:''
  for(const el of frame.querySelectorAll('.puppet,.cast-actions,#cast-guide'))el.hidden=onsite
  for(const el of frame.querySelectorAll('[data-step]'))el.hidden=this.order.length<2
  field.hidden=!onsite
  const info=frame.querySelector('.e-description')
  field.replaceChildren()
  if(onsite){
   const [, , ,n,notes]=isHome?houses[+id.slice(1)-1]:[]
   field.innerHTML=image(isHome?pair(n,now):url(a.photo),name,true)
   field.firstChild.onerror=()=>{
    if(field.firstChild?.tagName==='IMG'&&field.firstChild.complete&&!field.firstChild.naturalWidth)
     field.innerHTML='<button data-retry-still>Image unavailable · Try again</button>'
   }
   info.textContent=isHome?notes:(!a.models?imgMode+' · ':'')+a.caption
  }else{
   const {vertices,triangles,materials}=model
   info.textContent=`Web model · ${triangles.toLocaleString('en-US')} triangles · ${vertices.toLocaleString('en-US')} vertices · ${materials} material${materials===1?'':'s'}`
   frame.querySelector('.cast-status').textContent='Loading 3D…'
   const m=this.model=new Character(frame,{...model,house:true,prop:!isHome,name},this.display)
   if(keep&&old)for(const k of ['yaw','pitch','zoom','dx','dy','wire'])m[k]=old[k]
  }
  const rail=frame.querySelector('.e-rail')
  if(this.room){
   if(rail.dataset.home!==this.room){
    rail.dataset.home=this.room
    rail.innerHTML=this.order.map(item=>tile(item)).join('')
   }
   for(const b of rail.children){
    if(b.dataset.id===id||b.dataset.id===pairs[id]){
     b.setAttribute('aria-current','true')
     rail.scrollLeft=b.offsetLeft-(rail.clientWidth-b.clientWidth)/2
     rail.scrollTop=b.offsetTop-(rail.clientHeight-b.clientHeight)/2
    }else b.removeAttribute('aria-current')
   }
  }else{
   rail.replaceChildren()
   delete rail.dataset.home
  }
  if(focusKey)frame.querySelector(`[data-${focusKey}][aria-pressed=true]`)?.focus({preventScroll:true})
 }
 interiors(home){
  this.room=home
  this.order=linked[home[0]][+home.slice(1)-1].map(i=>home[0]+num(i))
  this.view(this.order[0])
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
  if('film' in d){this.film(d.film,Number(d.chapter||0));return}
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
   tech.querySelector('[data-frame]').innerHTML=src==='view5'?officeMap():still(media(src),name)
   const desk=tech.querySelector('.e-desk')
   if(desk)desk.hidden=src!=='view5'
   tech.querySelector('p').textContent=text
   return
  }
if('reload' in d){this.populate();return}
  if('more' in d){this.more();return}
  if('cat' in d){pressed(b);this.filter(+d.cat);return}
  if('id' in d){this.view(d.id);return}
  if('house' in d){this.view(('ruined' in d?'R':'V')+num(+d.house+1));return}
  if('return' in d){
   const home=this.room
   this.room=null
   this.order=houses.map((_,i)=>home[0]+num(i+1))
   this.view(home)
   return
  }
  if('step' in d){
   const n=this.order.length
   const current=this.order.includes(this.selection)?this.selection:pairs[this.selection]
   this.view(this.order[(this.order.indexOf(current)+n+(+d.step))%n])
   return
  }
  if(b.getAttribute('aria-pressed')==='true')return
  if('period' in d){
   const id=this.selection
   const k=d.period==='1'?'R':'V'
   if(building(id))this.order=houses.map((_,i)=>k+num(i+1))
   const next=building(id)?k+id.slice(1):pairs[id]
   this.show(next,this.mode===1&&!building(next)&&!library.data[next].photo?0:this.mode,0,true)
   return
  }
  if('variant' in d){this.show(this.selection,0,+d.variant,true);return}
  if('mode' in d){
   if(d.mode==='2')this.interiors(this.selection)
   else this.show(this.selection,+d.mode,this.variant)
   return
  }
  if('study' in d){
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
