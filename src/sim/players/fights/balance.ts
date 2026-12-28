import type { Fight } from "../fights.ts";

/** Stands on the active counterweight mark and follows it when the axis turns. */
export const balance: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("balanceDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("balanceDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (p && p.act !== "off" && noticed("balanceGuide", true, style.react * .55)) goTo(p.pos, .43);
};
