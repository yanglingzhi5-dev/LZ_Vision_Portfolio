import * as T from 'three'
import {LightStage} from './light.js'
import {attachRenderer,sceneFile,sizeRenderer} from './base.js'
import {asset,clamp,exhibits} from './content.js'

// Preserve the Blender vertex paint. Inlay, wood, leaves and glaze are shaded in model space.
const objectVertex=/*glsl*/`
varying vec3 nrm,pos,swatch;
uniform mat4 objectSpace, lightV;
uniform float materialKind,clockTime;
varying vec3 vShadow,lNormal;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 nrm=normalize(normalMatrix*normal);
 pos=(objectSpace*wp).xyz;
 lNormal=mat3(objectSpace)*mat3(modelMatrix)*normal;
 vShadow=(lightV*vec4(pos,1.)).xyz*.5+.5;
 swatch=color.rgb;
 float breeze=sin(1.16*clockTime+pos.x*6.+pos.y*3.)+.48*sin(1.7*clockTime+pos.z*5.);
 if(materialKind==11.)pos.x+=.00265*breeze;
 if(materialKind==5.)pos.y+=.0013*sin(40.*pos.z-2.9*clockTime+pos.x*9.);
 if(materialKind==9.)pos.y+=.0012*sin(28.*pos.x-2.2*clockTime);
 gl_Position=projectionMatrix*viewMatrix*inverse(objectSpace)*vec4(pos,1.);
}`
const objectFrag=/*glsl*/`
varying vec3 nrm,pos,swatch;
uniform sampler2D lightDepth;
varying vec3 vShadow,lNormal;
uniform float roomLight;
float sun(vec3 n){
 vec3 l=normalize(vec3(-.7,1.28,.74));
 float slope=1.-abs(dot(l,n));
 float bias=.00058+slope*slope*.00165;
 float visibility=0.;
 for(int i=0;i<13;i++){
  float phi=float(i)*2.39996;
  vec2 offset=vec2(cos(phi),sin(phi))*sqrt(float(i))*.00062;
  float depth=textureLod(lightDepth,vShadow.xy+offset,0.).r;
  float d=vShadow.z-depth-bias;
  visibility+=1.-smoothstep(-.00042,.00039,d);
 }
 return visibility/13.;
}
uniform float materialKind,clockTime;
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.zyx+31.324);return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
// Crazing in a translucent celadon glaze. Periodic mapping around the thrown rim.
float glaze(vec3 p){
 vec2 q=vec2(atan(p.z*1.18,p.x)*30.,p.y*39.);
 q+=.55*noise(p*26.)+.109*noise(p*93.);
 vec2 tile=floor(q);
 vec2 fraction=fract(q);
 float d1=9.,d2=10.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 v=vec2(float(x),float(y));
  vec2 id=tile+v;
  vec2 point=.13+.74*vec2(hash(vec3(id,10.)),hash(vec3(id,52.)));
  vec2 delta=v+point-fraction;
  float length2=dot(delta,delta);
  d2=min(d2,max(d1,length2));d1=min(d1,length2);
 }
 return 1.-smoothstep(.0,.034+fwidth(d2-d1)*.36,d2-d1);
}
float sat(float v){return clamp(v,0.,1.);}
void main(){
 vec3 n=normalize(nrm)*(gl_FrontFacing?1.:-1.);
 if(dot(n,n)<.4)n=vec3(0.,.62,.78);
 vec3 l=normalize(vec3(-.61,.89,.62)),rim=normalize(vec3(.6,.53,-.42));
 vec3 localN=normalize(lNormal)*(gl_FrontFacing?1.:-1.);
 float lightVisibility=.23+.77*sun(localN);
 float diffuse=sat(.25+dot(localN,normalize(vec3(-.7,1.28,.74)))*.75);
 float sky=sat(dot(n,l))*.25;
 float interior=0.;
 if(roomLight>0.){
   float d=min(min(distance(pos,vec3(.202,.25,.13)),distance(pos,vec3(-.655,-.175,.01))),distance(pos,vec3(.36,-.25,-.2)));
   interior=.79*exp(-4.72*d);
 }
 float edge=sat(dot(n,rim))*(.22+.78*pow(1.-abs(n.z),1.6));
 float sheen=.027;
 vec3 c=swatch;
 float fine=noise(pos*235.);
 if(materialKind==1.||materialKind==2.){
   vec3 wood=materialKind==1.?pos.yxz:pos.xyz;
   float stripe=noise(wood*vec3(111.,5.,94.)+noise(wood*6.)*2.71);
   float growth=sin(128.*length(wood.xz+vec2(.012,-.013))+2.9*noise(wood*8.)+4.1*stripe);
   float striation=.11*sin(281.*wood.x+93.*wood.z+14.*stripe+noise(wood*5.)*14.);
   c*=.79+.314*stripe+.09*(fine-.36)+.091*growth+striation*.83;
   c+=.016*smoothstep(.754,.938,stripe);
   sheen=.046;
 }else if(materialKind==3.){
   c*=.87+.25*fine;
 }else if(materialKind==4.){
   float lichen=pow(noise(pos*14.5),2.)*smoothstep(-.1,.93,localN.y);
   c*=.58+.42*noise(pos*19.)+.33*fine+.16*noise(pos*44.);
   c=mix(c,vec3(.16,.182,.05)*(.81+fine*.43),lichen*.71);
 }else if(materialKind==5.){
   float undulation=noise(44.*pos-vec3(0.,0.,clockTime*.55));
   float wave=sin(242.*pos.z+undulation*7.+noise(21.*pos)*4.-clockTime*4.7);
   c=mix(c,vec3(.018,.26,.231),.31)+vec3(.066,.166,.124)*undulation;
   c+=vec3(.45,.75,.58)*pow(sat(wave),12.)*smoothstep(.37,.77,undulation);
   sheen=.2;
 }else if(materialKind==6.){sheen=.34;}
 else if(materialKind==10.){c*=1.-.185*glaze(pos);sheen=.42;}
 else if(materialKind==11.)c*=1.19;
 else if(materialKind==12.)c*=.55+.47*noise(38.*pos)+.46*fine;
 else if(materialKind==13.)c*=.56+.58*noise(pos*vec3(45.,7.,37.))+.31*fine;
 float direct=diffuse*lightVisibility;
 vec3 mixed = c*(vec3(.257,.228,.218)+vec3(.119,.17,.24)*(n.y*.5+.5)+vec3(1.,.865,.68)*(1.59*direct+sky)+vec3(1.32,1.09,.72)*edge);
 mixed+=c*vec3(2.1,.8,.26)*interior+vec3(.18,.046,.007)*interior;
 if(materialKind==2. && pos.y>.29){
   float soft=sat(localN.z*.68+.48)*smoothstep(.22,.52,pos.y);
   mixed+=swatch*vec3(.44,.319,.186)*soft;
 }
 float spec=pow(sat(dot(n,normalize(vec3(-.46,.74,1.49)))),materialKind==6.?43.:23.);
 mixed+=vec3(1.,.82,.59)*sheen*(spec*(.4+.6*lightVisibility)+edge*.62);
 if(materialKind==10.){
   float fres=pow(1.-abs(n.z),3.);
   mixed=mixed*.69+.30*c+vec3(.49,.61,.54)*fres*.55;
   float strip=pow(max(0.,1.-abs(n.x+.41+n.y*.12)),14.)*smoothstep(-.8,.09,n.y);
   mixed+=vec3(.23,.24,.21)*strip;
 }
 if(materialKind==11.)mixed+=c*.18;
 if(materialKind==3.)mixed*=.92+.095*sin(pos.y*685.)*sin(pos.x*725.);
 if(materialKind==5.)mixed+=c*.23;
 if(materialKind==7.)mixed+=vec3(.94,.47,.135)*(.96+.04*sin(clockTime*2.55));
 if(materialKind==8.){
   mixed=mix(mixed,c*vec3(1.14,1.06,.95),.64)*(.944+.092*fine);
 }
 if(materialKind==9.){
   mixed=c*vec3(1.17,1.11,1.09);
   mixed+=vec3(.14,.11,.087)*pow(sat(sin(pos.y*246.+noise(pos*32.)*2.4+clockTime*1.7)),9.);
 }
 // Preserve wood highlights and warm reflected fill while keeping dark cores.
 mixed=mixed/(vec3(.97)+.18*mixed);
 gl_FragColor=vec4(pow(max(mixed,vec3(.001)),vec3(.454545)),1.);
}`
const edgeVertex=/*glsl*/`
attribute vec3 edgeCoord;
varying vec3 bary,n;
void main(){
 bary=edgeCoord;
 n=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
`
const edgeFragment=/*glsl*/`
varying vec3 bary,n;
void main(){
 vec3 d=max(fwidth(bary),vec3(.00001));
 vec3 edge=smoothstep(vec3(.0),d*.97,bary);
 float coverage=1.-min(edge.x,min(edge.y,edge.z));
 float density=max(d.x,max(d.y,d.z));
 float light=.32+.68*abs(dot(normalize(n),normalize(vec3(-.62,.57,.65))));
 vec3 ground=vec3(.223,.15,.125)*light;
 vec3 bright=vec3(1.,.828,.568)*(.7+.3*light);
 vec3 ink=mix(ground,bright,.919*coverage*mix(1.,.462,smoothstep(.22,1.,density)));
 gl_FragColor=vec4(ink,1.);
}
`
function wireframe(mesh,on){
 if(!mesh.isMesh)return
 const cache=mesh.userData
 if(!cache.solid&&on){
  cache.solid=mesh.geometry;cache.colour=mesh.material
  cache.net=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
  const n=cache.net.attributes.position.count
  const a=new Uint8Array(n*3)
  for(let i=0;i<n;i++)a[i*3+i%3]=1
  cache.net.setAttribute('edgeCoord',new T.BufferAttribute(a,3))
  cache.edges=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:edgeVertex,fragmentShader:edgeFragment})
 }
 if(!cache.solid)return
 mesh.geometry=on?cache.net:cache.solid
 mesh.material=on?cache.edges:cache.colour
}

const kind={Walnut:1,Leather:1,Bark:1,Maple:2,Bamboo:2,Hair:2,Cotton:3,Silk:3,Straw:3,Stone:4,Slate:4,Water:5,Iris:6,Obsidian:6,Ceramic:6,Gilded_Carp:6,Projector:6,Reel0:6,Reel1:6,Glow:7,CutPaper:8,Ivory:8,Inlay:8,Boat:8,PaintedSun:8,PaintedWater:9,Celadon:10,Bloom:11,Floret:11,Moss:12,Turf:12,Cliff:13}

function exhibit(obj,info){
 const group=new T.Group()
 group.add(obj)
 const bounds=new T.Box3().setFromObject(obj,true)
 const dim=bounds.getSize(new T.Vector3())
 obj.position.sub(bounds.getCenter(new T.Vector3()))
 const root={value:new T.Matrix4()},time={value:0}
 const joints={}
 obj.traverse(mesh=>{
  if(!mesh.isMesh)return
  mesh.material=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{
   objectSpace:root,clockTime:time,lightV:{value:new T.Matrix4()},lightDepth:{value:null},
   roomLight:{value:info.file==='guesthouse'?1:0},materialKind:{value:kind[mesh.name]||0}
  },vertexShader:objectVertex,fragmentShader:objectFrag})
  if(['Boat','Gilded_Carp','Line','Reel0','Reel1','Iris'].includes(mesh.name)){
   joints[mesh.name]={node:mesh,p:mesh.position.clone(),s:mesh.scale.clone()}
  }
 })
 // Fit the actual rotated silhouette rather than an oversized axis-aligned box.
 group.rotation.set(info.pitch,info.yaw,0,'XYZ')
 group.updateMatrixWorld(true)
 const posed=new T.Box3().setFromObject(group,true)
 const size=posed.getSize(new T.Vector3()), center=posed.getCenter(new T.Vector3())
 group.rotation.set(0,0,0)
 return {obj,group,dim,root,time,size,center,joints}
}
function animateJoints(piece,t) {
 const {Boat,Gilded_Carp:fish,Line,Iris,Reel0,Reel1}=piece.joints
 if(Boat){
  Boat.node.position.set(Boat.p.x+.116*Math.sin(t*.41),Boat.p.y+.005*Math.sin(t*2.15),Boat.p.z)
  for(const reel of [Reel0,Reel1])if(reel)reel.node.rotation.z=-t*.83
 }
 if(fish&&Line){
  const angle=.048*Math.sin(t*1.94)+.012*Math.sin(t*3.87)
  for(const {node,p} of [fish,Line]){
   node.rotation.z=angle
   node.position.set(.689+Math.cos(angle)*(p.x-.689)-Math.sin(angle)*(p.y-1.71),
    1.71+Math.sin(angle)*(p.x-.689)+Math.cos(angle)*(p.y-1.71),p.z)
  }
 }
 if(Iris)Iris.node.scale.y=Iris.s.y*(1-.94*Math.exp(-(((t%5.7)-4.43)**2)*166))
}
function release(piece) {
 piece.obj.traverse(m=>{
  if(!m.isMesh)return
  const u=m.userData
  for(const v of new Set([m.geometry,m.material,u.net,u.edges,u.solid,u.colour]))v?.dispose()
 })
}
export class Viewer {
 constructor(el) {
  this.world=el
  this.canvas=el.querySelector('canvas')
  this.poster=el.querySelector('img')
  this.tools=el.querySelector('.tools')
  this.wireBtn=el.querySelector('#wireBtn')
  this.motion=el.querySelector('#motionBtn')
  this.status=el.querySelector('#status')
  this.scene=new T.Scene()
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
  this.camera.position.z=5
  this.cache=new Map()
  this.i=-1
  this.request=0
  this.reduced=matchMedia('(prefers-reduced-motion:reduce)')
  this.paused=this.reduced.matches
  this.tab=true
  this.updateMotion()
  this.connections()
  this.raf=0
  this.clock=0
  this.dirty=true
  this.tick=this.tick.bind(this)
  new ResizeObserver(()=>this.resize()).observe(el)
  document.addEventListener('visibilitychange',()=>this.refresh())
  document.addEventListener('lz-enter',()=>this.refresh())
  window.addEventListener('pageshow',()=>this.refresh())
 }
 visible(yes){
  this.tab=yes
  if(yes)this.resize()
  else this.activePointers.clear()
 }
 refresh(){
  this.dirty=true
  if(!this.raf&&this.tab&&!document.hidden)this.raf=requestAnimationFrame(this.tick)
 }
 updateMotion(){
  this.motion.setAttribute('aria-label',this.paused?'Play motion':'Pause motion')
  this.motion.querySelector('use').setAttribute('href',this.paused?'#play':'#pause')
 }
 resize(){
  const w=this.world.clientWidth,h=this.world.clientHeight
  if(w<1||h<1)return
  this.aspect=w/h
  if(this.renderer)sizeRenderer(this.renderer,w,h)
  this.refresh()
 }
 still(info){
  this.world.classList.add('live')
  this.world.setAttribute('aria-busy','false')
  this.tools.hidden=true
  this.canvas.hidden=true
  this.poster.src=asset('img/'+info.file+'-view.webp')
  this.poster.hidden=false
  this.poster.alt=info.caption
  this.world.dataset.model=info.file
  this.status.textContent='Still view of '+info.caption
 }
 async show(i,force=false){
  if(!force&&i===this.i&&this.poster.hidden)return
  const info=exhibits[i], ticket=++this.request, previous=this.i
  this.i=i
  this.world.classList.remove('live')
  this.world.setAttribute('aria-busy','true')
  this.status.textContent='Loading '+info.title
  this.canvas.setAttribute('aria-label',info.caption)
  this.activePointers.clear()
  this.tools.hidden=true
  this.wireBtn.setAttribute('aria-pressed','false')
  this.wired=false
  this.reset(true)
  this.switching=true
  const delay=previous>=0&&!this.reduced.matches&&this.tab?220:0
  const wait=new Promise(resolve=>setTimeout(resolve,delay))
  if(!window.WebGL2RenderingContext)return this.still(info)
  try{
   if(!this.renderer){
    this.renderer=attachRenderer(this.canvas,()=>this.show(this.i,true),()=>{
     ++this.request
     this.still(exhibits[this.i])
    })
    this.light=new LightStage()
   }
   let load=this.cache.get(i)
   if(!load){
    load=sceneFile(info.file).then(obj=>exhibit(obj,info))
    this.cache.set(i,load)
   }
   const [piece]=await Promise.all([load,wait])
   if(ticket!==this.request)return
   this.cache.delete(i)
   this.cache.set(i,load)
   while(this.cache.size>3){
    const [key,value]=this.cache.entries().next().value
    value.then(release,()=>{})
    this.cache.delete(key)
   }
   this.scene.clear()
   this.scene.add(piece.group)
   this.piece=piece
   animateJoints(piece,0)
   piece.obj.traverse(m=>wireframe(m,false))
   this.light.direct(this.renderer,this.scene,piece)
   this.canvas.hidden=false
   this.poster.hidden=true
   this.tools.hidden=false
   this.resize()
   this.clock=0
   this.switching=false
   this.swivel=this.reduced.matches||previous===-1?0:(previous>i?-.2:.2)
   if(this.aspect)this.draw(0)
   this.status.textContent=info.caption
   this.world.dataset.model=info.file
   this.world.setAttribute('aria-busy','false')
   this.world.classList.add('live')
   this.refresh()
  }catch(err){
   this.cache.delete(i)
   if(ticket===this.request){console.warn('Using local model preview.',err);this.still(info)}
  }
 }
 reset(snap=false){
  const info=exhibits[this.i]
  if(!info)return
  this.pitch=info.pitch;this.yaw=info.yaw;this.zoom=1
  this.free=false
  this.offsetX=this.offsetY=0
  if(snap||this.reduced.matches){this.rx=this.pitch;this.ry=this.yaw;this.rz=1}
  else this.ry=this.yaw+Math.atan2(Math.sin(this.ry-this.yaw),Math.cos(this.ry-this.yaw))
  this.refresh()
 }
 adjust(x=0,y=0,k=1){
  this.free=true
  this.yaw+=x;this.pitch=clamp(this.pitch+y,-.61,1.21);this.zoom=clamp(this.zoom*k,.65,2.65)
  this.refresh()
 }
 wire(){
  if(!this.piece||this.switching)return
  this.wired=!this.wired
  this.wireBtn.setAttribute('aria-pressed',String(this.wired))
  this.piece.obj.traverse(m=>wireframe(m,this.wired))
  this.refresh()
 }
 connections(){
  const canvas=this.canvas,pt=this.activePointers=new Map()
  this.wireBtn.onclick=()=>this.wire()
  this.world.querySelector('#resetBtn').onclick=()=>this.reset()
  this.motion.onclick=()=>{this.paused=!this.paused;this.updateMotion();this.refresh()}
  this.reduced.addEventListener('change',()=>{this.paused=this.reduced.matches;this.updateMotion();this.refresh()})
  let last=0,tap=null
  const span=()=>{const [a,b]=pt.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0}
  canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||this.switching)return
   canvas.setPointerCapture(e.pointerId)
   pt.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:performance.now(),multi:false})
   if(pt.size>1)for(const p of pt.values())p.multi=true
   last=span()
  })
  canvas.addEventListener('pointermove',e=>{
   const p=pt.get(e.pointerId)
   if(!p)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(pt.size>1){
    const length=span()
    if(length>0&&last>0)this.adjust(0,0,length/last)
    last=length
   }else this.adjust(5.35*dx/canvas.clientWidth,2.84*dy/canvas.clientHeight)
  })
  for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
   const p=pt.get(e.pointerId)
   if(!p)return
   pt.delete(e.pointerId)
   last=span()
   const now=performance.now()
   if(key==='pointerup'&&e.pointerType==='touch'&&!p.multi&&now-p.at<300&&Math.hypot(p.x-p.startX,p.y-p.startY)<9){
    if(tap&&now-tap.at<380&&Math.hypot(p.x-tap.x,p.y-tap.y)<28){tap=null;this.reset()}
    else tap={x:p.x,y:p.y,at:now}
   }else tap=null
  })
  canvas.addEventListener('dblclick',()=>this.reset())
  canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||this.switching)return
   e.preventDefault()
   this.adjust(0,0,Math.exp(-.00113*e.deltaY*(e.deltaMode===1?17:1)))
  },{passive:false})
  canvas.addEventListener('keydown',e=>{
   const act={ArrowUp:[0,-.16],ArrowDown:[0,.16],ArrowLeft:[-.33],ArrowRight:[.33],'+':[0,0,1.12],'=':[0,0,1.12],'-':[0,0,.88]}[e.key]
   if(act){e.preventDefault();this.adjust(...act)}
   if(e.key==='0')this.reset()
   if(e.key.toLowerCase()==='w')this.wire()
  })
  document.addEventListener('pointermove',e=>{
   if(this.free||this.paused||e.pointerType!=='mouse'||!this.tab||pt.size)return
   this.offsetX=(e.clientX/innerWidth-.5)*.117
   this.offsetY=(e.clientY/innerHeight-.5)*.061
   this.refresh()
  },{passive:true})
 }
 tick(now){
  this.raf=0
  if(!this.tab||document.hidden||this.switching||!this.piece||!this.poster.hidden||!this.aspect)return
  if(document.body.classList.contains('presenting'))return
  const elapsed=now-(this.lastFrame||0)
  if(this.dirty||elapsed>=31){
   this.lastFrame=now
   this.dirty=false
   this.draw(Math.min(.065,elapsed/1000))
  }
  if(this.dirty||!this.paused)this.raf=requestAnimationFrame(this.tick)
 }
 draw(dt){
  const {group,root,time,size,center}=this.piece
  if(!this.paused)this.clock+=dt
  time.value=this.clock
  animateJoints(this.piece,this.clock)
  const track=!this.free&&!this.paused
  const tx=this.pitch+(track?this.offsetY:0)
  const ty=this.yaw+(track?this.offsetX+.026*Math.sin(this.clock*.61):0)
  const damp=this.reduced.matches||dt===0?1:1-Math.exp(-dt*(this.activePointers.size?38:14))
  this.rx+=(tx-this.rx)*damp;this.ry+=(ty-this.ry)*damp;this.rz+=(this.zoom-this.rz)*damp
  this.swivel*=Math.exp(-dt*9)
  if(Math.abs(this.rx-tx)+Math.abs(this.ry-ty)+Math.abs(this.rz-this.zoom)+Math.abs(this.swivel)>.0005)this.dirty=true
  this.light.tilt(this.rx)
  group.rotation.set(this.rx,this.ry+this.swivel,0,'XYZ')
  group.updateMatrixWorld(true)
  root.value.copy(group.matrixWorld).invert()
  const cam=this.camera
  const half=Math.max(size.y/.907,size.x/(.914*this.aspect))*.5/this.rz
  cam.left=-half*this.aspect;cam.right=half*this.aspect
  cam.position.x=center.x
  cam.position.y=center.y-.018*half
  cam.bottom=-half;cam.top=half;cam.updateProjectionMatrix()
  this.renderer.render(this.scene,cam)
 }
}

