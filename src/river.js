// Two small line drawings. The same waterline is used for the swimming path.
const ns='http://www.w3.org/2000/svg'
function node(parent,name,attrs){
 const el=document.createElementNS(ns,name)
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value)
 parent.appendChild(el)
 return el
}
const path=(parent,d,attrs={})=>node(parent,'path',{d,...attrs})
const ink='#56765e'
const shade={'fill':ink,'fill-opacity':.09}
function river(el){
 const s=node(el,'svg',{viewBox:'0 0 760 400','aria-hidden':'true'})
 path(s,'M0 261 Q146 255 360 260 T765 258 M111 269 H223 M96 269 H86 M507 267 H606 M615 267 H650 M313 274 H379 M40 258 H196 M441 256 H583 M664 260 H753',{opacity:.66})
 const water=node(s,'g',{'stroke-width':1.3,opacity:.4})
 for(let i=1;i<41;i++){
  const x=40+(i*71)%652,y=267+i%9*4+Math.sin(i)*5
  path(water,`M${x} ${y} h${(i*41)%63+5}`)
 }
 return s
}
function shanghai(s){
 const far=node(s,'g',{opacity:.39})
 path(far,'M0 249l8 -13 27 2v-51h21v26h10v-18h21v-9h32v29h65v-22h17v9h21v-40h12v-7h22v58h12v-30h26v33h9v-46h22v70h14v-31h32v21h38v-59h21v23h12v-31h16v78h27v-50h16v54h37v-34h26v10h47v-47h24v-6h14v37h16v-10h27v32h35v-13h27v47H0Z',shade)
 path(far,'M256 156v53m-27-43v51m9-51v44m73-32v43m8-43v43m94-30v32m207-42v39m8-39v39m50-18v35')
 // Riverside facades, the clock tower and the domed roof.
 path(s,'M12 251l68-6v-30l39-3v-15h6c3-27 42-27 45 0h5v12h21v-49h6v-14l9-19 10 19v14h6v45h28v12h14v-6h28v34l53 2M67 245l157-4 112 7M80 221l108-6m-68-12h55m22-20h29m-29-23h29m-23-11h16m-8-22v-15m-63 62v-9m-10 31q10-42 20 0m-31 1h43M176 209l-12 8v22m-38-24v26m-11-28v26m73-25v25m9-55v55m30-49v50m0-27h28',shade)
 node(s,'circle',{cx:211,cy:172,r:7})
 path(s,'M211 167v5l4 2M16 252l176-7 142 6 M108 249v-6m129 6v-7')
 for(let i=0;i<29;i++)path(s,`M${87+i*7.16} ${225-i*.15}v13`,{'stroke-width':i%9?2:4,opacity:.57})
 // Pearl tower. The spire and the observation decks stay legible at phone size.
 path(s,'M352 244l24-65 4-140 4 140 25 65m-42 0 12-48 9 47m-20 3 12-52 21 52M380 4v42m-3 7h6m-6 9h6M376 110v47m8-47v47')
 for(const [cy,r] of [[56,5],[97,16],[177,25]]){
  node(s,'circle',{cx:380,cy,r,fill:'#e9f2e6'})
  path(s,`M${380-r} ${cy}q${r} ${r*.36} ${2*r} 0a${r} ${r} 0 0 1 ${-2*r} 0Z`,shade)
  path(s,`M${380-r+2} ${cy-5}h${2*r-4}`,{opacity:.54})
 }
 path(s,'M340 253h341M331 249h54m-6-5h27l9-11h23v-18h19v27m11-15v-68h5v-14h6v-12h4v-15h5v-14l4-19 4 19v14h6v15h5v12h4v14h5v78M488 87h8m-4-13v123m-17-49h33m-35 12h41m-43 10h43m-43 11h43m-43 10h43m-43 10h43M525 235l6-157h33l5 153m-36-143 5 18h17l6-18zm12 22-18 122m37-118-12 117M576 234Q574 105 590 43l21-6q18 84 7 187m-38-13q34-69 31-174m-15 8q-12 44-11 125m19-70q-8 92-6 123m15-143q4 48-8 128',shade)
 path(s,'M383 248h40l8-16h19l9 13h21v-29h18v23h26v-9h16v-15h22v20h17v-12h29v-16h22v34h14l8-20h15v20h68M442 249h236 M586 248l66-8 M86 256h191')
 path(s,'M262 81q8-2 14 5 4-10 12-10m-58 21q7-1 11 4 2-7 10-8m32 7q6-1 9 4 2-7 9-8')
}
function cinema(s){
 // A ribbon of perforated 35 mm film curves towards the stone railing.
 const curve='M-5 158C108 300 187 22 276 160S166 237 250 184C277 166 316 189 365 185'
 path(s,curve,{stroke:ink,'stroke-width':59,opacity:.35})
 path(s,curve,{stroke:'#e7f1e6','stroke-width':51,'stroke-dasharray':'5 8','stroke-linecap':'butt'})
 path(s,curve,{stroke:ink,'stroke-width':42})
 path(s,curve,{stroke:'#edf3e9','stroke-width':38,'stroke-dasharray':'50 5','stroke-linecap':'butt',opacity:.91})
 path(s,'M240 257c66-8 134-107 224-107s135 93 232 106H547a83 83 0 0 0-166 0Z',{...shade,fill:'#d7e5d6','fill-opacity':.95})
 path(s,'M234 253c77-14 144-112 230-112s143 96 236 110M252 234c78-27 130-107 212-107s143 92 221 107M250 229c79-27 132-107 214-107s143 92 223 108M371 257a93 93 0 0 1 186 0M274 248h79m246 0h65m-345-21h44m211 0h31')
 for(let i=0;i<17;i++){
  const x=264+i*25,v=Math.abs(x-464)/200,y=123+(1-Math.cos(v*2.37))*58
  path(s,`M${x} ${y+20}v-29`,{'stroke-width':3})
  node(s,'circle',{cx:x,cy:y-10,r:2.9,fill:ink})
 }
 for(let i=0;i<17;i++){
  const a=Math.PI*i/16,x=Math.cos(a),y=Math.sin(a)
  path(s,`M${464+83*x} ${257-83*y}l${10*x} ${-10*y}`)
 }
 path(s,'M381 261a90 47 0 0 0 160 0M389 261a86 31 0 0 0 151 0',{'stroke-dasharray':'8 10 3 4',opacity:.35})
 // Willow shoots, each leaf is a single tapering pen stroke.
 path(s,'M802 0Q694 100 593 70Q563 59 535 73m215-22q-48 2-91-16-45-17-76 5m100 32q-46 28-108 18m192-22q-31 34-68 40',{'stroke-width':3})
 const shoots=[[546,70,29],[580,67,46],[600,33,37],[617,76,72],[647,76,89],[668,43,93],[678,74,103],[708,67,116],[729,99,113],[591,92,46],[696,111,81]]
 for(const [x,y,h] of shoots){
  path(s,`M${x} ${y}q-22 8 -28 ${h}`,{opacity:.68})
  for(let i=1;i<6;i++){
   const t=i/6,b=x-44*t+16*t*t,c=y+16*t+(h-16)*t*t,d=(i%2?-8:7)
   path(s,`M${b} ${c}q${d} 3 ${d-4} 21q1-8 ${4-d} -21`,{fill:ink,'stroke-width':.8,opacity:.72})
  }
 }
}
export function drawRiver(root){
 shanghai(river(root.querySelector('#bund')))
 cinema(river(root.querySelector('#film')))
}
