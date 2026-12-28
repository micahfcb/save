import type { Fight } from "../fights.ts";

export const launchy: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss" || b.x.teach) return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "count" || b.act === "zero") return;
  const hint = s.hintAt;
  const job = s.hint === "launchy-stage" || s.hint === "launchy-bolt" || s.hint === "launchy-stack" || s.hint === "launchy-console";
  if (hint && job && (knows || noticed("launch-job", true, style.react * 1.3))) goTo(hint, 0.58);
};
