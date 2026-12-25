import {build} from "esbuild"
import {writeFile} from "node:fs/promises"
await build({
  entryPoints:["src/main.js"],
  format:"iife", platform:"browser", target:["es2020","safari15"],
  bundle:true, legalComments:"inline", charset:"utf8", minify:true,
  banner:{js:"/*! Three.js and meshoptimizer license notices in ./static/ */"},
  outfile:"static/vision.js"
})
await build({
  entryPoints:["src/intro.js"],
  format:"iife",platform:"browser",target:["es2020","safari15"],
  bundle:true,charset:"utf8",minify:true,outfile:"static/intro.js"
})
await writeFile(".nojekyll","")
