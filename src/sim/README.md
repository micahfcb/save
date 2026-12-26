# The rules of a level

**Ready:** worlds 1 to 3 (painting, Ghost; comic, Word; popup, Pitch), rounds 1 to 3, tuned with scripted players. Nobody has checked the numbers with children.

`createGame(setup)` gives `{ state, step(input) }`. One step is 1/60 s. The same setup and inputs give the same game. Nothing in here touches the page, Node, the clock or `Math.random` (`tests/sim-pure.test.ts`).

## For whoever reads the state
- Objects are changed in place. `vel` is the movement of this step, so blend with `pos - vel * STEP * (1 - alpha)`.
- `events` is a new list in each step that has some. Every refused press gives `refused` or `ballBlocked`.
- `-1` in `target`, `carries` and events is the boss. His parts are -2, -3 and so on.
- `state.team` holds the five who can be played and turned. All five turned: lost. The other pals only pop back.
- Jailed crooks stay in `units` with the act `jailed` until the release. That moment is `state.sorry`: place, time and ids.
- `unit.role`: at most 6 pals are helpers, the others cheer at the edge. `state.turnedBy`: what turned the last hero.
- `state.prop`: the lantern, pepper or door that the attack would reach now. `state.grabProp`: the tab that Grab would pull. `state.hintAt`: the place that a hint is about. A pull at a tab (`pullTab`) makes everybody behind that stand dizzy, and may bring the Pitch down (`BossRules.tab`). After two pulls in vain the button is free until the hero goes away.
- Two buttons that never change their job. Attack: `moves.ts` says what it does for each kind of hero, `target.ts` finds whom it means, all around him. At a boss the nearest one gets it, also when it does not count (then without a mark), because the trick is the puzzle. Grab: `reach.ts` finds him and darts there, `carry.ts` spins and throws, `aimBest` in `aim.ts` chooses the way.
- An attack with nobody in reach keeps the ball: the kicker bounces it once on his foot (`juggle` in `ball.ts`, event `juggle`). A boss hero does the same, and his power stays ready. It still counts as a vain press.
- Two hits (`caught.ts`): the first is danger, the second turns him. Time heals nothing. `mend` ends the danger.

## Where things are
- `index.ts` order of a step, `world.ts` what the rules remember, `tuning.ts` every number and the quiet help.
- `hero.ts`, `ball.ts`, `bombs.ts`, `carry.ts`, `aim.ts` (one path for the drawn line and the throw), `jail.ts` (stars).
- `caught.ts`, `turned.ts`, `lunge.ts`, `danger.ts` (warnings; what is drawn is what hits), `attack.ts` (one queue: whose turn it is to attack).
- `pals.ts`, `partner.ts`, `units.ts` (moving, keeping apart), `crowd.ts` (helpers and cheerers), `haul.ts` (pals bring the other dizzy ones along), `clear.ts` (nobody stays inside a boss). In a wave the helpers stay about 2 m from the played hero and out of the picture between him and the camera.
- `peppers.ts`: world 5. A kick picks a ripe pepper. In a wave it knocks down whoever is in its way, at the boss it flies into his mouth. `w.grown` says how ripe each one is, `state.peppers` holds those in the air.
- `cheek.ts`: `state.cheeky` rises slowly when the player only hammers the button or is away, and the crooks then dare more. The longer it is at the full, the more grabbers come and attack at the same time. Each hit still costs one hit. The same file helps quietly in every round: each time the played hero is turned, and while few are left, everything takes its time. In rounds 2 and 3 fewer attack at once then (`CROWD` in `attack.ts`). `tests/sim-help*.test.ts` hold the result.
- `powers/`: the attacks of the boss heroes, one file each and one table (`POWERS` in `index.ts`, `STARS` in `stars.ts`). `setup.team` names who is in the team. A power works on crooks only: at a boss, a lamp or a pepper `starMove` in `moves.ts` makes the same press a normal kick, so no power solves a boss without his trick. What flies is in `state.powers`, and `state.powerBack` fills the button.
- With more than two named heroes the partners fly in a loose group (`powers/escort.ts`), and crooks attack them too. With five nobody else helps, all pals cheer.
- `steer.ts`, `field.ts` (the way round walls), `ground.ts`, `props.ts` (doors and tabs), `lamps.ts`, `waves.ts`, `hints.ts`.
- `players/` plays for tests. `node tests/balance.ts --seeds 200` prints the table; `--world comic --round 2` picks the level; `--trial '{"attackGap":1}'` tries a number.

- `players/` has a `slow` one too: a careful beginner with long breaks. That one must win round 1 of every world. `none`, `masher`, `tapper` and `circler` must not win. `holder` presses for up to 2 s, and that is a real throw now, so he wins sometimes.
- A throw passes over doors and stands where it is high enough (`flightHeight` in `aim.ts`). Where no throw reaches the jail, `hint` is `move` and `hintAt` a place that works.
- `across` in a world (world 6): the partner waits behind a crook with a lid, and on the other side of the boss's goal. A first wave with one lid crook alone is a lesson for the switch (`lesson` in `crooks/shield.ts`). Until he is dizzy the pals watch from a ring round him (`watch` in `pals.ts`). Whoever never switches at the octopus gets a gap after a minute without a gong (act `yawn`).
- A sign about the boss that the player has learned comes back after 40 s without progress (`STALE` in `hints.ts`). In the first level the hint `grab` for a crook shows only while the button is lit, else `move` with his place in `hintAt`.
- Each stage of a boss needs its idea, and not luck beside it. The Ghost goes round lit circles, and only a swoop at a hero in the light ends in it. The Pitch, from stage 2 on: a flag holds only in a stand with the hero behind it (`holds`, hint `cover`), and one big ball counts for a stage. The Sock, from stage 2 on: the second pepper wants a kick from near the plant (`NEAR`). `target.ts` prefers a plant beside the hero then.
- `aid.ts`: the help for a child who is stuck at the Ghost, the Pitch or the Sock. After 40 s without progress the partner shows the trick (event `boss`, what `teach`), then sooner each time, and the last step is left to the child. None for whoever hammers, and while the finger is off the glass for a moment he starts nothing. `tune.aid` 0 switches it off for measurements. In stage 1 the Ghost does not avoid light yet.
- `bossPrey` in `attack.ts`: after a hit a boss goes for the partner, or for another of the five when the partner is in danger.
- After a loss to a boss `state.brief` is set: only his act `rise` is played. The ghost keeps his show (`whole`), because he can be hit in it.
- A dizzy boss (`act` "dizzy") is in reach `HERO.bossReach` earlier. After 2 s the hint `grab` calls, and at once when something solid stands between him and the hero. `show` in `bosses/boss.ts` names places that helpers and the partner must not cover, such as a lump that cools.

## A new boss hero
1. Add his kind to the contract, and write `powers/<id>.ts` with reach, start and step. Take the help of `shared.ts`.
2. Add it to the table in `powers/index.ts`, and his count to `tests/sim-powers.test.ts`.
3. A power must catch about as many crooks each minute as the kick, and must win nothing for whoever only hammers.

## A new world
1. Write its `WorldSpec` in `src/worlds/<id>.ts` and add it to `WORLDS` and `LEVELS` in `src/worlds/index.ts`.
2. Give it two bouncy walls that lie along the way to the jail. `tests/sim-aim.test.ts` shows how to measure the reach.
3. Write the waves of three rounds in `levels/<id>.ts` and add them to `levels/index.ts`. The first starts are the nearest.

## A new crook
1. Add the kind to `CrookKind` in the contract, and its numbers to `tuning.ts`.
2. Write `crooks/<kind>.ts`: a function `(w, u, slow)` that sets a wish to move (`steer`, `goTo`) and an act. Use `drawLunge` or `warnRing` for every attack, and stop following well before it strikes.
3. Add it to `BRAINS` in `crooks/index.ts` and to a wave. It should ask one question that no other crook asks.

## A new boss
1. Add the id to `BossId`, write `bosses/<id>.ts` with all of `BossRules` (`boss.ts`), and add it to `BOSSES`.
2. Keep his own numbers in `boss.x`. Say what they mean at the top of the file.
3. `create` and `step` run in the entrance too: show his trick there, where nobody can be hurt. `begin` starts the fight.
4. `spots` is what the aim marks, `bulks` is where he is solid, `ball` and `bomb` are the hits, `grab`, `carried`, `thrown`, `plopped`, `jailed` are the throw, and `pull` is for things that Grab pulls out. Call `win(w)` at the end of the last stage.
5. Announce each attack with a warning of 1 s or more, give `hitHero` its name, end it when he is hit, and let him rest after it.
6. Write his script in `players/fights.ts`, and add the world to the lists in `tests/sim-fair.test.ts` and `tests/sim-clear.test.ts`.
