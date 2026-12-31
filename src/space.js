import * as T from 'three'
import {glazePorcelain} from './porcelain.js'
import {asset,clamp,exhibits} from './content.js'

// Preserve the Blender vertex paint. Inlay, wood, leaves and glaze are shaded in model space.
const objectVertex=/*glsl*/`
varying vec3 nrm,pos,swatch;
uniform mat4 objectSpace, lightV;
uniform float materialKind,clockTime;
varying vec3 vShadow,lNormal;
#ifdef RIVER
 uniform vec3 impact;
 uniform float rippleAge;
#endif
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 nrm=normalize(normalMatrix*normal);
 pos=(objectSpace*wp).xyz;
 lNormal=mat3(objectSpace)*mat3(modelMatrix)*normal;
 vShadow=(lightV*vec4(pos,1.)).xyz*.5+.5;
 swatch=color.rgb;
 float breeze=sin(1.16*clockTime+pos.x*6.+pos.y*3.)+.48*sin(1.7*clockTime+pos.z*5.);
 if(materialKind==11.)pos.x+=.00265*breeze;
 if(materialKind==5.)pos.y+=.0007*sin(40.*pos.z-2.9*clockTime+pos.x*9.);
 #ifdef RIVER
 if(rippleAge>0.){
   vec2 delta=pos.xz-impact.xz;
   float r=length(delta);
   float phase=r-.122*rippleAge;
   float wave=exp(-abs(phase+.017)*28.-r*6.)*smoothstep(0.,.12,rippleAge);
   pos.y+=.005*wave*sin(184.*phase);
   if(materialKind==8.)pos.xz+=delta/max(r,.001)*wave*.023;
 }
 #endif
 if(materialKind==9.)pos.y+=.0012*sin(28.*pos.x-2.2*clockTime);
 gl_Position=projectionMatrix*viewMatrix*inverse(objectSpace)*vec4(pos,1.);
}`
const objectFrag=/*glsl*/`
varying vec3 nrm,pos,swatch;
uniform sampler2D lightDepth;
#ifdef PORCELAIN
 uniform vec4 vessel;
 uniform sampler2D underglaze;
#endif
#ifdef RIVER
 uniform vec3 impact;
 uniform float rippleAge;
#endif
varying vec3 vShadow,lNormal;
uniform float roomLight,garden;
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
   vec2 p=pos.xz;
   float t=clockTime;
   float ribbon=noise(vec3(p.x*16.,p.y*9.-t*.42,t*.085));
   float q=noise(vec3(8.*p.x,p.y*55.-t,t*.13));
   float lens=sin(p.y*135.+p.x*8.+q*5.-t*3.5);
   float lake=.5+.5*cos(31.*p.x+3.*ribbon+2.*q-t*.63);
   float fleck=smoothstep(.72,.985,lens)*smoothstep(.42,.83,ribbon);
   c=mix(vec3(.013,.123,.122),vec3(.077,.353,.308),ribbon*.63+q*.23+lake*.14);
   c+=vec3(.215,.33,.282)*fleck+vec3(.021,.038,.035)*q;
   #ifdef RIVER
   if(rippleAge>0.){
    float r=distance(pos.xz,impact.xz);
    float v=r-.122*rippleAge;
    float waves=sin(184.*v);
    float falloff=exp(-abs(v+.028)*29.-r*6.)*smoothstep(.0,.11,rippleAge);
    c+=vec3(.54,.83,.75)*falloff*(pow(max(0.,waves),4.)+.17*waves);
   }
   #endif
   sheen=.2;
 }else if(materialKind==6.){sheen=.34;}
 else if(materialKind==10.){
   float grain=noise(pos*42.);
   c*=1.036-.159*glaze(pos)+.036*(grain-.5);
   sheen=.38;
  }
 else if(materialKind==11.)c*=garden>0. ? 1.055 : 1.19;
 else if(materialKind==12.)c*=garden>0. ? (.735+.25*noise(40.*pos)+.29*fine):(.55+.47*noise(38.*pos)+.46*fine);
 else if(materialKind==13.){
   vec3 strata=pos*vec3(47.,7.,45.);
   float layer=noise(strata+noise(pos*9.)*2.);
   float veil=noise(2.4*strata+layer);
   float patina=smoothstep(.35,.78,noise(pos*11.)+.31*(localN.y-.4));
   c=mix(c,c*vec3(.68,.89,.67),patina*.52);
   float chalk=noise(vec3(pos.x*9.,pos.y*62.+layer*1.15,pos.z*10.));
   c*=.562+.275*layer+.221*veil+.132*fine+.149*chalk;
   c+=vec3(.049,.044,.029)*smoothstep(.599,.86,veil)*(.38+.62*fine);
   sheen=.072;
 }else if(materialKind==14.){sheen=.33;}
 else if(materialKind==15.){c*=.849+.15*fine+.15*noise(78.*pos);}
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
 if(materialKind==11.)mixed+=c*(garden>0. ? .135 : .18);
 if(garden>0.){
   float wrap=.5+.5*n.y;
   float bounce=1.-lightVisibility*diffuse;
   mixed+=c*vec3(.12,.137,.152)*wrap*bounce;
   if(materialKind==13.){
    mixed+=vec3(.027,.04,.036)*wrap;
    mixed+=c*.125*pow(sat(1.-abs(n.z)),2.);
   }
   if(materialKind==11.)mixed+=vec3(.041,.007,.004)*wrap;
   if(materialKind==4.)mixed=mix(mixed,c*.98,.16);
   if(materialKind==5.)mixed+=vec3(.08,.118,.126)*pow(1.-abs(n.z),3.);
  }
 if(materialKind==3.)mixed*=.92+.095*sin(pos.y*685.)*sin(pos.x*725.);
 if(materialKind==5.){
   float edgePool=smoothstep(.73,1.025,length(pos.xz*vec2(1.,1.21)));
   mixed=mixed*(.93-edgePool*.275)+c*.18;
   mixed+=vec3(.013,.034,.039)*edgePool;
  }
 if(materialKind==7.)mixed+=vec3(.94,.47,.135)*(.96+.04*sin(clockTime*2.55));
 if(materialKind==8.){
   mixed=mix(mixed,c*vec3(1.14,1.06,.95),.64)*(.944+.092*fine);
 }
 if(materialKind==9.){
   mixed=c*vec3(1.17,1.11,1.09);
   mixed+=vec3(.14,.11,.087)*pow(sat(sin(pos.y*246.+noise(pos*32.)*2.4+clockTime*1.7)),9.);
 }
 #ifdef PORCELAIN
  vec3 clay=(pos-vessel.xyz)*vessel.w;
  vec2 uv=vec2(.5+atan(clay.x,clay.z)/6.2831853,clay.y);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  float coat=1.-textureGrad(underglaze,uv,dx,dy).r;
  float exterior=smoothstep(.386,.402,length(clay.xz))+
     (1.-smoothstep(.064,.102,clay.y))*smoothstep(.327,.35,length(clay.xz));
  float pigment=sat(coat*exterior*(.95+.1*noise(410.*pos)));
  vec3 ceramic=mix(vec3(.94,.99,1.),vec3(.012,.125,.47),pow(pigment,.64));
  ceramic=mix(ceramic,vec3(.003,.038,.198),smoothstep(.68,.98,pigment)*.92);
  float studio=pow(sat(1.-abs(n.x+.47+.18*n.y)),27.)+.58*pow(sat(1.-abs(n.x-.75+.08*n.y)),20.);
  float gloss=pow(sat(dot(n,normalize(vec3(-.44,.46,.89)))),58.);
  mixed=swatch*ceramic*(.55+.61*direct+sky+.14*n.y);
  mixed+=vec3(.93,.97,1.)*(.18*studio*sat(n.z)+.31*gloss+.12*pow(1.-abs(n.z),3.));
 #endif
 // Preserve wood highlights and warm reflected fill while keeping dark cores.
 mixed=mixed/(vec3(.97)+.18*mixed);
 gl_FragColor=vec4(pow(max(mixed,vec3(.001)),vec3(.454545)),1.);
}`
const edgeVertex=/*glsl*/`
varying vec3 bary,n;
void main(){
 int corner=gl_VertexID%3;
 bary=corner==0?vec3(1.,0.,0.):corner==1?vec3(0.,1.,0.):vec3(0.,0.,1.);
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
// Wire mode needs one corner per vertex. Expand only positions and signed
// byte normals, with no copies of the source UVs, colours or texture data.
function wireGeometry(source){
 const {position,normal}=source.attributes
 const count=source.index?.count??position.count
 const indices=source.index?.array
 const vertices=new Float32Array(count*3),normals=new Int8Array(count*3)
 for(let i=0,k=0;i<count;i++,k+=3){
  const j=indices?indices[i]:i
  vertices[k]=position.getX(j)
  vertices[k+1]=position.getY(j)
  vertices[k+2]=position.getZ(j)
  normals[k]=Math.round(127*normal.getX(j))
  normals[k+1]=Math.round(127*normal.getY(j))
  normals[k+2]=Math.round(127*normal.getZ(j))
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.BufferAttribute(vertices,3))
 out.setAttribute('normal',new T.BufferAttribute(normals,3,true))
 if(source.boundingSphere)out.boundingSphere=source.boundingSphere.clone()
 return out
}
export function wireframe(mesh,on){
 if(!mesh.isMesh)return
 const cache=mesh.userData
 if(!cache.solid&&on){
  cache.solid=mesh.geometry;cache.colour=mesh.material
  cache.net=wireGeometry(mesh.geometry)
  cache.edges=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:edgeVertex,fragmentShader:edgeFragment})
 }
 if(!cache.solid)return
 mesh.geometry=on?cache.net:cache.solid
 mesh.material=on?cache.edges:cache.colour
}

// The expanded wire mesh can be much larger than the indexed original.
// Keep it only for the active exhibit, never for every model in the cache.
export function resetWire(piece){
 piece?.obj.traverse(m=>{
  if(!m.isMesh||!m.userData.net)return
  wireframe(m,false)
  const u=m.userData
  u.net.dispose()
  u.edges.dispose()
  delete u.net;delete u.edges;delete u.solid;delete u.colour
 })
}

const kind={Walnut:1,Leather:1,Bark:1,Maple:2,Bamboo:2,Hair:2,Cotton:3,Silk:3,Straw:3,Stone:4,Slate:4,Water:5,Iris:6,Obsidian:6,Ceramic:6,Gilded_Carp:6,Projector:6,Reel0:6,Reel1:6,Glow:7,CutPaper:8,Ivory:8,Inlay:8,Boat:8,PaintedSun:8,PaintedWater:9,Celadon:10,Bloom:11,Floret:11,Moss:12,Turf:12,Cliff:13,Brass:14,Conifer:15,Paving:4,Drift:8}

export function exhibit(obj,info){
 const group=new T.Group()
 group.add(obj)
 const bounds=new T.Box3().setFromObject(obj,true)
 const dim=bounds.getSize(new T.Vector3())
 obj.position.sub(bounds.getCenter(new T.Vector3()))
 group.updateMatrixWorld(true)
 const root={value:new T.Matrix4()},time={value:0}
 const ripple=info.file==='valley'?{point:new T.Vector3(.04,.355,.545).add(obj.position),age:{value:-1}}:null
 const joints={}
 obj.traverse(mesh=>{
  if(!mesh.isMesh)return
  mesh.material=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{
   objectSpace:root,clockTime:time,lightV:{value:new T.Matrix4()},lightDepth:{value:null},
   roomLight:{value:info.file==='guesthouse'?1:0},garden:{value:info.file==='valley'?1:0},materialKind:{value:kind[mesh.name]||0}
  },vertexShader:objectVertex,fragmentShader:objectFrag})
  if(mesh.name==='Porcelain')glazePorcelain(mesh)
  if(ripple&&(mesh.name==='Water'||mesh.name==='Drift')){
   mesh.material.defines={RIVER:1}
   mesh.material.uniforms.impact={value:ripple.point}
   mesh.material.uniforms.rippleAge=ripple.age
  }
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
 return {obj,group,dim,root,time,size,center,joints,ripple}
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
export function release(piece) {
 piece.obj.traverse(m=>{
  if(!m.isMesh)return
  const u=m.userData
  for(const v of new Set([m.geometry,m.material,u.net,u.edges,u.solid,u.colour]))v?.dispose()
 })
}
// Default framing for the interactive exhibit and its still preview.
const defaultZoom = .8

export class Viewer {
 constructor(el,display) {
  this.world=el
  this.display=display
  this.retry=el.querySelector('#retry3d')
  this.retry.onclick=()=>{
   this.retry.textContent='Reconnecting…'
   this.display.retry(true)
  }
  this.stage=el.querySelector('#stage')
  this.visit=document.querySelector('#visit')
  this.panBtn=el.querySelector('#panBtn')
  this.expandBtn=el.querySelector('#expandBtn')
  this.panX=this.panY=this.focusAmount=0
  this.inspecting=false
  this.poster=el.querySelector('img')
  this.tools=el.querySelector('.tools')
  this.wireBtn=el.querySelector('#wireBtn')
  this.motion=el.querySelector('#motionBtn')
  this.status=el.querySelector('#status')
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
  this.camera.position.z=5
  this.i=-1
  this.reduced=matchMedia('(prefers-reduced-motion:reduce)')
  this.paused=this.reduced.matches
  this.tab=true
  this.updateMotion()
  this.connections()
  this.raf=0
  this.clock=0
  this.dirty=true
  this.tick=this.tick.bind(this)
  const observer=new ResizeObserver(()=>this.resize())
  observer.observe(el)
  observer.observe(this.visit)
  window.addEventListener('resize',()=>this.resize())
  window.addEventListener('scroll',()=>{if(this.tab&&this.stage.classList.contains('unbound'))this.resize()},{passive:true})
  document.addEventListener('visibilitychange',()=>this.refresh())
  document.addEventListener('lz-enter',()=>this.refresh())
  window.addEventListener('pageshow',()=>this.refresh())
 }
 get canvas(){return this.display.canvas}
 visible(yes){
  this.tab=yes
  if(yes)this.resize()
  else {
   this.activePointers.clear()
   this.reset(true)
   cancelAnimationFrame(this.raf)
   this.raf=0
   this.display.stop(this)
  }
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
  const slot=this.world.getBoundingClientRect()
  if(slot.width<1||slot.height<1)return
  this.width=slot.width
  this.height=slot.height
  this.aspect=slot.width/slot.height
  const rect=this.stage.classList.contains('unbound')?this.stage.getBoundingClientRect():slot
  this.frame={w:rect.width,h:rect.height,x:slot.left+slot.width/2-rect.left,y:slot.top+slot.height*.491-rect.top}
  if(this.inspecting){
   const a=this.visit,r=a.offsetParent.getBoundingClientRect()
   a.style.setProperty('--visit-x',(rect.width/2-r.left-a.offsetLeft-a.offsetWidth/2)+'px')
   a.style.setProperty('--visit-y',(rect.height-r.top-a.offsetTop-a.offsetHeight)+'px')
  }
  if(this.display.owner===this&&!this.switching)this.display.resize(rect.width,rect.height)
  this.refresh()
 }
 unbind(on){
  if(this.stage.classList.contains('unbound')===on)return
  this.stage.classList.toggle('unbound',on)
  this.resize()
 }
 inspect(on){
  if(this.inspecting===on)return
  this.inspecting=on
  this.panX=this.panY=0
  this.setPan(false)
  this.panBtn.hidden=!on
  document.body.classList.toggle('inspecting',on)
  this.expandBtn.setAttribute('aria-label',on?'Close enlarged view':'Enlarge model')
  this.expandBtn.querySelector('use').setAttribute('href',on?'#close':'#expand')
  if(on&&!this.world.contains(document.activeElement))this.canvas.focus({preventScroll:true})
  this.resize()
 }
 setPan(on){
  this.panning=on
  this.stage.classList.toggle('panning',on)
  this.panBtn.setAttribute('aria-pressed',String(on))
 }
 pan(x,y){
  if(!this.inspecting)return
  const span=this.pixelSize()
  const maxX=this.piece.size.x/span*.44,maxY=this.piece.size.y/span*.44
  this.panX=clamp(this.panX+x,-maxX,maxX)
  this.panY=clamp(this.panY+y,-maxY,maxY)
  this.refresh()
 }
 pixelSize(zoom=this.zoom){
  const {size}=this.piece
  return Math.max(size.y/(.907*this.height),size.x/(.914*this.width))/zoom
 }
 unavailable(){
  const info=exhibits[this.i]
  this.switching=true
  this.activePointers.clear()
  this.reset(true)
  this.world.classList.add('live')
  this.world.setAttribute('aria-busy','false')
  this.tools.hidden=true
  this.canvas.hidden=true
  this.retry.textContent='Retry 3D'
  this.retry.hidden=false
  const url=asset('img/'+info.file+'-view.webp')
  if(this.poster.getAttribute('src')!==url)this.poster.src=url
  this.poster.style.transform='scale('+defaultZoom+')'
  this.poster.hidden=false
  this.poster.alt=info.caption
  this.world.dataset.model=info.file
  this.status.textContent='Showing a still preview. Select Retry 3D to reconnect.'
 }
 show(i){
  if(this.display.owner===this&&i===this.i&&this.poster.hidden)return
  const info=exhibits[i],previous=this.i
  const change=previous>=0&&i!==previous&&this.display.owner===this
  this.i=i
  this.switching=true
  this.world.classList.remove('live')
  this.world.setAttribute('aria-busy','true')
  this.status.textContent='Loading '+info.title
  this.canvas.setAttribute('aria-label',info.caption)
  this.activePointers.clear()
  this.tools.hidden=true
  this.retry.hidden=true
  this.wireBtn.setAttribute('aria-pressed','false')
  this.wired=false
  this.reset(true)
  this.swivel=this.reduced.matches||!change?0:(previous>i?-.2:.2)
  this.display.start(this,i,change&&!this.reduced.matches?120:0)
 }
 connected(piece){
  const info=exhibits[this.i]
  const retryFocused=document.activeElement===this.retry
  this.piece=piece
  this.clock=0
  this.switching=false
  this.wired=false
  this.wireBtn.setAttribute('aria-pressed','false')
  this.canvas.setAttribute('aria-label',info.caption)
  this.resize()
  if(!this.draw(0))return
  this.poster.hidden=true
  this.retry.hidden=true
  if(retryFocused)this.canvas.focus({preventScroll:true})
  this.tools.hidden=false
  this.status.textContent=info.caption
  this.world.dataset.model=info.file
  this.world.setAttribute('aria-busy','false')
  this.world.classList.add('live')
  this.refresh()
 }
 reset(snap=false){
  const info=exhibits[this.i]
  if(!info)return
  this.pitch=info.pitch;this.yaw=info.yaw;this.zoom=defaultZoom
  this.inspect(false)
  if(snap||this.reduced.matches){this.focusAmount=0;this.unbind(false)}
  this.free=false
  this.offsetX=this.offsetY=0
  if(snap||this.reduced.matches){this.rx=this.pitch;this.ry=this.yaw;this.rz=this.zoom}
  else this.ry=this.yaw+Math.atan2(Math.sin(this.ry-this.yaw),Math.cos(this.ry-this.yaw))
  this.refresh()
 }
 adjust(x=0,y=0,k=1){
  if(!this.piece||this.switching)return
  this.free=true
  this.unbind(true)
  this.yaw+=x
  this.pitch=clamp(this.pitch+y,-.85,1.48)
  const old=this.zoom
  this.zoom=clamp(old*k,.65*defaultZoom,2.65)
  // A small gap between entry and exit avoids flicker during a pinch.
  if(!this.inspecting&&this.zoom>1.03)this.inspect(true)
  if(this.inspecting&&this.zoom<=.97)this.inspect(false)
  if(this.inspecting&&old!==this.zoom){
   this.panX*=this.zoom/old
   this.panY*=this.zoom/old
  }
  this.refresh()
 }
 wire(){
  if(!this.piece||this.switching)return
  this.wired=!this.wired
  this.wireBtn.setAttribute('aria-pressed',String(this.wired))
  if(this.wired)this.piece.obj.traverse(m=>wireframe(m,true))
  else resetWire(this.piece)
  this.refresh()
 }
 connections(){
  const stage=this.stage,pt=this.activePointers=new Map()
  this.wireBtn.onclick=()=>this.wire()
  this.panBtn.onclick=()=>this.setPan(!this.panning)
  this.expandBtn.onclick=()=>{
   if(this.inspecting){this.reset();return}
   const {size}=this.piece
   const fit=Math.max(size.y/(innerHeight*.755),size.x/(innerWidth*.91))
   this.adjust(0,0,clamp(this.pixelSize(1)/fit,1.04,2.65)/this.zoom)
  }
  document.addEventListener('keydown',e=>{
   if(this.inspecting&&e.key==='Escape'){e.preventDefault();this.reset();this.canvas.focus({preventScroll:true})}
  })
  this.world.querySelector('#resetBtn').onclick=()=>this.reset()
  this.motion.onclick=()=>{this.paused=!this.paused;this.updateMotion();this.refresh()}
  this.reduced.addEventListener('change',()=>{this.paused=this.reduced.matches;this.updateMotion();this.refresh()})
  let last=0,tap=null
  const span=()=>{const [a,b]=pt.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0}
  stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||this.switching)return
   this.canvas.setPointerCapture(e.pointerId)
   pt.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:performance.now(),multi:false})
   if(pt.size>1)for(const p of pt.values())p.multi=true
   last=span()
  })
  stage.addEventListener('pointermove',e=>{
   const p=pt.get(e.pointerId)
   if(!p)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(pt.size>1){
    const length=span()
    const active=this.inspecting
    if(length>0&&last>0)this.adjust(0,0,length/last)
    if(active)this.pan(dx*.5,dy*.5)
    last=length
   }else if(this.inspecting&&(this.panning||e.shiftKey))this.pan(dx,dy)
   else this.adjust(5.35*dx/(this.inspecting?this.frame.w:this.width),2.84*dy/(this.inspecting?this.frame.h:this.height))
  })
  for(const key of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(key,e=>{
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
  stage.addEventListener('dblclick',()=>this.reset())
  stage.addEventListener('wheel',e=>{
   if(e.ctrlKey||this.switching)return
   e.preventDefault()
   this.adjust(0,0,Math.exp(-.00113*e.deltaY*(e.deltaMode===1?17:1)))
  },{passive:false})
  stage.addEventListener('keydown',e=>{
   const act={ArrowUp:[0,-.16],ArrowDown:[0,.16],ArrowLeft:[-.33],ArrowRight:[.33],'+':[0,0,1.12],'=':[0,0,1.12],'-':[0,0,.88]}[e.key]
   if(act){
    e.preventDefault()
    if(this.inspecting&&(e.shiftKey||this.panning)&&e.key.startsWith('Arrow'))this.pan(120*act[0],200*(act[1]||0))
    else this.adjust(...act)
   }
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
  if(this.dirty||elapsed>=39){
   this.lastFrame=now
   this.dirty=false
   this.draw(Math.min(.065,elapsed/1000))
  }
  if(this.dirty||!this.paused)this.raf=requestAnimationFrame(this.tick)
 }
 draw(dt){
  const {center}=this.piece
  if(!this.paused)this.clock+=dt
  animateJoints(this.piece,this.clock)
  const track=!this.free&&!this.paused
  const tx=this.pitch+(track?this.offsetY:0)
  const ty=this.yaw+(track?this.offsetX+.026*Math.sin(this.clock*.61):0)
  const damp=this.reduced.matches||dt===0?1:1-Math.exp(-dt*(this.activePointers.size?38:14))
  this.rx+=(tx-this.rx)*damp;this.ry+=(ty-this.ry)*damp;this.rz+=(this.zoom-this.rz)*damp
  this.swivel*=Math.exp(-dt*9)
  if(Math.abs(this.rx-tx)+Math.abs(this.ry-ty)+Math.abs(this.rz-this.zoom)+Math.abs(this.swivel)>.0005)this.dirty=true
  const cam=this.camera
  const target=this.inspecting?1:0
  this.focusAmount+=(target-this.focusAmount)*damp
  if(Math.abs(target-this.focusAmount)>.0005)this.dirty=true
  else this.focusAmount=target
  if(!this.free&&this.focusAmount===0&&Math.abs(this.rz-defaultZoom)<.002)this.unbind(false)
  // Framing remains relative to the homepage slot. Only the visible drawing
  // surface changes when the model leaves the slot.
  const f=this.frame,t=this.focusAmount,unit=this.pixelSize(this.rz)
  const half=unit*f.h*.5
  cam.left=-unit*f.w*.5;cam.right=-cam.left
  cam.position.x=center.x-unit*((f.x-f.w*.5)*(1-t)+this.panX)
  cam.position.y=center.y+unit*((f.y-f.h*.5)*(1-t)+this.panY)
  cam.bottom=-half;cam.top=half;cam.updateProjectionMatrix()
  return this.display.render(this,cam,this.clock,this.rx,this.ry+this.swivel)
 }
}

