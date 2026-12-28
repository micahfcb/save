import type { Fight } from "../fights.ts";

export const sally: Fight = ({ s, goTo, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("sally-dizzy", true, style.react * 0.48)) goTo(b.pos, 0.52);
    return;
  }
  if (s.hint === "sally-slack") return;
  if (s.hintAt && (s.hint === "sally-guide" || s.hint === "sally-close")) goTo(s.hintAt, s.hint === "sally-close" ? 0.28 : 0.43);
};
