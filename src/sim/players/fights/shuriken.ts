import type { Fight } from "../fights.ts";

export const shuriken: Fight = ({ s, input, goTo, style, noticed, press }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("star-dizzy", true, style.react * 0.51)) goTo(b.pos, 0.55);
    return;
  }
  const pivot = s.hint === "shuriken-screen", kick = s.hint === "shuriken-kick";
  if (s.hintAt && (pivot || kick || s.hint === "shuriken-wait")) goTo(s.hintAt, 0.29);
  const turning = b.parts![3 + b.x.screen].act === "turn";
  input.grab = noticed("star-pivot", pivot && !turning && s.grabs === "grab", Math.max(0.09, style.react * 0.47));
  if (noticed("star-kick", kick && b.x.ready === 1 && s.button === "kick" && !!b.x.clearShot, Math.max(0.11, style.react * 0.45))) press();
};
