import type { Fight } from "../fights.ts";

/** He follows the arrows to the crumb and to the cup. Where no arrow is he looks for the same shape himself: how surely depends on how quick he is. Grab does the rest as soon as it lights up. */
export const nugget: Fight = (k) => {
  const { s, a, style, dist, go, goTo, noticed, shootAt, memo, last } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "bare") {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "bare");
    return;
  }
  noticed("bare", false);
  const parts = b.parts!;
  if (b.x.held) {
    if (!memo.holds) {
      memo.holds = true;
      // Dice from what he sees, so that a run stays the same with the same seed.
      last.luck = Math.abs(Math.sin(k.now * 91.7 + b.x.held * 3.1));
      last.other = Math.floor(last.luck * 997) % 4;
    }
    const sure = style.plan ? 0.97 : style.react < 0.6 ? 0.88 : style.react < 1.2 ? 0.7 : 0.55;
    const told = noticed("told", b.x.tell === 1, style.react);
    if (!noticed("cup", true, style.react)) return;
    const own = 4 + b.x.held - 1;
    const i = told || last.luck < sure || parts[4 + last.other].act !== "rest" ? own : 4 + last.other;
    goTo(parts[i].pos, 2.2);
    return;
  }
  memo.holds = false;
  noticed("cup", false);
  noticed("told", false);
  const lies = parts.slice(0, 4).filter((p) => p.act === "lies").sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (lies && noticed("lies", true, k.knows ? style.react : style.react * 2)) {
    goTo(lies.pos, 0.6);
    return;
  }
  if (!lies) noticed("lies", false);
  if (!k.knows && a.kind !== "sprinkle" && b.act === "trot") shootAt(b.pos, dist(b.pos) < 10, "vain");
  else if (dist(b.pos) < 4.5) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
};
