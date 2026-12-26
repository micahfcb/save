import { PADS } from "../../../worlds/songland.ts";
import type { Fight } from "../fights.ts";

/** He watches while the boss sings, and then runs over the pads. A beginner takes a wrong one now and then, until the sign is there. */
export const lacabaca: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, now, memo, last } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("giddy", b.act === "woozy", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "horn");
    return;
  }
  // He has understood after he has seen the sign, or the lights a few times.
  memo.sings = memo.sings || noticed("step", PADS.some((p) => p === s.hint), style.react * 2);
  if (!memo.sings && !k.knows) {
    if (a.kind !== "sprinkle" && b.act !== "sing") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (!noticed("ear", b.x.ear === 1, style.react)) return;
  if (style.dawdle && now % 6 < style.dawdle * 0.5) return;
  const key = b.x.done + 10 * b.x.miss + 100 * b.stage;
  if (last.word !== key) {
    last.word = key;
    // How often he remembers the next word wrongly: more of them, more often. The sign puts it right.
    memo.slips = style.wobble > 0.3 && ((Math.sin(key * 12.9898 + s.setup.seed * 78.233) * 43758.5453) % 1 + 1) % 1 < 0.07 * b.x.n;
  }
  const right = b.x[`ord${b.x.done}`];
  const i = memo.slips && !PADS.some((p) => p === s.hint) ? [0, 1, 2, 3].find((j) => j !== right && b.parts![j].act === "rest") ?? right : right;
  goTo(b.parts![i].pos, 0.4);
};
