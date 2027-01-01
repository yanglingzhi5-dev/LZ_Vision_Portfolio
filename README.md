# Lingzhi Yang’s Portfolio · LZ Vision

[Open the portfolio](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/) · [Skip the opening](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/?intro=skip)

[![Lingzhi Yang’s portfolio with a miniature valley in a celadon bowl](static/social.jpg)](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/)

Select a discipline to change the model. The framed button opens the corresponding section. Game Design appears first on a new visit. [About](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#about) includes a portrait, background, influences, skills and creative philosophy. Open [Characters & Props](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work/characters-and-props) to explore 10 characters from Peach Blossom Spring. Open [Environment Art](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work/environment-art) for five locations. The five location films have individually playable chapters. The galleries cover 145 studies, including 54 interactive models with nine additional variations. Select a cube to rotate a model or inspect its wireframe. Use the corner marks to open a still. The remaining four disciplines and the Projects, Résumé and Contact landing pages are reserved for future work.

Select a portrait to view the character in 3D. Lin Zhou has two outfits. Use the arrows to visit adjacent characters and return to Characters & Props to resume browsing. Hover over a portrait for a short preview. Each character has a dedicated film drawn from gameplay or cinematics. Select the play button to watch it or the image icon to inspect the still. Selected roles also feature model comparisons and technical views.

In [The Village](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work/environment-art/the-village), select a house, switch between Then and Now, and compare the 3D model with its appearance in the game. [The Ruins](https://yanglingzhi5-dev.github.io/LZ_Vision_Portfolio/#work/environment-art/the-ruins) includes matching views of the two periods. Drag the divider or use the arrow keys to compare them.

## Explore

Drag to rotate and use the mouse wheel or pinch to zoom. The cube toggles wireframe. The circular arrow, double-click or double-tap restores the starting view. The playback control pauses or resumes motion. Select the four corners or zoom in to use the full window. The controls and the project button float over the scene. In the enlarged view, use two fingers, Shift-drag or the pan control to move the model. Close with × or Escape.

With the model focused, press the arrow keys to turn it, + or − to zoom, W for wireframe and 0 to reset. With a category focused, use Up and Down to change the selection or Home and End to jump to either end of the list.

The eight-second LZ Vision opening plays once per tab session. It starts muted, with sound and skip controls. Escape skips it as well. A preference for reduced motion or data saving skips the film. Reduced motion pauses the model by default.

If 3D is interrupted, a still preview appears while the site reconnects. Select **Retry 3D** to try again on Home. A browser with WebGL 2 is needed for rotation, zoom and wireframe.

## Development

Run `npm ci`, `npm run build` and `npm start` with Node.js 20 or newer. Open [the local site](http://127.0.0.1:4173/). GitHub Pages serves the repository root. Commit rebuilt copies of `static/vision.js` and `static/intro.js` alongside changes to their sources. Run `npm run portable` to create a self-contained offline copy.

- `src/environment.js` manages the scene index, details, films and comparison controls. The chapter list lives in `src/films.js`. The asset index and triangle counts in `static/env/library.json` load on the first scene page. Gallery images use per-scene thumbnail sheets. Each 3D view owns just one active model, and closing the viewer disposes of its geometry and textures.
- `src/roster.js` defines the cabinet order and study content. `src/cast.js` renders the cabinet and detail pages. `src/character.js` loads one model at a time, disposing of its mesh data and textures on exit.
- `src/content.js` defines the six models, camera angles, labels and URL slugs.
- `src/main.js` manages selection and routes. The empty content area has a `data-section` attribute for each future page.
- `src/about.js` measures the space below each heading to keep the scroll path clear of text. `src/fish.js` animates the goldfish, its fins, the splash and the receding ripples on a small canvas.
- `src/porcelain.js` draws the cobalt landscape on the Interaction Design and Storyboards brush holders. The rim and inner wall stay white.
- `src/garden.js` frames the valley for the closing scene. Its sketch, wireframe and colour print under `static/about/` match the camera. The print stays visible until a live frame is ready. Reduced motion shows the completed landscape and skips the fish animation.
- `src/intro.js` controls the original LZ Vision film. Its small-screen version retains the full frame.
- `src/display.js` shares one WebGL canvas, renderer and lighting setup across Home, About, Characters & Props and Environment Art. It caches two models on coarse pointers and three elsewhere. Losing the context hides the damaged canvas. The display accepts a browser restore or retries with a smaller drawing buffer and a new surface.
- `src/space.js` and `src/light.js` draw the Blender models with Three.js, vertex colours, procedural shading and contact shadows. Only the selected model loads on entry. Wireframe geometry is released on exit. Home animation stops off the home page and in hidden tabs.
- `static/img/` contains stills captured from the 3D viewer for devices without WebGL 2. `node src/audit.mjs` checks all six GLB exports and their matching previews.

## Third-party notices

[Three.js](static/Three-LICENSE.txt) · [meshoptimizer](static/Meshoptimizer-LICENSE.txt) · [Cormorant Garamond](static/type/Cormorant-Garamond-OFL.txt) · [Manrope](static/type/Manrope-OFL.txt)
