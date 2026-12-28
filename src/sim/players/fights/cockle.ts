import { cockleBehind, cockleTarget } from "../../bosses/cockle.ts";
import type { Fight } from "../fights.ts";

export const cockle: Fight = ({ s, a, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("cockle-dizzy", true, style.react * 0.46)) goTo(b.pos, 0.53);
    return;
  }
  if (!["herd", "crow"].includes(b.act) || !noticed("cockle-herd", true, style.react * 0.46)) return;
  const i = cockleTarget(b);
  if (i >= 0) goTo(cockleBehind(b, i, a.pos), 0.29);
};
