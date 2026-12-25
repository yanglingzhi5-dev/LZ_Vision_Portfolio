# Lingzhiyang’s Portfolio · LZ Vision

[Visit the courtyard](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/) · [Work Index](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work) · [About Lingzhi Yang](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#about)

[![Six exhibits in a spring courtyard](static/social.jpg)](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/)

This interactive portfolio follows the making of *Peach Blossom Spring*, an independent game by Lingzhi Yang. A sketchbook, a miniature valley, a fisherman, a guesthouse, a storyboard and a cinema each open a different part of the project.

## Explore

The eight-second LZ VISION film plays once when the site opens or reloads, including direct links to sections. The 3D scene loads during playback. Use Sound for the original audio or press Escape to skip. Navigation within the site keeps the opening from replaying. Reduced motion and data-saving preferences skip the film by default. [Watch the opening](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#intro) · [Go straight to the courtyard](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/?intro=skip#home)

Choose an exhibit in the courtyard or open the Work Index. Select the framing icon to hide labels and look around. Drag to change the viewpoint, then use the wheel or pinch to zoom. Tap the stream to make ripples, touch the peach tree to stir its branches or switch a lantern on and off. On smaller screens, swipe across the scene or use the arrows to move between exhibits. In the model viewer, drag to turn an object. Pinch, scroll or use the zoom buttons to inspect details. Select the cube icon for a wireframe view.

With the keyboard, use Tab and Enter to open an exhibit. Focus the model to rotate it with the arrow keys, adjust the zoom with + and −, press W for wireframe or press 0 to reset. Escape returns to the courtyard. The scene respects reduced motion and has controls for pausing motion and hiding labels.

## How the site works

The courtyard, the studio and the six exhibits are 3D scenes built in Blender. The peach trees, riverbank trees, rocks, peaks and timber buildings reuse geometry from the game. The illustrations in the open sketchbook, the storyboard and the theatre are made of coloured mesh details. The About page features a small articulated wooden portrait.

Three.js draws the scene with a perspective camera. It uses vertex colours, procedural shading, shadows, stream reflections and folded petals. It keeps the canvas at device resolution up to a pixel budget. While the camera moves, it aligns and combines samples from consecutive frames to smooth fine edges. When motion is paused, it uses multisampling. Labels follow points in the scene. Each exhibit loads on demand and can be turned independently.

There are no AI-generated images, projected backgrounds or image textures in the current site. The optional MP4 opening is a web copy of the supplied LZ VISION film. The sharing card and stills for devices without WebGL 2 were captured from the same 3D viewer. Run `node src/audit.mjs` to check the geometry, colour and texture data in the eight exported models.

## Local development

Run `npm ci`, `npm run build` and `npm start` with Node.js 20 or newer. Open [the local site](http://127.0.0.1:4173/). The published site runs from the repository root with relative asset paths. Include the rebuilt `static/vision.js` and `static/intro.js` in the same commit as any changes to the JavaScript source.

Edit the six entries in `src/content.js`. Each entry has a permanent URL slug, an object, a title, an exhibit caption and a `works` array. When a case study is ready, add its `title` and `href` to that array. Empty lists stay hidden. The About text and tools are in `index.html`.

Run `npm run portable` for a single-file copy in `dist/LZ-Vision-Portfolio.html`. The models, opening film, fallback renders, scripts and fonts for the exhibition are embedded. External profile links require a connection.

## Third-party notices

[Three.js](static/Three-LICENSE.txt) · [meshoptimizer](static/Meshoptimizer-LICENSE.txt) · [Cormorant Garamond](static/type/Cormorant-Garamond-OFL.txt) · [Manrope](static/type/Manrope-OFL.txt)
