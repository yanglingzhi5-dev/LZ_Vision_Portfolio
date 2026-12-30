// Stable slugs keep links to the first edition usable.
export const exhibits = [
  {slug:'game-design',title:'Game Design',file:'valley',caption:'Peach Blossom Spring in a celadon bowl',pitch:.305,yaw:-.18},
  {slug:'interaction-design',title:'Interaction Design',file:'folio',caption:'An open interaction design notebook and porcelain brush cup',pitch:.235,yaw:-.165},
  {slug:'characters-and-props',title:'Characters & Props',file:'fisher',caption:'A carved fisherman with basket and bamboo rod',pitch:.134,yaw:-.28},
  {slug:'environment-art',title:'Environment Art',file:'guesthouse',caption:'The two-storey guesthouse across the stream',pitch:.235,yaw:-.412},
  {slug:'storyboards',title:'Storyboards',file:'storyboard',caption:'Six story panels on a walnut easel',pitch:.167,yaw:-.18},
  {slug:'animation-and-post',title:'Animation & Post',file:'cinema',caption:'A miniature screening pavilion with a working projector',pitch:.135,yaw:-.185}
]
export const asset = file => window.LZ_OFFLINE?.[file] || './static/'+file+(file==='img/valley-view.webp'?'?celadon=8':/folio|storyboard/.test(file)?'?celadon=7':file.includes('valley')?'?celadon=4':'?celadon=1')
export const clamp = (n,min,max)=>Math.max(min, Math.min(n,max))

