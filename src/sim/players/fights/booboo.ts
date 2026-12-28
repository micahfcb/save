import { PLASTERS } from "../../../worlds/booclinic.ts";
import type { Fight } from "../fights.ts";

export const booboo: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.sent >= 0 || b.x.shape < 0 || b.x.teach) return;
  goTo(PLASTERS[b.x.shape], 0.6);
};
