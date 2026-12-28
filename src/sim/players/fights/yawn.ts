import type { Fight } from "../fights.ts";

export const yawn: Fight = ({ s, style, goTo, noticed, knows, input }) => {
  const b = s.boss!;
  if (s.phase !== "boss" || b.x.teach || b.act === "relax" || b.act === "snore") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "tug") {
    input.grab = true;
    return;
  }
  const hint = s.hintAt;
  if (!hint || !["yawn-tuck", "yawn-lamp", "yawn-quiet"].includes(s.hint ?? "")) return;
  if (knows || noticed("bedside", true, style.react * 1.1)) goTo(hint, 0.55);
};
