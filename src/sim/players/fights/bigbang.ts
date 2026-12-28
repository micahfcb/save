import type { Kit } from "../fights.ts";

/** He does what the piece of the old picture asks for: light the lanterns, pull the tab while he poses, run over the scribbles. Until he has understood he kicks at him from wherever he is. */
export function bigbang(k: Kit): void {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const kick = (p: typeof b.pos, id: number, key: string) => {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(p, s.target === id, key);
  };
  if (noticed("open", b.act === "stun" || b.act === "huge", style.react * (k.knows ? 0.5 : 1))) return kick(b.pos, -1, "stun");
  if (!k.knows) {
    if (b.act !== "burst") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const near = (list: NonNullable<typeof b.parts>) => list.sort((p, q) => dist(p.pos) - dist(q.pos))[0];
  if (b.x.piece === 1) {
    const p = near(b.parts!.slice(0, 2).filter((o) => o.act === "dark"));
    if (p) kick(p.pos, p.id === "lamp0" ? -2 : -3, p.id);
  } else if (b.x.piece === 2) {
    // The hand on the tab is in hands.ts: he goes there when he poses, and waits a little beside it before.
    if (noticed("pose", b.parts![2].act === "now", style.react)) goTo(b.parts![2].pos, 0.6);
    else goTo([b.parts![2].pos[0] + 3.4, 0, b.parts![2].pos[2] + 2], 1);
  } else if (b.x.piece === 3) {
    const p = near(b.parts!.slice(3).filter((o) => o.act === "dark"));
    if (!p) return;
    // To and fro over it.
    const side = Math.floor(k.now / 0.55) % 2 ? 1 : -1;
    goTo(dist(p.pos) > 2.2 ? p.pos : [p.pos[0] + side * 1.7, 0, p.pos[2] + (Math.floor(k.now / 1.1) % 2 ? 0.8 : -0.8)], 0.3);
  }
}
