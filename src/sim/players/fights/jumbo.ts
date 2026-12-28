import { RUNWAY } from "../../../worlds/cloudport.ts";
import type { Fight } from "../fights.ts";

export const jumbo: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.next < 0 || b.x.teach || b.act === "takeoff") return;
  goTo(RUNWAY[b.x.next], 0.55);
};
