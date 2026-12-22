# West-facing Kerala home, 1,000 sq ft

A real-time 3D walkthrough and floor plans. Static site, no build step: serve this folder with any web server (`python3 -m http.server`).

- `plan.js`: every wall, opening and room size, in metres. The 3D model and the 2D plans both read it.
- `walk.js`: collisions, floor heights and the guided route. Furniture blockers are listed here by hand, so update them if you move furniture in `view3d.js`.
- `view3d.js`: the 3D house, the person and the controls. `plan2d.js`: the floor plan drawings.
- `lib/`: three.js r170 (MIT licence).

Concept design only, not a permit or construction drawing.
