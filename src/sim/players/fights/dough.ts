import { behind, wantedOf } from "../../bosses/dough-machine.ts";
import type { Fight } from "../fights.ts";

/** He looks which machine is next, walks round him until it lies behind him, and kicks. Until he has understood he kicks from where he stands. */
export const dough: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("ribbon", b.act === "ribbon", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "ribbon");
    return;
  }
  if (b.act !== "stand" && b.act !== "rev") return;
  if (!k.knows && !noticed("sign", s.hint === "behind" || s.hint === "roll", style.react * 1.5)) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const i = wantedOf(b);
  if (b.x.right) {
    if (b.parts![i].act === "open") shootAt(b.pos, s.target === -1, "roll");
    return;
  }
  const [x, , z] = behind(b, i), dx = x - b.pos[0], dz = z - b.pos[2], ax = a.pos[0] - b.pos[0], az = a.pos[2] - b.pos[2];
  // Round him, and not through him.
  if (ax * dx + az * dz < 0 && Math.hypot(ax, az) < 5) {
    const side = ax * dz - az * dx > 0 ? 1 : -1;
    goTo([b.pos[0] - (az * side * 4) / (Math.hypot(ax, az) || 1), 0, b.pos[2] + (ax * side * 4) / (Math.hypot(ax, az) || 1)], 0.3);
  } else goTo([x, 0, z], 0.5);
};
