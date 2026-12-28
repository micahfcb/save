import type { Fight } from "../fights.ts";

/** The loose tab latches using Grab; backing away after it tears the sheet off. */
export const peely: Fight = ({ s, a, style, dist, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "pulling") {
    if (b.x.by === a.id && noticed("pullFoil", true, style.react * 0.5)) goTo([b.x.ox, 0, b.x.oz + 5.2], 0.4);
    return;
  }
  noticed("pullFoil", false);
  if (b.act === "peel-off") return;
  const tab = b.parts!.filter((p) => p.act === "loose").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  const clue = s.hint === "peel-grab" || s.hint === "peel-other";
  if ((knows || noticed("peelTab", clue, style.react)) && tab) goTo([tab.pos[0], 0, tab.pos[2] + 0.7], 0.35);
};
