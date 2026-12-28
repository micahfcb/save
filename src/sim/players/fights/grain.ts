import type { Fight } from "../fights.ts";

export const grain: Fight = ({ s, input, goTo, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("grain-dizzy", true, style.react * 0.52)) goTo(b.pos, 0.54);
    return;
  }
  if (s.hintAt && s.hint?.startsWith("grain-")) {
    goTo(s.hintAt, s.hint === "grain-lead" ? 0.35 : 0.24);
  }
  const onHandle = b.act === "ready" && s.hint === "grain-grab" && s.grabs === "grab";
  const tuck = b.act === "tuck" && s.hint === "grain-tuck" && s.grabs === "grab";
  const ready = noticed("grain-start", onHandle || tuck, Math.max(0.10, style.react * 0.46));
  input.grab = b.x.hold === 1 || ready;
};
