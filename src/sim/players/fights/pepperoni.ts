import type { Fight } from "../fights.ts";

export const pepperoni: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("pizza-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  const guiding = s.hint === "pizza-wheel" || s.hint === "pizza-cut";
  if (guiding && s.hintAt && noticed("pizza-follow", true, style.react * 0.55)) goTo(s.hintAt, 0.34);
  else if (!guiding) noticed("pizza-follow", false);
};
