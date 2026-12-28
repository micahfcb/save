import { matchingTrail, readEnough, SNEAKY_STEPS, sneakyBarrel, sneakyPrint } from "../../bosses/sneaky.ts";
import type { Fight } from "../fights.ts";

export const sneaky: Fight = ({ s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("sneaky-dizzy", true, style.react * 0.45)) goTo(b.pos, 0.54);
    return;
  }
  if (b.act !== "trail" || !noticed("sneaky-compare", true, style.react * 0.65)) return;
  if (!b.x.read) {
    goTo(b.parts![0].pos, 0.43);
    return;
  }
  const i = matchingTrail(b);
  if (i < 0) return;
  if (!readEnough(b, i)) {
    for (let n = 0; n < SNEAKY_STEPS; n++) {
      const p = sneakyPrint(b, i, n);
      if (p.act !== "fresh") continue;
      goTo(p.pos, 0.34);
      return;
    }
  }
  goTo(sneakyBarrel(b, i).pos, 0.35);
};
