import type { Fight } from "../fights.ts";

export const grumble: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("grumble-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  const guide = s.hint === "grumble-hop" || s.hint === "grumble-roll";
  if (guide && s.hintAt && noticed("grumble-follow", true, style.react * 0.48)) goTo(s.hintAt, 0.33);
  else if (!guide && !b.x.jump) noticed("grumble-follow", false);
};
