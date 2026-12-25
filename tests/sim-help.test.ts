import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { active, crook, input, put, run, setup, stage, units } from "./help/sim.ts";

/** The quiet help (cheek.ts, attack.ts). */
test("a crook who has begun an attack finishes it, also when a hero is caught meanwhile and the help begins", () => {
  let begun = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = createWorld(setup({ world: "popup", round: 3, seed, pals: 42 }));
    const hand = PLAYERS.slow(seed);
    const camera = createCamera();
    const was = new Map<number, string>();
    while (w.state.time < 200 && w.state.phase !== "lost") {
      step(w, hand(w.state, camera(w.state)));
      if (w.state.phase !== "wave") {
        was.clear();
        continue;
      }
      for (const u of units(w)) {
        if (u.side !== "crook" || u.kind !== "grabber") continue;
        if (was.get(u.id) === "windup" && u.act !== "windup") {
          begun++;
          assert.ok(["lunge", "dizzy", "stuck", "carried", "flying"].includes(u.act), `seed ${seed}: ${u.act} at ${w.state.time.toFixed(1)} s`);
        }
        was.set(u.id, u.act);
      }
    }
  }
  assert.ok(begun > 50, `${begun}`);
});

test("with one hero left in round 3 they come one after the other, and with all five several at once", () => {
  const most = (fit: number) => {
    const w = stage(0, 6, { world: "comic", round: 3, pals: 42 });
    units(w).filter((u) => u.mind.team && u !== active(w)).slice(0, 5 - fit).forEach((u) => {
      u.act = "turned";
      put(u, 17, 12);
      u.mind.a = 999;
    });
    for (let i = 0; i < 6; i++) crook(w, "grabber", -10 + i * 4, -4).act = "hunt";
    let top = 0;
    run(w, 14, () => {
      top = Math.max(top, units(w).filter((u) => u.side === "crook" && (u.act === "windup" || u.act === "lunge")).length);
      return input();
    });
    return top;
  };
  assert.equal(most(1), 1);
  assert.ok(most(5) >= 2, `${most(5)}`);
});
