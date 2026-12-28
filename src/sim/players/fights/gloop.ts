import type { Fight } from "../fights.ts";

/** Matches the two visible flask stamps on the locked door. */
const STAMPS = [[0, 1], [1, 2], [0, 2]];

export const gloop: Fight = ({ s, style, goTo, input, noticed, dist }) => {
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("gloopDizzy", true, style.react * .5)) goTo(b.pos, .7);
    return;
  }
  noticed("gloopDizzy", false);
  const p = b.parts?.find((q) => q.id === "guide");
  if (!p || p.act === "off" || !noticed("gloopGuide", true, style.react * .5)) return;
  if (p.act === "hold") {
    input.grab = true;
    return;
  }
  if (p.act === "take") {
    const door = b.parts!.find((q) => q.id.startsWith("door") && q.act === "lock");
    const match = door && STAMPS[Number(door.id.at(-1))];
    const flasks = match?.flatMap((i) => b.parts!.filter((q) => q.id === "flask" + i && (q.act === "stock" || q.act === "spill")));
    flasks?.sort((a, c) => dist(a.pos) - dist(c.pos));
    goTo(flasks?.[0]?.pos ?? p.pos, .54);
  } else if (p.act === "pour") goTo(p.pos, .69);
};
