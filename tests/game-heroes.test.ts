import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import type { BossId } from "../src/contract.ts";
import { JOIN } from "../src/scene/joining.ts";
import { JOINING, LANDED, joinsNow, chosen, joinedOf, knownOf, leads, mustPick, newcomers, placesFor, tapped, teamOf } from "../src/game/heroes.ts";
import { afterWin, fresh, keyOf, repaired, setupFor, type Progress } from "../src/game/progress.ts";
import { LEVELS, WORLDS } from "../src/worlds/index.ts";

const BOSSES: BossId[] = LEVELS.map((l) => WORLDS[l.world]!.boss), shipped = JOINING.ready;
const won = (n: number, more: Partial<Progress> = {}): Progress => ({ ...fresh(), levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [keyOf(l), [true, false, false]])), ...more });
afterEach(() => { JOINING.ready = shipped; });

test("while nobody can join, the game is as it was", () => {
  JOINING.ready = [];
  assert.deepEqual(knownOf(won(6)), ["lamine", "sprinkle"]); assert.equal(mustPick(won(6)), false); assert.deepEqual(newcomers(won(6)), []);
  assert.equal("team" in setupFor(won(6), 0, 1), false);
});
test("every beaten boss joins, also in a save from before", () => {
  JOINING.ready = BOSSES;
  assert.equal("team" in setupFor(fresh(), 0, 1), false);
  const old = repaired({ levels: { "comic-3": [true, true, true], "painting-1": [true, false, false] } });
  assert.deepEqual(joinedOf(old), ["ghost", "word"]); assert.deepEqual(newcomers(old), ["ghost", "word"]);
  assert.deepEqual(setupFor(old, 0, 1).team, ["word", "lamine", "sprinkle", "ghost"], "the newest one is played at once");
  assert.deepEqual(setupFor(old, 0, 1).joined, joinedOf(old), "who has joined does not join again on a replay");
  assert.deepEqual(newcomers({ ...old, met: ["ghost"] }), ["word"]);
});
test("more than five: a good team stands there, and the chosen one is kept", () => {
  JOINING.ready = BOSSES;
  assert.equal(mustPick(won(3)), false); assert.equal(mustPick(won(4)), true);
  assert.deepEqual(teamOf(won(5)), [BOSSES[4], "lamine", "sprinkle", ...BOSSES.slice(2, 4)]);
  assert.deepEqual(teamOf(won(5, { team: ["sock", "ghost"] })), ["sock", "ghost"]);
  // Somebody who is not known here counts for nothing, and one hero alone is no team.
  assert.deepEqual(teamOf(won(4, { team: ["octopus", "ghost"] })), [BOSSES[3], "lamine", "sprinkle", ...BOSSES.slice(1, 3)]);
});
test("a new hero gets a place at once, and the children stay", () => {
  JOINING.ready = BOSSES;
  const p = afterWin(won(4, { team: ["ghost", "lamine", "word", "sprinkle", "robot"] }), 4, [true, false, false], 5);
  assert.deepEqual(p.team, ["sock", "lamine", "word", "sprinkle", "robot"]);
  assert.deepEqual(afterWin(p, 4, [true, true, true], 5).team, p.team, "only the first win brings him");
});
test("a broken team in the save is put right", () => {
  const p = repaired({ team: ["ghost", "ghost", 7, "nobody", "sock"], met: ["ghost", "lamine", null] });
  assert.deepEqual(p.team, ["ghost", "sock"]); assert.deepEqual(p.met, ["ghost"]);
  assert.equal("team" in repaired({ team: ["ghost"] }), false); assert.deepEqual(repaired(null), fresh());
});
test("a tap on a card always does something", () => {
  let p = placesFor(["lamine", "sprinkle", "ghost", "word", "pitch"]);
  p = tapped(p, "sock"); assert.deepEqual(chosen(p), ["lamine", "sprinkle", "sock", "word", "pitch"]);
  p = tapped(p, "robot"); assert.deepEqual(chosen(p), ["lamine", "sprinkle", "sock", "robot", "pitch"], "not the one who has just come");
  p = tapped(p, "lamine"); assert.deepEqual(p.who, ["sprinkle", null, "sock", "robot", "pitch"], "somebody always stands in front");
  p = tapped(p, "ghost"); assert.deepEqual(chosen(p), ["sprinkle", "ghost", "sock", "robot", "pitch"]);
  p = leads(p, "robot"); assert.deepEqual(chosen(p), ["robot", "ghost", "sock", "sprinkle", "pitch"], "a tap below brings him to the front");
  assert.equal(leads(p, "robot"), p); assert.equal(leads(p, "word"), p);
});
test("a press cannot skip the moment in which a boss joins", () => {
  const was = JOINING.ready; assert.equal(LANDED, JOIN.land); JOINING.ready = ["ghost"];
  const s = (more: object) => ({ boss: { id: "ghost" }, setup: { world: "painting", ...more } }) as unknown as Parameters<typeof joinsNow>[0];
  assert.equal(joinsNow(s({})), true); assert.equal(joinsNow(s({ team: ["ghost", "lamine"] })), false); assert.equal(joinsNow(s({ team: ["lamine", "sprinkle"], joined: ["ghost"] })), false);
  JOINING.ready = []; assert.equal(joinsNow(s({})), false); JOINING.ready = was;
});
