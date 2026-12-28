import type { Fight } from "../fights.ts";
import { placeBefore } from "../../bosses/tricky.ts";
import { isFat } from "../../bosses/tricky-pillows.ts";

/** He takes the red pillow, stands before the fat heap, and steps aside when the line stops. A flat heap he kicks first. Before he has understood that he kicks at the boss in vain. */
export const tricky: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "stuck") {
    if (!noticed("stuck", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("stuck", false);
  const [red, ...piles] = b.parts!, mine = red.act === "held" && b.x.who === a.id;
  memo.red = memo.red || noticed("red", s.hint === "red", style.react * 2.5);
  memo.stand = memo.stand || noticed("stand", s.hint === "stand", style.react * 2.5);
  memo.fluff = memo.fluff || noticed("fluff", s.hint === "fluff", style.react * 2.5);
  // Out of the way, to the side that is nearer.
  const running = b.act === "scrape" || b.act === "charge";
  if (noticed("running", running, style.react)) {
    const dx = Math.sin(b.heading), dz = -Math.cos(b.heading), x = a.pos[0] - b.pos[0], z = a.pos[2] - b.pos[2], off = x * -dz + z * dx, side = off >= 0 ? 1 : -1;
    if (Math.abs(off) < 2.3) k.go(-dz * side, dx * side);
    return;
  }
  if (running) return;
  const fat = piles.filter(isFat);
  if (!fat.length) {
    const flat = piles.filter((p) => p.act === "limp").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
    if (!flat || (!k.knows && !memo.fluff)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(flat.pos, s.target !== null && s.target < -2, "fluff");
    return;
  }
  if (!mine) {
    if (!k.knows && !memo.red) {
      shootAt(b.pos, dist(b.pos) < 10, "vain");
      return;
    }
    if (noticed("lies", red.act === "loose", style.react * 0.7)) goTo(red.pos, 0.4);
    return;
  }
  if (!k.knows && !memo.stand) return;
  const goal = fat.sort((p, q) => dist(p.pos) - dist(q.pos))[0], on = placeBefore(goal.pos);
  goTo([on[0], 0, on[2]], 0.6);
};
