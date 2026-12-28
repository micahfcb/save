import { TAPS } from "../../../worlds/firehouse.ts";
import type { Fight } from "../fights.ts";

const SIGNS = /^(hose|tap|nearTap|knot|spray)$/;
/** He carries the end of the hose to the hydrant that is awake, kicks the knot, and walks after the flame with the water. */
export const blaze: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("dizzy", true, style.react * (k.knows ? 0.5 : 1))) goTo(b.pos, 0.5);
    return;
  }
  noticed("dizzy", false);
  const [end, nozzle, , , , knot, twin] = b.parts!;
  if (noticed("knot", knot.act === "swell", style.react)) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(knot.pos, s.target === -7, "knot");
    return;
  }
  memo.sign = memo.sign || noticed("sign", SIGNS.test(s.hint ?? ""), style.react * 2);
  if (!memo.sign && !k.knows) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  if (nozzle.act === "held") {
    const p = twin.act === "run" && (b.act === "wet" || dist(twin.pos) < dist(b.pos)) ? twin.pos : b.pos;
    if (noticed("water", true, style.react)) goTo(p, 4);
    return;
  }
  noticed("water", false);
  if (end.act === "held" && b.x.who === a.id) goTo(TAPS[b.x.tap], 1);
  else if (end.act === "lie") goTo(end.pos, 0.6);
};
