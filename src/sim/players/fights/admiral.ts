import type { Fight } from "../fights.ts";

/** The live gold ring marks the valve, boat, foam gate or pull direction. */
export const admiral: Fight = ({ s, input, goTo, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("admiral-dizzy", true, style.react * .45)) goTo(b.pos, .52);
    return;
  }
  const parts = b.parts ?? [];
  const guide = parts.find((p) => p.id === "guide" && p.act !== "off");
  const held = parts.some((p) => (p.id === "boat" || p.id === "plug") && p.act === "held");
  if (guide) goTo(guide.pos, b.act === "pull" ? .18 : .28);
  const needsGrab = !!guide && !held && s.grabs === "grab" && ["taps", "sail", "plug"].includes(b.act);
  const taps = parts.filter((p) => p.id === "tap" && p.act === "open").length;
  const key = `admiral-${b.act}-${taps}`;
  input.grab = held || noticed(key, needsGrab, Math.max(.10, style.react * .40));
};
