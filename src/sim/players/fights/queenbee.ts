import type { Fight } from "../fights.ts";

export const queenbee: Fight = ({ s, style, dist, go, goTo, noticed }) => {
  const b = s.boss;
  if (s.phase !== "boss" || !b) return;
  if (b.act === "dizzy") {
    if (noticed("buzz-dizzy", true, style.react * 0.5)) goTo(b.pos, 0.58);
    return;
  }
  const guard = s.hint === "bee-guard";
  if (guard && s.hintAt && noticed("buzz-guard", true, Math.min(0.7, style.react * 0.5))) {
    goTo(s.hintAt, 0.4);
    return;
  }
  if (!guard) noticed("buzz-guard", false);
  if (s.hint === "bee-trace" && s.hintAt && noticed("buzz-trace", true, style.react * 0.6)) {
    if (b.x.foot === b.x.next && dist(s.hintAt) < 0.55) go(1, 0, 0.45);
    else goTo(s.hintAt, 0.5);
  }
  else if (s.hint !== "bee-trace") noticed("buzz-trace", false);
};
