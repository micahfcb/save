import type { Fight } from "../fights.ts";

export const thousandfaces: Fight = ({ s, style, dist, goTo, press, noticed }) => {
  const b = s.boss!;
  if (s.phase !== "boss" || b.x.teach) return;
  if (b.act === "dizzy") {
    if (noticed("mask-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.54);
    return;
  }
  if (b.act === "hug") {
    if (s.target === -1 && noticed("mask-tickle", true, style.react * 0.5)) press();
    else if (dist(b.pos) > 2) goTo(b.pos, 1.8);
    return;
  }
  noticed("mask-tickle", false);
  if (b.act === "wait" && s.hintAt && s.hint?.startsWith("mask-") && noticed("mask-clothes", true)) goTo(s.hintAt, 0.64);
  else if (b.act !== "wait") noticed("mask-clothes", false);
};
