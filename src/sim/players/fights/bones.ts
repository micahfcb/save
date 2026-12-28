import { SLOT } from "../../fossils.ts";
import type { Fight } from "../fights.ts";

export const bones: Fight = (k) => {
  const { s, style, dist, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.teach || b.x.fit >= 0 || b.x.done) return;
  if (b.x.held >= 0) {
    goTo(b.parts![SLOT + b.x.held].pos, 0.5);
    return;
  }
  const ready = b.parts!.slice(0, b.x.count).filter(p => p.act === "ready").sort((a, b) => dist(a.pos) - dist(b.pos))[0];
  if (ready) goTo(ready.pos, 0.55);
};
