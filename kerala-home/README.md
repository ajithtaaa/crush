# Modern west-facing Kerala home, three plans

A real-time 3D walkthrough and floor plans. Static site, no build step: serve this folder with any web server (`python3 -m http.server`).

- `plan.js`: the three plans (`?plan=1`, `2`, `3`), with every wall, opening and piece of furniture in metres. The 3D model, the 2D plans and the collisions all read it.
- `walk.js`: collisions, floor heights and room names for a plan.
- `view3d.js`: the 3D house, the person and the controls. `plan2d.js`: the floor plan drawings.
- `lib/`: three.js r170 (MIT licence).

Concept design only, not a permit or construction drawing.
