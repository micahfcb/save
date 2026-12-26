import type { Fight } from "../fights.ts";

/** He follows the arrows: to a ball, round the hand. Grab does the rest as soon as it lights up. Once he knows the trick he fetches the next ball by himself. */
export const hoop: Fight = (k) => {
  const { s, a, style, dist, go, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const arrow = ["ball", "goldball", "round", "move"].includes(s.hint ?? "") && s.hintAt ? s.hintAt : null;
  if (noticed(`arrow ${s.hint}`, arrow !== null, k.knows ? style.react : style.react * 2)) {
    goTo(arrow!, 0.6);
    return;
  }
  if (arrow) return;
  if (!b.x.held) {
    if (!k.knows && a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    else if (k.knows) {
      const p = b.parts!.slice(0, 3).filter((q) => q.act === "lies").sort((q, r) => dist(q.pos) - dist(r.pos))[0];
      if (p) goTo(p.pos, 0.6);
    }
  } else if (dist(b.pos) > 10) goTo(b.pos, 8);
  else if (dist(b.pos) < 5) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
};
