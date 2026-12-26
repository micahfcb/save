import { canTug, isRed } from "../../bosses/clock.ts";
import type { Kit } from "../fights.ts";

/** He runs round him while he naps and pulls the key. When he stirs he stops, as soon as he notices it. Until he has understood he walks on, and tries the ball on him. */
export function clock(k: Kit): void {
  const { s, a, input, style, dist, goTo, noticed, shootAt, memo } = k;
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
  const red = b.act === "stir" || isRed(b);
  // Who has been blown away once knows what the sign means.
  memo.stops ||= b.x.caught > 0 || noticed("sign", s.hint === "still", style.react * 2);
  if (noticed("red", red, style.react * (k.knows ? 0.7 : 1)) && memo.stops) {
    input.move = [0, 0];
    return;
  }
  const at = (s.hint === "key" || s.hint === "tug") && s.hintAt ? s.hintAt : null;
  memo.key ||= noticed("key", at !== null, style.react * 2);
  if (!memo.key || (!k.knows && k.now % 9 < 2.5)) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  // hands.ts pulls what lights up, so here he only has to stay.
  if (canTug(b, a.pos[0], a.pos[2], 2)) return;
  if (!at) return;
  // Round him, not through him.
  const hx = Math.sin(b.heading), hz = -Math.cos(b.heading), dx = a.pos[0] - b.pos[0], dz = a.pos[2] - b.pos[2];
  const front = dx * hx + dz * hz, side = dx * -hz + dz * hx >= 0 ? 1 : -1;
  if (front > -1) goTo([b.pos[0] - hz * side * 4 - hx * 1.5, 0, b.pos[2] + hx * side * 4 - hz * 1.5], 0.4);
  else goTo([b.pos[0] - hx * 2.7, 0, b.pos[2] - hz * 2.7], 0.3);
}
