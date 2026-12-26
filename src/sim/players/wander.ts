import { createRnd } from "../rng.ts";
import { hyp } from "../math.ts";
import type { Player } from "./hands.ts";

/**
 * A child who does not know the trick: he wanders at random, taps what lights up every 1.1 seconds, grabs and throws, never switches and reads no sign.
 * Whoever plays like this may get far in the waves, but he must not win the fight. `sign`: how often he goes to the arrow of a hint, 0 to 1.
 */
export const wander = (sign = 0) => (seed: number): Player => {
  const r = createRnd(seed * 31 + 7); let move: [number, number] = [0, 0], until = 0, tap = -9, grabbed = -9, hold = 0, down = false;
  return (s, camera) => {
    const a = s.units.find((u) => u.id === s.active)!;
    if (s.time > until) {
      until = s.time + r.range(0.5, 1.6); const h = r.range(0, 6.28), go = r() < 0.2 ? 0 : 1; move = [Math.sin(h) * go, Math.cos(h) * go];
      if (sign && s.hintAt && r() < sign) { const x = s.hintAt[0] - a.pos[0], z = s.hintAt[2] - a.pos[2], d = hyp(x, z) || 1, c = Math.cos(camera), n = Math.sin(camera); move = d < 1 ? [0, 0] : [(x * c + z * n) / d, (x * n - z * c) / d]; }
    }
    let action = false, grab = false;
    if (s.grabs === "toss") {
      if (a.act !== "spin" && !down && s.time - grabbed > 0.4) { down = true; grabbed = s.time; hold = 0; } if (a.act === "spin" && !hold) hold = s.time + r.range(1, 1.8);
      if (down && hold && s.time >= hold) { down = false; grabbed = s.time; } grab = down;
    } else if (s.grabs === "grab" && s.time - grabbed > 0.9) { grab = true; grabbed = s.time; down = false; }
    else { down = false; if ((s.target !== null || s.prop !== null) && s.time - tap > 1.1) { action = true; tap = s.time; } }
    return { move, action, grab, swap: false, camera };
  };
};
