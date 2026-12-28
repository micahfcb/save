import type { Fight } from "../fights.ts";

/** Follow the shadow, the ordered loop marks, and the outer handle on the right plate. */
export const emptyframe: Fight = ({ s, style, goTo, input, noticed }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("frameDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("frameDizzy", false);
  const guide = b.parts!.find(p => p.id === "guide");
  if (!guide || guide.act === "off" || !noticed("frameGuide", true, style.react * .48)) return;
  if (guide.act === "press") input.grab = true;
  goTo(guide.pos, guide.act === "press" ? .18 : .43);
};
