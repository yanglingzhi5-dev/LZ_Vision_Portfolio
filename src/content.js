// Frame coordinates use the 1672 × 941 gate of the two Blender sets.
// Each section has its own empty list for future case studies.
export const exhibits = [
  {slug:"interaction-design", title:"Interaction Design", file:"folio", caption:"The open sketchbook",
    pin:[249,582,3.85], offset:[19,99], hit:[232,145], pitch:.16, yaw:-.32, works:[]},
  {slug:"game-design", title:"Game Design", file:"valley", caption:"A valley in miniature",
    pin:[558,570,5.01], offset:[29,68], hit:[310,151], pitch:.39, yaw:-.33, works:[]},
  {slug:"characters-and-props", title:"Characters & Props", file:"fisher", caption:"The wooden fisherman",
    pin:[787,483,7.81], offset:[-11,174], hit:[128,133], pitch:.118, yaw:.34, works:[]},
  {slug:"environment-art", title:"Environment Art", file:"guesthouse", caption:"The guesthouse across the stream",
    pin:[1038,520,7.48], offset:[26,109], hit:[186,108], pitch:.173, yaw:-.42, works:[]},
  {slug:"storyboards", title:"Storyboards", file:"storyboard", caption:"Six frames on the easel",
    pin:[1263,482,7.15], offset:[6,112], hit:[121,225], pitch:.093, yaw:.26, works:[]},
  {slug:"animation-and-post", title:"Animation & Post", file:"cinema", caption:"An open-air cinema",
    pin:[1468,422,10.49], offset:[10,114], hit:[200,156], pitch:.143, yaw:-.245, works:[]}
]
export const asset = (file) => window.LZ_OFFLINE?.[file] || './static/'+file+'?mesh=5'
export const num = (i) => (i+1).toString().padStart(2,"0")
export const clamp=(n,min,max)=>Math.max(min, Math.min(n,max))
export const isSmall = matchMedia("(max-aspect-ratio:13/10), (max-width:960px)")
