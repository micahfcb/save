import { PADS } from "../../../worlds/pinball.ts";
import type { Fight } from "../fights.ts";

export const tilt: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.lit < 0 || b.act === "jackpot" || b.act === "round") return;
  goTo(PADS[b.x.lit], 0.55);
};
