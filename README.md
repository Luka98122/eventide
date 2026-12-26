# EVENTIDE

A two-minute real-time 64k intro in one HTML file. The packed build is 25,961 bytes. No images, no samples, no libraries.

![The flooded cathedral](screenshot.jpg)

An ember falls into a night ocean, drifts through a drowned cathedral and a golden fractal, and collapses into a black hole that ends up hanging over the same sea.

## Watch

**[Watch it in your browser](https://luka98122.github.io/eventide/)**. Wait a few seconds for it to load, then click. It needs WebGL 2 and a decent GPU (tested in Chrome).

Or download `eventide.html` and open it locally.

| Key | Action |
|---|---|
| Space | Pause or play |
| Left / Right | Skip 5 seconds |
| F | Fullscreen |

## Build

```
node build.mjs
```

Needs only Node. It writes:

- `eventide.html`: minified and deflated, unpacks itself in the browser
- `index.html`: a copy of `eventide.html`, for GitHub Pages
- `eventide-source.html`: the same intro, uncompressed and readable

## Source

| File | What it does |
|---|---|
| `src/main.js` | Engine, camera direction, timeline, lettering, playback |
| `src/music.js` | The soundtrack, synthesised at load with Web Audio |
| `src/common.glsl` | Noise, stars, the ember and its glow |
| `src/sea.glsl` | Ocean, sky and clouds |
| `src/nave.glsl` | Cathedral, stained glass and light shafts |
| `src/frac.glsl` | Fractal |
| `src/hole.glsl` | Light bending around the black hole, and its disk |
| `src/void.glsl` | Collapsing star and space scenes |
| `src/post.glsl` | Temporal antialiasing, depth of field, bloom, particles, final grade |
