import type { Fight } from "../fights.ts";

export const shaky: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("shaky-dizzy", true, style.react * 0.45)) goTo(b.pos, 0.54);
    return;
  }
  const guiding = s.hint?.startsWith("shaky-");
  if (guiding && s.hintAt && noticed("shaky-guide", true, style.react * 0.5)) goTo(s.hintAt, s.hint === "shaky-hop" ? 0.24 : 0.4);
  else if (!guiding) noticed("shaky-guide", false);
};
