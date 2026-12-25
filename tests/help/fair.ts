import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorldId } from "../../src/contract.ts";
import { run as play } from "../../src/sim/players/run.ts";
import { setup } from "./sim.ts";

export const WORLDS: WorldId[] = ["painting", "comic", "popup"];

/**
 * The same seeds give the same games, so these numbers move only with the rules.
 * Measured with 200 seeds: the slow player wins 88 to 96% in round 2 and 76 to 85% in round 3 on the first try, and the beginner has 2 to 5 heroes caught.
 */
export function fair(round: 2 | 3): void {
  for (const world of WORLDS) test(`${world}, round ${round}: the slow player mostly wins, and the beginner still has to look out`, () => {
    let won = 0;
    for (let seed = 1; seed <= 15; seed++) if (play(setup({ world, round, seed, pals: 42 }), "slow", 1500).end === "won") won++;
    assert.ok(won >= (round === 2 ? 12 : 10), `the slow player won ${won} of 15`);
    let caught = 0;
    let lost = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const r = play(setup({ world, round, seed, pals: 42 }), "beginner", 900);
      if (r.end !== "won") lost++;
      caught += r.turned.reduce((a, b) => a + (b ?? 0), 0);
    }
    assert.ok(lost <= 1, `the beginner lost ${lost} of 30`);
    assert.ok(caught / 30 >= 1.7, `${(caught / 30).toFixed(2)} heroes caught in a level`);
  });
}
