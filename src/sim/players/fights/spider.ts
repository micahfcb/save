import type { V3 } from "../../../contract.ts";
import type { Fight } from "../fights.ts";

/** He goes to the arrow of the sign and stays there until the spider lies on his back. The planner sees by himself which one it is. He runs after the crook who has an arrow. */
export const spider: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("belly", b.act === "back" || b.act === "flip", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "spring");
    return;
  }
  if (["back", "flip", "spring", "unwind", "hop", "pounce"].includes(b.act)) return;
  const u = s.units.find((v) => v.id === b.x.thief);
  if (u) {
    if (noticed("thief", !!s.hint?.startsWith("thief-") || style.plan, style.react)) shootAt(u.pos, s.target === u.id, "arrowBack");
    return;
  }
  // "arrow-<way>": the sign names the way.
  const told = !!s.hint?.startsWith("arrow-");
  memo.pads = memo.pads || noticed("arrow", told, style.react * 2);
  if (!memo.pads && !k.knows) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (told && s.hintAt) k.last.arrow = k.props.findIndex((p) => dist2(p.pos, s.hintAt!) < 0.1);
  const pad = k.props[k.last.arrow ?? -1];
  if (pad && noticed(`pad${pad.id}`, true, style.react)) goTo(pad.pos, 0.6);
};
const dist2 = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[2] - q[2]);
