import type { Fight } from "../fights.ts";

export const frank: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss" || b.x.teach) return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.52);
    return;
  }
  if (s.hintAt && (s.hint === "frank-bun" || s.hint === "frank-start" || s.hint === "frank-bend") &&
    (knows || noticed("bottle", true, style.react))) goTo(s.hintAt, 0.64);
};
