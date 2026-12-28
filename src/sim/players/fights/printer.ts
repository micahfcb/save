import type { Fight } from "../fights.ts";

const SIGNS = /^(blue|yellow|pink|lid|feed-.*)$/;
/** He takes the spool of another colour than the printer has, opens the lid with a kick, carries the spool to him, and kicks him in his noodles. */
export const printer: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("dizzy", true, style.react * (k.knows ? 0.5 : 1))) goTo(b.pos, 0.5);
    return;
  }
  noticed("dizzy", false);
  if (noticed("noodle", b.act === "noodle", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "tied");
    return;
  }
  memo.sign = memo.sign || noticed("sign", SIGNS.test(s.hint ?? ""), style.react * 2);
  if (!memo.sign && !k.knows) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const { x } = b;
  if (x.held && x.who === a.id && x[`c${x.held - 1}`] !== x.color) {
    if (x.lid) shootAt(b.pos, s.target === -1, "lid");
    else goTo(b.pos, 1);
    return;
  }
  if (b.act === "load" || b.act === "spag" || b.act === "yum") return;
  const odd = [0, 1, 2].find((i) => ["stand", "lie", "home"].includes(b.parts![i].act) && x[`c${i}`] !== x.color);
  if (odd !== undefined) goTo(b.parts![odd].pos, 0.6);
};
