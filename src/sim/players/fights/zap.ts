import type { Fight } from "../fights.ts";

/** He lets Zap catch him, runs to the nearest dark bulb, and kicks when he is empty. Who plans passes the spark to a partner who stands nearer. */
export const zap: Fight = (k) => {
  const { s, a, input, style, dist, goTo, noticed, shootAt, memo, last, now } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("empty", b.act === "empty", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "small");
    return;
  }
  const mine = s.spark!.unit === s.active;
  memo.bulbs = memo.bulbs || noticed("bulb", s.hint === "bulb", style.react * 2);
  if (mine && (memo.bulbs || k.knows)) {
    if (!noticed("mine", true, style.react * 0.6)) return;
    const mate = s.units.find((u) => u.id === s.partner);
    const dark = s.spark!.bulbs.filter((l) => l.used && !l.lit).sort((p, q) => dist(p.pos) - dist(q.pos));
    if (style.plan && mate && dark[0] && dist(dark[0].pos) > 9 && dark.some((l) => Math.hypot(l.pos[0] - mate.pos[0], l.pos[2] - mate.pos[2]) < 5) && now - (last.pass ?? -9) > 2) {
      input.swap = true;
      last.pass = now;
      return;
    }
    if (dark[0]) goTo(dark[0].pos, 0.3);
    return;
  }
  noticed("mine", false);
  if (!k.knows && !memo.bulbs) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  // He waits for him, and comes a little closer when he is far away.
  if (dist(b.pos) > 11) goTo(b.pos, 9);
};
