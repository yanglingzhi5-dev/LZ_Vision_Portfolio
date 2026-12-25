import * as T from 'three'
import {LightStage} from './light.js'
import {DEG,lerp,smooth,attachRenderer,sceneFile,sizeRenderer} from './base.js'
import {asset,clamp,exhibits,isSmall} from './content.js'
export {Courtyard} from './walk.js'

// The smaller gallery viewer shares the material language of the physical set.
const objectVertex=/*glsl*/`
varying vec3 nrm,pos,swatch;
uniform mat4 objectSpace, lightV;
varying vec3 vShadow,lNormal;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 nrm=normalize(normalMatrix*normal);
 pos=(objectSpace*wp).xyz;
 lNormal=mat3(objectSpace)*mat3(modelMatrix)*normal;
 vShadow=(lightV*vec4(pos,1.)).xyz*.5+.5;
 swatch=color.rgb;
 gl_Position=projectionMatrix*viewMatrix*wp;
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
float sat(float v){return clamp(v,0.,1.);}
void main(){
 vec3 n=normalize(nrm)*(gl_FrontFacing?1.:-1.);
 if(dot(n,n)<.4)n=vec3(0.,.62,.78);
 vec3 l=normalize(vec3(-.61,.89,.62)),rim=normalize(vec3(.6,.53,-.42));
 vec3 localN=normalize(lNormal)*(gl_FrontFacing?1.:-1.);
 float lightVisibility=sun(localN);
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
   c+=vec3(.115,.33,.27)*pow(sat(sin(212.*pos.z+noise(pos*36.)*6.+clockTime*2.74)),14.);
   sheen=.12;
 }else if(materialKind==6.){sheen=.34;}
 float direct=diffuse*lightVisibility;
 vec3 mixed = c*(vec3(.149,.119,.117)+vec3(.102,.138,.192)*(n.y*.5+.5)+vec3(1.,.84,.585)*(1.68*direct+sky)+vec3(1.74,1.07,.58)*edge);
 mixed+=c*vec3(2.1,.8,.26)*interior+vec3(.18,.046,.007)*interior;
 if(materialKind==2. && pos.y>.29){
   float soft=sat(localN.z*.68+.48)*smoothstep(.22,.52,pos.y);
   mixed+=swatch*vec3(.44,.319,.186)*soft;
 }
 float spec=pow(sat(dot(n,normalize(vec3(-.46,.74,1.49)))),materialKind==6.?43.:23.);
 mixed+=vec3(1.,.82,.59)*sheen*(spec*(.4+.6*lightVisibility)+edge*.62);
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

const kind={Walnut:1,Maple:2,Bamboo:2,Hair:2,Cotton:3,Straw:3,Stone:4,Slate:4,Water:5,Obsidian:6,Ceramic:6,Gilded_Carp:6,Glow:7,CutPaper:8,Ivory:8,Inlay:8,Boat:1,PaintedSun:7,PaintedWater:9}
const modelCache=new Map()
async function fetchPiece(info){
 if(modelCache.has(info.file))return modelCache.get(info.file)
 const result=sceneFile(info.file)
 .then((obj)=>{
  const group=new T.Group()
  group.add(obj)
  const bounds=new T.Box3().setFromObject(obj,true)
  const dim=bounds.getSize(new T.Vector3())
  obj.position.sub(bounds.getCenter(new T.Vector3()))
  const root={value:new T.Matrix4()},time={value:0}
  obj.traverse(mesh=>{
   if(!mesh.isMesh)return
   mesh.material=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{
    objectSpace:root,clockTime:time,lightV:{value:new T.Matrix4()},lightDepth:{value:null},roomLight:{value:info.file==='guesthouse'?1:0},materialKind:{value:kind[mesh.name]||0}
   },vertexShader:objectVertex,fragmentShader:objectFrag})
  })
  const boat=obj.children.find(m=>m.name==='Boat')
  return {obj,group,dim,root,time,boat,origin:boat?.position.clone()}
 }).catch(e=>{modelCache.delete(info.file);throw e})
 modelCache.set(info.file,result)
 return result
}
export class Inspection {
 constructor(el,onChange){
  this.area=el;this.canvas=el.querySelector('canvas');this.change=onChange
  this.poster=el.querySelector('img')
  this.scene=new T.Scene()
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
  this.camera.position.z=5
  this.i=-1;this.time=0
  this.wire=document.getElementById('wireBtn')
  this.wire.onclick=()=>this.toggleWire()
  this.connections()
 }
 get active(){return this.i!==-1}
 toggleWire(){
  if(!this.displayed)return
  this.wired=!this.wired
  this.displayed.obj.traverse(m=>wireframe(m,this.wired))
  this.wire.setAttribute('aria-pressed',String(this.wired))
  this.change()
 }
 close(){
  if(this.wired)this.toggleWire()
  this.i=-1;this.displayed=null;this.scene.clear();this.area.classList.remove('ready','still')
  this.poster.hidden=true;this.held=false
 }
 posterOnly(){
  if(this.i<0)return
  this.poster.src=asset('img/'+exhibits[this.i].file+'-view.webp')
  this.poster.hidden=false;this.canvas.hidden=true
  this.area.classList.add('still','ready')
  this.area.setAttribute('aria-label',exhibits[this.i].caption)
  this.area.tabIndex=-1
 }
 async open(i){
  this.close();this.i=i
  this.poster.alt=exhibits[i].caption;this.canvas.hidden=false;this.reset(true)
  this.area.tabIndex=0
  this.area.setAttribute('aria-label','Inspect '+exhibits[i].caption+'. Drag or use the arrow keys to rotate. Use plus and minus to zoom, W for wireframe and zero to reset.')
  try{
   if(!window.WebGL2RenderingContext)return this.posterOnly()
   if(!this.renderer)this.renderer=attachRenderer(this.canvas,()=>{if(this.active)this.open(this.i)},()=>this.posterOnly())
   this.resize()
   const piece=await fetchPiece(exhibits[i])
   if(this.i!==i)return
   this.displayed=piece
   this.scene.add(piece.group)
   this.stageLight ||=new LightStage()
   if(piece.boat)piece.boat.position.copy(piece.origin)
   this.stageLight.direct(this.renderer,this.scene,piece)
   this.resize()
   this.frame(0,true)
   this.area.classList.add('ready')
   this.change()
  }catch(err){this.posterOnly()}
 }
 resize(){
  if(!this.active||!this.renderer)return
  const w=Math.max(1,this.area.clientWidth),h=Math.max(1,this.area.clientHeight)
  sizeRenderer(this.renderer,w,h,1.8)
  this.aspect=w/h
  this.change()
 }
 reset(immediate=false){
  if(this.i<0)return
  this.yaw=exhibits[this.i].yaw;this.pitch=exhibits[this.i].pitch;this.zoom=1
  if(immediate){this.rx=this.pitch;this.ry=this.yaw;this.rz=1}
  this.time=0
  this.interacted=false;this.change()
 }
 modify(deltaX=0,deltaY=0,zoom=1){
  this.yaw+=deltaX;this.pitch=clamp(this.pitch+deltaY,-.57,1.19);this.zoom=clamp(this.zoom*zoom,.72,1.68);this.interacted=true
  this.change()
 }
 connections(){
  const el=this.area
  const touch=new Map()
  let last=0
  const separation=()=>{const [a,b]=[...touch.values()];return a&&b? Math.hypot(a.x-b.x,a.y-b.y):0}
  el.addEventListener('pointerdown',e=>{
   if(e.target.closest('button')||!this.active||e.button!==0||this.poster.hidden===false)return
   el.setPointerCapture(e.pointerId)
   touch.set(e.pointerId,{x:e.clientX,y:e.clientY});last=separation()
   this.held=true;this.interacted=true
  })
  el.addEventListener('pointermove',e=>{
   let prev=touch.get(e.pointerId);if(!prev||!this.active)return
   touch.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(touch.size>1){
    const length=separation()
    if(last>0&&length>0)this.modify(0,0,length/last)
    last=length;return
   }
   this.modify((e.clientX-prev.x)*5.85/el.clientWidth,(e.clientY-prev.y)*3.46/el.clientHeight)
  })
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,e=>{
   touch.delete(e.pointerId);this.held=touch.size>0
  })
  el.addEventListener('wheel',e=>{if(!this.active||e.ctrlKey)return;e.preventDefault();this.modify(0,0,Math.exp(-.0011*e.deltaY))},{passive:false})
  el.addEventListener('keydown',e=>{
   if(e.target!==el)return
   const action={ArrowUp:[0,-.16],ArrowDown:[0,.16],ArrowLeft:[-.33],ArrowRight:[.33],'+':[0,0,1.12],'=':[0,0,1.12],'-':[0,0,.88]}[e.key]
   if(action){e.preventDefault();e.stopPropagation();this.modify(...action)}
   if(e.key==='0')this.reset()
   if(e.key.toLowerCase()==='w')this.toggleWire()
  })
  document.querySelector('#plusBtn').onclick=()=>this.modify(0,0,1.15)
  document.querySelector('#minusBtn').onclick=()=>this.modify(0,0,1/1.15)
  document.querySelector('#resetBtn').onclick=()=>this.reset()
 }
 frame(dt,quiet){
  if(!this.displayed||!this.active||!this.renderer||!this.poster.hidden)return
  if(!quiet)this.time+=dt
  const {group,dim,root,time,boat,origin}=this.displayed
  if(boat)boat.position.set(origin.x+.128*Math.sin(this.time*.414),origin.y+.0054*Math.sin(this.time*2.154),origin.z)
  let dx=this.pitch,dy=this.yaw
  if(!this.interacted&&!quiet)dy+=Math.sin(this.time*.45)*.087
  this.rx=quiet?dx:smooth(this.rx,dx,dt,this.held?29:13)
  this.ry=quiet?dy:smooth(this.ry,dy,dt,this.held?29:13)
  this.rz=quiet?this.zoom:smooth(this.rz,this.zoom,dt,12)
  this.stageLight.tilt(this.rx)
  group.rotation.set(this.rx,this.ry,0,'XYZ');group.updateMatrixWorld(true)
  root.value.copy(group.matrixWorld).invert()
  time.value=this.time
  const height=Math.max(dim.y+dim.z*.16,(dim.x+.15*dim.z)/this.aspect)
  const half=height*.638/this.rz
  const cam=this.camera
  cam.left=-half*this.aspect;cam.right=half*this.aspect
  cam.bottom=-half*1.065;cam.top=half*.935;cam.updateProjectionMatrix()
  this.renderer.render(this.scene,cam)
 }
}
