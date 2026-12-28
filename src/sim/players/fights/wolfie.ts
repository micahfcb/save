import { focus } from "../../shadows.ts";
import type { Fight } from "../fights.ts";

export const wolfie: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || !["prowl", "warn", "swipe"].includes(b.act)) return;
  goTo(focus(b.parts![b.x.lamp].pos), 0.62);
};
