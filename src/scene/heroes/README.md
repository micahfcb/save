# Boss heroes

A boss who was beaten can join the team. Then a unit has his boss id as its `kind`, and the cast (`src/scene/cast`) draws him with the same `Figure` as everybody: 12 poses a second, blends, gaze, squash, shade, mask, change of color.

- `index.ts` finds `<id>.ts` by its name and loads it only when he is in the team (`LevelSetup.team`), or when he is the boss of this level and joins at its end (`newcomer`). So he can appear in the last picture without a pause.
- `types.ts` says what such a file gives: `HeroFile`, `HeroLook`, `HeroPart`, `Moment`.
- `cloth.ts`: moves for heroes without legs and with arms that get longer.
- `art/cast/lib/suit.py`: cape, stars, mask, crack and arms for the models in Blender.

## Add a hero

**With a model (ghost, sock):** `models/cast/hero-<id>.bin` with the names of the bones of the pals. `body` is the root, then `head`, `armL/R` > `foreL/R` > `handL/R`, `cape1` > `cape2`, and legs if he has some. He stands on y = 0, looks along +z, and his arms hang straight down. Then all moves of the pals work, and `pose()` changes what is his own.

**With his own drawing (octopus):** give only the bones, and draw in a `part`. `Moment` has his place, his posed bones and his power.

Rules for both:

- His back must say who he is. The player always sees it. A star on the chest and one on the cape. The star on the cape is gold, because gold is the sign of the team, and about 0.13 m in radius.
- The crack is the only sign that one more hit turns him. It must be on his back, about 0.3 m high, light on dark or dark on light. The mask of the turned one is a band that is visible from the front and from behind.
- 1.4 to 1.7 m high. At most 2 draw calls, about 2,500 triangles on low and 6,000 on high.
- `prepare` shows everything once, so nothing is compiled or sent to the graphics card in play.
- A normal kick has `m.shot === null`. While his power runs, `m.shot` is his first `PowerShot`.
- A crook lies in his hands. `m.grip` can give another place in the world, such as his mouth.

Pictures: `src/scene/cast/dev/play.html`, job `star`. Portraits: `src/scene/cast/dev/index.html`, job `portraits`.
