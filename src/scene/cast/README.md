# Heroes, crooks, bosses and effects

Everything is clay that somebody moved by hand: body poses change 12 times a second, places change smoothly.

| Where | What |
|---|---|
| `index.ts` | `createCast()`: one row in a picture of poses per unit, one draw call per body and size |
| `figure.ts` | One figure: chooses its clip, blends, looks around, lets hair and cape follow |
| `moves/` | Key poses as numbers in degrees. The notation is at the top of `skeleton.ts` |
| `looks.ts` | Sizes, colors, faces and the parts that show for each side. `dressFor(world)` swaps a crook color that would drown in a world |
| `hold.ts` | Where a carried or spun crook is. `holderOf(id)` finds the carrier, -1 is the boss |
| `early.ts` | Draws a late figure once out of sight, so nothing is uploaded when it enters |
| `rig.ts`, `clay.ts` | The shaders: bones from the picture, 16 colors per figure, eyes, clay |
| `../bosses/ghost.ts` | The Ghost. He looks solid exactly while a kick counts |
| `../fx/` | `marks.ts` paint on the ground, `bits.ts` small things, `bursts.ts` one answer per event |

## Add a crook
1. Add its numbers to `kinds()` in `art/cast/crooks.py`, and make pictures: `python art/cast/crooks.py <folder> gray`, then `color` and `pal`.
2. Bake with `bake`. This writes `public/models/cast/crooks.bin` and `.webp`. Never run two bakes at the same time.
3. Add a line to `BODY` and the name to `CROOKS` in `looks.ts`. A pal's body is `look % CROOKS.length`.
4. Copy `CROOK` in `moves/crooks.ts` and change what is special. Each act needs a pose that is clear as a black shape.
5. Look at it: `await go("acts", "<name>", "crook", 0, 2.5)` in the test page.

## Add a boss
1. Write `art/cast/<id>.py` like `ghost.py`, or another source for the model, and `../bosses/<id>.ts` with `create<Id>()`. The scene finds it by its name.
2. Read only `state.boss`. Draw it with `clayFigures`, `PosePicture` and `Copies`, as `ghost.ts` does.
3. Give it a clip for each act that its rules can set, and for `carried`, `flying` and `jailed`. Use `held(...)` while somebody carries it.
4. Add its events to `boss()` in `../fx/bursts.ts`, and its pictures to `dev/portraits.ts`.

## Add an effect
Answer the event in `bursts.ts`. Toss things from `kinds`, and keep it smaller than the jail slam. Ground marks go through `marks.add`.
Danger is always a thick pale rim with a filling field. Nothing else may use that shape.

## Rules that keep it fast
- Create everything in `prepare`. No new geometry, material or texture while playing.
- Low tier, 44 heroes and 34 crooks: about 16 draw calls and 59,000 triangles for all of this together.

## Test page
`npx vite --config art/cast/viewer.vite.ts --port 5303`, with `PICTURES=<folder>` for its pictures.
- `src/scene/cast/dev/index.html`: `lineup`, `close`, `acts`, `lifts`, `portraits`, `buttons`
- `src/scene/cast/dev/play.html?tier=low&w=844&h=390`: the real rules. First `await go("start")`, then `until`, `film`, `unit`, `boss`, `crowd`, `run`
- After a change of a model or a color, run `portraits` and `buttons` again. They write `public/pictures/cast`.
