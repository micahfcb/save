import type { Fight } from "../fights.ts";

/** Walks to the lit entrance and points inwards from each actual saddle. */
export const merry: Fight = ({ s, style, goTo, input, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("merryDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("merryDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("merryGuide", true, style.react * .5)) return;
  if (p.act === "pull") input.grab = true;
  if (b.act !== "transfer") goTo(p.pos, p.act === "key" ? .48 : .20);
};
