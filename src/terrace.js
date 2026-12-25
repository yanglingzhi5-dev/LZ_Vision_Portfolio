import * as T from "three"
import {Lens} from './lens.js'
import {smooth} from './base.js'
import {sets} from './sets.js'
import {stageVertex,stageFragment,horizonVert,horizonFrag,surfaceTypes} from './material.js'
const petalPink=[0xf8988e,0xffbcbd,0xffddd0,0xef788b,0xfbaaa5]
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
  const life=6.1+seed(i,7)*5.4
  settings.push({life,x:-3.76+seed(i,8)*4.57,d:5.53+seed(i,2)*3.68,y:3.63+seed(i,4)*1.71,
    start:seed(i,34)*life,drift:.42+seed(i,3)*.91,w:seed(i,2)*1.9+.5,rad:.016+seed(i,6)*.021})
  im.setColorAt(i,new T.Color(petalPink[i%petalPink.length]))
 }
 im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const m=new T.Object3D()
 function animate(time,inside,gust){
  for(let i=0;i<22;i++){
   const b=settings[i],phase=((time+b.start)%b.life)/b.life,t=phase*b.life
   let x=b.x+b.drift*phase+.23*Math.sin(b.w*t*.86)+.084*Math.sin(t*2.28)
   let y=b.y*(1.-phase)+.068*Math.sin(b.w*t*1.38)
   let d=b.d+.18*Math.sin(t*.78+i)
   if(i%6===1){x+=6.46;d+=3.26}
   if(inside){x=2.16+x*.32;d=4.98+.45*Math.cos(i*3.3+t*.4);y=1.04+2.41*(1.-phase)}
   const k=(inside&&i>=10?0:1)*Math.min(1,phase*11,(1-phase)*7)
   m.position.set(x+gust*.23*Math.cos(i),y,-d)
   m.rotation.set(i+t*1.54,1.2*Math.sin(b.w*t)+.53,t*b.w+i)
   m.scale.setScalar(k*b.rad*(inside?.793:1));m.updateMatrix();im.setMatrixAt(i,m.matrix)
  }
  im.instanceMatrix.needsUpdate=true
 }
 return {im,animate}
}
const uniform=value=>({value})
function sunDepth(count){
 const target=new T.WebGLRenderTarget(count,count,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 target.depthTexture=new T.DepthTexture(count,count,T.UnsignedIntType)
 return target
}
export class Terrace {
 constructor(key,group,renderer){
  this.inside=key==='studio'
  this.set=sets[key]
  this.scene=new T.Scene()
  this.renderer=renderer
  this.model=group
  this.sun=new T.Vector3(...(this.set.sun||[.76,1.,.427])).normalize()
  this.size=this.inside?3.2:10.91
  const small=window.matchMedia('(pointer:coarse)').matches
  this.lens=renderer.lzLens??=new Lens(renderer,small)
  const n=Math.min(renderer.capabilities.maxTextureSize,small?1536:2560)
  this.shade=sunDepth(n)
  this.mirror=new T.WebGLRenderTarget(small?480:896,small?300:560)
  const lamps=this.set.lamps.map(p=>new T.Vector4(...p))
  while(lamps.length<5)lamps.push(new T.Vector4(0,0,0,0))
  this.uni={
   now:uniform(0),room:uniform(+this.inside),sun:uniform(this.sun),
   shadeMap:uniform(this.shade.depthTexture),shadowPx:uniform(1/n),
   reflection:uniform(this.mirror.texture),mirrored:uniform(new T.Matrix4()),
   reflecting:uniform(0),projected:uniform(new T.Matrix4()),wind:uniform(1),
   wave:uniform(new T.Vector4()),lamps:uniform(lamps)
  }
  this.pulseTime=-100;this.gustTime=-100
  this.areas=exhibitObjects()
  this.anim={};this.picks=[];this.mirrorHide=[];this.outside=[]
  this.lit=lamps.map(()=>1);this.lamps=lamps
  this.rest={head:new T.Matrix4(),palm:new T.Matrix4(),fixed:new T.Matrix4()}
  const materials=new Map()
  const room=this.inside
  group.updateWorldMatrix(true,true)
  group.traverse(mesh=>{
   if(!mesh.isMesh)return
   const type=mesh.name.split('__')[0],kind=surfaceTypes[type]||0
   const k=(mesh.name.match(/__E([1-6])_/)||[])[1]-1
   const lamp=mesh.name.match(/__L(\d)/)?.[1]
   if(type==='Boat'){this.skiff=mesh;this.origin=mesh.position.clone()}
   const lit=lamp===undefined?uniform(1):this.areas.lamp[+lamp]
   const highlight=k>=0?this.areas.item[k]:uniform(0)
   const part=room&&/__(Head|Eyes)/.test(mesh.name)?'head':room&&/__(Palm|Pencil)/.test(mesh.name)?'palm':'fixed'
   // The thin rims share lacquer with the eyes but must not cast a second
   // silhouette on the moving portrait, even when the camera is still.
   const rim=room&&mesh.name==='Lacquer__Head'
   const id=kind+'-'+k+'-'+lamp+'-'+part+(rim?'-rim':'')
   if(!materials.has(id)) materials.set(id,new T.ShaderMaterial({
    uniforms:{...this.uni,kind:uniform(kind),rim:uniform(+rim),lampSwitch:lit,highlight,bindPose:uniform(this.rest[part]),articulated:uniform(+(part!=='fixed'))},
    vertexShader:stageVertex,fragmentShader:stageFragment,
    side:T.DoubleSide,vertexColors:true
   }))
   mesh.material=materials.get(id)
   mesh.frustumCulled=true
   // Draw nearby groups first. The camera always looks into the same courtyard.
   mesh.geometry.computeBoundingSphere()
   const center=mesh.geometry.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld)
   mesh.renderOrder=Math.min(24,Math.floor(center.length()*(room?1.3:.55)))
   if(rim||kind===11||kind===10||kind===12&&mesh.name.includes('Clearwater'))this.mirrorHide.push(mesh)
   if(k>=0||lamp!==undefined||type==='Stream'||mesh.name.includes('Peach0')){
    mesh.userData={place:k>=0?k:null,lamp:lamp!==undefined?+lamp:null,kind:type}
    this.picks.push(mesh)
   }
   if(room){
    if(/__(Head|Pencil|Eyes|Palm|Elbow|Pages|Shirt)/.test(mesh.name)){
     const id=mesh.name.split('__')[1].replace(/[0-9.]+$/,'')
     ;(this.anim[id]??=[]).push(mesh)
    }
    if(/__(Peak|Leaf|Stone|Peach|H[147]|Outside|Ridges|Garden)/.test(mesh.name))this.outside.push(mesh)
   }
  })
  if(room)this.posePuppet()
  this.scene.add(group)
  this.sky=new T.Mesh(new T.SphereGeometry(75,24,16),new T.ShaderMaterial({
   uniforms:this.uni,vertexShader:horizonVert,fragmentShader:horizonFrag,side:T.BackSide,depthTest:true,depthWrite:false
  }))
  this.sky.frustumCulled=false;this.sky.renderOrder=100
  this.cloud=makePetals()
  this.cloud.im.renderOrder=101
  this.scene.add(this.sky,this.cloud.im,new T.HemisphereLight(0xffedd5,0xffbbb2,1.93))
  const rim=new T.DirectionalLight(0xfff8ec,1.55);rim.position.set(2,5,2);this.scene.add(rim)
  this.basic=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  this.ray=new T.Raycaster()
  this.ready=false
 }
 posePuppet(){
  const pivot=(name,p)=>{
   const bone=new T.Group()
   bone.position.fromArray(p)
   this.model.add(bone)
   bone.updateWorldMatrix(true,true)
   for(const mesh of (this.anim[name]||[])) bone.attach(mesh)
   bone.userData.rest=bone.matrix.clone()
   return bone
  }
  const set=this.set
  this.neck=pivot('Head',set.neck||[0,0,0])
  for(const mesh of (this.anim.Eyes||[]))this.neck.attach(mesh)
  this.hand=pivot('Palm',set.elbow||[0,0,0])
  for(const mesh of (this.anim.Pencil||[]))this.hand.attach(mesh)
 }
 cast(){
  const {size,scene,renderer,inside}=this
  const camera=new T.OrthographicCamera(-size,size,size,-size,size*.08,size*3.4)
  const center=inside?new T.Vector3(.24,1.168,-2.41):new T.Vector3(.71,1.516,-8.604)
  camera.position.copy(this.sun).multiplyScalar(size*1.61).add(center)
  camera.lookAt(center);camera.updateMatrixWorld(true)
  this.uni.projected.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  this.sky.visible=this.cloud.im.visible=false
  for(const mesh of this.mirrorHide)mesh.visible=false
  scene.overrideMaterial=this.basic
  renderer.setRenderTarget(this.shade)
  renderer.render(scene,camera)
  scene.overrideMaterial=null;this.sky.visible=true
  const reflected=new T.PerspectiveCamera(66,1.6,.068,144)
  reflected.position.set(0,-2.56,.31)
  reflected.lookAt(2.4,.25,-6.793);reflected.updateMatrixWorld(true)
  this.uni.mirrored.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
  this.uni.reflecting.value=1
  this.uni.reflection.value=null
  renderer.setRenderTarget(this.mirror)
  if(!inside)renderer.render(scene,reflected)
  renderer.setRenderTarget(null)
  this.uni.reflecting.value=0;this.uni.reflection.value=this.mirror.texture
  for(const mesh of this.mirrorHide)mesh.visible=true
  this.cloud.im.visible=true
  this.ready=true
 }
 pick(camera,uv,quiet){
  this.ray.setFromCamera(uv,camera)
  const found=this.ray.intersectObjects(this.picks,false)[0]
  if(!found)return -1
  const {place,lamp,kind}=found.object.userData
  if(place!==null)return place
  if(lamp!==null)this.lit[lamp]=1-this.lit[lamp]
  if(kind==='Stream'&&!quiet){
   this.pulseTime=this.uni.now.value
   this.uni.wave.value.set(found.point.x,found.point.z,0,1)
  }
  if(['Bloom','Bark'].includes(kind)&&!quiet)this.gustTime=this.uni.now.value
  return -1
 }
 render(camera,dt,t,hover,quiet){
  if(!this.ready)this.cast()
  const wave=this.uni.wave.value
  wave.z=Math.min(4,t-this.pulseTime)
  wave.w=quiet?0:Math.max(0,1.-wave.z*.72)
  const age=t-this.gustTime
  const gust=quiet?0:Math.max(0,1.-.441*age)*Math.sin(age*5.9)
  this.uni.now.value=t
  this.uni.wind.value=quiet?0:1+gust*4
  for(let i=0;i<6;i++){
   const v=this.areas.item[i]
   v.value=quiet?+(hover===i):smooth(v.value,+(hover===i),dt,7)
  }
  for(let i=0;i<this.set.lamps.length;i++){
   const v=this.areas.lamp[i]
   v.value=quiet?this.lit[i]:smooth(v.value,this.lit[i],dt,9)
   this.lamps[i].w=this.set.lamps[i][3]*v.value
  }
  this.cloud.animate(t,this.inside,gust)
  if(this.skiff){
   const glide=Math.sin(t*.414)*.22,o=this.origin
   this.skiff.position.set(o.x+glide*.889,o.y+.0085*Math.sin(t*2.154),o.z+glide*.456)
  }
  if(this.neck){
   this.neck.rotation.set(.019*Math.sin(t*.786),.033*Math.sin(t*.68),-.014*Math.sin(t*.52))
   this.hand.rotation.set(.006*Math.sin(t*1.66),.019*Math.sin(t*2.136)+.015*Math.sin(t*.64),0.)
   // Keep the inlaid eyes visible and register grain and shadows to the moving puppet.
   this.neck.updateMatrix();this.hand.updateMatrix()
   this.rest.head.copy(this.neck.matrix).invert().premultiply(this.neck.userData.rest)
   this.rest.palm.copy(this.hand.matrix).invert().premultiply(this.hand.userData.rest)
  }
  this.lens.render(this.scene,camera,this.lamps,this.inside,quiet)
 }
 dispose(){
  this.shade.dispose();this.mirror.dispose();this.basic.dispose()
  this.scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
 }
}
function exhibitObjects(){
 return {item:Array.from({length:6},()=>uniform(0)),lamp:Array.from({length:5},()=>uniform(1))}
}
