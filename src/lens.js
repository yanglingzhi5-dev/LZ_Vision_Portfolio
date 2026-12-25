import * as T from 'three'

// Compact screen-space finish. Reconstruct real distances from the camera and
// depth buffer so contact shadows, focus and lantern halos follow the camera.
const v = /*glsl*/`
varying vec2 st;
void main(){
 st=uv;
 gl_Position=vec4(position.xy,0.,1.);
}
`
const f = /*glsl*/`
varying vec2 st;
uniform sampler2D colour,depth;
#ifdef ACCUMULATE
uniform sampler2D history;
uniform mat4 prior;
uniform float first,seed;
const int count=5;
const int softCount=4;
#else
const int count=16;
const int softCount=10;
#endif
uniform vec2 pixel,limits;
uniform mat4 unproject;
uniform float inside,height;
uniform vec4 lamps[5];
float zAt(vec2 uv){
 float z=textureLod(depth,uv,0.).r;
 return limits.x*limits.y/(limits.y-z*(limits.y-limits.x));
}
vec3 viewPos(vec2 uv){
 vec3 ray=(unproject*vec4(uv*2.-1.,1.,1.)).xyz;
 return ray*zAt(uv);
}
float toneLuma(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
float random(vec2 p){return fract(52.982*.5*fract(.06711056*p.x+.00583715*p.y));}
void main(){
 vec3 p=viewPos(st);
 float d=-p.z;
 vec3 dpdx=dFdx(p),dpdy=dFdy(p);
 vec3 n=normalize(cross(dpdx,dpdy));
 n=dot(n,-p)<0.?-n:n;
 float radius=mix(.41,.108,inside);
 float span=clamp(height*radius/d,5.,53.);
 float ao=0.;
 float focus=mix(smoothstep(14.,28.,d)+1.23*(1.-smoothstep(2.7,4.17,d)),
               smoothstep(2.5,4.8,d)*1.42+(1.-smoothstep(1.11,1.7,d)),inside);
 vec2 blur=pixel*focus*height*.00168;
 vec4 raw=texture2D(colour,st);
 // The frame and cheeks have separate tags. At a silhouette the depth
 // derivatives jump from the cheek to the rim. Do not use those normals
 // for contact shading, including partially covered pixels when paused.
 float jump=max(abs(dFdx(raw.a)),abs(dFdy(raw.a)));
 bool rimEdge=inside>.5&&(raw.a<.1||(raw.a<.68&&jump>.36));
 bool portrait=rimEdge||(inside>.5&&abs(raw.a-.67)<.02);
 vec3 centre=raw.rgb;
 vec3 softened=centre;
 vec3 shine=vec3(0.);
 float jitter=random(gl_FragCoord.xy);
 float rotation=jitter*.721;
#ifdef ACCUMULATE
 rotation+=seed;
#endif
 vec2 dir=vec2(cos(rotation),sin(rotation));
 for(int i=0;i<count;i++){
   float k=(float(i)+.5)/float(count);
   vec2 vector=dir*sqrt(k);
   if(!rimEdge&&d<mix(20.,5.2,inside)){
    vec2 v=st+vector*pixel*(1.78+span*k);
    v=(floor(v/pixel)+.5)*pixel;
    vec3 q=viewPos(v);
    vec3 delta=q-p;
    float dist=length(delta)+.00001;
    float cosine=(dot(delta,n)-.0025*radius)/dist;
    float attenuation=1.-smoothstep(.0,radius,dist);
    if(!portrait||textureLod(colour,v,0.).a>.60)
      ao+=max(0.,cosine-.217)*attenuation;
   }
   if(i<softCount){
    if(focus>.032)softened+=textureLod(colour,st+blur*vector,0.).rgb;
    vec3 nearLight=textureLod(colour,st+vector*pixel*(3.+27.*k),0.).rgb;
    shine+=nearLight*smoothstep(.706,.961,toneLuma(nearLight));
   }
   dir=mat2(-.73736888,.6754903,-.6754903,-.73736888)*dir;
 }
 if(focus>.032)centre=mix(centre,softened/float(softCount+1),min(1.,1.46*focus));
 float damp=1.-clamp(ao*(2.416/float(count)),0.,.548);
 vec3 c=centre*damp;
 c+=shine*(.093/float(softCount));
 for(int i=0;i<5;i++){
   vec4 light=lamps[i];
   if(light.w<=0.)continue;
   vec2 dist=(st-light.xy)/pixel;
   float r2=dot(dist,dist)/(light.w*light.w);
   if(r2>31.)continue;
   float visible=smoothstep(light.z-mix(.86,.5,inside),light.z-.166,d);
   float glow=exp(-r2*.24)*.136+exp(-r2*1.05)*.31;
   c+=vec3(1.,.465,.076)*visible*glow;
 }
 // Subtle print contrast and warm shoulder, cool reflected shadows.
 float value=toneLuma(c);
 c=mix(vec3(value),c,1.052);
 c=c*(1.028+.091*smoothstep(.139,.634,value))-.037;
 c+=vec3(.016,.024,.043)*(1.-smoothstep(.071,.445,value));
 c*=vec3(1.006,.981,.963);
 c+=vec3(.021,.014,.003)*smoothstep(.653,.924,value);
 c=(c-.802)*mix(1.,.637,smoothstep(.798,1.184,value))+.802;
 vec2 lens=st*2.-1.;
 c*=1.-.078*smoothstep(.761,1.82,dot(lens,lens));
#ifdef ACCUMULATE
 // Store compressed view depth beside the resolved colour. Reproject in
 // unjittered space so a still tabletop doesn't move by fractions of a pixel.
 float viewDepth=d/(d+6.);
 vec4 prev=prior*vec4(p,1.);
 vec2 uv=prev.xy/max(.001,prev.w)*.5+.5;
 vec4 old=textureLod(history,uv,0.);
 float diff=abs(old.a-prev.w/(prev.w+6.));
 vec3 a=textureLod(colour,st+vec2(pixel.x,0.),0.).rgb;
 vec3 b=textureLod(colour,st-vec2(pixel.x,0.),0.).rgb;
 vec3 e=textureLod(colour,st+vec2(0.,pixel.y),0.).rgb;
 vec3 g=textureLod(colour,st-vec2(0.,pixel.y),0.).rgb;
 vec3 lo=min(min(a,b),min(e,g)),hi=max(max(a,b),max(e,g));
 vec3 band=hi-lo;
 float edge=smoothstep(.033,.22,toneLuma(band));
 vec3 nearC=clamp(old.rgb,min(lo,c)-.058,max(hi,c)+.058);
 float drift=length((st-uv)/pixel);
 float confidence=1.-.6*smoothstep(.8,9.,drift);
 float valid=step(0.,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.)*step(0.,prev.w);
 float weight=mix(.77,.843,edge)*valid*(1.-first)*confidence;
 weight*=mix(1.,edge*.75*(1.-smoothstep(.05,.85,drift)),smoothstep(.006,.023,diff));
 if(!portrait)weight*=mix(.28,1.,smoothstep(.55,1.,raw.a));
 // New petals, disoccluded cracks and fast highlights must not leave trails.
 float discrepancy=length(old.rgb-nearC);
 weight*=1.-.76*smoothstep(.063,.29,discrepancy);
 gl_FragColor=vec4(mix(c,nearC,weight),viewDepth);
#else
 c+=.006*(jitter-.46);
 gl_FragColor=vec4(c,1.);
#endif
}
`
// Restrained sharpening of the resolved neighbourhood only. Clipping the
// correction against the local contrast keeps the roof tiles free of halos.
const display=/*glsl*/`
uniform sampler2D source;
uniform vec2 pixel;
varying vec2 st;
void main(){
 vec3 c=texture2D(source,st).rgb;
 vec3 surround=texture2D(source,st+vec2(pixel.x,0.)).rgb+texture2D(source,st-vec2(pixel.x,0.)).rgb
              +texture2D(source,st+vec2(0.,pixel.y)).rgb+texture2D(source,st-vec2(0.,pixel.y)).rgb;
 vec3 delta=c-surround*.25;
 c+=clamp(delta*.29,vec3(-.029),vec3(.029));
 gl_FragColor=vec4(c,1.);
}
`
const u=value=>({value})
const offsets=[[1,5],[-3,-5],[7,-1],[-5,3],[-7,-3],[3,-7],[5,7],[-1,1]]
export class Lens{
 constructor(renderer,compact){
  this.renderer=renderer
  this.msaa=Math.min(4,renderer.capabilities.maxSamples)
  this.frame=new T.WebGLRenderTarget(2,2)
  this.frame.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
  this.buffers=[0,1].map(()=>new T.WebGLRenderTarget(2,2,{depthBuffer:false,stencilBuffer:false}))
  this.previous=new T.Matrix4()
  this.steps=0
  this.uni={
   pixel:u(new T.Vector2()),limits:u(new T.Vector2()),unproject:u(new T.Matrix4()),
   height:u(1),inside:u(0),colour:u(this.frame.texture),depth:u(this.frame.depthTexture),
   lamps:u(Array.from({length:5},()=>new T.Vector4())),
   history:u(null),source:u(null),prior:u(new T.Matrix4()),first:u(1),seed:u(0)
  }
  const quad=(shader,defines={})=>{
   const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    defines,vertexShader:v,fragmentShader:shader,depthTest:false,depthWrite:false,uniforms:this.uni
   }))
   m.frustumCulled=false
   return m
  }
  this.still=quad(f)
  this.resolve=quad(f,{ACCUMULATE:1})
  this.display=quad(display)
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,1)
  this.v=new T.Vector3()
 }
 render(scene,camera,lamps,room,quiet){
  const {renderer,frame,uni,buffers}=this
  const {width:w,height:h}=renderer.domElement
  if(frame.width!==w||frame.height!==h||this.active!==scene||quiet)this.steps=0
  this.active=scene
  const samples=quiet?this.msaa:0
  if(frame.samples!==samples){frame.dispose();frame.samples=samples}
  frame.setSize(w,h)
  uni.pixel.value.set(1/w,1/h)
  uni.limits.value.set(camera.near,camera.far)
  uni.unproject.value.copy(camera.projectionMatrixInverse)
  const focal=h*.5*camera.projectionMatrix.elements[5]
  uni.height.value=focal
  uni.inside.value=+room
  for(let i=0;i<5;i++){
   const v=this.v.copy(lamps[i]).applyMatrix4(camera.matrixWorldInverse)
   const d=-v.z
   v.applyMatrix4(camera.projectionMatrix)
   uni.lamps.value[i].set(.5+.5*v.x,.5+.5*v.y,d,.225*focal*lamps[i].w/Math.max(.1,d))
  }
  const projection=camera.projectionMatrix.elements
  const sx=projection[8],sy=projection[9]
  if(!quiet&&this.steps){
   const sample=offsets[(this.steps-1)%offsets.length]
   projection[8]+=sample[0]/(w*8)
   projection[9]+=sample[1]/(h*8)
  }
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  projection[8]=sx;projection[9]=sy
  if(quiet){
   renderer.setRenderTarget(null)
   renderer.render(this.still,this.camera)
   return
  }
  const back=buffers[this.steps%2],front=buffers[1-this.steps%2]
  back.setSize(w,h);front.setSize(w,h)
  uni.first.value=+(this.steps===0)
  uni.seed.value=(this.steps%8)*1.037
  uni.prior.value.multiplyMatrices(this.previous,camera.matrixWorld)
  uni.history.value=back.texture
  renderer.setRenderTarget(front)
  renderer.render(this.resolve,this.camera)
  uni.source.value=front.texture
  renderer.setRenderTarget(null)
  renderer.render(this.display,this.camera)
  this.previous.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  this.steps++
 }
}
