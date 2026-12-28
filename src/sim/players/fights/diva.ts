import type { Fight } from "../fights.ts";

/** Follows the visible leaves, matching perch marks and conductor pads. */
export const diva: Fight = ({ s, style, dist, goTo, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("divaDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("divaDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("diva-" + p.act, true, style.react * .5)) return;
  const tolerance = p.act === "beat" ? .38 : p.act === "perch" ? .83 : .68;
  if (dist(p.pos) > tolerance) goTo(p.pos, tolerance);
};
