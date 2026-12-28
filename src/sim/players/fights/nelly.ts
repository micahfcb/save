import { NELLY_ROUTES } from "../../../worlds/gogglebay.ts";
import type { Fight } from "../fights.ts";

export const nelly: Fight = ({ s, a, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "touch" || b.x.teach) return;
  if (b.x.wear === a.id) {
    if (!b.x.fog && !b.x.seen) goTo(b.parts![1].pos, 0.65);
    return;
  }
  if (b.x.hunt) {
    const p = b.x.next < NELLY_ROUTES[b.x.route].length ? b.parts![1 + b.x.next].pos : b.pos;
    goTo(p, 0.55);
    return;
  }
  if (knows || noticed("goggles", s.hint === "nelly-goggles", style.react)) goTo(b.parts![0].pos, 0.6);
};
