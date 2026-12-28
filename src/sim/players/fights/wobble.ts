import type { Fight } from "../fights.ts";

export const wobble: Fight = ({ s, a, style, goTo, noticed, knows, press }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.x.launch || b.act === "crown-hit") return;
  const p = b.parts![0].pos;
  if (b.x.who === a.id) {
    goTo(p, 1.1);
    if (noticed("jellyCue", b.x.glow > 0, style.react * 0.31)) press();
    return;
  }
  noticed("jellyCue", false);
  if (b.x.who) return;
  if (knows || noticed("jellyPad", s.hint === "wobble-pad", style.react)) goTo(p, 0.75);
};
