import type { Fight } from "../fights.ts";

export const dom: Fight = ({ s, input, goTo, noticed, press, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("dom-dizzy", true, style.react * .5)) goTo(b.pos, .54);
    return;
  }
  const guide = b.parts?.find(p => p.id === "guide");
  if (!guide) return;
  const usable = guide.act !== "off";
  if (usable) goTo(guide.pos, .24);
  const grab = guide.act === "take" || guide.act === "place";
  const push = guide.act === "start" || guide.act === "clear" || guide.act === "pivot";
  input.grab = noticed("dom-grab", grab && s.grabs === "grab", Math.max(.07, style.react * .38));
  if (noticed("dom-local", push && s.button === "kick", Math.max(.065, style.react * .25))) press();
};
