import type { Fight } from "../fights.ts";

/** He lets the digger follow him under the magnet, kicks a pedal while the mark is on it, and kicks him while he hangs. After a bonk he takes the hat off. */
export const digger: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy" || b.act === "bonk") {
    if (noticed(b.act, true, style.react * (k.knows ? 0.5 : 1))) goTo(b.pos, 0.5);
    return;
  }
  noticed("dizzy", false);
  noticed("bonk", false);
  const [m, ...pedals] = b.parts!;
  const near = pedals.slice(0, 2).sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (noticed("held", b.act === "held", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "hang");
    return;
  }
  memo.pedal = memo.pedal || noticed("sign", s.hint === "pedal", style.react * 2);
  if (noticed("feel", m.act === "feel" && (memo.pedal || k.knows), style.react * 0.6)) {
    if (a.kind === "sprinkle" && dist(near.pos) > 5) k.swap("ball", 0.3);
    else shootAt(near.pos, s.target === -3 || s.target === -4, "pedal");
    return;
  }
  if (m.act === "feel") return;
  memo.under = memo.under || noticed("under", s.hint === "under", style.react * 2);
  if (!memo.under && !k.knows) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (b.act === "drive" || b.act === "still" || b.act === "munch") goTo([m.pos[0], 0, m.pos[2]], 0.6);
};
