import { FLOWERS, SPRING } from "../../../worlds/gianthedge.ts";
import { SHOO } from "../../weed.ts";
import type { Fight } from "../fights.ts";

export const weed: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.need < 0 || b.x.teach || b.parts![3].act !== "held") return;
  if (b.x.water <= 0) {
    goTo(SPRING, 0.5);
    return;
  }
  const snail = b.parts![4];
  if (snail.act === "nibble" || s.hint === "shoo") {
    if (s.target === SHOO && (a.kind !== "sprinkle" || s.bombBack >= 1)) shootAt(snail.pos, true, "snail");
    else if (dist(snail.pos) > 1) goTo(snail.pos, 0.5);
    return;
  }
  goTo(FLOWERS[b.x.need], 0.5);
};
