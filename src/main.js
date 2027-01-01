import {exhibits} from './content.js'
import {Viewer} from './space.js'
import {Display} from './display.js'
import {About} from './about.js'
import {Cast} from './cast.js'
import {Environment} from './environment.js'

const $ = s => document.querySelector(s)
const display = new Display($('#stage canvas'))
const viewer = new Viewer($('#world'),display)
const nav = $('nav'), indicator = $('nav i')
const sections = {about:'About', projects:'Projects', resume:'Résumé', contact:'Contact'}
const story = new About($('#about'),display)
const gallery = new Cast($('#cast'),display)
const environments = new Environment($('#env'),display)
const baseTitle = document.title
let current = 0, onHome = false, returning = false
const options = exhibits.map(({title},i)=>{
 const row = document.createElement('button')
 const name = document.createElement('span'), num = document.createElement('span')
 name.className='name'
 name.textContent=title
 num.className='num'
 num.setAttribute('aria-hidden','true')
 num.textContent=String(i+1).padStart(2,'0')
 row.append(num,name)
 row.setAttribute('aria-controls','world visit')
 row.addEventListener('click',()=>select(i))
 row.addEventListener('keydown',e=>{
   const delta={ArrowDown:1, ArrowUp:-1, Home:-i, End:exhibits.length-1-i}[e.key]
   if(delta===undefined)return
   e.preventDefault()
   const next=(i+delta+exhibits.length)%exhibits.length
   options[next].focus()
   select(next)
 })
 $('.categories').append(row)
 return row
})
function select(i) {
 current=i
 const info=exhibits[i]
 options.forEach((button,k)=>button.setAttribute('aria-pressed',String(i===k)))
 $('#visit span').textContent='View '+info.title
 $('#visit').href='#work/'+info.slug
 viewer.show(i)
}
function underline() {
 const link=nav.querySelector('[aria-current]')
 indicator.style.width=link.offsetWidth+'px'
 indicator.style.transform='translateX('+link.offsetLeft+'px)'
}
function route(first=false) {
 const hash=location.hash.slice(1)
 const cast=gallery.matches(hash)
 const env=environments.matches(hash)
 const index=exhibits.findIndex(el=>hash==='work/'+el.slug || hash==='projects/'+el.slug || (cast&&el.slug==='characters-and-props') || (env&&el.slug==='environment-art'))
 const page=index!==-1||hash==='work'?'projects':Object.hasOwn(sections,hash)?hash:'home'
 const home=page==='home',about=page==='about'
 nav.querySelectorAll('a').forEach(link=>{
  if(link.hash==='#'+page) link.setAttribute('aria-current','page')
  else link.removeAttribute('aria-current')
 })
 gallery.leave()
 environments.leave()
 document.body.classList.toggle('reading',about)
 document.body.classList.toggle('casting',cast||env)
 $('#home').hidden=!home
 $('#about').hidden=!about
 $('#detail').hidden=home||about||cast||env
 $('#env').hidden=!env
 $('#cast').hidden=!cast
 if(!about)story.hide()
 if(home){
  document.title=baseTitle
  if(!onHome) select(returning?current:0)
  viewer.visible(true)
 }else{
  viewer.visible(false)
  const title=index<0?sections[page]:exhibits[index].title
  document.title=title+' — Lingzhi Yang'
  if(!about)$('#detail h1').textContent=title
  $('#content').replaceChildren()
  $('#content').dataset.section=index<0?page:exhibits[index].slug
  if(index>=0)current=index
  returning=index>=0
  $('#world').classList.add('live')
 }
 onHome=home
 underline()
 if(env){environments.enter(hash);return}
 if(cast){gallery.enter(hash);return}
 if(!first||about)scrollTo(0,0)
 if(about)story.show()
 if(!first)$(home?'.profile h1':about?'#about h1':'#detail h1').focus({preventScroll:true})
}
window.addEventListener('hashchange',()=>route())
for(const link of document.querySelectorAll('header a[href="#home"]')){
 link.addEventListener('click',()=>{
  returning=false
  if(onHome)select(0)
 })
}
new ResizeObserver(underline).observe(nav)
route(true)
document.fonts.ready.then(()=>{underline();requestAnimationFrame(()=>nav.classList.add('animated'))})

