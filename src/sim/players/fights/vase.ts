import type { Fight } from "../fights.ts";

export const vase: Fight = ({ s, style, input, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("vase-dizzy", true, style.react * 0.55)) goTo(b.pos, 0.52);
    return;
  }
  if (s.hint === "vase-hand" && s.hintAt) goTo(s.hintAt, 0.53);
  const pinch = b.act === "shape" && s.hint === "vase-pinch" && s.grabs === "grab";
  const release = noticed("vase-release", b.x.hold === 1 && b.x.ready === 1, Math.max(0.23, style.react * 0.75));
  input.grab = noticed("vase-pinch", pinch, Math.max(0.12, style.react * 0.63)) || (b.x.hold === 1 && !release);
};
