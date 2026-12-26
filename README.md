# EVENTIDE

A two-minute real-time 64k intro in one HTML file. The packed build is 25,961 bytes. No images, no samples, no libraries.

![The flooded cathedral](screenshot.jpg)

An ember falls into a night ocean, drifts through a drowned cathedral and a golden fractal, and collapses into a black hole that ends up hanging over the same sea.

## Watch

Download `eventide.html`, open it in a browser with WebGL 2 (tested in Chrome), wait a few seconds for it to load, then click.

| Key | Action |
|---|---|
| Space | Pause or play |
| Left / Right | Skip 5 seconds |
| F | Fullscreen |

## Build

```
node build.mjs
```

Needs only Node. It writes two files:

- `eventide.html`: minified and deflated, unpacks itself in the browser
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
