import * as T from "three"
import {LightStage} from './light.js'
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js"
import {asset,clamp,exhibits,isSmall} from "./content.js"

const W=1672, H=941, F=1190, DEG=180/Math.PI
const point=([x,y,d])=>new T.Vector3((x-W*.5)*d/F,(H*.5-y)*d/F,-d)
const lerp=T.MathUtils.lerp
const smooth=(current,to,dt,rate=7)=>lerp(current,to,1-Math.exp(-dt*rate))
const petalPink=[0xf8988e,0xffbcbd,0xffddd0,0xef788b,0xfbaaa5]
const studioCache=new Map(),prints=new Map()
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const maps=new T.TextureLoader()
function plate(s){
 if(!prints.has(s))prints.set(s,maps.loadAsync(asset("img/"+s+".webp")).then(t=>{
  t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t
 }).catch(err=>{prints.delete(s);throw err}))
 return prints.get(s)
}
async function sceneFile(key){
 const res=await fetch(asset("models/"+key+".glb"))
 if(!res.ok)throw Error('The object is unavailable ('+res.status+').')
 const {scene}=await loader.parseAsync(await res.arrayBuffer(),"")
 return scene
}
function attachRenderer(canvas,ready,lost){
 const options={alpha:true,antialias:canvas.id==='objectCanvas',powerPreference:'low-power',depth:true,stencil:false,preserveDrawingBuffer:false}
 const context=canvas.getContext('webgl2',options)
 if(!context)throw new Error('Unable to open a 3D context.')
 const renderer=new T.WebGLRenderer({canvas,context,...options})
 renderer.setClearColor(0,0)
 canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault();lost() })
 canvas.addEventListener('webglcontextrestored',ready)
 return renderer
}
function sizeRenderer(renderer,w,h,ratio=1.65){
 const scale=Math.max(.6,Math.min(window.devicePixelRatio||1,ratio,Math.sqrt(2950000/(w*h))))
 const width=Math.round(w*scale),height=Math.round(h*scale)
 if(renderer.domElement.width!==width||renderer.domElement.height!==height)
  renderer.setSize(width,height,false)
}
// Prelit architecture is projected in its original virtual camera space. Do the
// homogeneous divide in the fragment shader, preserving straight vanishing lines.
const scenicVertex = /*glsl*/'varying vec3 gate;\nvoid main(){'+
 'vec4 w=modelMatrix * vec4(position,1.);'+
 'gate=vec3(w.xy*vec2(1190./1672.,1190./941.) -vec2(.5)*w.z,-w.z);'+
 'gl_Position=projectionMatrix*viewMatrix*w;}'
const scenicFragment = /*glsl*/[
 'uniform sampler2D image;uniform float time,room;uniform vec3 interest; varying vec3 gate;',
 'float beam(vec2 px, vec2 p,vec2 r){vec2 d=(px-p)/r;return exp(-dot(d,d));}',
 'void main(){',
 ' vec2 uv=gate.xy/gate.z;vec2 p=vec2(uv.x,1.-uv.y)*vec2(1672.,941.);',
 ' vec3 col=texture2D(image,uv).rgb;',
 ' float t=time;float u=p.x;float v=p.y;',
 ' vec2 lit=mix(vec2(157.,396.),vec2(570.,151.),room);',
 ' float l=.82+.1*sin(t*2.3)+.065*cos(t*3.39)+.05*sin(t*8.55);',
 ' col+=vec3(.084,.032,.004)*l*beam(p,lit,vec2(62.,83.)*(1.+.5*room));',
 ' if(room<.5){',
 '  col+=vec3(.078,.036,.01)*l*beam(p,vec2(1006.,548.),vec2(79.,37.));',
 '  float sun=.015*(.5+.5*sin(t*.68+u*.008+sin(v*.014+t*.34)));',
 '  col+=vec3(1.,.84,.42)*sun*beam(p,vec2(850.,725.),vec2(373.,185.));',
 '  float edge=mix(1299.,1048.,smoothstep(747.,910.,v));',
 '  float creek=smoothstep(edge,edge+42.,u)*(1.-smoothstep(1469.,1519.,u))*smoothstep(745.,787.,v);',
 '  creek*=max(smoothstep(-.015,.039,col.g-col.r),beam(p,vec2(1235.,836.),vec2(26.,45.)))*smoothstep(1142.,1200.,u);',
 '  float shelf=smoothstep(1270.,1308.,u)*(1.-smoothstep(1450.,1486.,u))*smoothstep(716.,734.,v)*(1.-smoothstep(769.,793.,v));',
 '  float farfall=beam(p,vec2(1354.,220.),vec2(7.,34.));',
 '  if(creek+shelf+farfall>.005){',
 '   float a=sin(.099*u+sin(.118*v+t*1.47)*2.7+t*1.11)+.55*cos(u*.185+v*.25-t);',
 '   float ripple=sin(v*.79+sin(.05*u+1.99*t)+a*.5-2.3*t);',
 '   float flash=pow(max(0.,ripple),6.)*pow(max(0.,.56+.42*sin(a*3.2-u*.071+t)),3.);',
 '   float gold=beam(p,vec2(1232.,844.),vec2(38.,45.));',
 '   col+=creek*(mix(vec3(.43,.68,.66),vec3(1.,.78,.32),gold)*flash* .39 +.043*ripple);',
 '   float threads=sin(.73*u+sin(.17*v-4.*t)+.55*sin(.35*u));',
 '   float foam=smoothstep(.25,1.,sin(.32*v+sin(1.7*u)-t*6.4));',
 '   col+=vec3(.82,.92,1.)*((shelf+farfall*.48)*(.072*threads+.109*foam));',
 '  }',
 '  col+=vec3(.077,.046,.015)*beam(p,interest.xy,vec2(98.,88.))*interest.z;',
 ' }else{',
 '  float brook=beam(p,vec2(1454.,395.),vec2(62.,41.));',
 '  col+=vec3(.045,.06,.06)*brook*sin(v*.574+sin(u*.07+t)-t*1.91);',
 '  col+=vec3(1.,.8,.42)*.022*sin(t*.71+u*.012)*beam(p,vec2(946.,708.),vec2(359.,98.));',
 ' }',
 ' gl_FragColor=vec4(col,1.);',
 '}'
].join('\n')
const pinPoints=exhibits.map(e=>point(e.pin))
const vec=new T.Vector3()
function makePetals(){
 // Each leaf has a central fold, a notched tip and curved edges.
 const pos=[],idx=[]
 for(let i=0;i<=6;i++){
  const u=i/6,span=Math.pow(Math.sin(u*3.14159),.62)*(.53+.37*u)
  for(let j=0;j<=4;j++){
   const f=(j-2)/2
   pos.push(span*f,2*u-1-u**6*.2*(1-f*f),.31*f*f*Math.sin(u*Math.PI)+.35*u**2)
   if(j&&i){let k=5*i+j;idx.push(k,k-1,k-6,k,k-6,k-5)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const im=new T.InstancedMesh(geo,mat,22)
 const seed=(i,n)=> (Math.sin(i*112.47+n*75.67)*32453.712)%1*.5+.5
 const settings=[]
 for(let i=0;i<22;i++){
  let life=7.6+seed(i,7)*6.1,d=3.1+seed(i,12)*4.5
  let x=322+seed(i,17)*668
  if(i%5===1)x=1445+seed(i,7)*143
  let y=40+seed(i,2)*209
  settings.push({x,y,d,life,start:seed(i,34)*life,drift:95+seed(i,3)*208,w:seed(i,2)*1.9+.5,rad:2.9+seed(i,6)*3.7})
  im.setColorAt(i,new T.Color(petalPink[i%petalPink.length]))
 }
 im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const m=new T.Object3D()
 function animate(time,inside){
  for(let i=0;i<22;i++){
   const b=settings[i],phase=((time+b.start)%b.life)/b.life,t=phase*b.life
   let x=b.x+b.drift*phase+36*Math.sin(b.w*t*.86)+11*Math.sin(t*2.28)
   let y=b.y+phase*687+8*Math.sin(b.w*t*1.38)
   let d=b.d+.18*Math.sin(t*.78+i)
   if(inside){
    x=1246+(x-320)*.27;y=86+phase*375;d=7.4+Math.sin(t)/5
   }
   const k=(inside?i<7&&x>1251&&x<1570:1)*Math.min(1,phase*11,(1-phase)*6)
   m.position.copy(point([x,y,d]));m.rotation.set(i+t*1.54,1.2*Math.sin(b.w*t)+.53,t*b.w+i)
   m.scale.setScalar(k*b.rad*d/F*(inside?.65:1));m.updateMatrix();im.setMatrixAt(i,m.matrix)
  }
  im.instanceMatrix.needsUpdate=true
 }
 return {im,animate}
}
export class Courtyard {
 constructor({canvas,backdrop,anchors,change}){
  this.el=canvas;this.under=backdrop;this.spots=anchors;this.change=change
  this.pointer=new T.Vector2();this.offset=new T.Vector2()
  this.time=0;this.key='';this.visibleIndex=2;this.route='home'
  this.camera=new T.PerspectiveCamera(2*Math.atan(H*.5/F)*DEG,W/H,.045,140)
  this.aim=836;this.focus=0;this.light=0;this.drag=0;this.zoom=1;this.centerY=H/2;this.centerX=W/2
  this.width=1;this.height=1;this.windowBox=[0,0,W,H];this.hover=-1
  this.uniforms={time:{value:0},room:{value:0},image:{value:null},interest:{value:new T.Vector3()}}
  try{
   if(!window.WebGL2RenderingContext)throw Error()
   this.renderer=attachRenderer(canvas,()=>this.recover(),()=>this.fallback())
   this.material=new T.ShaderMaterial({uniforms:this.uniforms,vertexShader:scenicVertex,fragmentShader:scenicFragment,side:T.DoubleSide})
   this.cloud=makePetals()
   this.world=new T.Scene()
   this.world.add(this.cloud.im,new T.HemisphereLight(0xffedd5,0xffbbb2,2.08))
   let light=new T.DirectionalLight(0xfff8ec,1.55);light.position.set(2,5,2);this.world.add(light)
  }catch{this.fallback()}
  this.resize()
 }
 fallback(){
  this.el.classList.remove('live');this.unavailable=true
  document.body.classList.add('offline3d');this.change()
 }
 recover(){
  this.unavailable=false;document.body.classList.remove('offline3d')
  if(this.scene)this.el.classList.add('live')
  this.change()
 }
 async load(key){
  if(this.key===key) return
  const serial=this.key=key
  this.el.classList.remove('live')
  this.under.style.backgroundImage='url("'+asset('img/'+key+'.webp')+'")'
  this.world?.remove(this.scene)
  this.scene=null
  this.resize()
  if(!this.renderer)return
  try{
   if(!studioCache.has(key))studioCache.set(key,Promise.all([sceneFile(key),plate(key)]))
   const [scene,texture]=await studioCache.get(key)
   if(serial!==this.key)return
   this.uniforms.room.value=key==='studio'?1:0;this.uniforms.image.value=texture
   scene.traverse(o=>{if(o.isMesh)o.material=this.material})
   this.scene=scene;this.world.add(scene);this.el.classList.add('live');this.unavailable=false
   document.body.classList.remove('offline3d')
   this.change()
  }catch(e){studioCache.delete(key);this.fallback()}
 }
 resize(){
  this.width=Math.max(1,this.el.clientWidth);this.height=Math.max(1,this.el.clientHeight)
  const aspect=this.width/this.height
  if(this.renderer)sizeRenderer(this.renderer,this.width,this.height)
  this.framing=Math.min(1.018,aspect/(W/H))*.974
  this.updateCamera(true);this.change()
 }
 setRoute(route,index){
  this.route=route
  if(index>=0)this.visibleIndex=index
  this.drag=0;this.hover=-1
  this.load(route==='about'?'studio':'courtyard')
  this.updateCamera(true)
 }
 updateCamera(snap=false,dt=0){
  const w=this.width,h=this.height,about=this.key==='studio',narrow=isSmall.matches,ratio=w/h
  const inModel=this.route==='exhibit'
  const p=exhibits[this.visibleIndex].pin
  const weight=this.focus
  const hv=Math.min(1,weight)
  const zoom=1+hv*.58
  const sw=Math.min(W,H*ratio)*.969/zoom,sh=sw/ratio
  const targetX=about?(narrow?1065:836):narrow?p[0]+this.drag:W/2
  const midY=about&&ratio>1.88?Math.min(465,sh*.5+26):H/2
  const nx=clamp(lerp(targetX,p[0],hv),sw/2+9,W-sw/2-9)
  const ny=clamp(lerp(midY,p[1],hv),sh/2+6,H-sh/2-6)
  const instant=snap||this.quiet||this.unavailable||this.sliding||(!narrow&&!inModel)
  this.centerX=instant?nx:smooth(this.centerX,nx,dt,8.8)
  this.centerY=instant?ny:smooth(this.centerY,ny,dt,8.8)
  this.aim=nx
  const left=this.centerX-sw/2,top=this.centerY-sh/2
  this.windowBox=[left,top,sw,sh]
  const cam=this.camera
  cam.setViewOffset(W,H,left,top,sw,sh)
  const dx=this.offset.x*(about?.009:.018),dy=this.offset.y*(about?.0046:.009)
  cam.position.set(dx,dy,.002)
  cam.lookAt(0,0,about?-3.1:-5.2);cam.updateMatrixWorld()
  if(this.unavailable||!this.scene){
   this.under.style.backgroundSize=(W*w/sw)+'px '+(H*h/sh)+'px'
   this.under.style.backgroundPosition=(-left*w/sw)+'px '+(-top*h/sh)+'px'
  }
  if(this.route==='home')this.place()
 }
 place(){
  const [l,t,w,h]=this.windowBox
  for(let i=0;i<this.spots.length;i++){
   const anchor=this.spots[i]
   const item=exhibits[i],p=item.pin
   let u,v
   if(!this.unavailable&&this.scene){
    vec.copy(pinPoints[i]).project(this.camera)
    u=(.5+vec.x*.5)*this.width;v=(.5-vec.y*.5)*this.height
   }else{u=(p[0]-l)*this.width/w;v=(p[1]-t)*this.height/h}
   const unit=this.width/w
   const dx=clamp(item.offset[0]*unit,anchor.half+13-u,this.width-u-anchor.half-13)
   const dy=item.offset[1]*unit
   const key=[u,v,dx,dy,unit].map(x=>Math.round(x*10)).join('-')
   if(key===anchor.location)continue
   anchor.location=key
   const st=anchor.style
   const varpx=(k,v)=>st.setProperty('--'+k,v.toFixed(2)+'px')
   varpx('u',u);varpx('v',v)
   varpx('dx',dx);varpx('dy',dy)
   varpx('bw',Math.max(45,item.hit[0]*unit));varpx('bh',Math.max(44,item.hit[1]*unit))
   varpx('len',Math.hypot(dx,dy)+.5);st.setProperty('--angle',Math.atan2(-dy,dx)+'rad')
  }
 }
 frame(dt,quiet){
  this.quiet=quiet
  if(!quiet)this.time+=dt
  let t=this.time
  let goal=this.route==='exhibit'?1:0
  this.focus=quiet?goal:smooth(this.focus,goal,dt,8.5)
  let active=this.hover>=0
  const next=active?this.hover:this.visibleIndex
  const p=exhibits[next].pin
  this.light=smooth(this.light,active?1:0,dt,8)
  this.uniforms.interest.value.set(p[0],p[1],this.light)
  if(quiet){this.offset.set(0,0)}
  else{
   this.offset.x=smooth(this.offset.x,this.pointer.x+.12*Math.sin(t*.42),dt,4.2)
   this.offset.y=smooth(this.offset.y,this.pointer.y+.09*Math.cos(t*.54),dt,4.2)
  }
  this.updateCamera(false,dt)
  if(!this.scene||!this.renderer||this.unavailable)return
  this.uniforms.time.value=t
  this.cloud.animate(t,this.key==='studio')
  this.renderer.render(this.world,this.camera)
 }
}


// A colour pass with baked, per-vertex visibility, directional fibres and a
// movable broad key. Model coordinates are retained when the object turns.
const objectVertex=/*glsl*/`
varying vec3 nrm,pos,swatch;
varying vec2 printUV;
uniform mat4 objectSpace, lightV;
varying vec3 vShadow,lNormal;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 nrm=normalize(normalMatrix*normal);
 pos=(objectSpace*wp).xyz;
 lNormal=mat3(objectSpace)*mat3(modelMatrix)*normal;
 vShadow=(lightV*vec4(pos,1.)).xyz*.5+.5;
 swatch=color.rgb;
 printUV=vec2(uv.x,1.0-uv.y);
 gl_Position=projectionMatrix*viewMatrix*wp;
}`
const objectFrag=/*glsl*/`
varying vec3 nrm,pos,swatch;
varying vec2 printUV;
uniform sampler2D printMap,lightDepth;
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
  float depth=texture2D(lightDepth,vShadow.xy+offset).r;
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
 if(materialKind==8.||materialKind==9.){
  vec3 pic=texture2D(printMap,printUV).rgb;
  mixed=pow(pic,vec3(2.2))*mix(.71,1.19,diffuse*(.15+.85*lightVisibility))*vec3(1.,.984,.948);
  if(materialKind==9.){
   mixed+=pow(pic,vec3(2.))*vec3(.16,.14,.11);
   mixed+=vec3(.11,.085,.073)*pow(sat(sin(pos.y*140.+sin(pos.x*27.-clockTime)*2.+clockTime*1.5)),12.)*(1.-smoothstep(.05,.35,printUV.y));
  }
 }
 // Preserve wood highlights and warm reflected fill while keeping dark cores.
 mixed=mixed/(vec3(.97)+.18*mixed);
 gl_FragColor=vec4(pow(max(mixed,vec3(.001)),vec3(.454545)),1.);
}`
const kind={Walnut:1,Maple:2,Bamboo:2,Hair:2,Cotton:3,Straw:3,Stone:4,Slate:4,Water:5,Obsidian:6,Ceramic:6,Gilded_Carp:6,Glow:7,Ink_Studies:8,Print:8,Film:9}
const modelCache=new Map()
async function fetchPiece(info){
 if(modelCache.has(info.file))return modelCache.get(info.file)
 const result=Promise.all([sceneFile(info.file),...Object.values(info.maps||{}).map(plate)])
 .then(([obj,texture])=>{
  const group=new T.Group()
  group.add(obj)
  const bounds=new T.Box3().setFromObject(obj,true)
  const dim=bounds.getSize(new T.Vector3())
  obj.position.sub(bounds.getCenter(new T.Vector3()))
  const root={value:new T.Matrix4()},time={value:0}
  obj.traverse(mesh=>{
   if(!mesh.isMesh)return
   mesh.material=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{
    printMap:{value:texture||null},objectSpace:root,clockTime:time,lightV:{value:new T.Matrix4()},lightDepth:{value:null},roomLight:{value:info.file==='guesthouse'?1:0},materialKind:{value:kind[mesh.name]||0}
   },vertexShader:objectVertex,fragmentShader:objectFrag})
  })
  return {obj,group,dim,root,time}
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
  this.connections()
 }
 get active(){return this.i!==-1}
 close(){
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
  this.area.setAttribute('aria-label','Inspect '+exhibits[i].caption+'. Drag or use the arrow keys to rotate. Use plus and minus to zoom.')
  try{
   if(!window.WebGL2RenderingContext)return this.posterOnly()
   if(!this.renderer)this.renderer=attachRenderer(this.canvas,()=>{if(this.active)this.open(this.i)},()=>this.posterOnly())
   this.resize()
   const piece=await fetchPiece(exhibits[i])
   if(this.i!==i)return
   this.displayed=piece
   this.scene.add(piece.group)
   this.stageLight ||=new LightStage()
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
  })
  document.querySelector('#plusBtn').onclick=()=>this.modify(0,0,1.15)
  document.querySelector('#minusBtn').onclick=()=>this.modify(0,0,1/1.15)
  document.querySelector('#resetBtn').onclick=()=>this.reset()
 }
 frame(dt,quiet){
  if(!this.displayed||!this.active||!this.renderer||!this.poster.hidden)return
  if(!quiet)this.time+=dt
  const {group,dim,root,time}=this.displayed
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
