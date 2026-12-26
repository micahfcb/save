import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { bedroom } from "../src/sim/levels/bedroom.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { nextWay } from "../src/sim/bosses/spider.ts";
import { padOf } from "../src/sim/remote.ts";
import { FIELD, WAYS, type Way } from "../src/worlds/bedroom.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "bedroom", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
const stand = (w: World, way: Way) => {
  const p = w.spec.props[padOf(w, way)].pos;
  put(active(w), p[0], p[2]);
};
/** Goes from one arrow that helps to the next, until he lies on his back. */
function bonk(w: World, seconds = 14): void {
  const b = w.state.boss!;
  run(w, seconds, () => {
    if (b.x.thief) {
      const u = w.byId.get(b.x.thief)!;
      put(active(w), u.pos[0], u.pos[2] + 3).heading = 0;
      return input({ action: w.state.time % 1 < 0.1 });
    }
    const way = nextWay(w, b);
    if (way && w.state.props[padOf(w, way)].left) stand(w, way);
    return input();
  }, () => b.act === "back");
  assert.equal(b.act, "back", `left ${b.x.left}, at ${b.pos}`);
}
function kick(w: World): void {
  const b = w.state.boss!;
  put(active(w), b.pos[0] - 4 * Math.sign(b.pos[0]), b.pos[2]).heading = (Math.sign(b.pos[0]) * Math.PI) / 2;
  run(w, 5, (t) => ({ action: t % 1.5 > 1 && t % 1.5 < 1.1 }), () => b.act === "spring");
  assert.equal(b.act, "spring");
}

test("the waves: never more than eight at once, all four kinds, and lids for the truck", () => {
  const waves = bedroom[0].waves;
  assert.ok(waves.every((v) => v.length <= 8));
  assert.equal(new Set(waves.flat()).size, 4);
});

test("the truck of the remote control drives where the arrow points and bowls over also a lid", () => {
  const w = stage(0, 15, { world: "bedroom" });
  const t = w.state.idea!.parts[0];
  const u = crook(w, "shield", 4, t.pos[2]);
  run(w, 1);
  assert.equal(t.act, "still");
  stand(w, "right");
  const x = t.pos[0];
  // He would walk out of its way.
  run(w, 2.5, () => {
    put(u, 4, t.pos[2]);
    return {};
  }, () => u.act === "dizzy");
  assert.equal(u.act, "dizzy");
  assert.ok(t.pos[0] > x + 6);
  run(w, 4);
  assert.ok(t.pos[0] <= FIELD.x + 0.01);
  put(active(w), 0, 15);
  run(w, 1);
  assert.equal(w.state.idea!.x.speed, 0);
});

test("the show is harmless, he runs into the leg once, and nothing is left behind", () => {
  const w = createWorld(setup({ world: "bedroom", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const seen = new Set<string>();
  let time = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.boss) time += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.ok(["land", "hiccup", "bonk", "flip"].every((e) => seen.has(e)), [...seen].join());
  assert.ok(time <= 6.6, `${time}`);
  assert.deepEqual([w.state.boss!.x.demo, w.state.boss!.x.left, w.state.boss!.stage], [0, 4, 1]);
  assert.ok(w.spec.props.every((p, i) => p.kind !== "pad" || w.state.props[i].left === 1));
});

test("four springs: driven into the leg, one kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [left, stage] of [[4, 1], [3, 2], [2, 3], [1, 3]]) {
    until(w, "still");
    assert.deepEqual([b.x.left, b.stage], [left, stage]);
    bonk(w, 40);
    kick(w);
    assert.equal(b.x.left, left - 1);
  }
  until(w, "dizzy", 5);
  put(active(w), 0, -8);
  b.pos[0] = 0;
  b.pos[2] = -9;
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1, `${b.act} ${w.state.grabs}`);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("each arrow drives him its way, he stays on his rug, and he waits when nobody stands there", () => {
  for (const way of Object.keys(WAYS) as Way[]) {
    const w = start(2);
    const b = until(w, "still");
    const from = [...b.pos];
    stand(w, way);
    run(w, 0.6);
    assert.equal(b.act, "drive");
    assert.ok((b.pos[0] - from[0]) * WAYS[way].x + (b.pos[2] - from[2]) * WAYS[way].z > 0.5, way);
    run(w, 5, {}, () => b.act !== "drive");
    assert.ok(Math.abs(b.pos[0]) <= FIELD.x + 0.01 && b.pos[2] >= FIELD.back - 0.01 && b.pos[2] <= FIELD.front + 0.01, `${way} ${b.pos}`);
    if (b.act !== "drive") continue;
    put(active(w), 0, 16);
    run(w, 0.2);
    assert.equal(b.act, "puzzled");
  }
});

test("a kick does nothing while he stands", () => {
  const w = start(1);
  const b = until(w, "still");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 5, (t) => ({ action: t % 1 < 0.1 }));
  assert.equal(b.x.left, 4);
});

test("he shows his jump long before, whoever steps aside is not hit, and an arrow stops it", () => {
  for (const stage of [1, 2, 3] as const) for (const away of [false, true]) {
    const w = start(stage);
    const a = active(w);
    let shown = 9;
    let lands = 0;
    let hits = 0;
    put(a, 0, 14);
    run(w, 40, () => {
      const d = w.state.warnings[0];
      if (d) shown = Math.min(shown, d.dur);
      for (const e of w.state.events) {
        if (e.type === "boss" && e.what === "thud") lands++;
        if (e.type === "squashed" && e.unit === a.id) hits++;
      }
      return away && d && d.t > 0.7 && covers(d, a.pos[0], a.pos[2], 0.5) ? input({ move: [1, 0] }) : input();
    }, () => lands > 0);
    assert.equal(lands, 1, `stage ${stage}`);
    assert.ok(shown >= 1.4, `${shown}`);
    if (away) assert.equal(hits, 0, `stage ${stage}`);
    else assert.ok(hits > 0 || a.act === "squashed", `stage ${stage}: whoever stands there is hit`);
    run(w, 3);
    assert.equal(w.state.warnings.length, 0);
  }
  const w = start(1);
  put(active(w), 0, 14);
  until(w, "crouch");
  stand(w, "left");
  run(w, 0.3);
  assert.equal(w.state.boss!.act, "drive");
  assert.equal(w.state.warnings.length, 0);
});

test("the thief takes the arrow that would help. When he is dizzy it flies home", () => {
  const w = start(3);
  const b = w.state.boss!;
  run(w, 20, {}, () => b.x.thief > 0);
  assert.ok(b.x.thief > 0);
  const way = (Object.keys(WAYS) as Way[]).find((k) => !w.state.props[padOf(w, k)].left)!;
  assert.ok(way === "left" || way === "right");
  stand(w, way);
  run(w, 0.2);
  assert.notEqual(b.act, "drive");
  const u = w.byId.get(b.x.thief)!;
  put(active(w), 0, 16);
  step(w, input());
  assert.equal(w.state.hint, `thief-${way}`);
  run(w, 20, () => {
    if (b.x.thief) put(active(w), u.pos[0], u.pos[2] + 3).heading = 0;
    return input({ action: w.state.time % 1 < 0.1 });
  }, () => b.parts![0].act === "none");
  assert.equal(w.state.props[padOf(w, way)].left, 1);
});

test("from every place on his rug there is an arrow that helps, by every spring", () => {
  for (const stage of [1, 2, 3] as const) {
    const w = start(stage);
    const b = until(w, "still");
    if (stage === 3) b.x.left = 1;
    for (let x = -10; x <= 10; x += 2.5) for (let z = FIELD.back; z <= FIELD.front; z += 1.5) {
      b.pos[0] = x;
      b.pos[2] = z;
      assert.ok(nextWay(w, b), `stage ${stage} at ${x}, ${z}`);
    }
  }
});

test("signs: the arrow that helps, the kick when he lies there, grab at the end", () => {
  const w = start(1);
  const b = until(w, "still");
  put(active(w), 0, 15);
  step(w, input());
  assert.equal(w.state.hint, `arrow-${nextWay(w, b)}`);
  assert.deepEqual(w.state.hintAt, w.spec.props[padOf(w, nextWay(w, b)!)].pos);
  bonk(w);
  step(w, input());
  assert.equal(w.state.hint, "kick");
  b.x.left = 1;
  kick(w);
  until(w, "dizzy", 5);
  run(w, 2.3);
  assert.equal(w.state.hint, "grab");
});

test("whoever does not get it sees his partner do it, and the kick is his own", () => {
  const w = start(1);
  const b = w.state.boss!;
  let shown = 0;
  // His finger is on the glass, but he does not go to an arrow.
  run(w, 120, () => {
    active(w).mind.safe = 1;
    put(active(w), 17, 15);
    shown += w.state.events.filter((e) => e.type === "boss" && e.what === "bonk").length;
    return input({ move: [0.2, 0] });
  }, () => shown > 0);
  assert.ok(shown > 0);
  assert.equal(b.x.left, 4, "she never does it alone");
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["holder", 0, 0], ["none", 0, 0]] as const) {
    let won = 0;
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "bedroom", seed, pals: 42, from: { wave: 4, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
    assert.ok(won >= least && won <= most, `${who}: ${won}`);
  }
});

test("a step of the fight is far below its budget", () => {
  const w = start(3, { pals: 42 });
  const hand = PLAYERS.beginner(1);
  const camera = createCamera();
  const from = performance.now();
  for (let i = 0; i < 60 * 30; i++) step(w, hand(w.state, camera(w.state)));
  assert.ok((performance.now() - from) / 1800 < 1.5);
});

test("the net of the hero takes up to three along and leaves them dizzy, also one behind his lid", () => {
  const w = stage(0, 12, { world: "bedroom", team: ["spider", "lamine"] });
  active(w).heading = 0;
  const all = [crook(w, "shield", 0, 7), crook(w, "sneak", 0.8, 6), crook(w, "sneak", -0.6, 5.4)];
  run(w, 3, (t) => ({ action: t > 0.2 && t < 0.3 }), () => all.every((u) => u.act === "dizzy"));
  assert.deepEqual(all.map((u) => u.act), ["dizzy", "dizzy", "dizzy"]);
  assert.ok(units(w).length > 3);
});
