import type { Fight } from "../fights.ts";

export const cammy: Fight = ({ s, goTo, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("cammy-dizzy", true, style.react * .5)) goTo(b.pos, .52);
    return;
  }
  const cue = b.parts?.find(p => p.id === "guide");
  if (cue && cue.act !== "off") goTo(cue.pos, cue.act === "shadow" ? .27 : .35);
};
