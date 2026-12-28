import type { Fight } from "../fights.ts";

/** Follow the stones and shelter marks, and let the egg go only when the tray opens. */
export const rusty: Fight = ({ s, input, goTo, dist, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("rusty-dizzy", true, style.react * .46)) goTo(b.pos, .56);
    return;
  }
  const guide = b.parts?.find(p => p.id === "guide" && p.act !== "off");
  const egg = b.parts?.find(p => p.id === "egg");
  if (!guide || !egg) return;
  if (egg.act === "held") {
    input.grab = guide.act !== "release";
    if (input.grab) goTo(guide.pos, b.act === "offer" ? .26 : .23);
    return;
  }
  if (egg.act === "ready") {
    goTo(guide.pos, .29);
    input.grab = noticed("rusty-lift", s.grabs === "grab" && dist(guide.pos) <= 1.15, Math.max(.09, style.react * .43));
  } else noticed("rusty-lift", false);
};
