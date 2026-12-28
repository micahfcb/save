import type { Fight } from "../fights.ts";

/** Follows the glowing dot, including when a move or wipe changes which dot is next. */
export const inky: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "stuck") {
    if (!noticed("stuck", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("stuck", false);
  memo.inkyDots ||= noticed("inkyHint", s.hint === "dot", style.react * 1.5);
  if (!k.knows && !memo.inkyDots) {
    shootAt(b.pos, dist(b.pos) < 7, "vain");
    return;
  }
  if (b.act !== "draw" && b.act !== "strike") return;
  const dot = b.parts?.[b.x.draw];
  if (dot) goTo(dot.pos, 0.5);
};
