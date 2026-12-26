import type { Fight } from "../fights.ts";

/**
 * He keeps an eye on the box, as well as he can: how surely depends on how quick he is. When he has lost him he waits for the giggle, or he guesses.
 * Until he has understood he kicks any box.
 */
export const gift: Fight = (k) => {
  const { s, a, style, dist, goTo, go, noticed, shootAt, memo, last } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const parts = b.parts!;
  if (b.act === "shut") {
    memo.saw = false;
    return;
  }
  if (b.act === "dance") {
    // Dice from what he sees, so that a run stays the same with the same seed.
    if (!memo.saw) {
      memo.saw = true;
      last.luck = Math.abs(Math.sin(k.now * 91.7 + b.x.home * 3.1));
      last.other = Math.floor(last.luck * 997) % b.x.n;
    }
    // Not between the boxes.
    if (dist([b.x.midx, 0, b.x.midz]) > 11) goTo([b.x.midx, 0, b.x.midz], 9);
    return;
  }
  if (b.act === "guess") {
    memo.saw = false;
    const sure = style.plan ? 0.95 : style.react < 0.6 ? 0.85 : style.react < 1.2 ? 0.6 : 0.45;
    const told = b.x.clue > 0 && noticed("clue", true, style.react * 1.5);
    if (!b.x.clue) noticed("clue", false);
    const knows = k.knows && (last.luck ?? 1) < sure;
    // He has lost him: he waits for a sign, or he does not.
    if (!knows && !told && k.knows && (last.luck ?? 1) < sure + 0.2) return;
    const i = knows || told || s.hint === "here" ? b.x.home : last.other ?? 0;
    if (!noticed("boxes", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else if (dist(parts[i].pos) > 4) goTo(parts[i].pos, 3.2);
    else shootAt(parts[i].pos, s.target === -2 - i, "box");
    return;
  }
  noticed("boxes", false);
  noticed("box", false);
  if (!k.knows && ["still", "crouch"].includes(b.act) && a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
  else if (dist(b.pos) > 11) goTo(b.pos, 9);
  else if (dist(b.pos) < 4) go(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
};
