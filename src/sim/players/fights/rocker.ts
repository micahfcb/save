import type { Kit } from "../fights.ts";

/** He sees which speaker does not point on, goes near it and kicks. When a crook turns one back, he first gets him. Until he has understood he kicks at Larry. */
export function rocker(k: Kit): void {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (noticed("dazed", b.act === "dazed", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "belly");
    return;
  }
  if (b.act === "dazed" || b.act === "blown") return;
  const crook = s.units.find((u) => u.id === b.x.crew && u.side === "crook" && ["idle", "flee"].includes(u.act));
  if (crook && noticed("crew", b.x.pushAt >= 0 || dist(crook.pos) < 6, style.react)) {
    shootAt(crook.pos, s.target === crook.id, "crew");
    return;
  }
  if (!k.knows && k.now % 9 < 3) {
    if (a.kind !== "sprinkle") shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const i = s.target !== null && s.target < -1 ? -2 - s.target : b.parts!.findIndex((p) => p.act === "wrong");
  if (noticed("speaker", i >= 0, style.react * (k.knows ? 0.5 : 1))) shootAt(b.parts![i].pos, s.target === -2 - i, "turn");
}
