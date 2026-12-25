// All colour on the two sets starts with the vertex paint of the 3D mesh.
// Sun visibility and water reflections come from two renders of that same model.
export const surfaceTypes={
 Wood:1,Walnut:1,Post:2,Bark:3,Twig:3,Bamboo:2,Maple:2,Hair:2,Straw:2,Leather:1,
 Rock:4,Stone:4,Paving:5,Tile:6,Slate:6,Rail:1,Plaster:7,Clay:7,
 Herb:8,Leaf:8,Moss:22,Bloom:9,Corolla:9,Confetti:9,Flotsam:10,
 Stream:11,Foam:12,Fall:12,Glow:13,Gold:14,Metal:14,Gilded_Carp:14,Ceramic:15,
 Cotton:16,Cloth:16,Paper:17,CutPaper:17,Ivory:17,PaintedSun:13,PaintedWater:17,Water:17,
 Iris:18,Obsidian:18,Lacquer:18,Honey:19,Cheek:19,Screen:20,Inkline:20,
 Haze:21,Silk:16,Floor:1,Book:7,Line:14
}
export const common=/*glsl*/`
uniform float now,room;
float sat(float v){return clamp(v,0.,1.);}
float n2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float val(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(n2(i),n2(i+vec2(1,0)),f.x),mix(n2(i+vec2(0,1)),n2(i+1.),f.x),f.y);
}
float ridges(vec2 x){return .52*val(x)+.28*val(2.13*x+3.47)+.155*val(4.35*x)+.045*val(9.14*x);}
vec3 tonemap(vec3 v){
 v=max(v,vec3(0.));
 vec3 outc=v*(1.74*v+.264)/(v*(1.6*v+.72)+.171);
 return mix(1.055*pow(outc,vec3(1./2.4))-.055,12.92*outc,lessThan(outc,vec3(.0031308)));
}
vec3 skyColor(vec3 n){
 float d=sat(n.y*.8);
 vec3 col=mix(vec3(1.363,1.265,1.059),vec3(.195,.461,.691),smoothstep(.0,.312,d));
 float a=ridges(n.xz/max(.076,n.y)*1.63+vec2(now*.004,1.82));
 col=mix(col,vec3(1.843,1.53,1.266),smoothstep(.495,.8,a)*.78);
 return col+vec3(.31,.214,.132)*pow(sat(dot(n,normalize(vec3(1.,.487,-.634)))),5.);
}
`
export const horizonVert=/*glsl*/`
varying vec3 direction;
void main(){
 direction=position;
 vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}
`
export const horizonFrag=/*glsl*/common+`
varying vec3 direction;
void main(){gl_FragColor=vec4(tonemap(skyColor(normalize(direction))),1.);}
`
export const stageVertex=/*glsl*/`
uniform float kind,now,room,wind,reflecting;
uniform mat4 projected,bindPose;
uniform float articulated;
uniform vec4 wave;
varying vec3 wp,ns,base,shade,grainPoint;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 ns=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 base=color.rgb;
 if(kind==8.||kind==9.){
  float sway=(.0038+.008*smoothstep(1.,4.8,p.y))*wind;
  float rhythm=sin(now*1.16+p.x*1.7+p.y*.93+p.z)+.3*sin(1.6*now-p.z*1.1+p.y);
  p+=sway*vec3(rhythm,rhythm*.43,sin(now*1.66+p.y+p.x)*.45);
 }else if(kind==10.){
  p.xz+=vec2(.023*sin(now*.7+p.z*6.1),.076*sin(now*.52+p.x*2.23));
  p.y+=.0028*cos(12.*p.x+.63*now);
 }else if(kind==11.){
  p.y+=.0021*sin(p.x*14.2+p.z*5.74+now*.88);
 }
 wp=p;
 grainPoint=articulated>.5?(bindPose*vec4(p,1.)).xyz:p;
 shade=(projected*vec4(grainPoint,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 // The reflected camera looks up through a horizontal near plane. Clip it
 // here to leave early depth rejection available to all the opaque surfaces.
 if(reflecting>.5)gl_Position.z=.95*(p.y+.186)-gl_Position.w;
}
`
export const stageFragment=/*glsl*/common+`
uniform float kind,rim,highlight,lampSwitch,extent,shadowPx;
uniform vec3 sun;
uniform sampler2D shadeMap,reflection;
uniform vec4 wave;
uniform mat4 mirrored;
uniform vec4 lamps[5];
uniform vec3 keyLight;
varying vec3 wp,ns,base,shade,grainPoint;
float pcf(vec3 n){
 vec2 mid=shade.xy-.5;
 if(max(abs(mid.x),abs(mid.y))>.498 || shade.z<.0 || shade.z>1.)return 1.;
 float a=abs(dot(n,sun));
 float bias=shadowPx*(.43+1.73*(1.-a));
 float vis=0.;
 // A small rotated sampling disc. Orientation stays fixed in world coordinates.
 vec2 dir=vec2(.91,.41);
 float spread=shadowPx*1.81;
 for(int k=0;k<10;k++){
  float f=(float(k)+.52)*.10;
  float depth=textureLod(shadeMap,shade.xy+dir*(spread*sqrt(f)),0.).r;
  float diff=(shade.z-depth-bias);
  vis+=1.-smoothstep(-.62*shadowPx,.38*shadowPx,diff);
  dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
 }
 return vis*.10;
}
float wavelet(vec2 p){
 float t=now;
 float a=sin(p.x*6.83+p.y*8.76-.74*t)+cos(p.y*22.2-2.2*t+1.06*sin(3.72*p.x+t*.8));
 float b=sin(p.y*47.3+p.x*11.8+a*1.32-t*2.93);
 return a+.48*b+.21*sin(p.y*68.-p.x*14.1+2.37*t+b);
}
vec3 current(vec3 eye,float sunny){
 vec2 x=wp.xz;
 float a=wavelet(x),t=now;
 vec2 v=vec2(wavelet(x+vec2(.038,.012))-a,wavelet(x+vec2(0.,.062))-a);
 float d=length(x-wave.xy);
 float k=length(x-vec2(2.3,-5.83));
 float wake=sin(39.*k-6.2*t)*exp(-3.1*k);
 v+=wake*1.55;
 float front=1.45*wave.z;
 float ring=sin(36.*(d-front))*exp(-pow(abs(d-front)*5.,2.));
 v+=(x-wave.xy)/max(.001,d)*ring*wave.w*4.2;
 vec3 n=normalize(vec3(v.x*.057,1.,v.y*.04));
 float fres=.225+.71*pow(1.-sat(dot(eye,n)),2.7);
 vec4 tpos=mirrored*vec4(wp,1.);
 vec2 uv=tpos.xy/tpos.w*.5+.5;
 uv+=vec2(n.x*.106,n.z*.143);
 vec3 reflected=pow(max(textureLod(reflection,clamp(uv,vec2(.002),vec2(.998)),0.).rgb,vec3(.001)),vec3(2.2));
 vec3 bed=mix(vec3(.025,.065,.074),vec3(.079,.238,.199),val(x*2.)*.65+sunny*.35);
 bed+=.052*val(x*31.)*smoothstep(.1,.76,val(x*7.31))*(.22+sunny);
 vec3 result=mix(bed*vec3(.81,.955,1.13),reflected*vec3(.87,1.03,1.14),fres);
 float glint=pow(sat(dot(reflect(-eye,n),normalize(vec3(.27,.53,-.73)))),86.);
 float rim=pow(sat(dot(eye,normalize(vec3(.32,.31,.88)))),38.);
 float crests=smoothstep(.05,.148,-n.z)*(.78+.22*a);
 result+=(vec3(.187,.254,.233)*(.43+sunny)+vec3(1.07,.754,.31)*(glint+rim*.65))*crests;
 // Flow over the modelled lip, then diffuse into the lower pool.
 float bank=x.y+5.82-.018*sin(x.x*7.);
 if(bank>-.41&&bank<.64&&room<.5){
  float u=bank+.42*(-wp.y-.14);
  float streak=ridges(vec2(x.x*21.+a*.068,u*4.2-1.98*t));
  float spray=ridges(vec2(x.x*71.+streak*2.,u*19.-4.62*t));
  float sheet=smoothstep(-.169,-.051,bank)*(1.-smoothstep(.007,.052,bank));
  float eddy=bank-.052+.124*(streak-.5)+.032*(spray-.5);
  float impact=exp(-abs(eddy)*15.5);
  float plume=smoothstep(.005,.079,bank)*(1.-smoothstep(.083,.36,bank));
  vec3 falls=mix(vec3(.025,.126,.133),vec3(.38,.715,.75),smoothstep(.24,.79,streak+.29*(spray-.5)));
  vec3 white=vec3(.79,.93,.856)*(.46+.59*sunny);
  float froth=smoothstep(.375,.765,.57*spray+.28*streak+.38*impact);
  result=mix(result,falls*(.62+.56*sunny),.91*sheet);
  result=mix(result,white,sat(1.18*froth*impact+smoothstep(.57,.815,streak*.67+spray*.45)*(.43*sheet+.31*plume)));
  float curl=sin(eddy*64.+a*1.24-3.7*t);
  result+=vec3(.175,.219,.197)*(smoothstep(.46,.8,spray)*sheet+plume*.48*smoothstep(.58,.946,curl));
 }
 return result+vec3(1.8,1.48,.96)*glint*.41;
}
vec3 fog(vec3 c,vec3 p){
 float depth=length(p-cameraPosition);
 float near=mix(12.2,3.46,room),rate=mix(.028,.061,room);
 float veil=1.-exp(-max(0.,depth-near)*rate*smoothstep(near-3.,near+11.,depth));
 vec3 air=mix(vec3(.318,.47,.537),vec3(.659,.78,.697),exp(-.146*max(0.,p.y)));
 return mix(c,air,min(.91,veil*.995));
}
vec3 grain(vec3 c,float density,vec3 position){
 vec2 coords=position.xy+position.z*vec2(.736,.269);
 float a=val(coords*density*.12),b=val(coords*density);
 return c*(.8+.226*b+.169*a);
}
void main(){
 float m=kind;
 vec3 p=wp;
 vec3 n=normalize(ns)*(gl_FrontFacing?1.:-1.);
 if(dot(n,n)<.4)n=vec3(0,1,0);
 vec3 eye=normalize(cameraPosition-p);
 if(dot(n,eye)<0.)n=-n;
 float dist=length(cameraPosition-p);
 float daylight=dot(n,sun);
 float sunny=pcf(n);
 float high=sat(n.y*.5+.5);
 float ndl=sat(daylight);
 float fresnel=pow(1.-sat(dot(n,eye)),3.);
 float spec=.042;
 vec3 c=base;
 vec3 coords=abs(n.x)>.682?p.zyx:abs(n.y)>.69?p.xzy:p;
 vec2 st=coords.xy+.234*coords.z;
 float leaf=0.;
 if(m==1.||m==2.||m==3.||m==19.){
  vec2 q=m==1.?st.yx:st;
  if(m==19.)q=grainPoint.y<.963?grainPoint.yx+vec2(.314,.068)*grainPoint.z:grainPoint.xy+vec2(.163,.27)*grainPoint.z;
  if(room>.5&&m==2.)q=grainPoint.xy+vec2(.14,-.117)*grainPoint.z;
  float scale=m==19.?2.18:m==3.?.6:1.;
  float bend=val(q*vec2(4.,2.9)*scale)+.17*val(q*16.*scale);
  float a=val(q*vec2(74.,4.5)*scale+vec2(bend*4.2,0.));
  float b=val(q*vec2(217.,20.)*scale+vec2(bend*7.8,0.));
  float ripple=sin((q.x*137.*scale+3.9*bend+1.91*a));
  float stain=ridges(st*2.8);
  float amount=m==19.?.47:m==3.?1.59:1.;
  c*=1.+amount*((a-.5)*.35+(b-.5)*.28+.084*ripple+(stain-.47)*.59);
  c+=vec3(.041,.028,.019)*smoothstep(.74,.968,b)*smoothstep(.38,.59,stain);
  if(m==3.){
   float moss=smoothstep(.56,.696,stain*.8+a*.26);
   c=mix(c,vec3(.202,.25,.024)*(.35+b),moss*.52);
   c*=.74;
  }
  spec=m==19.?.078:m==3.?.033:.058;
  if(m==1.||m==2.)c*=.986+.055*(a-b);
 }else if(m>=4.&&m<=7.){
  float f=ridges(st*3.14);
  float b=val(st*37.4),h=val(st*97.);
  c*=.614+.435*f+.27*b+.09*h;
  if(m==4.||m==5.){
   float damp=1.-smoothstep(-.18,.127,p.y);
   float stratum=ridges(st*5.14+vec2(31.,17.31));
   float top=smoothstep(.12,.93,n.y);
   float moss=smoothstep(.566,.72,f*.76+.148*b+.096*h+.117*top);
   c*=.732+.23*h+.22*val(st*12.4)+.132*b;
   c=mix(c,vec3(.165,.20,.023)*(.48+.54*b+.35*h),moss*(m==4.?.873:.375));
   c*=1.-.28*damp;
   c+=.043*smoothstep(.75,.94,h)*stratum;
   n=normalize(n+vec3(.09*(b-.5),.043*(h-.5),.07*(stratum-.4)));
   spec+=damp*.125;
   ndl=sat(dot(n,sun));
  }
  if(m==6.){spec=.092;c*=.71;}
  if(m==7.){spec=.017;c+=vec3(.046,.043,.032)*b;}
 }else if(m==22.){
  float f=ridges(st*16.),b=val(st*92.);
  c*=vec3(.729,.776,.625)*(.46+.74*f+.53*b);
  c=mix(c,vec3(.052,.071,.016),.44*smoothstep(.56,.82,f*.6+b*.44));
  ndl=sat(.20+.73*daylight);
  spec=.014;
 }else if(m==8.||m==9.||m==10.){
  leaf=m==8.?.61:1.;
  ndl=sat(.34+.64*abs(daylight));
  spec=.04;
  if(m==8.)c*=vec3(.83,.92,.85);
  if(m==9.)c*=vec3(1.,1.01,1.06);
 }else if(m==11.){
  gl_FragColor=vec4(tonemap(current(eye,sunny)),.37);
  return;
 }else if(m==12.){
  float a=val(vec2(p.x*59.+p.z*111.,p.y*15.+now*5.146));
  float f=smoothstep(.24,.91,a);
  c*=.51+f*.85;
  ndl=.8;
 }else if(m==14.)spec=.367;
 else if(m==15.||m==18.)spec=room>.5&&m==18.?.084:.228;
 else if(m==16.||m==17.){
  c=grain(c,250.,p);
  spec=.023;
 }
 vec3 fill=mix(vec3(.124,.086,.071),vec3(.246,.342,.456),high);
 vec3 sunC=vec3(1.961,1.555,1.114);
 float front=sat(dot(n,normalize(vec3(-.408,.413,.94))));
 vec3 diffuse=fill+vec3(.05,.038,.027)*front+sunC*ndl*sunny;
 float interior=room*(1.-smoothstep(3.33,4.7,-p.z));
 if(interior>0.){
  vec3 ambience=mix(vec3(.052,.038,.036),vec3(.178,.163,.18),high);
  float bounced=sat(dot(n,normalize(vec3(.996,.47,-.377))));
  float diffuseFront=pow(sat(.118+dot(n,normalize(vec3(.817,.525,.537)))),1.44);
  float pool=exp(-.581*dot(p-vec3(.55,1.285,-1.693),p-vec3(.55,1.285,-1.693)));
  diffuse=mix(diffuse,ambience+vec3(.143,.093,.067)*front+vec3(.416,.329,.211)*bounced+sunC*sunny*ndl+vec3(.82,.667,.557)*diffuseFront*pool,interior);
  if(m==19.)c=mix(c,vec3(dot(c,vec3(.44,.47,.09))),.214)*vec3(.924,.923,.976);
  if(m==16.)c*=1.36;
 }
 for(int i=0;i<5;i++){
  vec3 dir=lamps[i].xyz-p;
  float d2=dot(dir,dir);
  if(d2<3.6&&lamps[i].w>.01){
   diffuse+=vec3(.293,.109,.032)*lamps[i].w*sat(.139+dot(n,normalize(dir)))*sat(1.-d2*.296)/(.074+d2);
  }
 }
 vec3 lit=c*diffuse;
 float sheen=pow(sat(dot(n,normalize(eye+sun))),m==18.?77.:m==15.?42.:25.);
 lit+=spec*(sunny*sheen*vec3(1.6,1.3,.85)+fresnel*(.098+high*.415)*vec3(1.,.885,.697));
 if(leaf>0.){
  lit+=leaf*c*vec3(1.,.81,.55)*(.123+.454*sunny*sat(dot(-eye,sun)+.58));
 }
 if(m==13.){
  float flame=.96+.041*sin(now*2.21+p.x)+.03*sin(now*5.26);
  lit=mix(lit*.69,vec3(2.49,1.038,.212)*flame*(.66+.5*c.r),lampSwitch);
 }
 if(m==17.)lit+=c*vec3(.25,.219,.162);
 if(m==20.)lit=c*1.04+vec3(.007,.01,.016);
 if(m==19.)lit+=c*(vec3(.093,.051,.038)*front+vec3(.02,.018,.02));
 if(interior>0.){
  float sculpt=sat(dot(n,normalize(vec3(-.796,.637,-.677))));
  float fillLight=sat(dot(n,normalize(vec3(.641,.361,-.443))));
  float halo=.82*pow(fillLight,3.)+.65*pow(sculpt,4.);
  float soft=pow(sat(dot(n,normalize(eye+vec3(.632,.650,.487)))),28.);
  float chin=exp(-10.*dot(p-vec3(.309,1.321,-2.17),p-vec3(.309,1.321,-2.17)));
  if(m==16.)lit+=vec3(.072,.052,.039)*pow(fresnel,.51)*(.52+.61*fillLight)+.012*val(p.xy*530.)*c;
  if(m==19.||m==2.||m==18.||m==16.){
   lit+=vec3(1.,.563,.258)*halo*(.35+.65*fresnel)*(m==19.?.71:m==16.?.263:.63);
   lit+=vec3(.143,.119,.089)*soft*(m==18.?.76:m==19.?.38:m==16.?.024:.29);
   lit*=1.-.14*chin;
  }
 }
 if(m==12.)lit+=c*.23;
 if(m==21.)lit=vec3(.93,1.11,1.04);
 if(highlight>0.)lit+=highlight*(c*vec3(.491,.322,.192)+vec3(.117,.061,.014)*(.38+fresnel));
 vec3 distant=fog(lit,p);
 // The finish pass uses alpha as a surface tag. These materials are opaque.
 bool face=room>.5&&m==19.&&grainPoint.y>1.215;
 float tag=rim>.5 ? .04 : face ? .67 : m==12. ? .31 : leaf>0. ? .824 : 1.;
 gl_FragColor=vec4(tonemap(distant),tag);
}
`
