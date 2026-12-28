import type { Fight } from "../fights.ts";

/** Once he has seen the sign, he goes into the light and stays there: how near to its middle he keeps depends on how quick he is. Before that he kicks at her in vain. */
export const glitz: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "woozy") {
    if (!noticed("woozy", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("woozy", false);
  if (!noticed("sign", true, k.knows ? style.react : style.react * 3)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const l = b.parts![b.x.cur];
  // Another light: he has to see it first.
  if (b.act === "leap" || b.act === "point") {
    memo.moved = true;
    noticed("other", false);
    return;
  }
  if (memo.moved && !noticed("other", true, style.react)) return;
  memo.moved = false;
  const d = dist(l.pos);
  const lazy = style.react < 0.6 ? 0.9 : style.react < 1.2 ? 1.5 : 2;
  if (d > lazy + 0.3) memo.goes = true;
  if (d < 0.7) memo.goes = false;
  if (memo.goes) goTo(l.pos, 0.6);
};
