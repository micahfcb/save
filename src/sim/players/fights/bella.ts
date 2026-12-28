import type { Fight } from "../fights.ts";

/** Reads the marked lever, the visible ribbon and the arrival at the box. */
export const bella: Fight = ({ s, style, dist, goTo, noticed, press }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bellaDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("bellaDizzy", false);
  const cue = b.parts?.find((p) => p.id === "guide");
  if (!cue || cue.act === "off" || cue.act === "follow") return;
  if (!noticed("bella-" + cue.act, true, style.react * .5)) return;
  if (cue.act === "switch") {
    const index = b.parts!.findIndex((p) => p.id === "lever" && p.act === "wrong");
    if (index < 0) return;
    if (s.target === -2 - index && s.button === "kick") press();
    else goTo(cue.pos, dist(cue.pos) > 2 ? .8 : .38);
  } else goTo(cue.pos, .6);
};
