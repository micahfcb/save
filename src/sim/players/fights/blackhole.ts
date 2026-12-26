import type { Kit } from "../fights.ts";

/** He goes where the arrow is, behind a planet, and kicks it when it has the mark. Until he has understood he tries the ball on him, and a beginner now and then kicks a planet wrong. */
export function blackhole(k: Kit): void {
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
  const at = (s.hint === "planet" || s.hint === "moon" || s.hint === "behind") && s.hintAt ? s.hintAt : null;
  memo.feeds = memo.feeds || noticed("planet", at !== null, style.react * 2);
  if (!memo.feeds || (!k.knows && k.now % 9 < 2.5)) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (s.target !== null && s.target < -1) {
    shootAt(b.parts![-2 - s.target].pos, true, "planetKick");
    return;
  }
  if (at) {
    // Round it, and not through his mouth.
    if (dist(b.pos) < 3.4) go(a.pos[0] - b.pos[0] + (at[0] - a.pos[0]) * 0.6, a.pos[2] - b.pos[2] + (at[2] - a.pos[2]) * 0.6);
    else goTo(at, s.hint === "behind" ? 0.3 : 2);
  } else if (dist(b.pos) < 7) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}
