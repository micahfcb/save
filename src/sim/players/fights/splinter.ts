import type { Fight } from "../fights.ts";

export const splinter: Fight = ({ s, style, goTo, noticed, knows, press }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.x.teach || b.act === "stamp" || b.act === "straighten" || b.act === "settle") return;
  if (!b.x.loaded) {
    if (knows || noticed("plank", s.hint === "splinter-lead", style.react)) goTo(b.parts![5].pos, 0.72);
    return;
  }
  goTo(b.parts![2 + b.x.peg].pos, 0.65);
  if (noticed("peg", s.target === -4 - b.x.peg, style.react * 0.45)) press();
};
