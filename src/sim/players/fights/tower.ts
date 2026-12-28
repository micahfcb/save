import type { Fight } from "../fights.ts";

/** Once he has understood, he goes to the side where the loose block sticks out, and kicks as soon as it has the mark. Before that he kicks at him in vain. */
export const tower: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "bare") {
    if (noticed("bare", true, style.react)) shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("bare", false);
  if (!k.knows && !noticed("sign", s.hint === "side", style.react * 1.5)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const p = b.parts!.find((q) => q.act === "loose");
  if (!p) return;
  const at: [number, number, number] = [b.pos[0] + Math.sin(p.heading) * 3.1, 0, b.pos[2] - Math.cos(p.heading) * 3.1];
  const off = Math.abs(Math.atan2(Math.sin(p.heading - Math.atan2(a.pos[0] - b.pos[0], b.pos[2] - a.pos[2])), Math.cos(p.heading - Math.atan2(a.pos[0] - b.pos[0], b.pos[2] - a.pos[2]))));
  if (off < 0.7) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target !== null && s.target <= -2, "block");
    return;
  }
  // Round him, not through him.
  const from = Math.atan2(a.pos[0] - b.pos[0], b.pos[2] - a.pos[2]), turn = Math.atan2(Math.sin(p.heading - from), Math.cos(p.heading - from)), h = from + Math.sign(turn) * Math.min(Math.abs(turn), 0.8);
  if (Math.abs(turn) > 0.9) goTo([b.pos[0] + Math.sin(h) * 3.6, 0, b.pos[2] - Math.cos(h) * 3.6], 0.3);
  else goTo(at, 0.4);
};
