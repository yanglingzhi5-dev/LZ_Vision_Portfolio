import * as T from 'three'

// A single-channel underglaze pattern shared by both brush holders.
// The body, mouth, foot and interior all belong to one continuous mesh.
let ink
function cobalt(){
 if(ink)return ink
 const paper=document.createElement('canvas')
 paper.width=2048
 paper.height=768
 const c=paper.getContext('2d')
 c.scale(paper.width/1800,paper.height/672)
 c.fillStyle='white'
 c.fillRect(0,0,1800,672)
 c.lineCap=c.lineJoin='round'
 const wash=(path,tone,width=0)=>{
  c.globalAlpha=tone
  const p=new Path2D(path)
  if(width){c.lineWidth=width;c.stroke(p)}
  else c.fill(p)
 }
 c.fillStyle=c.strokeStyle='black'
 function line(y,h,tone){c.globalAlpha=tone;c.fillRect(0,y,1800,h)}
 line(45,5,.82);line(58,14,.91);line(81,3,.69)
 line(552,4,.66);line(565,13,.9);line(589,5,.75);line(642,7,.93)
 c.save()
 c.beginPath();c.rect(0,93,1800,449);c.clip()
 function leaf(x,y,dx,dy,bow,width,tone){
  c.save()
  c.translate(x,y);c.rotate(Math.atan2(dy,dx))
  const d=Math.hypot(dx,dy)
  wash(`M0 0Q${d*.45} ${bow} ${d} 0C${d*.52} ${bow*.45+width*1.8} ${d*.19} ${bow*.44+width} 0 0`,tone)
  c.restore()
 }
 function sprig(x,y,angle,size,alpha){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  wash('M-12 4Q42 -20 135 -9M43 -9L79 -40M77 -13L101 24',alpha*.78,3)
  leaf(4,0,37,-90,-19,11,alpha*.8)
  leaf(35,-10,54,84,-39,16,alpha)
  leaf(74,-36,74,-52,-35,14,alpha*.92)
  leaf(61,-30,102,12,-35,9,alpha*.65)
  leaf(93,15,25,102,-36,16,alpha*.89)
  leaf(82,-10,91,74,-46,16,alpha*.7)
  leaf(121,-9,109,33,-37,12,alpha)
  c.restore()
 }
 // Wrap the ink across the join behind the cup.
 for(let repeat=-1;repeat<=1;repeat++){
  c.save();c.translate(900*repeat+450,0)
  const washBlue=c.createLinearGradient(0,192,0,447)
  washBlue.addColorStop(0,'#636363');washBlue.addColorStop(1,'#efefef')
  c.fillStyle=washBlue
  wash('M-1 371 Q90 306 171 367 L285 318 336 355 408 305 458 340 532 281 561 298 630 214 672 278 693 266 734 329 815 290 902 370V446H-1Z',.75)
  c.fillStyle='black'
  wash('M362 422 L417 393 450 390 507 330 534 343 558 331 631 404 691 335 705 349 738 304 765 329 790 323 879 409 895 420Z',.24)
  wash('M580 281L631 215 658 261 632 236 624 275 615 262 609 275 610 263Z',.32)
  wash('M474 444Q536 439 583 444M671 438H800M636 460H758M180 467H341M312 486H448M570 484H650M426 517H631M335 537H471',.51,2.8)
  wash('M710 466Q838 438 886 417Q934 396 1065 442Q1124 472 1239 496Q1060 503 986 488Q827 460 710 466Z',.44)
  // A distant sail and two swallows in the open sky.
  wash('M398 466 Q447 475 515 459L494 476 426 479Z M457 461L456 390Q481 419 492 454Z M446 456L446 412 416 457Z',.86)
  wash('M384 484L515 481M418 492H467',.53,2.6)
  wash('M456 208Q480 203 493 220Q493 196 524 185Q505 200 497 232Q481 211 456 208M531 179Q548 177 557 188Q562 169 579 167Q565 177 559 199Z',.88)
  // Vary the bamboo on the reverse while keeping the same waterline.
  c.save()
  if(repeat){c.translate(348,2);c.scale(-.89,1)}
  wash('M98 560Q156 391 287 206M183 394Q216 335 340 308M248 258L223 159',.54,5)
  sprig(253,250,-.4,.81,.72)
  sprig(270,324,.37,.8,.65)
  wash('M152 557 Q148 441 125 343 L138 340 Q166 452 172 557Z M125 336 Q113 259 78 172 L89 170 Q120 241 138 332Z M78 165L47 73 56 72 88 161Z',.91)
  wash('M119 341L142 335M71 170L92 163M154 460L171 458M124 345Q208 279 227 209M129 337Q66 365 14 430M86 183Q151 207 213 150',.94,5.5)
  sprig(177,284,-.62,.85,.93)
  sprig(88,205,.16,.93,.86)
  sprig(159,376,.25,.83,.96)
  c.save();c.translate(87,362);c.scale(-1,1);sprig(0,0,.05,.88,.88);c.restore()
  c.restore()
  c.restore()
 }
 c.restore()
 ink=new T.CanvasTexture(paper)
 ink.wrapS=T.RepeatWrapping
 ink.anisotropy=4
 return ink
}

export function glazePorcelain(mesh){
 const bounds=new T.Box3().setFromObject(mesh,true)
 const center=bounds.getCenter(new T.Vector3())
 const height=bounds.max.y-bounds.min.y
 const mat=mesh.material
 mat.defines={PORCELAIN:1}
 mat.uniforms.vessel={value:new T.Vector4(center.x,bounds.min.y,center.z,1/height)}
 mat.uniforms.underglaze={value:cobalt()}
}
