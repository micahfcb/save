import { DUSTY_ARROWS } from "../../../worlds/rovervalley.ts";
import { dustyNext } from "../../bosses/dusty.ts";
import type { Fight } from "../fights.ts";

export const dusty: Fight = ({ s, style, goTo, noticed, knows }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.act === "park" || b.x.teach) return;
  const inTransit = (b.act === "turn" || b.act === "drive") && !b.x.wrong;
  const i = dustyNext(b, b.x.at + Number(inTransit));
  const clue = s.hint === "dusty-arrow" || s.hint === "dusty-track";
  if (i >= 0 && (knows || noticed("route", clue, style.react))) goTo(DUSTY_ARROWS[i].pos, 0.6);
};
