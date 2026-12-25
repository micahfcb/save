# The picture

`index.ts` exports `createScene` (see `src/contract.ts`). It mounts one level (a world, the clay cast, the effects, one boss) or the museum, and draws it. It reads the state of the rules and never changes it.

| Place | What it is |
|---|---|
| `shade.ts`, `kit.ts` | The one light for every material (`look`, `SHADE`), what a tier may show (`TIERS`), and the rules for shaders. Read the top of both first |
| `picture.ts`, `camera.ts` | Renderer with the glow pass on high. The camera behind the hero |
| `home/` | What worlds share. `createHome(await loadHome(tier), spec)`: the clay jail with its door, and lanterns where the spec has some. `createFrame(home)`: the gilded frame, only where a world adds it. `moving.ts`: doors and pull tabs |
| `museum/`, `enter.ts` | Title, gallery, and the jump through the canvas. The jump works for each world without extra code |
| `worlds/<id>/` | One world: sky, ground, buildings, materials and light |
| `cast/`, `fx/`, `bosses/` | Characters, effects and bosses. `parts.ts` finds them by their file name |
| `dev/` | Test page and its server. The start line is at the top of `dev/vite.config.ts` |

## Add a world

1. **Layout:** write `src/worlds/<id>.ts` (a `WorldSpec`) and enter it in `src/worlds/index.ts`. Rules and picture read the same solids.
2. **Folder:** create `src/scene/worlds/<id>/index.ts` with `export const createWorld: WorldModule["createWorld"]`. Nothing has to be registered. `worlds/types.ts` lists what it returns.
3. **Material:** give the world a surface of its own. Start a shader with `#define SHADE_FRAGMENT` and `${SHADE}`, light it with `shadeLight`, end with `shadeFinish`. The jail, the lanterns and the characters stay clay, so world and clay must differ at first sight.
4. **Light:** write key, fill, rim, haze and grade into `look` in `light()`. It is called each time the world comes into view.
5. **Models:** one Blender script in `art/world/<id>.py`, one shared picture, merged into few draw calls. `home/models.ts` has `merged` and `put`. The front of a model looks along +z.
6. **Bounce walls:** solids with `bouncy` must look springy, and swing on the events `bounce` and `ballBounce`.
7. **Doors and tabs:** `createMoving(spec)` gives the place of each prop with `solid`, a swing past the end, a tremble after a hit, and `ready` for the one that a kick or a pull would move now. `movingMesh` draws them in one call. Mark `ready` and the springy side clearly.
8. **Building up in the jump:** an optional `arrive(k)` in the world runs from 0 to 1 while the heroes come in.
9. **Lantern pools:** the ground shows each pool with a clear edge (`uSpot`, `uSpotLook`). The edge is a rule of the game.
10. **Rest:** `await rest(done)` between pieces of work. It throws when the player has chosen another level, so free what exists and throw on (see the `try` in `worlds/painting/index.ts`).
11. **Photo:** in the test page call `photo()` with `&plain=1`. Put the file in `public/models/world/view-<id>.webp`, before the world is in `LEVELS`.

## Rules

- After `prepareLevel` nothing is compiled, uploaded or created. Everything that will ever be drawn hangs below `root` by then, also hidden things.
- Budgets for low, mid, high: 60, 85, 110 draw calls. 110, 180, 260 thousand triangles. 60, 120, 200 MB of pictures.
- Never `smoothstep(high, low, x)`. Never a THREE light. Never two bakes at the same time.
- A lost graphics context: the app calls `prepareMuseum` and `prepareLevel` again, and both build everything anew.

## Test page

`/src/scene/dev/world.html?world=painting&tier=low|mid|high&w=1280&h=800`, then in the console:
`shot("hero", "name")`, `places("name")`, `room("title", "name")`, `leap("name")`, `motion("name")` take pictures.
`play(60)` plays the real rules and counts calls, triangles and uploads. `leaks()`, `lose("name")` and `memory()` check the rest.
