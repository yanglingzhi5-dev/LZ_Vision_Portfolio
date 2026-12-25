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
 vec3 centre=texture2D(colour,st).rgb;
 vec3 softened=centre;
 vec3 shine=vec3(0.);
 float jitter=random(gl_FragCoord.xy);
 float rotation=jitter*.721;
 vec2 dir=vec2(cos(rotation),sin(rotation));
 for(int i=0;i<16;i++){
   float k=(float(i)+.5)/16.;
   vec2 vector=dir*sqrt(k);
   if(d<mix(20.,5.2,inside)){
    vec2 v=st+vector*pixel*(1.78+span*k);
    v=(floor(v/pixel)+.5)*pixel;
    vec3 q=viewPos(v);
    vec3 delta=q-p;
    float dist=length(delta)+.00001;
    float cosine=(dot(delta,n)-.0025*radius)/dist;
    float attenuation=1.-smoothstep(.0,radius,dist);
    ao+=max(0.,cosine-.217)*attenuation;
   }
   if(i<10){
    if(focus>.032)softened+=textureLod(colour,st+blur*vector,0.).rgb;
    vec3 nearLight=textureLod(colour,st+vector*pixel*(3.+27.*k),0.).rgb;
    shine+=nearLight*smoothstep(.706,.961,toneLuma(nearLight));
   }
   dir=mat2(-.73736888,.6754903,-.6754903,-.73736888)*dir;
 }
 if(focus>.032)centre=mix(centre,softened/11.,min(1.,1.46*focus));
 float damp=1.-clamp(ao*.151,0.,.548);
 vec3 c=centre*damp;
 c+=shine*.0093;
 for(int i=0;i<5;i++){
   vec4 light=lamps[i];
   if(light.w<=0.)continue;
   vec2 dist=(st-light.xy)/pixel;
   float r=length(dist)/light.w;
   float visible=smoothstep(light.z-mix(.86,.5,inside),light.z-.166,d);
   float glow=exp(-r*r*.24)*.136+exp(-r*r*1.05)*.31;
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
 c+=.007*(jitter-.46);
 gl_FragColor=vec4(c,1.);
}
`
const u=value=>({value})
export class Lens{
 constructor(renderer,compact){
  this.renderer=renderer
  this.msaa=compact?0:Math.min(4,renderer.capabilities.maxSamples)
  this.frame=new T.WebGLRenderTarget(2,2,{samples:this.msaa})
  this.frame.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
  this.uni={
   pixel:u(new T.Vector2()),limits:u(new T.Vector2()),unproject:u(new T.Matrix4()),
   height:u(1),inside:u(0),colour:u(this.frame.texture),depth:u(this.frame.depthTexture),
   lamps:u(Array.from({length:5},()=>new T.Vector4()))
  }
  this.pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   vertexShader:v,fragmentShader:f,depthTest:false,depthWrite:false,uniforms:this.uni
  }))
  this.pass.frustumCulled=false
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,1)
  this.v=new T.Vector3()
 }
 render(scene,camera,lamps,room){
  const {renderer,frame,uni}=this
  const {width:w,height:h}=renderer.domElement
  const samples=renderer.lzCompact?0:this.msaa
  if(samples!==frame.samples){frame.dispose();frame.samples=samples}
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
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(this.pass,this.camera)
 }
}
