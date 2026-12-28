import type { Kit } from "../fights.ts";

/** He waits near the switch, looks for the light on it, and kicks. A crook who guards it comes first. Until he has understood he kicks at the car. */
export function turbo(k: Kit): void {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (b.act === "flat" && b.x.trapped) return;
  if (noticed("flat", b.act === "flat", style.react * (k.knows ? 0.5 : 1))) {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, "roof");
    return;
  }
  const i = b.parts!.findIndex((p) => p.act === "now");
  if (noticed("switch", i >= 0, style.react * (k.knows ? 0.5 : 1))) {
    shootAt(b.parts![i].pos, s.target === -2 - i, "arrow");
    return;
  }
  if (!k.knows && a.kind !== "sprinkle") {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const crook = s.units.find((u) => u.side === "crook" && ["idle", "flee"].includes(u.act));
  if (crook && noticed("crew", dist(crook.pos) < 16, style.react)) {
    shootAt(crook.pos, s.target === crook.id, "crew");
    return;
  }
  const next = b.parts![b.x.fork >= 0 ? b.x.fork : 0];
  if (dist(next.pos) > 7) goTo(next.pos, 5.5);
}
