import assert from "node:assert/strict";
import { test } from "node:test";
import type { BossId, StarKind, WorldId } from "../src/contract.ts";
import { turnHero } from "../src/sim/caught.ts";
import { readFinger } from "../src/sim/cheek.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { hyp } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { POWERS } from "../src/sim/powers/index.ts";
import { STARS } from "../src/sim/powers/stars.ts";
import { addUnit, setAct, type Body, type World } from "../src/sim/world.ts";
import { active, has, input, put, run, setup, units } from "./help/sim.ts";

const ALL = Object.keys(POWERS) as BossId[];
const WORLDS: WorldId[] = ["painting", "comic", "popup", "tin", "felt", "mosaic"];
const five = (first: StarKind, more: StarKind[] = STARS.filter((k) => k !== first)): StarKind[] => [first, ...more.slice(0, 4)];
/** The first wave, everybody else far away, and crooks at these places before the hero, who stands at (0, 16). A place is told as if he stood at (0, 6). They stand still, and no lid is up. */
function scene(kind: StarKind, places: [number, number][], team = five(kind)): { w: World; c: Body[] } {
  const w = createWorld(setup({ world: "painting", pals: 3, team }));
  while (w.state.phase !== "wave") step(w, input());
  for (const u of [...units(w)]) if (u.side === "crook") {
    units(w).splice(units(w).indexOf(u), 1);
    w.byId.delete(u.id);
  }
  units(w).forEach((u, i) => put(u, 15, -2 + i));
  put(active(w), 0, 16).heading = 0;
  const c = places.map(([x, z]) => {
    // His lid is down as long as he rests, and he does not move.
    const u = addUnit(w, "crook", "shield", x, 0, z + 10);
    setAct(u, "rest", 99);
    return u;
  });
  w.state.left = c.length;
  return { w, c };
}
const press = (t: number) => ({ action: t < 0.1 });
const down = (c: Body[]) => c.filter((u) => u.act === "dizzy" || u.act === "carried").length;

test("the button says power before a crook, and a press uses it once: start, hit, end, and then the clock runs", () => {
  for (const kind of ALL) {
    const { w, c } = scene(kind, [[0, 2]]);
    run(w, 0.05);
    assert.equal(w.state.button, "power", kind);
    assert.equal(w.state.target, c[0].id, kind);
    assert.equal(w.state.powerBack, 1);
    const l = run(w, 1.6, press);
    const said = l.all.flatMap(({ e }) => (e.type === "power" ? [e.what] : []));
    assert.deepEqual(said, ["start", "hit", "end"], kind);
    assert.ok(down(c) === 1, `${kind}: ${c[0].act}`);
    assert.ok(!has(l, "kick") && !has(l, "ballHit"), kind);
    assert.deepEqual(w.state.powers, []);
    assert.ok(w.state.powerBack! < 1);
    // Pressed again too early.
    if (kind !== "sock") assert.ok(run(w, 0.3, press).all.some(({ e }) => e.type === "refused" && e.why === "power"), kind);
  }
});

test("a press with nobody in reach keeps the power: a juggle that hurts nobody, and it is ready at once for the one who comes", () => {
  for (const kind of ALL) {
    const { w, c } = scene(kind, [[0, -12]]);
    run(w, 0.05);
    assert.equal(w.state.button, "power", kind);
    assert.equal(w.state.target, null, kind);
    const l = run(w, 1, press);
    assert.ok(has(l, "juggle") && l.all.find(({ e }) => e.type === "juggle")!.t < 0.1, `${kind}: it answers at once`);
    assert.ok(!has(l, "power") && !has(l, "refused"), kind);
    assert.equal(w.state.powerBack, 1, kind);
    put(c[0], active(w).pos[0], active(w).pos[2] - 2);
    const m = run(w, 1.6, press);
    assert.ok(has(m, "power") && down(c) === 1, `${kind}: ${c[0].act}`);
  }
});

test("a group: each power reaches as many as it promises", () => {
  const row: [number, number][] = [[0, 2], [0.3, -0.5], [-0.3, -3], [0, -5]];
  const heap: [number, number][] = [[-1, 1.5], [1, 1.5], [0, 1.2], [0, 2.5]];
  const round: [number, number][] = [[4, 6], [-4, 6], [0, 2], [0, 10]];
  for (const [kind, places, most] of [["word", row, 4], ["ghost", heap, 4], ["robot", heap, 4], ["octopus", round, 4], ["pitch", round, 3], ["vacuum", heap, 4], ["dragon", row, 3], ["scribble", heap, 3], ["sock", heap, 1]] as const) {
    const { w, c } = scene(kind, [...places]);
    const l = run(w, 1.3, press);
    const end = l.all.flatMap(({ e }) => (e.type === "power" && e.what === "end" ? [e.hits] : []));
    assert.equal(down(c), most, kind);
    assert.deepEqual(end, [most], kind);
  }
});

test("a lid stops word, pitch, sock, octopus and dragon with a clang, and not ghost, robot and vacuum", () => {
  for (const kind of ALL) {
    const { w, c } = scene(kind, [[0, 2]]);
    setAct(c[0], "hunt");
    c[0].heading = Math.PI;
    const l = run(w, 1.2, press);
    const over = POWERS[kind]!.over ?? (kind === "scribble" || kind === "ghost" || kind === "robot" || kind === "vacuum");
    assert.equal(down(c) === 1, over, kind);
    assert.equal(l.all.some(({ e }) => e.type === "ballBlocked"), !over, kind);
  }
});

test("the sock comes back with him in his hands, and when he is hit in the middle nobody is lost", () => {
  const { w, c } = scene("sock", [[0, 0]]);
  run(w, 1, press);
  assert.equal(active(w).carries, c[0].id);
  assert.equal(w.state.grabs, "toss");
  const two = scene("sock", [[0, -1]]);
  run(two.w, 2, press, () => two.c[0].act === "carried");
  turnHero(two.w, active(two.w));
  run(two.w, 0.2);
  assert.notEqual(two.c[0].act, "carried");
  assert.equal(two.c[0].carriedBy, undefined);
  assert.deepEqual(two.w.state.powers, []);
});

test("a change of hero in the very step of the press breaks nothing", () => {
  for (const kind of ALL) {
    const { w } = scene(kind, [[0, 2]], five(kind, ["sprinkle", "lamine"]));
    step(w, input({ swap: true, action: true }));
    run(w, 1);
    assert.equal(active(w).kind, "sprinkle");
  }
});

test("a tap on a portrait goes to that hero, the old one is the partner, and not while the hands are full", () => {
  const { w, c } = scene("ghost", [[0, 2]]);
  const [me, , third] = w.state.team!;
  step(w, input({ pick: third }));
  assert.equal(w.state.active, third);
  assert.equal(w.state.partner, me);
  active(w).carries = c[0].id;
  setAct(c[0], "carried");
  step(w, input({ pick: me }));
  assert.equal(w.state.active, third);
});

test("with five heroes all pals cheer, and with fewer the free places are pals", () => {
  for (const [team, helpers, stars] of [[five("ghost"), 0, 5], [["lamine", "sprinkle", "word"], 5, 3], [undefined, 6, 2]] as const) {
    const w = createWorld(setup({ pals: 20, team: team && [...team] }));
    assert.equal(units(w).filter((u) => u.role === "helper").length, helpers);
    assert.equal(units(w).filter((u) => u.mind.team).length, 5);
    assert.equal(units(w).filter((u) => u.mind.team && u.kind !== "pal").length, stars);
  }
});

test("the two children as a team play exactly as without a team", () => {
  for (const world of WORLDS) {
    const a = createWorld(setup({ world, seed: 4 }));
    const b = createWorld(setup({ world, seed: 4, team: ["lamine", "sprinkle"] }));
    const p = PLAYERS.average(4);
    const q = PLAYERS.average(4);
    const c = createCamera();
    const d = createCamera();
    for (let i = 0; i < 60 * 90; i++) {
      step(a, p(a.state, c(a.state)));
      step(b, q(b.state, d(b.state)));
    }
    assert.equal(JSON.stringify({ ...a.state, setup: 0 }), JSON.stringify({ ...b.state, setup: 0 }), world);
  }
});

test("at a boss a boss hero kicks like Super Lamine, and never uses his power on him", () => {
  for (const world of WORLDS) {
    for (const kind of ALL) {
      const w = createWorld(setup({ world, seed: 2, team: five(kind, ALL.filter((k) => k !== kind)), from: { wave: 3, bossStage: 1 } }));
      const p = PLAYERS.average(2);
      const c = createCamera();
      while (w.state.time < 400 && w.state.phase !== "won" && w.state.phase !== "lost") {
        const crooks = units(w).some((u) => u.side === "crook");
        step(w, p(w.state, c(w.state)));
        if (w.state.phase === "boss" && !crooks) assert.ok(!w.state.events.some((e) => e.type === "power" && e.what === "start"), `${kind} in ${world}`);
      }
      assert.equal(w.state.phase, "won", `${kind} in ${world}`);
    }
  }
});

test("who only hammers wins no level with boss heroes", () => {
  for (const world of WORLDS) {
    for (const who of ["masher", "tapper", "none"]) {
      const seed = 3;
      const w = createWorld(setup({ world, seed, pals: 3, team: ALL.slice(1, 6) }));
      const p = PLAYERS[who](seed);
      const c = createCamera();
      while (w.state.time < 400 && w.state.phase !== "won" && w.state.phase !== "lost") step(w, p(w.state, c(w.state)));
      assert.notEqual(w.state.phase, "won", `${who} in ${world}`);
    }
  }
});

test("quick presses while a power fills up are waiting, and not hammering", () => {
  const after = (team: StarKind[]) => {
    const w = createWorld(setup({ world: "painting", seed: 1, pals: 3, team }));
    while (w.state.phase !== "wave") step(w, { move: [0, 0], action: false, swap: false, camera: 0 });
    w.state.button = "power";
    let most = 0;
    for (let i = 0; i < 240; i++) {
      w.state.powerBack = 0.5;
      w.state.button = "power";
      readFinger(w, { move: [0, 0], action: i % 12 < 6, swap: false, camera: 0 });
      most = Math.max(most, w.cheek.vain);
    }
    w.state.powerBack = 1;
    w.state.target = null;
    readFinger(w, { move: [0, 0], action: false, swap: false, camera: 0 });
    readFinger(w, { move: [0, 0], action: true, swap: false, camera: 0 });
    return [most, w.cheek.vain];
  };
  const [waiting, atNobody] = after(["ghost", "lamine", "sprinkle", "word", "sock"]);
  assert.equal(waiting, 0);
  assert.ok(atNobody > 0, "a ready power at nobody counts");
});

test("the ghost ends on free ground", () => {
  for (let i = 0; i < 40; i++) {
    const { w, c } = scene("ghost", [[Math.sin(i) * 7, 6 + Math.cos(i) * 7]]);
    run(w, 1, press);
    const p = active(w).pos;
    assert.ok(hyp(p[0], p[2]) < 22 && down(c) === 1, `${i}`);
  }
});
