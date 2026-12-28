import type { Fight } from "../fights.ts";

/** Follows the visible push stance and takes the real marshmallow up the river. */
export const fondue: Fight = ({ s, style, dist, goTo, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("fondueDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("fondueDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("fondueGuide", true, style.react * .5)) return;
  const until = p.act === "line" ? .19 : .42;
  if (dist(p.pos) > until) goTo(p.pos, until);
};
