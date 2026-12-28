import type { Fight } from "../fights.ts";

/** Follows real sand, tool, dig and refuge marks visible on the beach. */
export const sultan: Fight = ({ s, style, goTo, input, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("sultanDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("sultanDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("sultanGuide", true, style.react * .52)) return;
  if (p.act === "cut") input.grab = true;
  goTo(p.pos, p.act === "cut" ? .22 : .43);
};
