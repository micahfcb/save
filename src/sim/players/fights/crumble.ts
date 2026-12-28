import { BRACE, FINISH, TWIST } from "../../twist.ts";
import type { Fight } from "../fights.ts";

export const crumble: Fight = (k) => {
  const { s, a, style, input, goTo, noticed, now, last } = k;
  const b = s.boss!, p = b.parts!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.done) return;
  if (b.x.brace === a.id) {
    if (s.partner !== null && noticed("cookieSwap", true, style.react * 0.55) && now - (last.cookieSwap ?? -5) > 1.4) {
      input.swap = true;
      last.cookieSwap = now;
    }
    return;
  }
  noticed("cookieSwap", false);
  if (!b.x.armed || b.x.brace === -1) {
    goTo(p[BRACE].pos, 0.42);
    return;
  }
  const target = b.x.grip === a.id && b.x.reveal ? FINISH : TWIST;
  goTo(p[target].pos, 0.48);
};
