import type { Fight } from "../fights.ts";

export const windy: Fight = ({ s, goTo, press, noticed, style, dist }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("windy-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.58);
    return;
  }
  const g = b.parts![1];
  if (g.act !== "off") goTo(g.pos, 0.29);
  const clear = g.act === "putt" && s.button === "kick" && b.x.clearShot === 1 && dist(g.pos) <= 0.87;
  if (noticed("windy-putt", clear, Math.max(0.11, style.react * 0.36))) press();
};
