import {clamp} from './content.js'

const {sin,cos,PI}=Math
const tau=2*PI
function tint(ctx,x,y,u,v,colours){
 const g=ctx.createLinearGradient(x,y,u,v)
 colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c))
 return g
}
function mark(ctx,d,fill,stroke,w=1){
 const p=new Path2D(d)
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}
}
function dot(ctx,x,y,w,h,fill,stroke,l=1){
 ctx.beginPath()
 ctx.ellipse(x,y,w,h,0,0,tau)
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.lineWidth=l;ctx.strokeStyle=stroke;ctx.stroke()}
}

// Camera faces the side of the fish. Phase travels from the gills out to
// the end of each fin, with a longer delay in the very fine trailing rays.
function swim(c,t,drive,trail){
 const a=t*3.85+drive,hip=sin(a)*3,tail=sin(a-1.2)*12
 const silk=tint(c,-14,0,-118,0,['#e05116dc','#f9994787','#ffcb825f','#fff4cf25'])
 if(trail){
  for(let i=0;i<3;i++){
   const y=(i-1)*8,u=sin(a-2.5+i*.4)*16,v=sin(a-3.8+i*.35)*22
   const wash=tint(c,-54,0,-184,0,['#f6ab6059','#7da7887d','#88a68a00'])
   mark(c,`M-55 ${tail+y} C-112 ${u+2*y} -119 ${v+y} -184 ${y+v*.4}`,null,wash,i===1?1.6:.9)
  }
 }
 for(const s of [-1,1]){
  const fin=sin(a-1.92+s*.39)*14+s*26,tip=sin(a-2.65+s*.49)*17+s*27
  const reach=90+9*cos(a-1.6+s*.3)
  const ray=f=>`C-48 ${hip+s*19*f} -56 ${fin*(.3+f*.86)} ${-reach-13*f} ${tip*(.22+f*.82)}`
  mark(c,`M-17 ${hip} ${ray(1)} Q${-reach+8} ${tip*.95} ${-reach} ${tip*.22} C-56 ${fin*.3} -48 ${hip} -17 ${hip} Z`,silk,'#dc7c325e',.8)
  for(let j=1;j<6;j++)mark(c,`M-18 ${hip} ${ray(j/6)}`,null,j%2?'#fff7da9a':'#da783350',.63)
 }
 const gleam=tint(c,5,-12,-30,20,['#d94816ca','#f8b34b98','#fff4c533'])
 mark(c,`M10 -8 Q4 -22 -19 ${-19+hip} Q-11 -15 -18 -5Z`,gleam,'#ca57157d',.8)
 mark(c,`M-2 9 Q-17 11 -31 ${23+hip} Q-13 21 1 12`,gleam,'#db733b9c',.8)
 const gold=tint(c,2,-14,0,15,['#bf3516','#fa5014','#ff932e','#ffdf98','#fffbdf'])
 const outline=`M29 0 Q17 -19 -7 -11 Q-19 -7 -28 ${hip-5} L-28 ${hip+4} C-12 ${hip+4} -9 17 12 12 Q23 10 29 1Z`
 mark(c,outline,gold,'#b34c2099',.86)
 mark(c,`M21 -5 Q5 -7 -7 -3 L-24 ${hip-1} Q8 -19 21 -5`,'#ffbb5066')
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const x=8-i*4.5-(j%2)*2,y=-7+j*4+hip*(i*.09)
  if(i===3&&j===3)continue
  mark(c,`M${x} ${y}q-4 2.5 0 4`,null,j===0?'#fff3ab90':'#fff6d66b',.85)
 }
 mark(c,'M16 -8Q5 -2 14 9M28 1l-4 1',null,'#b03519ba',1.05)
 mark(c,'M16 -7Q7 -2 15 8M6 -9q-6 -1 -12 1',null,'#fff2bae0',1.1)
 c.save()
 c.translate(7,4)
 c.rotate(.16*sin(a+.5))
 mark(c,'M1 0Q-9 12 -33 17Q-21 2 -4 -1Z',gleam,'#cb58167c',.93)
 mark(c,'M-3 1Q-10 7 -28 15M-6 1Q-15 4 -24 11',null,'#fff3c995',1)
 c.restore()
 dot(c,20,-2.2,3.9,4.15,'#ffe393','#b83c13',.8)
 dot(c,20.6,-2,2.97,3.35,'#241a15')
 dot(c,21.5,-3.5,1.15,1.15,'white')
}

function splash(c,t){
 const sea='#317b73aa',mist='#fbfff6e0'
 for(let i=0;i<3;i++){
  const p=(t-.17*i)/1.74
  if(p<=0||p>1)continue
  const r=7+56*(1-(1-p)**2)
  c.globalAlpha=(1-p)**1.45
  dot(c,0,2,r,r*.227,null,sea,2)
  dot(c,0,0,r,r*.227,null,mist,2.25)
 }
 if(t<.49){
  const u=t/.49
  c.globalAlpha=1-u*u
  const h=58*Math.sin(u*PI)**.73
  c.save()
  c.scale(.55+.68*u,h/58)
  mark(c,'M-47 4Q-23 2 -53 -41Q-18 -6 -19 -56Q-3 -9 12 -28Q12 -5 45 -50Q23 -1 49 0Q10 18 -47 4Z',tint(c,0,-56,0,7,['#ffffffdd','#e6fffe','#70bbbaa6']),mist,1.8)
  c.restore()
 }
 for(let i=0;i<21;i++){
  const s=i%2?-1:1,vel=135+((i*103)%232),v=t-.025*(i%4)
  if(v<0)continue
  const x=s*(7+v*(38+(i*67)%133)),y=v*(410*v-vel)+sin(i)*5
  if(y>3)continue
  c.globalAlpha=clamp((-y+3)/14,0,1)
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(-s*(60+(i*67)%85),820*v-vel))
  const r=1.1+(i*13)%4*.53
  dot(c,0,0,r,r*(1+Math.abs(820*v-vel)*.003),'#d5fcfbdf',sea,.7)
  dot(c,-.3,-.5,r*.69,r*.8,'white')
  c.restore()
 }
}

// A single small transparent canvas follows the route. Never rasterise the
// full article (especially on phones with a high device pixel ratio).
export class Goldfish {
 constructor(canvas){
  this.canvas=canvas
  this.ctx=canvas.getContext('2d')
  this.turn=0
 }
 size(unit){
  this.unit=unit
  const w=420*unit
  this.canvas.width=this.canvas.height=Math.round(w*Math.min(2.25,window.devicePixelRatio||1))
  this.canvas.style.width=this.canvas.style.height=w+'px'
 }
 place(x,y){
  const u=this.unit,ctx=this.ctx
  this.canvas.style.transform=`translate3d(${x-u*210}px,${y-u*210}px,0)`
  this.canvas.style.visibility='visible'
  ctx.resetTransform()
  ctx.clearRect(0,0,this.canvas.width,this.canvas.height)
  ctx.save()
  const k=this.canvas.width/420
  ctx.setTransform(k,0,0,k,210*k,210*k)
  ctx.lineJoin=ctx.lineCap='round'
  return ctx
 }
 draw(p,time,dt,film,impact){
  const {x,y,angle,scale,alpha=1,leap=false}=p
  const c=this.place(x,y)
  // The fish passes behind the masonry and is visible through the arch.
  if(film&&y>film.y&&y<film.y+film.h+110){
   const k=film.w/760/this.unit
   c.translate((film.x-x)/this.unit,(film.y-y)/this.unit)
   c.scale(k,k)
   const cut=new Path2D('M240 257c66-8 134-107 224-107s135 93 232 106H547a83 83 0 0 0-166 0Z')
   cut.rect(-2000,-2000,5000,5000)
   c.clip(cut,'evenodd')
   c.scale(1/k,1/k)
   c.translate((x-film.x)/this.unit,(y-film.y)/this.unit)
  }
  if(leap){
   c.save()
   c.beginPath()
   c.rect(-220,-220,440,220+(impact.y-y)/this.unit)
   c.clip()
  }
  c.globalAlpha=alpha
  c.rotate(angle)
  c.scale(scale,cos(angle)<-.06?-scale:scale)
  this.turn+=dt*(leap?6:0)
  swim(c,time,this.turn,!leap&&scale>.7)
  if(!leap&&scale>.7){
   for(let j=0;j<3;j++){
    const u=(time*.31+j*.34)%1
    c.globalAlpha=.65*alpha*Math.sin(PI*u)
    dot(c,31+u*18+5*sin(6*u+j),-47*u,1+u*3,1+u*3,'#fcfff999','#729a8f',.9)
   }
  }
  if(leap){
   c.restore()
   if(impact.age>0){
    c.translate((impact.x-x)/this.unit,(impact.y-y)/this.unit)
    c.scale(impact.scale,impact.scale)
    splash(c,impact.age)
   }
  }
  c.restore()
 }
 impact(pos,age,scale){
  const c=this.place(pos.x,pos.y)
  c.scale(scale,scale)
  splash(c,age)
  c.restore()
 }
 hide(){this.canvas.style.visibility='hidden'}
}
