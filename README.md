# LZ Vision · Peach Blossom Spring

[Visit the courtyard](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/) · [Work Index](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work) · [About Lingzhi Yang](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#about)

[![Six exhibits in a spring courtyard](static/social.jpg)](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/)

This interactive portfolio follows the making of *Peach Blossom Spring*, an independent game by Lingzhi Yang. A sketchbook, a miniature valley, a fisherman, a guesthouse, a storyboard and a cinema each open a different part of the project.

## Explore

Choose an exhibit in the courtyard or open the Work Index. On smaller screens, swipe across the scene or use the arrows to move between exhibits. Drag a model to turn it. Pinch, scroll or use the zoom buttons to inspect details.

With the keyboard, use Tab and Enter to open an exhibit. Focus the model to rotate it with the arrow keys, adjust the zoom with + and − or press 0 to reset. Escape returns to the courtyard. The scene respects reduced motion and has controls for pausing motion and hiding labels.

## How the site works

The courtyard and study use layered Blender geometry, projected artwork and a small range of camera motion. The six exhibits are independent 3D models exported from Blender. Three.js draws them with local lighting, shadows and material shaders. Concept and texture artwork was created with generative AI assistance. The site loads exhibits on demand and uses still renders when WebGL is unavailable.

## Local development

Run `npm ci`, `npm run build` and `npm start` with Node.js 20 or newer. Open [the local site](http://127.0.0.1:4173/). The published site runs from the repository root with relative asset paths. Include the rebuilt `static/vision.js` in the same commit as any changes to the JavaScript source.

Edit the six entries in `src/content.js`. Each entry has a permanent URL slug, an object, a title, an exhibit caption and a `works` array. When a case study is ready, add its `title` and `href` to that array. Empty lists stay hidden. The About text and tools are in `index.html`.

Run `npm run portable` for a single-file copy in `dist/LZ-Vision-Portfolio.html`. All models, artwork, scripts and fonts for the exhibition are embedded. External profile links require a connection.

## Third-party notices

[Three.js](static/Three-LICENSE.txt) · [meshoptimizer](static/Meshoptimizer-LICENSE.txt) · [Cormorant Garamond](static/type/Cormorant-Garamond-OFL.txt) · [Manrope](static/type/Manrope-OFL.txt)
