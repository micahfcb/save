import type { Fight } from "../fights.ts";

/** Match the visible outline, then follow the seam and the remaining raised wrinkles. */
export const patch: Fight = ({ s, input, goTo, dist, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("patch-dizzy", true, style.react * .49)) goTo(b.pos, .53);
    return;
  }
  const parts = b.parts ?? [];
  const hole = parts.find(p => p.id.startsWith("hole"));
  const held = parts.find(p => p.act === "carried" && p.id.startsWith("swatch"));
  const mark = parts.find(p => p.id === "guide" && p.act !== "off");
  const match = b.act === "pick" && hole ? parts.find(p => p.id === "swatch" + hole.id.slice(-1)) : null;
  const target = match ?? mark;
  if (target) goTo(target.pos, b.act === "smooth" ? .17 : .23);
  const near = !!target && dist(target.pos) < 1.12 && s.grabs === "grab";
  const press = noticed(`patch-${b.stage}-${b.act}`, near && (b.act === "pick" || b.act === "pin"), Math.max(.10, style.react * .41));
  input.grab = !!held || press;
};
