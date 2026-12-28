import { workTarget } from "../../trackwork.ts";
import type { Fight } from "../fights.ts";

export const choo: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.teach || b.act === "pillow") return;
  const target = workTarget(b);
  if (target >= 0) goTo(b.parts![target].pos, 0.49);
};
