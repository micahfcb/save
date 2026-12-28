import type { Fight } from "../fights.ts";

/** Read the next bright step, then hold Grab and walk the loose stick outward. */
export const lolly: Fight = ({ s, input, goTo, dist, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("lolly-dizzy", true, style.react * .46)) goTo(b.pos, .52);
    return;
  }
  const target = b.parts?.find(p => p.id === "guide" && p.act !== "off");
  if (!target) return;
  goTo(target.pos, b.act === "tug" ? .16 : .24);
  const near = b.act === "ready" && s.grabs === "grab" && dist(target.pos) <= 1.19;
  input.grab = b.act === "tug" || noticed("lolly-start-pull", near, Math.max(.09, style.react * .36));
};
