import type { Fight } from "../fights.ts";

/** He looks at the picture over the bowl and kicks what is in it. A beginner takes a wrong thing now and then, and until he has understood he kicks any. */
export const ramen: Fight = (k) => {
  const { s, a, style, dist, goTo, go, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const parts = b.parts!;
  if (b.act !== "ask") {
    // While he swallows, the others still lie there: whoever has seen them does not need to look for them again.
    if (b.act !== "gulp") noticed("things", false);
    memo.looked = false;
    if (!k.knows && b.act === "still" && a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    else if (dist(b.pos) < 6.2) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
    else if (dist(b.pos) > 10) goTo(b.pos, 9);
    return;
  }
  if (!noticed("things", true, style.react * 1.3)) return;
  // Once for each look at the things. Dice from the clock, so that a run stays the same with the same seed.
  if (!memo.looked) memo.slips = style.wobble > 0.3 && Math.abs(Math.sin(k.now * 91.7)) < 0.2;
  memo.looked = true;
  const lies = parts.map((_, i) => i).filter((i) => parts[i].act === "rest");
  const right = lies.filter((i) => (b.x.want & ~b.x.got) >> i & 1);
  const told = parts.findIndex((p) => p.id === s.hint);
  const from = told >= 0 ? [told] : memo.slips || (!k.knows && !memo.told) ? lies.filter((i) => !right.includes(i)) : right;
  if (told >= 0) memo.told = true;
  const i = [...from].sort((p, q) => dist(parts[p].pos) - dist(parts[q].pos))[0];
  if (i === undefined) return;
  if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
  else if (dist(parts[i].pos) > 5) goTo(parts[i].pos, 4);
  else shootAt(parts[i].pos, s.target === -2 - i, "food");
};
