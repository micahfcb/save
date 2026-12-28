import type { Fight } from "../fights.ts";

export const grabby: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss" || b.x.teach) return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.54);
    return;
  }
  if (s.hint === "grabby-away" && s.hintAt && noticed("claw-down", true, style.react * 0.4)) {
    goTo(s.hintAt, 0.37);
    return;
  }
  noticed("claw-down", false);
  if (b.act === "track" && s.hint === "grabby-bait" && s.hintAt && (knows || noticed("plush", true, style.react))) {
    goTo(s.hintAt, 0.57);
  }
};
