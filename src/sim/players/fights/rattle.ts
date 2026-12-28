import { standing, type Toy } from "../../rattle.ts";
import type { Fight } from "../fights.ts";

export const rattle: Fight = (k) => {
  const { s, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss! as typeof s.boss & Toy;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (k.swap("ball", 0.3)) return;
  if (b.act === "stuck") {
    if (noticed("stuck", true, style.react * 0.6)) shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("stuck", false);
  const { pick, ok, near } = b.x;
  const toy = b.parts[pick];
  if (!k.knows && !noticed("sign", s.hint === "behind" || s.hint === "rattle", style.react)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (toy.act !== "lies" || ["follow", "thread", "free", "hurt"].includes(b.act)) {
    if (b.act === "follow" || b.act === "thread") goTo(b.parts[1].pos, 4);
    return;
  }
  if (ok && near && s.target === -2 - pick) shootAt(toy.pos, true, "toy");
  else goTo(standing(b, pick), 0.35);
};
