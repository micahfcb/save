import type { Fight } from "../fights.ts";

/** Follow the visible rack and foul-line marks, and lift the finger at the release mark. */
export const tenpin: Fight = ({ s, input, goTo, dist, noticed, style }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("tenpin-dizzy", true, style.react * .48)) goTo(b.pos, .55);
    return;
  }
  const guide = b.parts?.find(p => p.id === "guide" && p.act !== "off");
  const ball = b.parts?.find(p => p.id === "ball");
  if (!guide || !ball) return;
  if (ball.act === "held") {
    input.grab = guide.act !== "release";
    if (input.grab) goTo(guide.pos, .22);
    return;
  }
  if (ball.act === "ready") {
    goTo(guide.pos, .28);
    input.grab = noticed("tenpin-take", s.grabs === "grab" && dist(guide.pos) <= 1.15, Math.max(.09, style.react * .40));
  } else noticed("tenpin-take", false);
};
