import type { Fight } from "../fights.ts";

/** Takes the marked tool and walks around the visible direction marks. */
export const bolt: Fight = ({ s, style, goTo, input, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("boltDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("boltDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("boltGuide", true, style.react * .5)) return;
  if (p.act === "turn") input.grab = true;
  goTo(p.pos, p.act === "turn" ? .16 : .44);
};
