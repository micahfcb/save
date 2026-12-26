import type { Fight } from "../fights.ts";

/** He watches what the cat does, and walks so that it steps into the pie. Until he has understood he kicks at the glass, or walks to the pie himself. */
export const copycat: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, memo, last } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "cream") {
    if (!noticed("cream", true, style.react)) return;
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "boss");
    return;
  }
  noticed("cream", false);
  if (b.act !== "copy") {
    memo.saw = false;
    return;
  }
  if (!memo.saw) {
    memo.saw = true;
    last.from = k.now;
    last.luck = Math.abs(Math.sin(k.now * 71.3 + b.x.deep));
  }
  const pie = b.parts![0].pos;
  const told = s.hint === "stand" && noticed("stand", true, style.react * 1.5);
  if (!k.knows && !told) {
    if (last.luck! < 0.5) shootAt(b.pos, dist(b.pos) < 10, "vain");
    else goTo(pie, 1);
    return;
  }
  if (!noticed("pie", true, style.react)) return;
  const h = b.x.turn;
  const dx = pie[0] - b.x.midx;
  const dz = pie[2] - b.x.midz;
  let side = dx * Math.cos(h) + dz * Math.sin(h);
  const deep = dx * Math.sin(h) - dz * Math.cos(h);
  // The wrong way round: the first steps go the way that always worked.
  if (b.x.other && (told || style.plan || k.now - last.from > style.react * 5)) side = -side;
  // He judges the depth by eye: first to the side, then to and fro.
  const off = Math.sin(k.now * 0.9 + last.luck! * 9) * style.wobble * 2.4;
  goTo([b.x.midx + Math.cos(h) * side - Math.sin(h) * (deep + off), 0, b.x.midz + Math.sin(h) * side + Math.cos(h) * (deep + off)], 0.25);
};
