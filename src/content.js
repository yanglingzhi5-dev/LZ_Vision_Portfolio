// Frame coordinates use the 1672 × 941 gate of the two Blender sets.
// Each section has its own empty list for future case studies.
export const exhibits = [
  {slug:"interaction-design", title:"Interaction Design", file:"folio", caption:"The open sketchbook",
    pin:[249,582,3.85], offset:[44,86], hit:[232,145], pitch:.16, yaw:-.32, maps:{Print:"folio"}, works:[]},
  {slug:"game-design", title:"Game Design", file:"valley", caption:"A valley in miniature",
    pin:[558,570,5.01], offset:[34,66], hit:[310,151], pitch:.39, yaw:-.33, works:[]},
  {slug:"characters-and-props", title:"Characters & Props", file:"fisher", caption:"The wooden fisherman",
    pin:[787,483,7.81], offset:[24,65], hit:[128,133], pitch:.118, yaw:.34, works:[]},
  {slug:"environment-art", title:"Environment Art", file:"guesthouse", caption:"The guesthouse across the stream",
    pin:[1038,520,7.48], offset:[28,58], hit:[186,108], pitch:.173, yaw:-.42, works:[]},
  {slug:"storyboards", title:"Storyboards", file:"storyboard", caption:"Six frames on the easel",
    pin:[1263,482,7.15], offset:[23,63], hit:[121,225], pitch:.093, yaw:.26, maps:{Ink_Studies:"study"}, works:[]},
  {slug:"animation-and-post", title:"Animation & Post", file:"cinema", caption:"An open-air cinema",
    pin:[1468,422,10.49], offset:[24,65], hit:[200,156], pitch:.143, yaw:-.245, maps:{Film:"river"}, works:[]}
]
export const asset = (file) => window.LZ_OFFLINE?.[file] || './static/'+file
export const num = (i) => (i+1).toString().padStart(2,"0")
export const clamp=(n,min,max)=>Math.max(min, Math.min(n,max))
export const isSmall = matchMedia("(max-aspect-ratio:13/10), (max-width:960px)")
