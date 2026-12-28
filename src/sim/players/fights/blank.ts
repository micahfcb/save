import type { Fight } from "../fights.ts";

/** Once he has understood, he fetches the paint of the sign and touches him with it. Before that he kicks at him in vain. */
export const blank: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "glad" || b.act === "scrub") {
    if (!noticed("glad", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("glad", false);
  const n = b.x.paint, mine = n > 0 && b.x.by === s.active && !b.x[`c${n}`] && n <= Math.min(3, b.stage) + 1;
  if (!k.knows && !noticed("sign", s.hint !== null && /^(dip|mix|paint)/.test(s.hint), style.react * 1.5)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  // The sign has changed: it takes him a moment to see it.
  if (!noticed(`sign ${mine ? "touch" : b.x.goal}`, true, style.react * 0.6)) return;
  if (mine) goTo(b.pos, 1.2);
  else {
    const p = b.parts!.find((q) => q.id === `paint-${b.x.goal}`);
    if (p) goTo(p.pos, 0.5);
  }
};
