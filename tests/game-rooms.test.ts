import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { smallMissing } from "../scripts/register.ts";
import type { BossId, WorldId } from "../src/contract.ts";
import { JOINING, begunTeam, flown, isFreshHero, isFull, knownOf, placed, placesFor, rosterOf, surprise, usedOf, withPlaces } from "../src/game/heroes.ts";
import { afterLoss, afterWin, arrivals, erased, fresh, isNew, isOpen, openLevels, repaired, reached, settled, welcomed, type Progress } from "../src/game/progress.ts";
import { TEN, doorOf, roomOf, roomsIn, roomsOf } from "../src/game/rooms.ts";
import { LEVELS, WORLDS, type Level } from "../src/worlds/index.ts";

/** So many levels, the later ones only by name. */
const row = (n: number): Level[] => Array.from({ length: n }, (_, i) => LEVELS[i] ?? { world: `more${String.fromCharCode(97 + Math.floor(i / 26), 97 + (i % 26))}` as WorldId, round: 1 });
const won = (levels: Level[], which: (i: number) => boolean, more: Partial<Progress> = {}): Progress => ({ ...fresh(), levels: Object.fromEntries(levels.filter((_, i) => which(i)).map((l) => [`${l.world}-1`, [true, true, false]])), ...more });
const begin = { wave: 1, waves: 3, boss: null }, none = { tricks: 0, turned: 0 };

test("every room has ten places, also the first one and one that is not finished", () => {
  for (const [n, rooms] of [[1, 1], [10, 1], [11, 2], [16, 2], [23, 3], [30, 3], [57, 6], [100, 10]]) {
    const levels = row(n), all = roomsOf(won(levels, (i) => i < 4), levels); assert.equal(all.length, rooms, `${n}`); assert.equal(roomsIn(n), rooms); assert.ok(all.every((r) => r.medals.length === TEN));
    assert.equal(all.flatMap((r) => r.medals).filter((m) => m.state !== "none").length, n); assert.deepEqual(all.flatMap((r) => r.medals.map((m) => m.at)), Array.from({ length: rooms * TEN }, (_, i) => i));
  }
  assert.equal(roomOf(9, 23), 0); assert.equal(roomOf(10, 23), 1); assert.equal(roomOf(23, 23), 2); assert.equal(roomOf(20, 20), 1, "what hangs behind the last picture is in the last room"); assert.equal(roomOf(21, 20), 1);
});
test("a medallion says what its picture is by now, and a room where to go in", () => {
  const levels = row(23), p = won(levels, (i) => i < 12 || i === 15), [a, b, c] = roomsOf(p, levels);
  assert.equal(a.won, 10); assert.equal(b.won, 3); assert.equal(c.won, 0);
  assert.deepEqual(b.medals.map((m) => m.state), ["done", "done", "open", "open", "open", "done", "shut", "shut", "shut", "shut"]); assert.deepEqual(c.medals.map((m) => m.state).slice(1), ["shut", "shut", ...Array(7).fill("none")]);
  assert.equal(a.medals[0].stars, 2); assert.equal(a.medals[0].boss, "ghost"); assert.deepEqual([a, b, c].map(doorOf), [0, 12, 20]);
});
test("three pictures that nobody has tried are open at any time", () => {
  const levels = row(100); let p = fresh();
  for (let n = 0; n < 97; n++) { assert.equal(openLevels(p, levels).filter((o, i) => o && !(`${levels[i].world}-1` in p.levels)).length, 3, `${n} won`); p = won(levels, (i) => i <= n); }
  // In any order, and stuck at one.
  const p2 = won(levels, (i) => i % 2 === 1 && i < 20); assert.deepEqual(openLevels(p2, levels).flatMap((o, i) => (o && i % 2 === 0 ? [i] : [])), [0, 2, 4]);
  let p3 = reached(fresh(), 1, begin, none); assert.deepEqual([0, 1, 2, 3].map((i) => isOpen(p3, i)), [true, true, true, false], "a look inside opens nothing"); p3 = afterLoss(p3, 1); assert.deepEqual([0, 1, 2, 3, 4].map((i) => isOpen(p3, i)), [true, true, true, true, false]);
});
test("pictures that came since the last visit are new until they are played, and they come once", () => {
  const before = row(12), now = row(16); let p = settled(won(before, (i) => i < 10)); assert.equal(p.seen, undefined, "a save from before still has its surprise");
  p = welcomed({ ...p, seen: before.map((l) => l.world) }, before); assert.deepEqual(arrivals(p, before), []); assert.deepEqual(arrivals(p, now), now.slice(12));
  p = welcomed(p, now); assert.deepEqual(arrivals(p, now), []); assert.deepEqual(now.map((l) => isNew(p, l)), now.map((_, i) => i >= 12)); assert.deepEqual(repaired(JSON.parse(JSON.stringify(p))), p, "it is kept");
  p = reached(p, 13, begin, none); assert.equal(isNew(p, now[13]), false); assert.equal(isNew(p, now[14]), true); assert.equal(isNew(afterWin(p, 14, [true, true, true], 5), now[14]), false);
  // Another order, or a level that is away for a day, is no surprise.
  assert.deepEqual(arrivals(p, [...now].reverse()), []); const less = welcomed(repaired(p), now.slice(0, 15)); assert.deepEqual(arrivals(less, now), []);
});
test("a save without the list: new is what comes after the last one that was won", () => {
  const levels = row(23), at = (p: Progress) => arrivals(p, levels).map((l) => levels.indexOf(l));
  assert.deepEqual(at(won(levels, (i) => i < 13)), [13, 14, 15, 16, 17, 18, 19, 20, 21, 22]); assert.deepEqual(at(won(levels, (i) => i < 13 && i !== 4)), [13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
  assert.deepEqual(at(fresh()), [], "whoever is new here gets no surprise"); assert.deepEqual(at(won(levels, () => true)), []);
  assert.deepEqual(settled(fresh()).seen, LEVELS.map((l) => l.world)); assert.deepEqual(settled(erased(won(LEVELS, () => true))).seen, LEVELS.map((l) => l.world));
  assert.deepEqual(repaired({ seen: ["painting", 7, "painting", "NO", "comic"], news: "x" }).seen, ["painting", "comic"]); assert.equal("news" in repaired({ news: "x" }), false);
});
test("the map has a small picture of every world: otherwise run `npm run register`", () => {
  assert.deepEqual(smallMissing(), []); for (const l of LEVELS) assert.ok(existsSync(join(import.meta.dirname, `../public/models/world/small-${l.world}.webp`)), l.world);
});

test("new heroes stand first and are new until they fly, and those who flew last are easy to find", () => {
  const was = JOINING.ready; JOINING.ready = LEVELS.map((l) => WORLDS[l.world]!.boss); const bosses = JOINING.ready as BossId[];
  const old = won(LEVELS, (i) => i < 8, { met: [bosses[7], ...bosses.slice(0, 7)], team: ["word", "lamine", "ghost", "sprinkle", "pitch"] });
  assert.ok(knownOf(old).every((k) => !isFreshHero(old, k)), "in a save from before nobody is called new"); assert.deepEqual(rosterOf(old, true).slice(0, 2), [bosses[6], bosses[5]], "whoever joined last stands first"); assert.equal(rosterOf(old, true).at(-1), "sprinkle");
  let p = afterWin(settled(old), 8, [true, true, true], 9); assert.ok(isFreshHero(p, bosses[8])); assert.equal(rosterOf(p, true)[0], bosses[8]); assert.equal(rosterOf(p, false)[0], bosses[8]);
  p = flown(p, [bosses[8], "lamine", "ghost", "octopus", "sprinkle"]); assert.ok(!isFreshHero(p, bosses[8])); assert.deepEqual(rosterOf(p, false).slice(0, 7), [bosses[8], "lamine", "ghost", "octopus", "sprinkle", "word", "pitch"]);
  for (const one of [true, false]) assert.deepEqual([...rosterOf(p, one)].sort(), [...knownOf(p)].sort(), "nobody is lost, nobody twice"); assert.deepEqual(usedOf(repaired(JSON.parse(JSON.stringify(p)))), usedOf(p)); JOINING.ready = was;
});
test("the dice give five different heroes, and all of them can come", () => {
  const known = knownOf(won(LEVELS, () => true)); let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, seen = new Set<string>();
  for (let i = 0; i < 300; i++) { const team = surprise(known, random); assert.equal(new Set(team).size, 5); for (const k of team) seen.add(k); }
  assert.equal(seen.size, known.length); assert.equal(new Set(surprise(known, () => 1)).size, 5); assert.deepEqual(surprise(["lamine", "sprinkle"], () => 0), ["lamine", "sprinkle"]);
});
test("a team that is only half chosen is there again the next time, place by place, and it is no team yet", () => {
  const p: Progress = { ...fresh(), levels: Object.fromEntries(LEVELS.slice(0, 5).map((l) => [`${l.world}-1`, [true, false, false]])) }, [a, b] = knownOf(p).slice(2); assert.deepEqual(begunTeam(p), []);
  const half = withPlaces(p, [null, a, null, b, null]); assert.equal(half.team, undefined); assert.deepEqual(repaired(JSON.parse(JSON.stringify(half))).half, [null, a, null, b, null]);
  let now = placesFor(begunTeam(half)); assert.deepEqual([now.who, now.at], [[null, a, null, b, null], 0]); for (const k of knownOf(p).filter((k) => k !== a && k !== b)) if (!isFull(now)) now = placed(now, k);
  const whole = withPlaces(half, now.who); assert.equal(whole.team?.length, 5); assert.equal(whole.half, undefined); assert.deepEqual(begunTeam(whole), whole.team);
  assert.equal(repaired({ half: [1, "nobody"] }).half, undefined); assert.deepEqual(repaired({ half: [a, a] }).half, [a, null, null, null, null]);
});
