import type { Fight } from "../fights.ts";

/** He follows the signs: to a pump, switch, to the other one. Once he knows the trick he needs no sign for the first pump. */
export const splash: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt, input } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("flop", b.act === "flop", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "towel");
    return;
  }
  if (noticed("stay", s.hint === "stay", style.react * (k.knows ? 1 : 2.5))) {
    if (k.now - (k.last.stay ?? -9) > 1) {
      input.swap = true;
      k.last.stay = k.now;
    }
    return;
  }
  if (b.x.near >= 0 && s.hint !== "guard") return;
  if (noticed("guard", s.hint === "guard", style.react * 1.5)) {
    const u = s.units.find((v) => v.id === b.x.thief);
    if (u) shootAt(u.pos, s.target === u.id, "pusher");
    return;
  }
  const sign = (s.hint === "pump" || s.hint === "second") && s.hintAt ? s.hintAt : null;
  if (noticed(`sign ${s.hint}`, sign !== null, k.knows ? style.react : style.react * 2)) {
    goTo(sign!, 0.4);
    return;
  }
  if (sign || !["still", "waddle", "gulp", "aim", "squirt", "lob"].includes(b.act)) return;
  if (k.knows) goTo([...b.parts!.slice(0, 2)].sort((p, q) => dist(p.pos) - dist(q.pos))[0].pos, 0.4);
  else if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
};
