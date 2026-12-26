# Save

Clay superheroes fly into works of art, catch the bad guys who hide there, and toss them in jail. A 3D game for tablets, phones and keyboards, in landscape.

Live at https://micahfcb.github.io/save/. On an iPhone or iPad, open it in Safari and tap **Share → Add to Home Screen**. It then opens full screen, like an app.

## How to play

| | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Fly | left thumb, anywhere on the left half | arrows or WASD | left stick |
| Attack: kick or bomb | the large button in the corner | space or J | A |
| Grab; hold to spin, let go to toss | the hand beside it | K or E | B or X |
| Switch heroes | the small button above them | shift or L | Y |
| Play a certain hero | tap the portrait at the top | 1 to 5 | |
| Pause | top right corner | escape | start |

Both buttons aim by themselves. Kick a crook until he is dizzy, grab him, hold to spin, and let go when the button lights up. The first hit breaks the ring around a hero, the second one turns him, and a touch of a friend brings him back. A throw off a wall or to the partner earns more stars. Caught crooks say sorry and join the team.

## Files

It is a static site: Vite, React for the screens, three.js for the picture. There is no server and nothing is sent anywhere.

| Path | What it is |
| --- | --- |
| `DESIGN.md` | How the game plays and looks |
| `src/contract.ts` | The agreement between rules, picture, sound and screens |
| `src/App.tsx` | The way through the game: title, gallery, level, win or loss |
| `src/game/` | Touch, keys and gamepad (`input.ts`), the clock (`loop.ts`), progress and difficulty (`progress.ts`), sharpness for slow devices (`quality.ts`) |
| `src/ui/` | Screens, the display during play (`hud/`), words, and a scripted player for tests in the browser (`dev/bot.ts`) |
| `src/sim/` | The rules, without picture or sound. See its README |
| `src/scene/` | The 3D picture |
| `src/audio/` | Sound and music, all made by code. See its README |
| `src/worlds/` | The plan of each artwork and the order of the levels |
| `src/store.js` | Saves one value in the browser |
| `art/` | Scripts that make the models and pictures in Blender |
| `public/` | Models, pictures and icons that the game loads |
| `docs/` | The built site. Written by `npm run build`, never by hand |

## Run it

```sh
npm install
npm run dev      # then open the address that it prints
npm test         # what has passed with the same content is not run again. All of it: npm test -- --fresh
npm run build    # checks the types and writes docs/
```

On this address the page is silent, for tests. Add `?sound=1` to hear it.

## Make the pictures of the screens again

Buttons, shelf, title and icon are clay models, rendered in Blender 5 (its Python module `bpy`) and packed with `cwebp`:

```sh
python art/ui/pieces.py <work folder>    # round buttons
python art/ui/things.py <work folder>    # stars, shelf, hands, portraits of the ghost
python art/ui/title.py <work folder> <Lexend ExtraBold .ttf>   # the name of the game
python art/ui/pack.py <work folder>      # writes public/pictures/ui
python art/ui/icon.py <work folder>      # the home-screen icon
npm run icons -- <work folder>/icon.png  # writes public/icons. Without a file it uses art/ui/icon.png. Needs ffmpeg and macOS
```

Names after the folder limit the work to these pieces. The lettering uses the open font Lexend, also in `src/ui/font` with its licence.

## Bosses who join the team

`src/game/heroes.ts` has the list `JOINING.ready`. A boss in it joins when he is beaten, also in an old save. Before he goes in, he needs his power in the rules (`src/sim/powers`), his model (`src/scene/heroes`), his sounds (`src/audio/heroes.ts`), two portraits (`public/pictures/cast/hero-<boss>.webp` and `-turned.webp`), a picture for the attack button (`POWER` in `src/ui/pic.tsx`), and a tiny film of his power (`src/ui/Power.tsx`, `power.css`). With an empty list nobody joins, and there is no page to choose a team.

## Saved data

Everything is in the browser of the device, under the `localStorage` key `save:v1`: the stars of each level, the friends in the team, where an unfinished level goes on, recent wins and losses for the quiet help, the sound switches, and the picture quality that suits the device. "Start over" in the settings erases it, but keeps switches and quality. If storage is blocked, the game works until the page is closed. Safari can delete the data of a site that nobody opened for 7 days, unless the game is on the Home Screen.

## Publish

The site is the `docs/` folder of the `main` branch on GitHub Pages. The settings show the build id, for example "Build 3f9a2c1b". A phone that shows the new id runs the new build.
