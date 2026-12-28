import { CONCH, PALM, ROCK, SAND } from "../../treasure.ts";
import { DIGS, MAP } from "../../../worlds/treasurecove.ts";
import type { Fight } from "../fights.ts";

export const pincer: Fight = (k) => {
  const { s, style, goTo, noticed } = k;
  const b = s.boss!, parts = b.parts!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  if (s.phase === "bossIntro" || b.x.dig >= 0 || b.x.open || b.x.teach || parts[ROCK].act === "slide") return;
  if (!b.x.read || b.x.stale) {
    goTo(MAP, 0.5);
    return;
  }
  if (!style.plan && !b.x.aid) {
    for (let i = PALM; i <= CONCH; i++) if (!(b.x.clues & (1 << (i - PALM)))) {
      goTo(parts[i].pos, 1.28);
      return;
    }
  }
  // Palm gives the row and rock gives the column. The shell confirms their crossing.
  const row = parts[PALM].pos[2], column = parts[ROCK].pos[0];
  const i = DIGS.findIndex(p => Math.abs(p[0] - column) < 0.05 && Math.abs(p[2] - row) < 0.05);
  if (i >= 0 && parts[SAND + i].act === "sand") goTo(DIGS[i], 0.62);
};
