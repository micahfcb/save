import type { Fight } from "../fights.ts";

export const rook: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act !== "think" || b.x.blocking || !s.hintAt) return;
  const ready = s.hint === "rook-line" || s.hint === "rook-knight" || s.hint === "rook-hedge";
  if (ready && (knows || noticed("rook-move", ready, style.react))) goTo(s.hintAt, 0.66);
};
