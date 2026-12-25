# The picture

`index.ts` exports `createScene` (see `src/contract.ts`). It mounts one level (a world, the clay cast, the effects, one boss) or the museum, and draws it. It reads the state of the rules and never changes it.

| Place | What it is |
|---|---|
| `shade.ts`, `kit.ts` | The one light for every material (`look`, `SHADE`), what a tier may show (`TIERS`), and the rules for shaders. Read the top of both first |
| `picture.ts`, `camera.ts` | Renderer with the glow pass on high. The camera behind the hero |
| `home/` | What worlds share. `ring.ts`: things in a wide ring as one mesh that draws only its arc in view. `createHome(await loadHome(tier), spec)`: the clay jail with its door, and lanterns where the spec has some. `createFrame(home)`: the gilded frame, only where a world adds it. `moving.ts`: doors and pull tabs |
| `shots.ts` | Two fixed views of the jail: after a wave (`state.sorry`) and when the level is won. They change only the drawn state |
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
11. **Photo:** in the test page call `photo()` with `&tier=high&plain=1&w=1280&h=800`. It writes `view-<id>.png`. Then `cwebp -m 6 -sharp_yuv -q 76 view-<id>.png -o public/models/world/view-<id>.webp`, before the world is in `LEVELS`. A round with its own look gets its own photo: call it with `&round=2`, name the file `view-<id>-2.webp`, and enter it in `AGAIN` in `museum/artworks.ts`.
12. **See-through:** a shader of things that can hide somebody calls `shadeSee(p)`. It opens holes for the hero (`uSee`) and for the piece of the boss that counts most (`uSeeBoss`), and fades what is close to the eye. `SHADE_NEAR` changes how close. A world whose houses vanish as a whole sets `opens`, and gets the place of the camera as the last argument of `frame`. `worlds/away.ts` says how much each tall thing is gone. With `jailOpens` the jail vanishes too (`home.hideJail`), so the camera may stand in it.
13. **Glow, shade, frame:** `glow` in the world sets the glow on high. `look.uShadeInk` is the shade below people, with `w` 1 for printed dots. An own frame in the museum: an entry in `museum/artworks.ts` and a script like `art/world/artcomic.py`.
14. **Another look for a later round:** the world picks it by `setup.round`. The painting has a `Mood` for each round: colors of sky and ground, light, weather. Round 1 is in `mood.ts`. Rounds 2 and 3 are in `later.ts` and `storm.ts`, which load only for them. The comic has a `Look` for each round: `comic/looks.ts` and `comic/later.ts`, with `city.ts` for round 2 and `quill.ts` for round 3. The felt land has a `Look` for each round in `worlds/felt/looks.ts` and `later.ts`: dyes, light, sky, and what falls. In every look teal is bouncy, red is a pepper, and only a hole has a rose rim, so nothing flat on the quilt is pink.
15. **A world without files:** `worlds/tin` draws and builds everything while it loads. `shape.ts` cuts and rolls, `prints.ts` and `ground.ts` draw the pictures, `toy.ts` is the one material. The robot is teal, tomato red and orange, so keep large areas of these colors out of the town.
16. **A boss who needs a closer look:** `camera.ts` has two small tables. `STAGE` moves the camera to the place where a boss shows his trick in his entrance, and back to the hero before the fight. `SIGN` is what the player must read on him; the camera climbs a little when a raised wall hides it. Check it with `await sight("name")` on the test page. `SWITCH` turns the camera fast after a switch to a friend on the other side of the boss.
17. **Only what the camera sees:** a large thing that is one mesh can still leave out triangles, and the picture stays the same. `drawSectors(mesh)` in `home/ring.ts` is for a ring around the arena, such as hills or a town. `drawFronts(mesh)` in `home/fronts.ts` leaves out the walls that look away from the camera. The jail uses it.
18. **Photos in the museum:** `museum/photos.ts` keeps all files packed, shows every photo in small (192 x 120), and only the middle one and its two neighbors in full size. A new level costs 0.09 MB of pictures.
19. **A boss who guards one place:** `rail.ts` is the camera for the goalie. It looks at his goal and keeps the played hero inside the picture, on an upright screen too. Beside the goal, behind it or far from it, the usual camera takes over: test such a view with the players `none` and `masher` too, because good players never go there. `CHASE` in `camera.ts` turns faster after a thrown boss who flies out of the picture. `fx/played.ts` marks the played hero with a ring and an arrow while that goal stands. `lesson.ts` is the camera of the first lesson in world 6: it looks from the side, so that both heroes and the back of the crook with the lid are in the picture at the switch. The ring marks the hero there too.
20. **A layer that you can see through:** on high the picture is blended before the tone curve, on low and mid after it. A dark or red layer on the ground would be pale on high, so `contact.ts` and `fx/marks.ts` raise its share there. Do the same in a new one, and compare low with high.

## Rules

- After `prepareLevel` nothing is compiled, uploaded or created. Everything that will ever be drawn hangs below `root` by then, also hidden things.
- Budgets for low, mid, high: 60, 85, 110 draw calls. 110, 180, 260 thousand triangles. 60, 120, 200 MB of pictures.
- Never `smoothstep(high, low, x)`. Never a THREE light. Never two bakes at the same time.
- A lost graphics context: the app calls `prepareMuseum` and `prepareLevel` again, and both build everything anew.

## Test page

`/src/scene/dev/world.html?world=painting&tier=low|mid|high&w=1280&h=800`, with `&round=2|3` for later rounds, then in the console:
`shot("hero", "name")`, `places("name")`, `room("title", "name")`, `leap("name")`, `motion("name")` take pictures.
`moment("won", "name", [1.4], 3)` plays until a phase begins and takes pictures, and `row("name", 7)` shows the view after a wave.
`play(60)` plays the real rules and counts calls, triangles and uploads. `leaks()`, `lose("name")` and `memory()` check the rest.
