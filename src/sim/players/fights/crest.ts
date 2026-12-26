import { BANNER, HANGS } from "../../../worlds/tapestry.ts";
import type { Fight } from "../fights.ts";

/**
 * He looks for the orange feet, as well as he can: how soon he sees them depends on how quick he is. Otherwise he follows the arrow. Then he pulls the cord of that banner, and kicks.
 * Until he has understood he kicks around in vain.
 */
export const crest: Fight = (k) => {
  const { s, a, style, dist, goTo, go, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("found", b.act === "found", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "feather");
    return;
  }
  if (b.act === "found" || b.act === "ruffled") return;
  const hides = b.act === "hid" || b.act === "crouch";
  const told = noticed("arrow", s.hint === "cord" && s.hintAt !== null, k.knows ? style.react : style.react * 2);
  // The feet: the planner sees them at once, a beginner when they tap.
  const seen = noticed("feet", hides && k.knows && b.x.clue >= (style.plan ? 0 : 1), style.react * 2.5);
  if (!told && !seen) {
    if (!k.knows && a.kind !== "sprinkle") shootAt(b.pos, s.target === -1, "vain");
    else if (dist([0, 0, 0]) > 5) goTo([0, 0, 0], 4);
    return;
  }
  const h = HANGS[b.x.at];
  if (!h) return;
  goTo(h.stand, 2.6);
  // Is it this one? The grab button takes the cord of the banner before him.
  const mine = Math.hypot(a.pos[0] - h.stand[0], a.pos[2] - h.stand[2]) < BANNER.half + 1.6;
  if (noticed("tug", mine && s.grabs === "grab" && s.grabTarget === -2 - b.x.at, style.react)) k.input.grab = true;
  else if (mine && dist(h.stand) < 1) go(h.fx, h.fz, 0.4);
};
