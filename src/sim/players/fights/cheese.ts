import type { Fight } from "../fights.ts";
import { END } from "../../../worlds/snowbowl.ts";

/** He runs to the ring, or to the ball, and then to the end zone, round the biscuits. Until he has understood he kicks at the cheese. */
export const cheese: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const ball = b.parts![0];
  const mine = ball.act === "held";
  memo.goal = memo.goal || noticed("goal", s.hint === "run", style.react * 2.5);
  memo.ball = memo.ball || noticed("ball", s.hint === "catch" || s.hint === "fetch", style.react * 2.5);
  if (!mine) {
    noticed("mine", false);
    if (!k.knows && !memo.ball) {
      shootAt(b.pos, dist(b.pos) < 10, "vain");
      return;
    }
    if (noticed("ring", !!b.x.ring || ball.act === "loose" || ball.act === "pop", style.react * 0.7)) goTo(ball.act === "loose" ? ball.pos : [b.x.gox, 0, b.x.goz], 0.4);
    return;
  }
  if (!noticed("mine", true, style.react * 0.6)) return;
  if (!k.knows && !memo.goal) return;
  const men = b.parts!.slice(1, 4).filter((p) => ["jog", "aim", "dive"].includes(p.act));
  const near = men.filter((p) => p.act !== "dive" && p.pos[2] < a.pos[2] + 1).sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  // Who has a good eye kicks the one in the way first.
  if (style.wild === 0 && near && dist(near.pos) < 9 && dist(near.pos) > 2.5 && a.kind !== "sprinkle" && s.ball.state === "ready" && s.target !== null && s.target < -2) {
    shootAt(near.pos, true, "way");
    return;
  }
  // The lane with the most room.
  let x = a.pos[0];
  if (a.pos[2] > END.z + 1) {
    let best = -99;
    for (let i = -8; i <= 8; i += 2) {
      let v = -Math.abs(i - a.pos[0]) * (style.plan ? 0.25 : 0.45);
      for (const p of men) v += Math.min(4, Math.abs(p.pos[0] - i)) * (p.pos[2] < a.pos[2] ? 0.8 : 0.1);
      if (v > best) { best = v; x = i; }
    }
    if (style.wobble > 0.4) x = a.pos[0] * 0.6 + x * 0.4;
  }
  goTo([x, 0, a.pos[2] > END.z + 4 ? Math.max(END.middle, a.pos[2] - 5) : END.middle], 0.3);
};
