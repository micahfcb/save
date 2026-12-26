import type { Kit } from "../fights.ts";

/** He goes to the nearer place behind the swing, waits until it lights up, and kicks. Until he has understood he kicks at him from wherever he is. */
export function swinger(k: Kit): void {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("knot", b.act === "knot", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "tied");
    return;
  }
  if (!k.knows) {
    if (b.act === "hang") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const lit = b.parts!.find((p) => p.act === "lit");
  const near = b.parts!.filter((p) => p.act !== "off").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (!near) return;
  if (noticed("lit", lit === near && dist(near.pos) < 3, style.react * 0.5)) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "push");
    return;
  }
  goTo(near.pos, 1);
}
