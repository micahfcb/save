import { zipGoal } from "../../bosses/zippy.ts";
import type { Fight } from "../fights.ts";

export const zippy: Fight = ({ s, a, style, goTo, noticed, knows, dist }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "sealed") return;
  if (b.x.at >= 0) {
    if (b.x.by === a.id && noticed("zipMotion", true, style.react * 0.3)) goTo(zipGoal(b), 0.23);
    return;
  }
  noticed("zipMotion", false);
  const clue = s.hint === "zip-grab" || s.hint === "zip-next";
  const p = b.parts!.slice(0, 4).filter((p) => p.act === "ready").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (p && (knows || noticed("zipSlider", clue, style.react))) goTo(p.pos, 0.55);
};
