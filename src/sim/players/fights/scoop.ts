import type { Fight } from "../fights.ts";

export const scoop: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.x.aim < 0 || b.act === "melt" || b.act === "settle") return;
  const clue = s.hint === "mirror-turn" || s.hint === "mirror-next";
  const p = b.parts![b.x.aim].pos;
  if (knows || noticed("mirror", clue, style.react)) goTo([p[0], 0, p[2] + 0.8], 0.35);
};
