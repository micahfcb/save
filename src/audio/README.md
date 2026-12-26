# Sound and music

All sound is original and made by code (`render/`, `sounds/`), in a worker, while the game loads. No files, no samples. The music plays note by note (`music/player.ts`), so layers enter on a beat and phrases change their order. `EVENTS.md` lists what every event sounds like.

`createAudio()` starts the work. `unlock()` on the first tap. `place(world)` before `prepareLevel`, so that the sounds of the world are ready. `frame(dt, state, events, scene.camera())` in every frame. `pause`, `ui` and `setVolumes` do what they say.

## Add the music of a world

1. Copy `worlds/painting.ts` to `worlds/<id>.ts`. Choose a tempo: near 106, one turn of the spin is three beats.
2. Write the phrases in C, with `tune("C5 .5 E5 1 - 2")`: note, beats, `-` is a rest. `key` moves them. One phrase is `HERO` from `music/motif.ts`, and one has `rest: true`.
3. Each layer has an instrument, a gain, a way to play and `on`: when it joins, by `mood.wave`, `crooks` (still free) and `danger`. Two or three layers for one crook, all of them for wave 3.
4. Own sounds and instruments go to `sounds/<id>.ts`. An instrument is one recipe per note, named `name.midi`, at most an octave from any note that it plays.
5. `air` has the endless sounds of the place. `tell` takes the events of its props and returns true.
6. `band` names who plays lead, bell, brass, low, bass and pad here. The successes and the pieces of the whole game (release, win) use these names, so they change their sound with the place.
7. Add the pack to `sounds/packs.ts` (`"world.<id>"`) and the world to `WORLDS` in `places.ts`. Only the packs of the present world and boss are made, so a world brings its whole band: keep it under 25 ms in Node on a fast computer.

## Add a boss

1. Copy `bosses/ghost.ts`. `mood.stage` is -1 while he shows himself, then 1 to 3. Add layers and tempo with the stage. `mood.open` is true while he can be hit.
2. `warn` gets each warning first. Answer with a cue when it is his (compare the id that he keeps in `boss.x`), or null: then it is a sack. Each attack needs another shape: a slide, a beat, a breath. Put its length into `sounds/cues.ts`.
3. `act` gets each new `boss.act`, and each `what` of an event `boss`. `from` is the place of the event, `voice` is for hurt, thrown and jailed, `air` for endless sounds (`bed(..., "danger")` for one that warns, as the belly of the robot. `aside` lowers the others meanwhile), `turns` names things that begin inside an act without an event, as "free" when the glue lets go, `over` is true at the last throw.
4. Register pack and boss as above.

## Add a boss as a hero

1. `sounds/heroes.ts`: `lines(...)` with his throat, `power.<kind>.start`, then `.land` (a shot arrives, also when nobody is there) or `.hit` (for whom he reaches), and `fanfare` with brass and bells of his world.
2. A pack `hero.<kind>` in `sounds/packs.ts`, and a line in `heroes.ts`. Without that line he is silent, and nothing breaks.
3. Packs are made only for the heroes in `setup.team`, for the boss of the level when it is won, and when the page of the team asks (`ui("pick:ghost")`).

## Levels 10 to 30

The first nine places are part of the first download. Each later level is a folder `levels/<boss>/`, loaded when its door is chosen. Its files are the same in every level, `levels/plop/` is a good one to copy:

- `place.ts` and `boss.ts` (world and boss as above), `sound.ts` exports both.
- `sounds-place.ts`, `sounds-boss.ts`, `sounds-hero.ts`: the recipes. `levels/kit.ts` has throats, lines and moods for them. `recipes.ts` puts them into three packs, and `loud.ts` has their loudness, written by `node src/audio/lab/measure.ts --write <boss>`.
- `demo.ts`: a short scene of his fight for the tests and for the buttons of the lab.
- `levels/<boss>.ts`: a few words that register all this. Then run `npm run register`.

`tests/audio-levels.test.ts` plays the real rules of such a level, and says which acts and events have no sound. A level may cost as much to make as the others: at most 35 seconds of sound for a place, 42 for a boss, 9 for a hero.

## Check it

- `node src/audio/lab/measure.ts --write` after any change to a recipe: it prints all numbers and renews `render/levels.ts`.
- `node --test tests/audio*.test.ts`
- `npx vite`, then `/src/audio/lab/index.html`: a button for each sound. In the console, `await lab.session()`, `lab.session(["planner", 4, 1])` (player, seed and round by the real rules), `lab.tunes("comic")` and `lab.events()` measure the real mix. Goals: near -18 LUFS, peak under -1 dB, a warning 6 dB over the rest, at most 24 voices.
