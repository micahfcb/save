import type { Fight } from "../fights.ts";

export const yeti: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("ice-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  const guiding = s.hint === "ice-line" || s.hint === "ice-push";
  if (guiding && s.hintAt && noticed("ice-follow", true, style.react * 0.46)) goTo(s.hintAt, s.hint === "ice-push" ? 0.26 : 0.39);
  else if (!guiding) noticed("ice-follow", false);
};
