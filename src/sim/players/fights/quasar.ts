import { LANE, ORBITS, PUSH, touches, wayHome, type Planet } from "../../bosses/quasar-planets.ts";
import type { Kit } from "../fights.ts";

/** He goes behind the planet that the sign shows, and walks along its orbit until it is home. In the dark he kicks him. Until he has understood he tries the ball on him. */
export function quasar(k: Kit): void {
  const { s, a, style, dist, goTo, go, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("woozy", b.act === "woozy", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "belt");
    return;
  }
  const at = s.hint && (PUSH.includes(s.hint) || LANE.includes(s.hint)) && s.hintAt ? s.hintAt : null;
  memo.rolls ||= noticed("push", at !== null, style.react * 2);
  if (!memo.rolls || (!k.knows && k.now % 9 < 2.5)) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const i = b.x.pick, p = b.parts![i] as Planet | undefined;
  if (!p || p.act !== "loose" || i > 2) return;
  const h = b.x[`a${i}`], way = wayHome(b.x, i, b.x.cup), tx = Math.cos(h) * way, tz = Math.sin(h) * way;
  const back = (p.pos[0] - a.pos[0]) * tx + (p.pos[2] - a.pos[2]) * tz;
  if (touches(p, i, a) && back > 0.4) go(tx, tz);
  else if (back > -0.2) goTo([p.pos[0] - tx * (ORBITS[i].ball + 0.7), 0, p.pos[2] - tz * (ORBITS[i].ball + 0.7)], 0.15);
  // Round it, not through it: on its outer side.
  else goTo([p.pos[0] + Math.sin(h) * (ORBITS[i].ball + 1.3) - tx * 0.6, 0, p.pos[2] - Math.cos(h) * (ORBITS[i].ball + 1.3) - tz * 0.6], 0.3);
}
