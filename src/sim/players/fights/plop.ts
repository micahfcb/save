import { DRAINS } from "../../../worlds/bathroom.ts";
import type { Fight } from "../fights.ts";

/** He follows the arrows. Once he knows the trick he goes to a drain by himself, and the planner looks which chain has no knot. */
export const plop: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("corked", b.act === "corked", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "crown");
    return;
  }
  const arrow = ["chain", "paper", "plug", "bath"].includes(s.hint ?? "") && s.hintAt ? s.hintAt : null;
  if (!noticed(`arrow ${s.hint}`, arrow !== null, k.knows ? style.react : style.react * 2)) {
    if (!k.knows && a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    else if (k.knows && !arrow && !["bath", "slip", "whirl", "corked"].includes(b.act)) {
      const plugged = (i: number) => b.parts!.some((p) => p.id === `plug-${i + 1}` && p.act === "in");
      const open = DRAINS.filter((_, i) => !plugged(i) && !(style.plan && i === b.x.knot)).sort((p, q) => dist(p.pos) - dist(q.pos))[0];
      if (open) goTo(open.pos, 0.6);
    } else if (b.act === "bath" && noticed("wrong", true, style.react * 2)) {
      const { chain } = DRAINS[b.x.drain];
      if (!b.x.fooled) {
        goTo(chain, 0.6);
        if (dist(chain) < 1.4 && s.grabs === "grab" && noticed("tug", true, style.react)) k.input.grab = true;
      }
    }
    return;
  }
  if (s.hint === "plug") shootAt(arrow!, (s.target ?? 0) < -1, "plug");
  else goTo(arrow!, 0.6);
};
