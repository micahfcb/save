import type { Fight } from "../fights.ts";

/** He follows the arrows: to a basket, to its vent, to the lid, to the boss. Grab does the rest as soon as it lights up. Once he knows the trick he does it by himself. */
export const bao: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "float") {
    if (!noticed("floats", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("floats", false);
  const arrow = s.hintAt && /^(get|put|lid)/.test(s.hint ?? "") ? s.hintAt : null;
  if (noticed(`arrow ${s.hint}`, arrow !== null, k.knows ? style.react : style.react * 2)) {
    goTo(arrow!, 0.6);
    return;
  }
  // Before that he kicks at him in vain.
  if (!arrow && !k.knows && a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
};
