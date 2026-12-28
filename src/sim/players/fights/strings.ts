import type { Fight } from "../fights.ts";

export const strings: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("strings-dizzy", true, style.react * 0.46)) goTo(b.pos, 0.52);
    return;
  }
  const guiding = s.hint === "strings-handle" || s.hint === "strings-pull";
  if (guiding && s.hintAt && noticed("strings-guide", true, style.react * 0.48)) {
    goTo(s.hintAt, s.hint === "strings-pull" ? 0.21 : 0.34);
  } else if (!guiding && s.hint !== "strings-release") noticed("strings-guide", false);
};
